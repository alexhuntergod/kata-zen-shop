import { useRouter } from "next/router";
import { ENGLISH_LIVE, usePreview } from "../lib/preview";

// 「中文 / EN」切换。英文版公开前，只在预览模式里出现。
// 在 Plasmic 里叫「语言切换（中文 / EN）」，可以拖进页首任何位置。
export function LangSwitch({ className, color = "#34302B", muted = "#8A8378", fontSize = 12 }) {
  const router = useRouter();
  const preview = usePreview();
  if (!ENGLISH_LIVE && !preview) return null;
  const cur = router.locale === "en" ? "en" : "zh";
  const go = (loc) => (e) => {
    e.preventDefault();
    if (loc === cur) return;
    router.push(router.asPath, router.asPath, { locale: loc, scroll: false });
  };
  const item = (loc, label, lang) => (
    <a
      href={(loc === "en" ? "/en" : "") + (router.asPath === "/" && loc === "en" ? "" : router.asPath)}
      onClick={go(loc)}
      lang={lang}
      aria-current={loc === cur ? "true" : undefined}
      style={{ color: loc === cur ? color : muted, textDecoration: loc === cur ? "underline" : "none", textUnderlineOffset: 5, padding: "10px 4px", cursor: loc === cur ? "default" : "pointer" }}
    >
      {label}
    </a>
  );
  return (
    <span className={className} role="group" aria-label="Language / 语言" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize, letterSpacing: "0.16em", whiteSpace: "nowrap" }}>
      {item("zh", "中文", "zh")}
      <span aria-hidden="true" style={{ color: muted }}>/</span>
      {item("en", "EN", "en")}
    </span>
  );
}
export default LangSwitch;
