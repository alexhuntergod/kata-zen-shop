// 订单存储，按顺序自动选择：
// 1. 部署在 Netlify → 用 Netlify Blobs（免费、不用另外设定）
// 2. 有设定 Upstash Redis 环境变量 → 用 Upstash
// 3. 都没有（本地测试）→ 存在内存，重启就消失
import { orderEmailEnabled, sendOrderEmail } from "./orderEmail";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const ON_NETLIFY = Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.SITE_ID);

const mem = globalThis.__kzOrders || (globalThis.__kzOrders = new Map());

async function blobStore() {
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: "kz-orders", consistency: "strong" });
}

async function redis(cmd) {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  return (await res.json()).result;
}

export const storageKind = ON_NETLIFY ? "netlify" : URL_ && TOKEN ? "upstash" : "memory";

export async function saveOrder(order) {
  console.log("[order]", JSON.stringify(order));
  if (storageKind === "netlify") return (await blobStore()).setJSON(order.orderId, order);
  if (storageKind === "upstash") {
    await redis(["SET", `order:${order.orderId}`, JSON.stringify(order)]);
    await redis(["ZADD", "orders", String(order.createdAt), order.orderId]);
    return;
  }
  mem.set(order.orderId, order);
}

export async function getOrder(orderId) {
  if (storageKind === "netlify") return (await (await blobStore()).get(orderId, { type: "json" })) || null;
  if (storageKind === "upstash") { const raw = await redis(["GET", `order:${orderId}`]); return raw ? JSON.parse(raw) : null; }
  return mem.get(orderId) || null;
}

export async function updateOrder(orderId, patch) {
  const cur = await getOrder(orderId);
  if (!cur) { console.log("[order-update-missing]", orderId, JSON.stringify(patch)); return null; }
  // 已经付款成功的订单，不会被之后的通知改回失败
  if (cur.status === "paid" && patch.status && patch.status !== "paid") return cur;
  const next = { ...cur, ...patch, updatedAt: Date.now() };
  // 第一次变成「已付款」→ 发电邮通知（每张订单只发一次；发不出去也不影响订单）
  const justPaid = cur.status !== "paid" && next.status === "paid" && !cur.emailedAt;
  if (justPaid && orderEmailEnabled()) next.emailedAt = Date.now();
  await saveOrder(next);
  if (justPaid && next.emailedAt) {
    try {
      await sendOrderEmail(next);
    } catch (e) {
      console.error("[order-email] failed", orderId, String(e && e.message));
      await saveOrder({ ...next, emailError: String(e && e.message).slice(0, 300) });
    }
  }
  return next;
}

export async function listOrders(limit = 200) {
  let all = [];
  if (storageKind === "netlify") {
    const store = await blobStore();
    const { blobs } = await store.list();
    all = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
  } else if (storageKind === "upstash") {
    const ids = await redis(["ZRANGE", "orders", "0", String(limit - 1), "REV"]);
    if (ids && ids.length) all = (await redis(["MGET", ...ids.map((i) => `order:${i}`)])).filter(Boolean).map((r) => JSON.parse(r));
  } else all = [...mem.values()];
  return all.sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}

export function statusFromId(status_id) {
  return String(status_id) === "1" ? "paid" : String(status_id) === "2" ? "pending" : "failed";
}
