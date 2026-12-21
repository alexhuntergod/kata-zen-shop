// Save shipping details for an order, and (if asked) email the customer.
// Protected by ADMIN_PASSWORD in middleware.js (/api/admin/*), checked again here.
import { getOrder, saveOrder } from "../../../lib/orders";
import { COURIERS, sendShipEmail } from "../../../lib/shipEmail";

function authed(req) {
  const pw = process.env.ADMIN_PASSWORD;
  const auth = req.headers.authorization || "";
  if (!pw || !auth.startsWith("Basic ")) return false;
  try {
    const text = Buffer.from(auth.slice(6).trim(), "base64").toString("utf8");
    const pass = text.slice(text.indexOf(":") + 1);
    return pass === pw || pass.trim() === pw.trim();
  } catch {
    return false;
  }
}

const s = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!authed(req)) return res.status(401).json({ error: "Wrong password" });
  if (!String(req.headers["content-type"] || "").includes("application/json")) return res.status(415).json({ error: "JSON only" });

  const b = req.body || {};
  const order = await getOrder(s(b.orderId, 80));
  if (!order) return res.status(404).json({ error: "Order not found" });

  const courier = COURIERS.includes(b.courier) ? b.courier : s(b.courier, 40) || "Ninja Van";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : new Date().toISOString().slice(0, 10);
  const shipment = { ...(order.shipment || {}), courier, date, tracking: s(b.tracking, 80), contents: s(b.contents, 500), savedAt: Date.now() };

  if (b.sendEmail) {
    if (!shipment.tracking) return res.status(400).json({ error: "Enter the tracking number first" });
    try {
      await sendShipEmail(order, shipment);
      shipment.emailedAt = Date.now();
      shipment.emailedTo = order.customer && order.customer.email;
      delete shipment.emailError;
    } catch (e) {
      shipment.emailError = String(e && e.message).slice(0, 300);
    }
  }

  const next = { ...order, shipment, updatedAt: Date.now() };
  await saveOrder(next);
  if (shipment.emailError) return res.status(502).json({ error: "Email not sent: " + shipment.emailError, shipment });
  return res.status(200).json({ ok: true, shipment });
}
