// 结账页、付款结果页用的简单页首页尾（风格跟 Plasmic 设计一致）
import { useCart, btnReset } from "./cart";
export const C = { bg: "#F6F2EB", ink: "#34302B", mute: "#6A645B", line: "#E6DED2", line2: "#A99E8E", panel: "#F1ECE4", card: "#ECE5DA" };
export const serif = "'Noto Serif SC', serif";
const LOGO = "https://img.plasmic.app/img-optimizer/v1/img?src=https%3A%2F%2Fimg.plasmic.app%2Fimg-optimizer%2Fv1%2Fimg%2Fa113e8c8f34c91589815c41b61c66c60.png&w=400&q=80";

export default function Shell({ children }) {
  const { count, setOpen } = useCart();
  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.ink, fontFamily: "'Noto Serif SC', serif", fontWeight: 300, letterSpacing: "0.04em", display: "flex", flexDirection: "column" }}>
      {/* 页首（方案 B）：深色公告栏；标志在左、导航居中、购物袋在右 */}
      <p style={{ margin: 0, padding: "12px 20px", textAlign: "center", fontSize: 12, letterSpacing: "0.24em", lineHeight: 1.7, color: C.bg, background: C.ink }}>西马及东马运费 <s style={{ opacity: 0.65 }}>RM12</s> 免运费 · 部分东马偏远地区除外</p>
      <header className="kz-shell-h" style={{ width: "100%", maxWidth: 1360, margin: "0 auto", padding: "22px clamp(20px,4vw,48px)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32 }}>
        <a href="/" style={{ display: "block", lineHeight: 0, flex: "1 1 auto", order: 1 }} aria-label="Kata Zen 首页"><img src={LOGO} alt="Kata Zen" style={{ height: 45, width: "auto" }} /></a>
        <nav className="kz-shell-nav" style={{ order: 2, flex: "1 1 auto", display: "flex", justifyContent: "center", gap: 32, fontSize: 14, letterSpacing: "0.2em" }}>
          <a href="/products" style={{ color: C.ink, textDecoration: "none" }}>产品</a>
          <a href="/ingredients" style={{ color: C.ink, textDecoration: "none" }}>成分</a>
          <a href="/about" style={{ color: C.ink, textDecoration: "none" }}>关于</a>
        </nav>
        <div style={{ order: 3, flex: "1 1 auto", display: "flex", justifyContent: "flex-end" }}>
          <button onClick={() => setOpen(true)} style={btnReset({ fontSize: 14, letterSpacing: "0.16em", whiteSpace: "nowrap" })}>购物袋 ({count})</button>
        </div>
      </header>
      <main style={{ flex: 1 }}>{children}</main>
      <footer style={{ borderTop: `1px solid ${C.line}`, marginTop: 120, padding: "64px 24px 48px", textAlign: "center" }}>
        <p style={{ margin: 0, fontFamily: serif, fontSize: 18, letterSpacing: "0.56em" }}>KATA ZEN</p>
        <p style={{ margin: "24px 0 0", fontSize: 11, letterSpacing: "0.16em", color: C.mute }}>FPX · Visa · Mastercard · Touch 'n Go eWallet · GrabPay · Boost · © Kata Zen · 马来西亚</p>
      </footer>
    </div>
  );
}
