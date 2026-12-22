import { useEffect } from "react";

// 在所有页面底部（footer.kzf）的「STORE」下面加上公司名称。
// 页脚是每个 Plasmic 页面里各自的 Embed HTML，所以统一在这里加，改名只需改这一行。
export const STORE_NAME = "YKL Multi Sdn Bhd (200901015531)";

export default function FooterStoreName() {
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll("footer.kzf .kzf-addr").forEach((addr) => {
        if (addr.querySelector(".kzf-store-name")) return;
        const label = addr.querySelector(".kzf-small");
        const el = document.createElement("span");
        el.className = "kzf-store-name";
        el.textContent = STORE_NAME;
        if (label && label.nextSibling) addr.insertBefore(el, label.nextSibling);
        else addr.prepend(el);
      });
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return null;
}
