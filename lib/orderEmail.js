// 新订单付款成功 → 发电邮通知（用 Resend：resend.com）
// 需要的 Netlify 环境变量：
//   RESEND_API_KEY   Resend 的 API key（没有设定就不会发，结账照常）
//   ORDER_EMAIL_TO   收通知的电邮，多个用逗号分开（默认 marketing@yklpersonalcare.com）
//   ORDER_EMAIL_FROM 寄件人（默认 Kata Zen 订单 <orders@katazenhq.com>，katazenhq.com 要先在 Resend 验证）
const SITE = "https://katazenhq.com";

const rm = (sen) => "RM " + (Number(sen || 0) / 100).toFixed(2);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function orderEmailEnabled() {
  return Boolean(process.env.RESEND_API_KEY);
}

export function buildOrderEmail(o) {
  const c = o.customer || {};
  const total = o.paidAmount || o.amount;
  const lines = (o.lines || []).map((l) => `${l.name}${l.nameEn ? " " + l.nameEn : ""} × ${l.qty} — ${rm(l.total)}`);
  const addr = [c.address, [c.postcode, c.city].filter(Boolean).join(" "), c.state].filter(Boolean).join(", ");
  const when = new Date(o.createdAt || Date.now()).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" });

  const subject = `新订单 · ${o.orderId} · RM ${total}`;
  const text = [
    `新订单已付款成功 / New paid order`,
    ``,
    `订单编号：${o.orderId}`,
    `时间：${when}`,
    `金额：RM ${total}${o.paymentChannel ? "（" + o.paymentChannel + "）" : ""}`,
    ``,
    `商品：`,
    ...lines.map((l) => "• " + l),
    `运费：${o.shipping ? rm(o.shipping) : "免运费"}`,
    ``,
    `顾客：${c.name || "-"}`,
    `电话：${c.phone || "-"}`,
    `电邮：${c.email || "-"}`,
    `地址：${addr || "-"}`,
    c.note ? `备注：${c.note}` : null,
    ``,
    `查看所有订单：${SITE}/admin/orders`,
  ].filter((x) => x !== null).join("\n");

  const row = (k, v) => `<tr><td style="padding:6px 16px 6px 0;color:#6A645B;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;color:#34302B">${v}</td></tr>`;
  const html = `<div style="background:#F6F2EB;padding:24px;font-family:'Noto Serif SC',Georgia,serif">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E6DED2;padding:28px">
    <p style="margin:0;font-size:11px;letter-spacing:.3em;color:#6A645B">KATA ZEN · NEW ORDER</p>
    <h2 style="margin:8px 0 18px;font-weight:400;color:#34302B">新订单已付款成功</h2>
    <table style="border-collapse:collapse;font-size:14px;line-height:1.6">
      ${row("订单编号", esc(o.orderId))}
      ${row("时间", esc(when))}
      ${row("金额", `<b>RM ${esc(total)}</b>${o.paymentChannel ? " · " + esc(o.paymentChannel) : ""}`)}
      ${row("商品", lines.map(esc).join("<br>"))}
      ${row("运费", o.shipping ? esc(rm(o.shipping)) : "免运费")}
      ${row("顾客", esc(c.name || "-"))}
      ${row("电话", esc(c.phone || "-"))}
      ${row("电邮", esc(c.email || "-"))}
      ${row("地址", esc(addr || "-"))}
      ${c.note ? row("备注", esc(c.note)) : ""}
    </table>
    <p style="margin:24px 0 0"><a href="${SITE}/admin/orders" style="display:inline-block;background:#34302B;color:#F6F2EB;padding:12px 22px;text-decoration:none;font-size:13px;letter-spacing:.15em">查看所有订单</a></p>
  </div>
</div>`;
  return { subject, text, html };
}

export async function sendOrderEmail(o) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { skipped: true };
  const to = (process.env.ORDER_EMAIL_TO || "marketing@yklpersonalcare.com").split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.ORDER_EMAIL_FROM || "Kata Zen 订单 <orders@katazenhq.com>";
  const { subject, text, html } = buildOrderEmail(o);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text, html, reply_to: o.customer && o.customer.email ? o.customer.email : undefined }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}
