import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Shell, { C, serif } from "./Shell";
import { POLICIES, getPolicy, policyLangs } from "../lib/policies";
import { LangSwitch, PolicySections } from "./PolicyBody";

// 政策页面的共用排版（服务条款、退款与退货、配送、隐私）。网址加 ?lang=en 或 ?lang=ms 可直接打开其他语言。
export default function PolicyPage({ id }) {
  const router = useRouter();
  const [lang, setLang] = useState("zh");
  useEffect(() => {
    if (!router.isReady) return;
    const q = router.query.lang;
    if (typeof q === "string") setLang(q);
  }, [router.isReady, router.query.lang]);

  const base = POLICIES[id];
  const pol = getPolicy(id, lang);
  const langs = policyLangs(id);
  const others = Object.entries(POLICIES).filter(([k]) => k !== id);

  function change(k) {
    setLang(k);
    router.replace({ pathname: router.pathname, query: k === "zh" ? {} : { lang: k } }, undefined, { shallow: true, scroll: false });
  }

  return (
    <Shell>
      <Head>
        <title>{`${base.title} · ${base.en}｜Kata Zen`}</title>
        <meta name="description" content={`Kata Zen ${base.title}（${base.en}）`} />
        <link rel="canonical" href={`https://katazenhq.com${base.path}`} />
      </Head>
      <article lang={pol.html} style={{ maxWidth: 760, margin: "0 auto", padding: "56px clamp(20px,5vw,40px) 0" }}>
        <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>{pol.label}</p>
        <h1 style={{ margin: "12px 0 0", fontFamily: serif, fontWeight: 300, fontSize: 32, letterSpacing: pol.lang === "zh" ? "0.14em" : "0.04em" }}>{pol.title}</h1>
        {pol.updated && <p style={{ margin: "14px 0 0", fontSize: 12, color: C.mute, letterSpacing: "0.1em" }}>{pol.ui.updated}{pol.updated}</p>}
        <div style={{ marginTop: 18 }}>
          <LangSwitch langs={langs} lang={pol.lang} onChange={change} label={pol.ui.lang} />
        </div>
        <div style={{ marginTop: 22, borderTop: `1px solid ${C.line}`, paddingTop: 32, lineHeight: 2, color: C.ink }}>
          <PolicySections pol={pol} />
        </div>
        <nav lang="zh" style={{ marginTop: 48, display: "flex", flexWrap: "wrap", gap: "12px 28px", fontSize: 13, letterSpacing: "0.12em" }}>
          {others.map(([k, o]) => (
            <a key={k} href={o.path} style={{ color: C.mute, textDecoration: "none", borderBottom: `1px solid ${C.line2}`, paddingBottom: 3 }}>{o.title}</a>
          ))}
        </nav>
      </article>
    </Shell>
  );
}
