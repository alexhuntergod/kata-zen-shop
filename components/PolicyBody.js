import { C, serif } from "./Shell";

// 政策页面与结账弹窗共用：语言切换 + 政策内容
export function LangSwitch({ langs, lang, onChange, label }) {
  if (!langs || langs.length < 2) return null;
  return (
    <div role="group" aria-label={label} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4, marginLeft: -10 }}>
      {langs.map((l, i) => {
        const on = l.k === lang;
        return (
          <span key={l.k} style={{ display: "inline-flex", alignItems: "center" }}>
            {i > 0 && <span aria-hidden="true" style={{ color: C.line2, fontSize: 11 }}>·</span>}
            <button
              type="button"
              lang={l.html}
              aria-pressed={on}
              onClick={() => onChange(l.k)}
              style={{
                minHeight: 36, padding: "0 10px", border: "none", background: "transparent", cursor: on ? "default" : "pointer",
                fontFamily: serif, fontSize: 12, letterSpacing: "0.16em", color: on ? C.ink : C.mute,
                textDecoration: on ? "underline" : "none", textUnderlineOffset: 5, textDecorationColor: C.line2,
              }}
            >
              {l.label}
            </button>
          </span>
        );
      })}
    </div>
  );
}

export function PolicySections({ pol, size = 15, h = 18, gap = 32 }) {
  if (!pol.sections || pol.sections.length === 0) {
    return <p style={{ margin: 0, color: C.mute }}>{pol.ui.empty}</p>;
  }
  return pol.sections.map((s, i) => (
    <section key={i} style={{ marginBottom: gap }}>
      {s.h && <h2 style={{ margin: "0 0 8px", fontFamily: serif, fontWeight: 400, fontSize: h, letterSpacing: pol.lang === "zh" ? "0.08em" : "0.02em" }}>{s.h}</h2>}
      {(s.p || []).map((t, j) => <p key={j} style={{ margin: "0 0 10px", fontSize: size }}>{t}</p>)}
      {s.list && <ul style={{ margin: "0 0 10px", paddingLeft: "1.3em", fontSize: size }}>{s.list.map((t, j) => <li key={j} style={{ marginBottom: 4 }}>{t}</li>)}</ul>}
    </section>
  ));
}
