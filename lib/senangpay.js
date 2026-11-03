// senangPay 接口（只在服务器端使用，Secret Key 永远不会送到浏览器）
// 文档：https://guide.senangpay.com/manual-integration-api
import crypto from "crypto";

export function getConfig() {
  const merchantId = process.env.SENANGPAY_MERCHANT_ID || "";
  const secretKey = process.env.SENANGPAY_SECRET_KEY || "";
  const mode = (process.env.SENANGPAY_MODE || "sandbox").toLowerCase() === "live" ? "live" : "sandbox";
  const base = mode === "live" ? "https://app.senangpay.my" : "https://sandbox.senangpay.my";
  return { merchantId, secretKey, mode, base, ready: Boolean(merchantId && secretKey) };
}

export function hmac(secretKey, str) {
  return crypto.createHmac("sha256", secretKey).update(str, "utf8").digest("hex");
}

// 付款请求签名：Secret Key + detail + amount + order_id
export function requestHash(secretKey, detail, amount, orderId) {
  return hmac(secretKey, `${secretKey}${detail}${amount}${orderId}`);
}

// 回传签名：Secret Key + status_id + order_id + transaction_id + msg
export function responseHash(secretKey, { status_id, order_id, transaction_id, msg }) {
  return hmac(secretKey, `${secretKey}${status_id ?? ""}${order_id ?? ""}${transaction_id ?? ""}${msg ?? ""}`);
}

export function safeEqual(a, b) {
  const x = Buffer.from(String(a || ""), "utf8");
  const y = Buffer.from(String(b || ""), "utf8");
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function verifyResponse(secretKey, params) {
  return safeEqual(responseHash(secretKey, params).toLowerCase(), String(params.hash || "").toLowerCase());
}

// detail 只接受 A-Z a-z 0-9 . , - _（底线会显示成空格），最长 500
export function cleanDetail(s) {
  return String(s).replace(/\s+/g, "_").replace(/[^A-Za-z0-9.,\-_]/g, "").slice(0, 500);
}

export function newOrderId() {
  const t = Date.now().toString(36).toUpperCase();
  const r = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KZ-${t}-${r}`;
}

export function buildPaymentUrl(cfg, { detail, amount, orderId, name, email, phone }) {
  const hash = requestHash(cfg.secretKey, detail, amount, orderId);
  const q = new URLSearchParams({ detail, amount, order_id: orderId, hash, name: name || "", email: email || "", phone: phone || "" });
  return `${cfg.base}/payment/${encodeURIComponent(cfg.merchantId)}?${q.toString()}`;
}

// senangPay 传回的 msg 里底线代表空格
export function readableMsg(msg) {
  return String(msg || "").replace(/_/g, " ");
}
