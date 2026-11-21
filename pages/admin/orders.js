import Head from "next/head";
import { listOrders, storageKind } from "../../lib/orders";
import { formatRM } from "../../lib/catalog";
import { getConfig } from "../../lib/doku";

export async function getServerSideProps() {
  const orders = await listOrders(200);
  return { props: { orders, storageKind, mode: getConfig().mode } };
}

const LABEL = { paid: "已付款", pending: "处理中", failed: "失败", awaiting_payment: "未付款" };
const COLOR = { paid: "#4E6B4A", pending: "#8A6D3B", failed: "#9A4A3A", awaiting_payment: "#8C857A" };

export default function Orders({ orders, storageKind, mode }) {
  return (
    <div style={{ fontFamily: "'Noto Serif SC', serif", color: "#34302B", padding: "40px clamp(16px,4vw,48px)", background: "#F6F2EB", minHeight: "100vh" }}>
      <Head><title>订单 · Kata Zen</title><meta name="robots" content="noindex" /></Head>
      <h1 style={{ fontFamily: "'Noto Serif SC', serif", fontWeight: 300, letterSpacing: "0.14em", margin: 0 }}>订单</h1>
      <p style={{ fontSize: 12, color: "#6A645B" }}>DOKU：{mode === "live" ? "正式" : "测试 sandbox"} · 存储：{storageKind} · 共 {orders.length} 笔</p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 13, minWidth: 900 }}>
          <thead><tr>{["时间", "订单编号", "状态", "金额", "产品", "客户", "地址", "备注"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.orderId}>
                <td style={td}>{new Date(o.createdAt).toLocaleString("zh-MY", { timeZone: "Asia/Kuala_Lumpur" })}</td>
                <td style={td}>{o.orderId}<br /><span style={{ color: "#8C857A" }}>{o.transactionId || o.paymentChannel}</span></td>
                <td style={{ ...td, color: COLOR[o.status] }}>{LABEL[o.status] || o.status}</td>
                <td style={td}>RM {o.amount}</td>
                <td style={td}>{(o.lines || []).map((l) => <div key={l.id}>{l.name} × {l.qty}</div>)}</td>
                <td style={td}>{o.customer?.name}<br />{o.customer?.phone}<br />{o.customer?.email}</td>
                <td style={td}>{o.customer?.address}<br />{o.customer?.postcode} {o.customer?.city}<br />{o.customer?.state}</td>
                <td style={td}>{o.customer?.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
const th = { textAlign: "left", fontWeight: 400, color: "#6A645B", borderBottom: "1px solid #34302B", padding: "10px 12px", whiteSpace: "nowrap" };
const td = { verticalAlign: "top", borderBottom: "1px solid #E6DED2", padding: "12px", lineHeight: 1.7 };
