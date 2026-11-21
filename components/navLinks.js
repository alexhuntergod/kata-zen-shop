import { useEffect } from "react";
import Router from "next/router";

// Plasmic 设计里还没设定网址（href="#" 或 "/#"）的菜单文字 → 对应页面
// 以后在 Plasmic 里直接给链接设了页面，就会以 Plasmic 的为准，这里不会覆盖。
export const NAV_LINKS = {
  "KATA ZEN": "/",
  "产品": "/products",
  "配套": "/bundle",
  "成分": "/ingredients",
  "关于": "/about",
  "认识产品": "/products",
  "了解洗发露": "/hairshampoo",
  "认识配套": "/bundle",
  "了解头皮精华水": "/hair-tonic",
};

// 每个产品页的网址（按产品中文名）。「查看产品」按钮会按所在段落的标题自动连到对应产品页。
export const PRODUCT_PAGES = {
  "洗发露": "/hairshampoo",
  "洗前头皮精华": "/pre-shampoo",
  "头皮精华水": "/hair-tonic",
  "精华油": "/hair-oil",
  "护发乳": "/hair-emulsion",
};

function productLinkFor(a) {
  var el = a;
  for (var i = 0; i < 6 && el; i++) {
    el = el.parentElement;
    var h = el && el.querySelector("h1,h2");
    if (h) return PRODUCT_PAGES[(h.textContent || "").trim()] || null;
  }
  return null;
}

// 空链接：""、"#"、"/#"，或 Plasmic 换页后变成的 "/当前页#"
const isEmpty = (h) => h == null || h === "" || /^[^#]*#$/.test(h);
const targetOf = (a) => {
  const txt = (a.textContent || "").replace(/\s+/g, " ").trim();
  if (txt === "查看产品") return productLinkFor(a);
  return NAV_LINKS[txt];
};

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
