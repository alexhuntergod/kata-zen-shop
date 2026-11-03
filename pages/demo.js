// 购物车测试页：不需要 Plasmic 也能测试加入购物袋、结账流程
import Shell, { C, serif } from "../components/Shell";
import { PRODUCTS, formatRM } from "../lib/catalog";

export default function Demo() {
  return (
    <Shell>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px clamp(20px,5vw,56px)", display: "flex", flexWrap: "wrap", gap: 40 }}>
        {Object.values(PRODUCTS).map((p) => (
          <div key={p.id} style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ height: 320, background: C.card }} />
            <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>{p.nameEn.toUpperCase()}</p>
            <h2 style={{ margin: 0, fontFamily: serif, fontWeight: 300, fontSize: 24, letterSpacing: "0.14em" }}>{p.name}</h2>
            <p style={{ margin: 0, fontSize: 13 }}>{formatRM(p.price)}</p>
            {/* 跟 Plasmic 里的按钮一样，只靠 data-cart-add 属性 */}
            <a href="#" data-cart-add={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 52, background: C.ink, color: C.bg, textDecoration: "none", fontSize: 13, letterSpacing: "0.3em" }}>加入购物袋</a>
          </div>
        ))}
      </div>
    </Shell>
  );
}
