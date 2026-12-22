import { useEffect } from "react";

// 右下角常驻的 WhatsApp 按钮（每一页都会出现）
// 要改号码或预设讯息：改 WA_NUMBER / WA_TEXT。要改颜色：改 .kz-wa 里的 background（底色）和 color（图标颜色）。
export const WA_NUMBER = "601128579738";
export const WA_TEXT = "哈喽，我对你的产品有兴趣";
export const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;

// Plasmic 页面页脚里的「WhatsApp 咨询」是各页自己的 Embed HTML，可能还是旧链接。
// 这里统一把旧链接换成 WA_LINK，以后换号码只需改上面一处。
const OLD_WA = /^https?:\/\/(wa\.link\/pn37nz|(api\.whatsapp\.com\/send\?phone=|wa\.me\/)60125197749)/;

export default function WhatsAppButton() {
  useEffect(() => {
    const fix = () => document.querySelectorAll("a[href]").forEach((a) => {
      if (OLD_WA.test(a.getAttribute("href"))) a.setAttribute("href", WA_LINK);
    });
    fix();
    const mo = new MutationObserver(fix);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return (
    <>
      <a className="kz-wa" href={WA_LINK} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp 咨询">
        <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" fill="currentColor">
          <path d="M16.004 3C8.832 3 3 8.83 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.7A12.95 12.95 0 0 0 16.004 29C23.17 29 29 23.17 29 16S23.17 3 16.004 3Zm0 23.64c-2.02 0-4-.54-5.72-1.57l-.41-.24-3.97 1.01 1.06-3.86-.27-.42A10.6 10.6 0 0 1 5.36 16c0-5.87 4.78-10.64 10.65-10.64 5.86 0 10.63 4.77 10.63 10.64 0 5.87-4.77 10.64-10.64 10.64Zm5.84-7.97c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.14 3.09 1.3 3.3c.16.21 2.25 3.43 5.45 4.81.76.33 1.35.52 1.81.67.76.24 1.46.21 2 .13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
        </svg>
      </a>
      <style jsx global>{`
        .kz-wa {
          position: fixed; right: 28px; bottom: 28px; z-index: 50;
          width: 58px; height: 58px; border-radius: 4px;
          display: flex; align-items: center; justify-content: center;
          background: #34302B; color: #F6F2EB;
          box-shadow: 0 6px 20px rgba(52, 48, 43, 0.28);
          transition: background .25s ease, transform .25s ease;
        }
        .kz-wa:hover { background: #1F1C19; transform: translateY(-2px); }
        /* 手机：放高一点，避开首页底部的「选购产品 / 购物袋」栏 */
        @media (max-width: 700px) {
          .kz-wa { right: 16px; bottom: calc(80px + env(safe-area-inset-bottom)); width: 52px; height: 52px; }
          .kz-wa svg { width: 26px; height: 26px; }
        }
      `}</style>
    </>
  );
}
