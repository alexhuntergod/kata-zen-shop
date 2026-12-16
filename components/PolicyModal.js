import { useEffect, useRef } from "react";
import { C, serif } from "./Shell";

// 结账页的政策弹窗（居中卡片）。点 ✕、底部按钮、暗色背景或按 Esc 关闭。
export default function PolicyModal({ p, onClose }) {
  const closeRef = useRef(null);
  const bodyRef = useRef(null);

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

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(36,33,29,0.48)", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(16px,4vw,40px)", animation: "kzpmFade .2s ease" }}
    >
      <style>{`@keyframes kzpmFade{from{opacity:0}to{opacity:1}}@keyframes kzpmRise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kzpm-title"
        onClick={(e) => e.stopPropagation()}
        style={{ width: "100%", maxWidth: 600, maxHeight: "min(720px, 100%)", background: C.bg, boxShadow: "0 24px 60px rgba(30,26,22,0.28)", display: "flex", flexDirection: "column", fontFamily: serif, color: C.ink, animation: "kzpmRise .25s ease" }}
      >
        <div style={{ position: "relative", padding: "clamp(22px,4vw,32px) clamp(20px,5vw,40px) 20px", paddingRight: 72, borderBottom: `1px solid ${C.line}` }}>
          <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>{p.en.toUpperCase()}</p>
          <h2 id="kzpm-title" style={{ margin: "10px 0 0", fontFamily: serif, fontWeight: 300, fontSize: "clamp(21px,4vw,26px)", letterSpacing: "0.14em" }}>{p.title}</h2>
          {p.updated && <p style={{ margin: "8px 0 0", fontSize: 12, color: C.mute }}>最后更新：{p.updated}</p>}
          <button
            ref={closeRef}
            type="button"
            aria-label="关闭"
            onClick={onClose}
            style={{ position: "absolute", top: 18, right: 18, width: 44, height: 44, border: `1px solid ${C.line}`, borderRadius: "50%", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 }}
          >
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.ink} strokeWidth="1.3"><path d="M1 1l12 12M13 1L1 13" /></svg>
          </button>
        </div>

        <div ref={bodyRef} data-lenis-prevent="" style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "24px clamp(20px,5vw,40px) 8px", fontSize: 14, lineHeight: 2 }}>
          {p.sections.length === 0 ? (
            <p style={{ margin: "0 0 16px", color: C.mute }}>本页内容即将更新。如有任何疑问，欢迎通过 WhatsApp 联系我们。</p>
          ) : (
            p.sections.map((s, i) => (
              <section key={i} style={{ marginBottom: 20 }}>
                {s.h && <h3 style={{ margin: "0 0 6px", fontFamily: serif, fontWeight: 400, fontSize: 16, letterSpacing: "0.06em" }}>{s.h}</h3>}
                {(s.p || []).map((t, j) => <p key={j} style={{ margin: "0 0 10px" }}>{t}</p>)}
                {s.list && <ul style={{ margin: "0 0 10px", paddingLeft: "1.3em" }}>{s.list.map((t, j) => <li key={j} style={{ marginBottom: 4 }}>{t}</li>)}</ul>}
              </section>
            ))
          )}
        </div>

        <div style={{ padding: "16px clamp(20px,5vw,40px) clamp(18px,3vw,26px)", borderTop: `1px solid ${C.line}`, display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onClose}
            style={{ height: 48, padding: "0 32px", width: "auto", minWidth: "min(100%, 220px)", background: C.ink, color: C.bg, border: "none", fontFamily: serif, fontSize: 13, letterSpacing: "0.24em", cursor: "pointer" }}
          >
            我已阅读，返回结账
          </button>
        </div>
      </div>
    </div>
  );
}
