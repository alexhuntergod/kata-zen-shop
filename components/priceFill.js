import { useEffect } from "react";
import { PRODUCTS } from "../lib/catalog";

// Plasmic 里还写着「RM [价格]」的地方 → 自动填上 lib/catalog.js 的真实价钱，
// 让网页显示的价钱和结账收的价钱永远一致。
// 产品按「最近的标题」判断（产品页的 h1，或产品卡片的 h2）。
// 在 Plasmic 里直接写了价钱（例如 RM 128）的地方不会被改动。
const PLACEHOLDER = /^RM\s*\[价格\]$/;
const byName = {};
Object.values(PRODUCTS).forEach((p) => { byName[p.name] = p; });

const show = (sen) => "RM " + (sen % 100 ? (sen / 100).toFixed(2) : String(sen / 100));

function productFor(el) {
  let e = el;
  for (let i = 0; i < 6 && e; i++) {
    e = e.parentElement;
    const h = e && e.querySelector("h1,h2");
    if (h) { const p = byName[(h.textContent || "").trim()]; if (p) return p; break; }
  }
  return byName[(document.querySelector("h1")?.textContent || "").trim()] || null;
}

// 页面最上方的运费横幅（Plasmic 里原本是「全马订单满 RM[金额] 免运费」）
const BANNER_RE = /^全马订单满.*免运费$/;
export const BANNER = "西马运费 RM12 · 目前只配送西马（半岛）";

export default function PriceFill() {
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll("p").forEach((el) => {
        if (!el.children.length && BANNER_RE.test((el.textContent || "").trim())) el.textContent = BANNER;
      });
      document.querySelectorAll("p,span,div,h3,h4").forEach((el) => {
        if (el.children.length) return;
        const txt = (el.textContent || "").trim();
        if (!PLACEHOLDER.test(txt) && !el.dataset.kzPrice) return;
        const p = productFor(el);
        if (!p) return;
        const want = show(p.price);
        if (txt !== want) el.textContent = want;
        el.dataset.kzPrice = p.id;
      });
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, []);
  return null;
}
