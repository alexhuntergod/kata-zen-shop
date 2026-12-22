// Shipping notice to the customer (sent by hand from /admin/orders, via Resend).
// Netlify environment variables:
//   RESEND_API_KEY       Resend API key (same one as the order notification)
//   SHIP_EMAIL_REPLY_TO  Where customer replies go (default marketing@yklpersonalcare.com)
//   SHIP_EMAIL_FROM      Sender (default Kata Zen <orders@katazenhq.com>)
import { PRODUCTS } from "./catalog";

const SITE = "https://katazenhq.com";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CJK = /[\u3000-\u9fff\uff00-\uffef]/;
const enName = (l) => (PRODUCTS[l.id] && PRODUCTS[l.id].en) || [l.name, l.nameEn].find((n) => n && !CJK.test(n)) || l.nameEn || l.name || "";

export const COURIERS = ["Ninja Van", "J&T Express", "Pos Laju", "DHL eCommerce", "City-Link Express", "GDEX"];

const TRACK_URL = {
  "Ninja Van": (t) => `https://www.ninjavan.co/en-my/tracking?id=${encodeURIComponent(t)}`,
};

// What is inside each set (used to pre-fill "Package contents"; staff can edit it and add batch codes).
const SET_ITEMS = {
  bundle: [["shampoo", 1], ["preshampoo", 1], ["tonic", 1], ["emulsion", 1], ["oil", 1]],
  duo: [["shampoo", 1], ["tonic", 1]],
  triple: [["preshampoo", 3]],
  protection: [["emulsion", 1], ["oil", 1]],
};

export function defaultContents(order) {
  const count = new Map();
  for (const l of order.lines || []) {
    const parts = SET_ITEMS[l.id] || [[l.id, 1]];
    for (const [id, n] of parts) {
      const name = PRODUCTS[id] ? PRODUCTS[id].name : enName(l);
      count.set(name, (count.get(name) || 0) + n * (Number(l.qty) || 1));
    }
  }
  return [...count].map(([name, n]) => `${name} × ${n}`).join(", ");
}

// "2026-12-21" → "21.12.2026"
export function shipDateText(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(d || "");
}

export function buildShipEmail(o, s) {
  const c = o.customer || {};
  const courier = s.courier || "Ninja Van";
  const date = shipDateText(s.date);
  const tracking = String(s.tracking || "").trim();
  const items = (o.lines || []).map((l) => `${enName(l)} × ${l.qty}`);
  const contents = String(s.contents || "").trim();
  const trackUrl = tracking && TRACK_URL[courier] ? TRACK_URL[courier](tracking) : "";
  const addr = [c.address, [c.postcode, c.city].filter(Boolean).join(" "), c.state].filter(Boolean);
  const first = c.name || "there";

  const subject = `Your Kata Zen order is on its way · ${o.orderId}`;
  const text = [
    `Hi ${first},`,
    ``,
    `Good news — your Kata Zen order ${o.orderId} has been shipped.`,
    ``,
    `SHIPPING TO`,
    c.name || "-",
    c.phone || "-",
    c.email || "-",
    ...addr,
    ``,
    `YOUR ORDER`,
    ...items,
    contents ? `(${contents})` : null,
    ``,
    `DELIVERY BY ${courier.toUpperCase()} - ${date}`,
    `TRACKING NO:`,
    tracking || "-",
    trackUrl ? `Track your parcel: ${trackUrl}` : null,
    ``,
    `Questions? Just reply to this email.`,
    `Kata Zen · ${SITE}`,
  ].filter((x) => x !== null).join("\n");

  const label = (t) => `<p style="margin:0 0 8px;font-size:11px;letter-spacing:.25em;color:#6A645B">${t}</p>`;
  const block = (t) => `<div style="padding:18px 0;border-top:1px solid #E6DED2;font-size:14px;line-height:1.7;color:#34302B">${t}</div>`;
  const html = `<div style="background:#F6F2EB;padding:24px;font-family:'Noto Serif SC',Georgia,serif">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E6DED2;padding:28px">
    <p style="margin:0;font-size:11px;letter-spacing:.3em;color:#6A645B">KATA ZEN · ORDER ${esc(o.orderId)}</p>
    <h2 style="margin:8px 0 6px;font-weight:400;color:#34302B">Your order is on its way</h2>
    <p style="margin:0 0 18px;font-size:14px;line-height:1.7;color:#34302B">Hi ${esc(first)}, good news — your order has been shipped.</p>
    ${block(`${label("SHIPPING TO")}${[c.name, c.phone, c.email, ...addr].filter(Boolean).map(esc).join("<br>")}`)}
    ${block(`${label("YOUR ORDER")}${items.map(esc).join("<br>")}${contents ? `<br><span style="color:#6A645B">(${esc(contents)})</span>` : ""}`)}
    ${block(`${label(`DELIVERY BY ${esc(courier.toUpperCase())} - ${esc(date)}`)}<span style="color:#6A645B">TRACKING NO:</span><br><b style="font-size:16px;letter-spacing:.04em">${esc(tracking || "-")}</b>${trackUrl ? `<p style="margin:16px 0 0"><a href="${esc(trackUrl)}" style="display:inline-block;background:#34302B;color:#F6F2EB;padding:12px 22px;text-decoration:none;font-size:13px;letter-spacing:.15em">TRACK YOUR PARCEL</a></p>` : ""}`)}
    <p style="margin:18px 0 0;padding-top:18px;border-top:1px solid #E6DED2;font-size:13px;line-height:1.7;color:#6A645B">Questions about your order? Just reply to this email.<br><a href="${SITE}" style="color:#6A645B">katazenhq.com</a></p>
  </div>
</div>`;
  return { subject, text, html };
}

export async function sendShipEmail(o, s) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set");
  const to = o.customer && o.customer.email;
  if (!to) throw new Error("This order has no customer email");
  const from = process.env.SHIP_EMAIL_FROM || "Kata Zen <orders@katazenhq.com>";
  const reply_to = process.env.SHIP_EMAIL_REPLY_TO || "marketing@yklpersonalcare.com";
  const { subject, text, html } = buildShipEmail(o, s);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text, html, reply_to }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}
