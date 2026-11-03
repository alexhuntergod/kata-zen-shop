import { useEffect } from "react";

// Plasmic 设计里还没设定网址（href="#"）的菜单文字 → 对应页面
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

export default function NavLinks() {
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll("a").forEach((a) => {
        const href = a.getAttribute("href");
        if (href && href !== "#") return;
        const to = NAV_LINKS[(a.textContent || "").replace(/\s+/g, " ").trim()];
        if (to) a.setAttribute("href", to);
      });
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return null;
}
