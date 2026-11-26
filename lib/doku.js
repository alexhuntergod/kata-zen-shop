// DOKU（原 senangPay）付款接口 —— 只在服务器端使用，API Key 永远不会送到浏览器
// 文档：DOKU Malaysia API Reference — https://doku-developers.apidog.io
//   Create Checkout:          POST /v3/checkouts
//   Retrieve Checkout Status: GET  /v3/checkouts/{id}
// 认证：Authorization: Basic base64("<API Key>:") + Client-Id + Request-Timestamp + API-Version
import crypto from "crypto";

const API_VERSION = "arabica.2025-12-01";

export function getConfig() {
  const clientId = (process.env.DOKU_CLIENT_ID || "").trim();
  const apiKey = (process.env.DOKU_API_KEY || "").trim();
  const mode = (process.env.DOKU_MODE || "live").toLowerCase() === "sandbox" ? "sandbox" : "live";
  const base = process.env.DOKU_BASE_URL || (mode === "live" ? "https://api.doku.com" : "https://api-sandbox.doku.com");
  return { clientId, apiKey, mode, base, ready: Boolean(clientId && apiKey) };
}

export function authHeader(apiKey) {
  return "Basic " + Buffer.from(`${apiKey}:`, "utf8").toString("base64");
}

function headers(cfg) {
  return {
    Authorization: authHeader(cfg.apiKey),
    "Client-Id": cfg.clientId,
    "Request-Timestamp": new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    "API-Version": API_VERSION,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

export function newOrderId() {
  const t = Date.now().toString(36).toUpperCase();
  const r = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KZ-${t}-${r}`; // ≤ 30 字（信用卡渠道要求）
}

// 马来西亚手机号 → E.164（+60…）
export function toE164(phone) {
  let p = String(phone || "").replace(/[\s()-]/g, "");
  if (p.startsWith("+")) return p;
  if (p.startsWith("60")) return "+" + p;
  if (p.startsWith("0")) return "+6" + p;
  return "+60" + p;
}

// DOKU 只接受英文字母、数字和常用标点：去掉中文等字符（订单记录里仍保留完整资料）
export function latin(v, max, fallback = "") {
  const s = String(v || "")
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9 .,'\/#()&-]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.-]+|[\s,]+$/g, "")
    .slice(0, max)
    .trim();
  return s || fallback;
}

export async function createCheckout(cfg, { orderId, amount, lines, customer, returnUrl }) {
  const name = latin(customer.name, 100, "Customer");
  const body = {
    id: orderId,
    order: {
      amount: Number(amount),
      invoice_number: orderId,
      currency: "MYR",
      expired_at: new Date(Date.now() + 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, "Z"),
      line_items: lines.map((l) => ({ id: l.id, name: latin(l.nameEn || l.name, 255, "Item"), quantity: l.qty, price: Number((l.unit / 100).toFixed(2)) })),
    },
    checkout_experience: {
      language: "EN",
      auto_redirect: true,
      callback_url: returnUrl,
      callback_url_result: returnUrl,
    },
    customer: {
      id: orderId,
      name,
      email: customer.email.slice(0, 128),
      phone: toE164(customer.phone).slice(0, 16),
      country: "MY",
      address: latin([customer.address, customer.postcode, customer.city, customer.state].map((x) => latin(x, 200)).filter(Boolean).join(", "), 400, "Malaysia"),
    },
    shipping_address: {
      first_name: latin(name, 50, "Customer"),
      address: latin(customer.address, 200, "-"),
      city: latin(customer.city, 50, "-"),
      postal_code: latin(customer.postcode, 20),
      phone: toE164(customer.phone).slice(0, 16),
      country_code: "MY",
    },
    metadata: { shop: "Kata Zen" },
  };
  const res = await fetch(`${cfg.base}/v3/checkouts`, { method: "POST", headers: headers(cfg), body: JSON.stringify(body) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  const url = json && json.payment && json.payment.checkout_url;
  if (!res.ok || !url) {
    console.error("[doku] create checkout failed", res.status, text.slice(0, 800));
    const err = new Error(`DOKU ${res.status}`);
    err.status = res.status; err.detail = text.slice(0, 300);
    throw err;
  }
  return { url, raw: json };
}

export async function getCheckout(cfg, id) {
  const res = await fetch(`${cfg.base}/v3/checkouts/${encodeURIComponent(id)}`, { headers: headers(cfg) });
  if (!res.ok) { console.warn("[doku] status", res.status); return null; }
  return res.json();
}

// DOKU 通知会带同样的 Authorization（API Key）和 Client-Id，用来确认真的来自 DOKU
export function verifyNotification(cfg, reqHeaders) {
  const auth = String(reqHeaders["authorization"] || "");
  const cid = String(reqHeaders["client-id"] || "");
  return safeEqual(auth, authHeader(cfg.apiKey)) && safeEqual(cid, cfg.clientId);
}

export function safeEqual(a, b) {
  const x = Buffer.from(String(a || ""), "utf8");
  const y = Buffer.from(String(b || ""), "utf8");
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// DOKU 状态 → 网站订单状态
export function statusFrom(obj) {
  const p = String((obj && obj.payment && obj.payment.status) || "").toUpperCase();
  const o = String((obj && obj.order && obj.order.status) || "").toUpperCase();
  if (p === "SUCCESS" || p === "CAPTURED" || o === "PAID") return "paid";
  if (p === "FAILED" || p === "EXPIRED" || o === "EXPIRED") return "failed";
  return "pending";
}
