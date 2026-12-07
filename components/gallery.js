import { useEffect } from "react";

// 产品图库：点下面的小图 → 它换到上面的大图位置，原本的大图换到小图位置。
// 自动认得 Plasmic 设计里「一张大图 + 下面一排小图」的结构，不用在 Plasmic 另外设定。
// 还没放照片的格子（例如 [使用情境]）不会有反应。

// 只在产品页和配套页启用
const PAGES = ["/product", "/pre-shampoo", "/hair-tonic", "/hair-oil", "/hair-emulsion", "/bundle", "/basic-duo", "/triple-preshampoo", "/protection-set"];
const onGalleryPage = () => PAGES.includes(window.location.pathname.replace(/\/$/, "") || "/");

function imgIn(el) {
  return el && el.querySelector && el.querySelector("img");
}

// 从被点的元素往上找：哪一格是小图、上面的大图在哪里
function findGallery(target) {
  let cell = target;
  for (let i = 0; i < 6 && cell && cell.parentElement; i++) {
    const row = cell.parentElement;
    const kids = Array.from(row.children);
    const main = row.previousElementSibling;
    if (kids.length >= 2 && kids.length <= 6 && main && imgIn(main) && imgIn(cell) && !cell.contains(main)) {
      const m = main.getBoundingClientRect(), c = cell.getBoundingClientRect();
      // 大图要明显比小图大（宽或高），才算是图库
      if (m.height > c.height * 1.6 || m.width > c.width * 1.6) return { cell, main };
    }
    cell = row;
  }
  return null;
}

// Plasmic 的一张图 = 一个外框，里面有「尺寸占位图」+ <picture>（<source> + <img>）
function parts(box) {
  const w = box.querySelector(".__wab_img-wrapper") || box;
  const pic = w.querySelector("picture");
  const imgs = Array.from(w.querySelectorAll("img"));
  const shown = pic ? pic.querySelector("img") : imgs[imgs.length - 1];
  const sizer = pic ? imgs.find((im) => !pic.contains(im)) : null;
  const sources = pic ? Array.from(pic.querySelectorAll("source")) : [];
  return { shown, sizer, sources };
}
const A = (el, k) => (el ? el.getAttribute(k) : null);
function read(p) {
  return {
    src: A(p.shown, "src"), srcset: A(p.shown, "srcset"), sizes: A(p.shown, "sizes"), alt: A(p.shown, "alt"),
    sources: p.sources.map((s) => A(s, "srcset")),
  };
}
function put(el, k, v) { if (!el) return; if (v == null) el.removeAttribute(k); else el.setAttribute(k, v); }
function write(p, d) {
  put(p.shown, "src", d.src); put(p.shown, "srcset", d.srcset); put(p.shown, "sizes", d.sizes); put(p.shown, "alt", d.alt);
  // 有 <source> 的话，要换成另一张图的版本，不然浏览器还是会显示旧图
  p.sources.forEach((s, i) => put(s, "srcset", d.sources.length ? d.sources[Math.min(i, d.sources.length - 1)] : (d.srcset || d.src)));
}
function swapBoxes(a, b) {
  const pa = parts(a), pb = parts(b);
  if (!pa.shown || !pb.shown) return;
  const da = read(pa), db = read(pb);
  write(pa, db); write(pb, da);
  // 大图位置：占满整栏，整张图完整显示（不裁切）
  const mw = a.querySelector(".__wab_img-wrapper") || a;
  mw.style.width = "100%";
  mw.style.maxWidth = "none";
  pa.shown.style.objectFit = "contain";
  // 小图格：保持格子大小。细长的产品去背图完整显示，接近方形的照片就填满格子
  const im = pb.shown;
  const fit = () => {
    const r = im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 1;
    im.style.objectFit = r < 0.7 || r > 1.45 ? "contain" : "cover";
  };
  im.addEventListener("load", fit, { once: true });
  setTimeout(fit, 400);
}

export default function Gallery() {
  useEffect(() => {
    const style = document.createElement("style");
    style.id = "kz-gallery";
    style.textContent = "[data-kz-thumb]{cursor:pointer;transition:opacity .25s}[data-kz-thumb]:hover{opacity:.82}";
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
      g.main.style.transition = "opacity .18s";
      g.main.style.opacity = "0";
      setTimeout(() => { swapBoxes(g.main, g.cell); g.main.style.opacity = ""; }, 180);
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
