import { priceCart } from "../../lib/catalog";
import { getConfig, createCheckout, newOrderId } from "../../lib/doku";
import { saveOrder, updateOrder } from "../../lib/orders";
import { MY_STATES, shippingAreaError } from "../../lib/states";
import { POLICY_VERSION } from "../../lib/policies";

const s = (v, max = 200) => String(v ?? "").trim().slice(0, max);

function siteUrl(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const proto = String(req.headers["x-forwarded-proto"] || "https").split(",")[0];
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return `${proto}://${host}`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const cfg = getConfig();
  if (!cfg.ready) return res.status(503).json({ error: "付款功能还没设定（缺少 DOKU Client ID / API Key）。" });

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
  if (!customer.city) errors.city = "请填写城市";
  if (!MY_STATES.includes(customer.state)) errors.state = "请选择州属";
  else if (!errors.postcode) {
    const area = shippingAreaError(customer.state, customer.postcode);
    if (area) errors[area.field] = area.msg;
  }
  const agree = body.agree || {};
  if (agree.terms !== true || agree.privacy !== true) errors.agree = "请先勾选同意以下条款与政策，才能继续付款。";
  if (Object.keys(errors).length) return res.status(400).json({ error: "资料不完整", fields: errors });

  const priced = priceCart(body.items); // 只用服务器的价目表
  if (!priced.lines.length || priced.total <= 0) return res.status(400).json({ error: "购物袋是空的" });

  const orderId = newOrderId();
  const amount = (priced.total / 100).toFixed(2);
  const detail = "Kata Zen " + priced.lines.map((l) => `${l.nameEn} x${l.qty}`).join(", ");
  const returnUrl = `${siteUrl(req)}/payment/return?order=${encodeURIComponent(orderId)}`;

  await saveOrder({
    orderId, status: "awaiting_payment", createdAt: Date.now(), amount, detail,
    lines: priced.lines, subtotal: priced.subtotal, shipping: priced.shipping, customer, mode: cfg.mode, gateway: "doku",
    consent: { terms: true, refund: true, shipping: true, privacy: true, version: POLICY_VERSION, at: Date.now() },
  });

  // 运费要加进 DOKU 的明细，让明细加总 = 订单金额
  const lines = priced.shipping
    ? [...priced.lines, { id: "shipping", nameEn: "Shipping", qty: 1, unit: priced.shipping }]
    : priced.lines;

  try {
    const { url } = await createCheckout(cfg, { orderId, amount, lines, customer, returnUrl });
    await updateOrder(orderId, { checkoutUrl: url });
    return res.status(200).json({ url, orderId });
  } catch (e) {
    await updateOrder(orderId, { status: "failed", message: `DOKU error ${e.status || ""}` });
    return res.status(502).json({ error: "暂时无法连接付款系统，请稍后再试，或 WhatsApp 我们。" });
  }
}
