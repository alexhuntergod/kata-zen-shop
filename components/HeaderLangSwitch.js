import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import LangSwitch from "./LangSwitch";
import { ENGLISH_LIVE, usePreview } from "../lib/preview";

// 把「中文 / EN」切换自动放在页首购物袋按钮的右边（所有页面）。
// 英文版公开前（NEXT_PUBLIC_ENGLISH_SITE 不是 on），只有预览模式看得到。
const CART_TEXT = /^(购物袋|Bag|Cart)\s*\(\d*\)$/i;

export default function HeaderLangSwitch() {
  const preview = usePreview();
  const enabled = ENGLISH_LIVE || preview;
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    if (!enabled) return;
    const apply = () => {
      let added = false;
      document.querySelectorAll("a").forEach((a) => {
        if (a.closest("[role=dialog], footer")) return;
        if (!CART_TEXT.test((a.textContent || "").trim())) return;
        const next = a.nextElementSibling;
        if (next && next.classList.contains("kz-lang-slot")) return;
        const slot = document.createElement("span");
        slot.className = "kz-lang-slot";
        slot.style.cssText = "display:inline-flex;align-items:center;margin-left:18px;";
        a.insertAdjacentElement("afterend", slot);
        added = true;
      });
      if (added) setSlots(Array.from(document.querySelectorAll(".kz-lang-slot")));
      else setSlots((cur) => (cur.every((s) => s.isConnected) ? cur : Array.from(document.querySelectorAll(".kz-lang-slot"))));
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [enabled]);

  if (!enabled) return null;
  return slots.filter((s) => s.isConnected).map((s, i) => createPortal(<LangSwitch />, s, "kzls" + i));
}
