import { useEffect } from "react";
import Router from "next/router";

// Plasmic 设计里还没设定网址（href="#" 或 "/#"）的菜单文字 → 对应页面
// 以后在 Plasmic 里直接给链接设了页面，就会以 Plasmic 的为准，这里不会覆盖。
export const NAV_LINKS = {
  "KATA ZEN": "/",
  "产品": "/product",
  "配套": "/bundle",
  "成分": "/ingredients",
  "关于": "/about",
  "认识产品": "/product",
  "了解洗发露": "/product",
  "认识配套": "/bundle",
};

// 空链接：""、"#"、"/#"，或 Plasmic 换页后变成的 "/当前页#"
const isEmpty = (h) => h == null || h === "" || /^(\/[^#?]*)?#$/.test(h);
const targetOf = (a) => NAV_LINKS[(a.textContent || "").replace(/\s+/g, " ").trim()];

export default function NavLinks() {
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll("a").forEach((a) => {
        const to = targetOf(a);
        if (to && (isEmpty(a.getAttribute("href")) || a.dataset.kzNav)) {
          if (a.getAttribute("href") !== to) a.setAttribute("href", to);
          a.dataset.kzNav = to;
        }
      });
    };
    const onClick = (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest("a[data-kz-nav]");
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      Router.push(a.dataset.kzNav);
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
    document.addEventListener("click", onClick, true);
    return () => { mo.disconnect(); document.removeEventListener("click", onClick, true); };
  }, []);
  return null;
}
