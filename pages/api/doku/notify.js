// DOKU 付款通知（Notification / Webhook URL：https://<网址>/api/doku/notify）
// 就算客户付款后关掉浏览器，这里也会收到结果。必须回 2xx，否则 DOKU 会重试。
import { getConfig, verifyNotification, statusFrom } from "../../../lib/doku";
import { updateOrder } from "../../../lib/orders";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");
  const cfg = getConfig();
  if (!cfg.ready || !verifyNotification(cfg, req.headers)) {
    console.warn("[doku-notify] 认证不符", req.headers["client-id"]);
    return res.status(401).send("Unauthorized");
  }
  const b = typeof req.body === "object" && req.body ? req.body : {};
  const orderId = String(b.id || (b.order && b.order.invoice_number) || "");
  if (!orderId) return res.status(400).send("Missing id");
  const status = statusFrom(b);
  const pay = b.payment || {};
  await updateOrder(orderId, {
    status,
    paymentChannel: String(pay.channel || ""),
    paidAmount: pay.amount != null ? String(pay.amount) : undefined,
    message: [pay.status, pay.state].filter(Boolean).join(" / "),
    via: "notification",
  });
  return res.status(200).send("OK");
}
