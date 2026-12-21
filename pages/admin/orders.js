import Head from "next/head";
import { useState } from "react";
import { listOrders, storageKind } from "../../lib/orders";
import { getConfig } from "../../lib/doku";
import { COURIERS, defaultContents } from "../../lib/shipEmail";

export async function getServerSideProps() {
  const orders = (await listOrders(200)).map((o) => ({ ...o, defaultContents: defaultContents(o) }));
  return { props: { orders, storageKind, mode: getConfig().mode } };
}

const LABEL = { paid: "已付款", pending: "处理中", failed: "失败", awaiting_payment: "未付款" };
const COLOR = { paid: "#4E6B4A", pending: "#8A6D3B", failed: "#9A4A3A", awaiting_payment: "#8C857A" };
const fmt = (t) => new Date(t).toLocaleString("zh-MY", { timeZone: "Asia/Kuala_Lumpur" });
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

function ShipForm({ o, sent, setSent }) {
  const prev = o.shipment || {};
  const [courier, setCourier] = useState(prev.courier || "Ninja Van");
  const [date, setDate] = useState(prev.date || today());
  const [tracking, setTracking] = useState(prev.tracking || "");
  const [contents, setContents] = useState(prev.contents || o.defaultContents || "");
  const [sendEmail, setSendEmail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const email = o.customer && o.customer.email;

  async function save() {
    if (sendEmail && !tracking.trim()) return setMsg({ err: true, t: "请先填运单号 Enter the tracking number first" });
    if (sendEmail && !window.confirm(`发货电邮将发送给 Send shipping email to:\n${email}\n\n确定？ OK?`)) return;
    setBusy(true); setMsg(null);
    try {
      const r = await fetch("/admin/api/ship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: o.orderId, courier, date, tracking, contents, sendEmail }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
      if (j.shipment && j.shipment.emailedAt && sendEmail) setSent({ at: j.shipment.emailedAt, to: j.shipment.emailedTo });
      setMsg({ t: sendEmail ? "已保存并发送 Saved & emailed ✓" : "已保存 Saved ✓" });
      setSendEmail(false);
    } catch (e) {
      setMsg({ err: true, t: String(e.message) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 6, minWidth: 250 }}>
      <select value={COURIERS.includes(courier) ? courier : "_other"} onChange={(e) => setCourier(e.target.value === "_other" ? "" : e.target.value)} style={inp}>
        {COURIERS.map((c) => <option key={c} value={c}>{c}</option>)}
        <option value="_other">其他 Other…</option>
      </select>
      {!COURIERS.includes(courier) && <input placeholder="快递名称 Courier name" value={courier} onChange={(e) => setCourier(e.target.value)} style={inp} />}
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inp} aria-label="发货日期 Ship date" />
      <input placeholder="运单号 Tracking no." value={tracking} onChange={(e) => setTracking(e.target.value)} style={inp} />
      <textarea rows={2} placeholder="包裹内容 Package contents (可加批号 batch codes)" value={contents} onChange={(e) => setContents(e.target.value)} style={{ ...inp, resize: "vertical" }} />
      <label style={{ fontSize: 12, display: "flex", gap: 6, alignItems: "flex-start", color: email ? "#34302B" : "#9A4A3A" }}>
        <input type="checkbox" checked={sendEmail} disabled={!email} onChange={(e) => setSendEmail(e.target.checked)} />
        <span>{email ? <>发货电邮给顾客 Email customer<br /><span style={{ color: "#8C857A" }}>{email}</span></> : "顾客没有电邮 No customer email"}</span>
      </label>
      <button onClick={save} disabled={busy} style={btn}>{busy ? "…" : sendEmail ? "保存并发送 Save & send" : "保存 Save"}</button>
      {msg && <div style={{ fontSize: 12, color: msg.err ? "#9A4A3A" : "#4E6B4A" }}>{msg.t}</div>}
      {sent && <div style={{ fontSize: 12, color: "#4E6B4A" }}>✓ 已发电邮 Emailed {fmt(sent.at)}</div>}
      {!sent && prev.emailError && <div style={{ fontSize: 12, color: "#9A4A3A" }}>上次发送失败 Last send failed: {prev.emailError}</div>}
    </div>
  );
}

function EmailStatus({ o, sent }) {
  if (o.status !== "paid") return <span style={{ color: "#8C857A" }}>—</span>;
  const on = Boolean(sent);
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", whiteSpace: "nowrap" }}>
      <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: "50%", marginTop: 5, flexShrink: 0, background: on ? "#2E9E4F" : "#D64541", boxShadow: on ? "0 0 0 3px rgba(46,158,79,.18)" : "0 0 0 3px rgba(214,69,65,.15)" }} />
      <span>
        <b style={{ fontWeight: 600, color: on ? "#23803F" : "#B8322E" }}>{on ? "已发送 Sent" : "未发送 Not sent"}</b>
        {on && <><br /><span style={{ fontSize: 12, color: "#6A645B" }}>{fmt(sent.at)}</span></>}
      </span>
    </div>
  );
}

function OrderRow({ o }) {
  const prev = o.shipment || {};
  const [sent, setSent] = useState(prev.emailedAt ? { at: prev.emailedAt, to: prev.emailedTo } : null);
  return (
    <tr style={{ background: o.status === "paid" ? (sent ? "rgba(46,158,79,.05)" : "transparent") : "transparent" }}>
      <td style={td}>{fmt(o.createdAt)}</td>
      <td style={td}>{o.orderId}<br /><span style={{ color: "#8C857A" }}>{o.transactionId || o.paymentChannel}</span></td>
      <td style={{ ...td, color: COLOR[o.status] }}>{LABEL[o.status] || o.status}</td>
      <td style={td}><EmailStatus o={o} sent={sent} /></td>
      <td style={td}>RM {o.amount}</td>
      <td style={td}>{(o.lines || []).map((l) => <div key={l.id}>{l.name} × {l.qty}</div>)}</td>
      <td style={td}>{o.customer?.name}<br />{o.customer?.phone}<br />{o.customer?.email}</td>
      <td style={td}>{o.customer?.address}<br />{o.customer?.postcode} {o.customer?.city}<br />{o.customer?.state}</td>
      <td style={td}>{o.customer?.note}</td>
      <td style={td}>{o.status === "paid" ? <ShipForm o={o} sent={sent} setSent={setSent} /> : <span style={{ color: "#8C857A" }}>—</span>}</td>
    </tr>
  );
}

export default function Orders({ orders, storageKind, mode }) {
  return (
    <div style={{ fontFamily: "'Noto Serif SC', serif", color: "#34302B", padding: "40px clamp(16px,4vw,48px)", background: "#F6F2EB", minHeight: "100vh" }}>
      <Head><title>订单 · Kata Zen</title><meta name="robots" content="noindex" /></Head>
      <h1 style={{ fontFamily: "'Noto Serif SC', serif", fontWeight: 300, letterSpacing: "0.14em", margin: 0 }}>订单</h1>
      <p style={{ fontSize: 12, color: "#6A645B" }}>DOKU：{mode === "live" ? "正式" : "测试 sandbox"} · 存储：{storageKind} · 共 {orders.length} 笔</p>
      <p style={{ fontSize: 13, margin: "0 0 14px", display: "flex", gap: 18 }}>
        <span><span style={{ ...dot, background: "#2E9E4F" }} /> 已发送 Sent：{orders.filter((o) => o.status === "paid" && o.shipment && o.shipment.emailedAt).length}</span>
        <span><span style={{ ...dot, background: "#D64541" }} /> 未发送 Not sent：{orders.filter((o) => o.status === "paid" && !(o.shipment && o.shipment.emailedAt)).length}</span>
      </p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13, minWidth: 1280 }}>
          <thead><tr>{["时间", "订单编号", "状态", "Delivery Email", "金额", "产品", "客户", "地址", "备注", "发货 Shipping"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
          <tbody>
            {orders.map((o) => <OrderRow key={o.orderId} o={o} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
const th = { textAlign: "left", fontWeight: 400, color: "#6A645B", borderBottom: "1px solid #34302B", padding: "10px 12px", whiteSpace: "nowrap" };
const td = { verticalAlign: "top", borderBottom: "1px solid #E6DED2", padding: "12px", lineHeight: 1.7 };
const inp = { font: "inherit", fontSize: 13, padding: "6px 8px", border: "1px solid #D9D0C2", background: "#fff", color: "#34302B", borderRadius: 2 };
const dot = { display: "inline-block", width: 10, height: 10, borderRadius: "50%", marginRight: 4, verticalAlign: "-1px" };
const btn = { font: "inherit", fontSize: 13, padding: "8px 12px", border: 0, background: "#34302B", color: "#F6F2EB", cursor: "pointer", letterSpacing: ".08em" };
