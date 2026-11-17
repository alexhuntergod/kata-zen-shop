import { useEffect } from "react";

// 产品图库：点下面的小图 → 它换到上面的大图位置，原本的大图换到小图位置。
// 自动认得 Plasmic 设计里「一张大图 + 下面一排小图」的结构，不用在 Plasmic 另外设定。
// 还没放照片的格子（例如 [使用情境]）不会有反应。

// 只在产品页和配套页启用
const PAGES = ["/product", "/pre-shampoo", "/hair-tonic", "/hair-oil", "/hair-emulsion", "/bundle", "/basic-duo"];
const onGalleryPage = () => PAGES.includes(window.location.pathname.replace(/\/$/, "") || "/");

function imgIn(el) {
  return el && el.querySelector && el.querySelector("img");
}

// 从被点的元素往上找：哪一格是小图、上面的大图在哪里
function findGallery(target) {
  let cell = target;
  for (let i = 0; i < 5 && cell && cell.parentElement; i++) {
    const row = cell.parentElement;
    const kids = Array.from(row.children);
    const main = row.previousElementSibling;
    if (kids.length >= 2 && kids.length <= 6 && main && imgIn(main) && imgIn(cell)) {
      const mw = main.getBoundingClientRect().width;
      const cw = cell.getBoundingClientRect().width;
      const rw = row.getBoundingClientRect().width;
      // 大图要明显比小图大，而且和小图那一排一样宽（同一栏），才算是图库
      if (mw > cw * 1.6 && Math.abs(mw - rw) < mw * 0.2) return { cell, main };
    }
    cell = row;
  }
  return null;
}

function swap(a, b) {
  ["src", "srcset", "sizes", "alt"].forEach((attr) => {
    const va = a.getAttribute(attr), vb = b.getAttribute(attr);
    if (vb == null) a.removeAttribute(attr); else a.setAttribute(attr, vb);
    if (va == null) b.removeAttribute(attr); else b.setAttribute(attr, va);
  });
}

export default function Gallery() {
  useEffect(() => {
    const style = document.createElement("style");
    style.id = "kz-gallery";
    style.textContent = "[data-kz-thumb]{cursor:pointer;transition:opacity .25s}[data-kz-thumb]:hover{opacity:.82}[data-kz-main] img{transition:opacity .25s}";
    document.head.appendChild(style);

    // 给可以点的小图加上手指游标
    const mark = () => {
      if (!onGalleryPage()) return;
      document.querySelectorAll("img").forEach((im) => {
        if (im.closest("[role=dialog]") || im.closest("[data-kz-thumb]")) return;
        const g = findGallery(im);
        if (g) { g.cell.setAttribute("data-kz-thumb", ""); g.main.setAttribute("data-kz-main", ""); }
      });
    };

    const onClick = (e) => {
      if (e.button !== 0 || !onGalleryPage()) return;
      const t = e.target;
      if (!t.closest || t.closest("a,button,[role=dialog]")) return;
      const g = findGallery(t);
      if (!g) return;
      const small = imgIn(g.cell), big = imgIn(g.main);
      if (!small || !big) return;
      big.style.opacity = "0";
      setTimeout(() => { swap(big, small); big.style.opacity = ""; }, 180);
    };

    mark();
    const t1 = setTimeout(mark, 1200);
    const mo = new MutationObserver(() => { clearTimeout(mo._t); mo._t = setTimeout(mark, 200); });
    mo.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", onClick);
    return () => { clearTimeout(t1); mo.disconnect(); document.removeEventListener("click", onClick); style.remove(); };
  }, []);
  return null;
}
