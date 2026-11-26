// 付款测试页：/demo —— RM 10 测试商品，用来确认 DOKU 付款整个流程（不寄货、不收运费）
import Head from "next/head";
import Shell, { C, serif } from "../components/Shell";
import { PRODUCTS, formatRM } from "../lib/catalog";

export default function Demo() {
  const p = PRODUCTS.paytest;
  return (
    <Shell>
      <Head><title>付款测试 · Kata Zen</title><meta name="robots" content="noindex" /></Head>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "80px 24px", display: "flex", flexDirection: "column", gap: 16, textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>PAYMENT TEST</p>
        <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 300, fontSize: 28, letterSpacing: "0.14em" }}>{p.name}</h1>
        <p style={{ margin: 0, fontSize: 14, color: C.mute, lineHeight: 2 }}>测试付款流程用，不会寄出任何商品，不收运费。</p>
        <p style={{ margin: 0, fontFamily: serif, fontSize: 24 }}>{formatRM(p.price)}</p>
        {/* 跟 Plasmic 里的按钮一样，只靠 data-cart-add 属性 */}
        <a href="#" data-cart-add={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 52, background: C.ink, color: C.bg, textDecoration: "none", fontSize: 13, letterSpacing: "0.3em" }}>加入购物袋</a>
      </div>
    </Shell>
  );
}
