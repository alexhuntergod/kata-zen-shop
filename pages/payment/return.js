// DOKU 付款后把客户带回这里（callback_url）：/payment/return?order=KZ-...
// 结果以服务器记录为准（由 DOKU 通知更新）；还没收到通知时，向 DOKU 查询一次。
import Head from "next/head";
import { useEffect } from "react";
import Shell, { C, serif } from "../../components/Shell";
import { useCart } from "../../components/cart";
import { getConfig, getCheckout, statusFrom } from "../../lib/doku";
import { getOrder, updateOrder } from "../../lib/orders";

export async function getServerSideProps({ query }) {
  const orderId = String(query.order || "").slice(0, 64);
  if (!/^KZ-[A-Z0-9-]+$/.test(orderId)) return { props: { status: "invalid", orderId: null } };
  let order = null;
  try { order = await getOrder(orderId); } catch (e) { console.error("[return] read failed", e); }
  if (!order) return { props: { status: "invalid", orderId: null } };
  let status = order.status === "awaiting_payment" ? "pending" : order.status;
  if (status !== "paid") {
    const cfg = getConfig();
    if (cfg.ready) {
      try {
        const doku = await getCheckout(cfg, orderId);
        if (doku) {
          const s = statusFrom(doku);
          if (s !== "pending" || order.status === "awaiting_payment") {
            await updateOrder(orderId, { status: s, via: "return-check" });
            status = s;
          }
        }
      } catch (e) { console.error("[return] status check failed", e); }
    }
  }
  return { props: { status, orderId } };
}

const COPY = {
  paid: ["THANK YOU", "付款成功", "谢谢你。我们会在 1–2 个工作天内为你包装寄出，发货后会把追踪编号寄到你的电邮。"],
  pending: ["PROCESSING", "付款处理中", "付款还在确认中。确认后我们会通知你，不需要重复付款。"],
  failed: ["PAYMENT FAILED", "付款没有成功", "这次付款没有完成，购物袋里的东西还在，可以再试一次。"],
  invalid: ["ERROR", "无法确认付款结果", "我们找不到这笔订单。如果已经扣款，请 WhatsApp 我们，附上订单编号。"],
};

export default function PaymentReturn({ status, orderId }) {
  const { clear, ready } = useCart();
  useEffect(() => { if (ready && status === "paid") clear(); }, [ready, status, clear]);
  const [en, zh, body] = COPY[status] || COPY.invalid;
  return (
    <Shell>
      <Head><title>{zh} · Kata Zen</title></Head>
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "120px 24px 0", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>{en}</p>
        <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 300, fontSize: 36, letterSpacing: "0.14em" }}>{zh}</h1>
        <div style={{ width: 1, height: 80, background: "#D6CCBC" }} />
        <p style={{ margin: 0, fontSize: 15, lineHeight: 2.1, color: C.mute }}>{body}</p>
        {orderId && <p style={{ margin: 0, fontSize: 12, letterSpacing: "0.2em", color: C.mute }}>订单编号 · {orderId}</p>}
        {status === "pending" && (
          <a href="" style={{ fontSize: 12, letterSpacing: "0.2em", color: C.mute }}>重新整理查看结果</a>
        )}
        <a href={status === "failed" ? "/pay" : "/"} style={{ marginTop: 20, fontSize: 13, letterSpacing: "0.24em", color: C.ink, borderBottom: `1px solid ${C.line2}`, paddingBottom: 8, textDecoration: "none" }}>
          {status === "failed" ? "再试一次" : "回到首页"}
        </a>
      </div>
    </Shell>
  );
}
