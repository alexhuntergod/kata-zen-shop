import { useEffect, useRef, useState } from "react";
import { C, serif } from "./Shell";
import { policyId, getPolicy, policyLangs } from "../lib/policies";
import { LangSwitch, PolicySections } from "./PolicyBody";

// 结账页的政策弹窗（居中卡片）。点 ✕、底部按钮、暗色背景或按 Esc 关闭。
export default function PolicyModal({ p, onClose }) {
  const closeRef = useRef(null);
  const bodyRef = useRef(null);
  const [lang, setLang] = useState("zh"); // 记住顾客上次选的语言

  useEffect(() => {
    if (!p) return;
    const lenis = typeof window !== "undefined" ? window.__lenis : null;
    if (lenis && lenis.stop) lenis.stop();
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    const prevFocus = document.activeElement;
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    closeRef.current && closeRef.current.focus({ preventScroll: true });
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      if (lenis && lenis.start) lenis.start();
      if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
    };
  }, [p, onClose]);

  if (!p) return null;
  const id = policyId(p);
  const pol = getPolicy(id, lang);
  const langs = policyLangs(id);
  const pick = (k) => { setLang(k); if (bodyRef.current) bodyRef.current.scrollTop = 0; };

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(36,33,29,0.48)", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(16px,4vw,40px)", animation: "kzpmFade .2s ease" }}
    >
      <style>{`@keyframes kzpmFade{from{opacity:0}to{opacity:1}}@keyframes kzpmRise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>
      <div
        role="dialog"
        lang={pol.html}
        aria-modal="true"
        aria-labelledby="kzpm-title"
        onClick={(e) => e.stopPropagation()}
        style={{ width: "100%", maxWidth: 600, maxHeight: "min(720px, 100%)", background: C.bg, boxShadow: "0 24px 60px rgba(30,26,22,0.28)", display: "flex", flexDirection: "column", fontFamily: serif, color: C.ink, animation: "kzpmRise .25s ease" }}
      >
        <div style={{ position: "relative", padding: "clamp(22px,4vw,32px) clamp(20px,5vw,40px) 20px", paddingRight: 72, borderBottom: `1px solid ${C.line}` }}>
          <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>{pol.label}</p>
          <h2 id="kzpm-title" style={{ margin: "10px 0 0", fontFamily: serif, fontWeight: 300, fontSize: "clamp(21px,4vw,26px)", letterSpacing: pol.lang === "zh" ? "0.14em" : "0.04em" }}>{pol.title}</h2>
          {pol.updated && <p style={{ margin: "8px 0 0", fontSize: 12, color: C.mute }}>{pol.ui.updated}{pol.updated}</p>}
          <div style={{ marginTop: 10 }}><LangSwitch langs={langs} lang={pol.lang} onChange={pick} label={pol.ui.lang} /></div>
          <button
            ref={closeRef}
            type="button"
            aria-label={pol.ui.close}
            onClick={onClose}
            style={{ position: "absolute", top: 18, right: 18, width: 44, height: 44, border: `1px solid ${C.line}`, borderRadius: "50%", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 }}
          >
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.ink} strokeWidth="1.3"><path d="M1 1l12 12M13 1L1 13" /></svg>
          </button>
        </div>

        <div ref={bodyRef} data-lenis-prevent="" style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "24px clamp(20px,5vw,40px) 8px", lineHeight: 2 }}>
          <PolicySections pol={pol} size={14} h={16} gap={20} />
        </div>

        <div style={{ padding: "16px clamp(20px,5vw,40px) clamp(18px,3vw,26px)", borderTop: `1px solid ${C.line}`, display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onClose}
            style={{ height: 48, padding: "0 32px", width: "auto", minWidth: "min(100%, 220px)", background: C.ink, color: C.bg, border: "none", fontFamily: serif, fontSize: 13, letterSpacing: "0.24em", cursor: "pointer" }}
          >
            {pol.ui.back}
          </button>
        </div>
      </div>
    </div>
  );
}
