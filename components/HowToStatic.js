import { useEffect } from "react";

// 产品页 / 配套页「使用顺序」区块的图片保持静态：
// 去掉左右切换箭头，图片也不能点来换图。顶部的产品图库不受影响。
export default function HowToStatic() {
  useEffect(() => {
    let raf = 0;
    const mark = () => {
      raf = 0;
      const root = document.querySelector(".plasmic_page_wrapper > div > div");
      if (!root) return;
      const h = Array.from(root.querySelectorAll("h1,h2,h3,p")).find((e) => /^(HOW TO USE|.*使用顺序)$/.test((e.textContent || "").trim()));
      if (!h) return;
      let s = h;
      while (s.parentElement && s.parentElement !== root) s = s.parentElement;
      // 标题所在的区块 + 下一个区块（步骤图片在这里），但不包括页尾
      [s, s.nextElementSibling].forEach((el) => {
        if (el && !el.querySelector("footer") && !el.classList.contains("kz-howto")) el.classList.add("kz-howto");
      });
    };
    mark();
    const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(mark); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <style jsx global>{`
      .kz-howto .kz-arrow { display: none !important; }
      .kz-howto img, .kz-howto [data-kzv-thumb], .kz-howto [data-kzv-main] { pointer-events: none !important; cursor: default !important; }
    `}</style>
  );
}
