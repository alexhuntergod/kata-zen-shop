// New paid order → email notification (via Resend: resend.com)
// Netlify environment variables:
//   RESEND_API_KEY   Resend API key (if not set, no email is sent; checkout works as normal)
//   ORDER_EMAIL_TO   Recipient emails, comma-separated (default marketing@yklpersonalcare.com)
//   ORDER_EMAIL_FROM Sender (default Kata Zen Orders <orders@katazenhq.com>; katazenhq.com must be verified in Resend)
const SITE = "https://katazenhq.com";

const rm = (sen) => "RM " + (Number(sen || 0) / 100).toFixed(2);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CJK = /[\u3000-\u9fff\uff00-\uffef]/;
// Product names are stored in both languages; use whichever one is English.
import { PRODUCTS } from "./catalog";
const enName = (l) => (PRODUCTS[l.id] && PRODUCTS[l.id].en) || [l.name, l.nameEn].find((n) => n && !CJK.test(n)) || l.nameEn || l.name || "";
// States are stored as "槟城 Penang" → keep the English part.
const enState = (s) => (s ? String(s).replace(/^[^A-Za-z]+/, "").trim() || s : "");

export function orderEmailEnabled() {
  return Boolean(process.env.RESEND_API_KEY);
}

export function buildOrderEmail(o) {
  const c = o.customer || {};
  const total = o.paidAmount || o.amount;
  const lines = (o.lines || []).map((l) => `${enName(l)} × ${l.qty} — ${rm(l.total)}`);
  const addr = [c.address, [c.postcode, c.city].filter(Boolean).join(" "), enState(c.state)].filter(Boolean).join(", ");
  const when = new Date(o.createdAt || Date.now()).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" });
  const ship = o.shipping ? rm(o.shipping) : "Free";

  const subject = `New order · ${o.orderId} · RM ${total}`;
  const text = [
    `New paid order`,
    ``,
    `Order ID: ${o.orderId}`,
    `Date: ${when}`,
    `Amount: RM ${total}${o.paymentChannel ? " (" + o.paymentChannel + ")" : ""}`,
    ``,
    `Items:`,
    ...lines.map((l) => "• " + l),
    `Shipping: ${ship}`,
    ``,
    `Customer: ${c.name || "-"}`,
    `Phone: ${c.phone || "-"}`,
    `Email: ${c.email || "-"}`,
    `Address: ${addr || "-"}`,
    c.note ? `Note: ${c.note}` : null,
    ``,
    `View all orders: ${SITE}/admin/orders`,
  ].filter((x) => x !== null).join("\n");

  const row = (k, v) => `<tr><td style="padding:6px 16px 6px 0;color:#6A645B;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;color:#34302B">${v}</td></tr>`;
  const html = `<div style="background:#F6F2EB;padding:24px;font-family:'Noto Serif SC',Georgia,serif">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E6DED2;padding:28px">
    <p style="margin:0;font-size:11px;letter-spacing:.3em;color:#6A645B">KATA ZEN · NEW ORDER</p>
    <h2 style="margin:8px 0 18px;font-weight:400;color:#34302B">New paid order</h2>
    <table style="border-collapse:collapse;font-size:14px;line-height:1.6">
      ${row("Order ID", esc(o.orderId))}
      ${row("Date", esc(when))}
      ${row("Amount", `<b>RM ${esc(total)}</b>${o.paymentChannel ? " · " + esc(o.paymentChannel) : ""}`)}
      ${row("Items", lines.map(esc).join("<br>"))}
      ${row("Shipping", esc(ship))}
      ${row("Customer", esc(c.name || "-"))}
      ${row("Phone", esc(c.phone || "-"))}
      ${row("Email", esc(c.email || "-"))}
      ${row("Address", esc(addr || "-"))}
      ${c.note ? row("Note", esc(c.note)) : ""}
    </table>
    <p style="margin:24px 0 0"><a href="${SITE}/admin/orders" style="display:inline-block;background:#34302B;color:#F6F2EB;padding:12px 22px;text-decoration:none;font-size:13px;letter-spacing:.15em">VIEW ALL ORDERS</a></p>
  </div>
</div>`;
  return { subject, text, html };
}

export async function sendOrderEmail(o) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { skipped: true };
  const to = (process.env.ORDER_EMAIL_TO || "marketing@yklpersonalcare.com").split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.ORDER_EMAIL_FROM || "Kata Zen Orders <orders@katazenhq.com>";
  const { subject, text, html } = buildOrderEmail(o);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text, html, reply_to: o.customer && o.customer.email ? o.customer.email : undefined }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}
