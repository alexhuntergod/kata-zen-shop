import Head from "next/head";
import Shell, { C, serif } from "./Shell";
import { POLICIES } from "../lib/policies";

// 政策页面的共用排版（服务条款、退款与退货、配送、隐私）
export default function PolicyPage({ id }) {
  const p = POLICIES[id];
  const others = Object.entries(POLICIES).filter(([k]) => k !== id);
  return (
    <Shell>
      <Head>
        <title>{`${p.title} · ${p.en}｜Kata Zen`}</title>
        <meta name="description" content={`Kata Zen ${p.title}（${p.en}）`} />
        <link rel="canonical" href={`https://katazenhq.com${p.path}`} />
      </Head>
      <article style={{ maxWidth: 760, margin: "0 auto", padding: "56px clamp(20px,5vw,40px) 0" }}>
        <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>{p.en.toUpperCase()}</p>
        <h1 style={{ margin: "12px 0 0", fontFamily: serif, fontWeight: 300, fontSize: 32, letterSpacing: "0.14em" }}>{p.title}</h1>
        {p.updated && <p style={{ margin: "14px 0 0", fontSize: 12, color: C.mute, letterSpacing: "0.1em" }}>最后更新：{p.updated}</p>}
        <div style={{ marginTop: 40, borderTop: `1px solid ${C.line}`, paddingTop: 32, fontSize: 15, lineHeight: 2, color: C.ink }}>
          {p.sections.length === 0 ? (
            <p style={{ margin: 0, color: C.mute }}>本页内容即将更新。如有任何疑问，欢迎通过 WhatsApp 联系我们。</p>
          ) : (
            p.sections.map((s, i) => (
              <section key={i} style={{ marginBottom: 32 }}>
                {s.h && <h2 style={{ margin: "0 0 10px", fontFamily: serif, fontWeight: 400, fontSize: 18, letterSpacing: "0.08em" }}>{s.h}</h2>}
                {(s.p || []).map((t, j) => <p key={j} style={{ margin: "0 0 12px" }}>{t}</p>)}
                {s.list && <ul style={{ margin: "0 0 12px", paddingLeft: "1.3em" }}>{s.list.map((t, j) => <li key={j} style={{ marginBottom: 6 }}>{t}</li>)}</ul>}
              </section>
            ))
          )}
        </div>
        <nav style={{ marginTop: 48, display: "flex", flexWrap: "wrap", gap: "12px 28px", fontSize: 13, letterSpacing: "0.12em" }}>
          {others.map(([k, o]) => (
            <a key={k} href={o.path} style={{ color: C.mute, textDecoration: "none", borderBottom: `1px solid ${C.line2}`, paddingBottom: 3 }}>{o.title}</a>
          ))}
        </nav>
      </article>
    </Shell>
  );
}
