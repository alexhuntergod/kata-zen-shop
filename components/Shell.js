// 结账页、付款结果页用的简单页首页尾（风格跟 Plasmic 设计一致）
import { useCart, btnReset } from "./cart";
export const C = { bg: "#F6F2EB", ink: "#34302B", mute: "#6A645B", line: "#E6DED2", line2: "#A99E8E", panel: "#F1ECE4", card: "#ECE5DA" };
export const serif = "'Noto Serif SC', serif";

export default function Shell({ children }) {
  const { count, setOpen } = useCart();
  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.ink, fontFamily: "'Noto Sans SC', sans-serif", fontWeight: 300, letterSpacing: "0.04em", display: "flex", flexDirection: "column" }}>
      <header style={{ padding: "28px clamp(20px,5vw,56px)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <a href="/" style={{ fontSize: 13, letterSpacing: "0.18em", color: C.ink, textDecoration: "none" }}><span style={{ whiteSpace: "nowrap" }}>← 返回</span></a>
        <a href="/" style={{ fontFamily: serif, fontSize: "clamp(16px, 4.2vw, 22px)", letterSpacing: "clamp(0.24em, 1.2vw, 0.56em)", color: C.ink, textDecoration: "none", whiteSpace: "nowrap" }}>KATA ZEN</a>
        <button onClick={() => setOpen(true)} style={btnReset({ fontSize: 13, letterSpacing: "0.18em", whiteSpace: "nowrap" })}>购物袋 ({count})</button>
      </header>
      <main style={{ flex: 1 }}>{children}</main>
      <footer style={{ borderTop: `1px solid ${C.line}`, marginTop: 120, padding: "64px 24px 48px", textAlign: "center" }}>
        <p style={{ margin: 0, fontFamily: serif, fontSize: 18, letterSpacing: "0.56em" }}>KATA ZEN</p>
        <p style={{ margin: "24px 0 0", fontSize: 11, letterSpacing: "0.16em", color: C.mute }}>FPX · Visa · Mastercard · Touch 'n Go eWallet · GrabPay · Boost · © Kata Zen · 马来西亚</p>
      </footer>
    </div>
  );
}
