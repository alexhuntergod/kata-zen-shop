// senangPay 付款后把客户带回这里（Return URL）
import Head from "next/head";
import { useEffect } from "react";
import Shell, { C, serif } from "../../components/Shell";
import { useCart } from "../../components/cart";
import { getConfig, verifyResponse, readableMsg } from "../../lib/senangpay";
import { updateOrder, statusFromId } from "../../lib/orders";

export async function getServerSideProps({ query }) {
  const cfg = getConfig();
  const params = { status_id: query.status_id, order_id: query.order_id, transaction_id: query.transaction_id, msg: query.msg, hash: query.hash };
  const valid = cfg.ready && verifyResponse(cfg.secretKey, params);
  let status = "invalid";
  if (valid) {
    status = statusFromId(params.status_id);
    try {
      await updateOrder(String(params.order_id), { status, transactionId: String(params.transaction_id || ""), message: readableMsg(params.msg), via: "return" });
    } catch (e) { console.error("[return] update failed", e); }
  }
  return { props: { status, orderId: valid ? String(params.order_id) : null, message: valid ? readableMsg(params.msg) : "" } };
}

const COPY = {
  paid: ["THANK YOU", "付款成功", "谢谢你。我们会尽快为你包装寄出，订单确认会寄到你的电邮。"],
  pending: ["PROCESSING", "付款处理中", "银行还在确认这笔付款。确认后我们会通知你，不需要重复付款。"],
  failed: ["PAYMENT FAILED", "付款没有成功", "这次付款没有完成，购物袋里的东西还在，可以再试一次。"],
  invalid: ["ERROR", "无法确认付款结果", "我们没办法验证这次付款资料。如果已经扣款，请 WhatsApp 我们，附上订单编号。"],
};

export default function PaymentReturn({ status, orderId, message }) {
  const { clear, ready } = useCart();
  useEffect(() => { if (ready && (status === "paid" || status === "pending")) clear(); }, [ready, status, clear]);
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
        {message && status !== "paid" && <p style={{ margin: 0, fontSize: 12, color: C.mute }}>{message}</p>}
        <a href={status === "failed" ? "/pay" : "/"} style={{ marginTop: 20, fontSize: 13, letterSpacing: "0.24em", color: C.ink, borderBottom: `1px solid ${C.line2}`, paddingBottom: 8, textDecoration: "none" }}>
          {status === "failed" ? "再试一次" : "回到首页"}
        </a>
      </div>
    </Shell>
  );
}
