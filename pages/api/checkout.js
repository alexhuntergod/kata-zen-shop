import { priceCart } from "../../lib/catalog";
import { getConfig, buildPaymentUrl, cleanDetail, newOrderId } from "../../lib/senangpay";
import { saveOrder } from "../../lib/orders";
import { MY_STATES } from "../../lib/states";

const s = (v, max = 200) => String(v ?? "").trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const cfg = getConfig();
  if (!cfg.ready) return res.status(503).json({ error: "付款功能还没设定（缺少 senangPay Merchant ID / Secret Key）。" });

  const body = req.body || {};
  const c = body.customer || {};
  const customer = {
    name: s(c.name, 100), email: s(c.email, 120), phone: s(c.phone, 30),
    address: s(c.address, 300), postcode: s(c.postcode, 10), city: s(c.city, 80), state: s(c.state, 40), note: s(c.note, 300),
  };
  const errors = {};
  if (!customer.name) errors.name = "请填写姓名";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) errors.email = "电邮格式不对";
  if (!/^\+?[0-9\s-]{9,15}$/.test(customer.phone)) errors.phone = "手机号码格式不对";
  if (!customer.address) errors.address = "请填写地址";
  if (!/^\d{5}$/.test(customer.postcode)) errors.postcode = "邮区编号是 5 位数字";
  else if (/^(8[7-9]|9[0-1]|9[3-8])/.test(customer.postcode)) errors.postcode = "目前只配送西马，这是东马的邮区编号";
  if (!customer.city) errors.city = "请填写城市";
  if (!MY_STATES.includes(customer.state)) errors.state = "请选择州属";
  if (Object.keys(errors).length) return res.status(400).json({ error: "资料不完整", fields: errors });

  const priced = priceCart(body.items); // 只用服务器的价目表
  if (!priced.lines.length || priced.total <= 0) return res.status(400).json({ error: "购物袋是空的" });

  const orderId = newOrderId();
  const amount = (priced.total / 100).toFixed(2);
  const detail = cleanDetail("Kata Zen " + priced.lines.map((l) => `${l.nameEn} x${l.qty}`).join(", "));

  await saveOrder({
    orderId, status: "awaiting_payment", createdAt: Date.now(), amount, detail,
    lines: priced.lines, subtotal: priced.subtotal, shipping: priced.shipping, customer, mode: cfg.mode,
  });

  const url = buildPaymentUrl(cfg, { detail, amount, orderId, name: customer.name, email: customer.email, phone: customer.phone.replace(/[\s-]/g, "") });
  return res.status(200).json({ url, orderId });
}
