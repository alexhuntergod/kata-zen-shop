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
export const BANNER = "西马运费 RM12 免运费 · 目前只配送西马（半岛）";
// 横幅实际显示的版本：RM12 加删除线，表示现在免运费
const BANNER_HTML = '西马运费 <s style="opacity:.65">RM12</s> 免运费 · 目前只配送西马（半岛）';

// 完整护理配套的价钱占位：Plasmic 里写着这些字的地方，会按 lib/catalog.js 自动算好
const SET = PRODUCTS.bundle;
const SET_SINGLES = (SET.contains || []).reduce((s, id) => s + PRODUCTS[id].price, 0);
const CHEAPEST = Math.min(...(SET.contains || []).map((id) => PRODUCTS[id].price));
const SET_FILL = [
  [/RM\s*\[配套价\]/g, show(SET.price)],
  [/RM\s*\[差额\]/g, show(SET_SINGLES - SET.price)],
  [/RM\s*\[单买合计\]/g, show(SET_SINGLES)],
  [/RM\s*\[单买价\]/g, show(CHEAPEST)],
];

export default function PriceFill() {
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll("p").forEach((el) => {
        if (!el.children.length && BANNER_RE.test((el.textContent || "").trim())) el.innerHTML = BANNER_HTML;
      });
      document.querySelectorAll("p,span,div,a,h2,h3,h4").forEach((el) => {
        if (el.children.length) return;
        const t0 = el.textContent || "";
        if (t0.indexOf("[") >= 0 && /\[(配套价|差额|单买合计|单买价)\]/.test(t0)) {
          let t = t0;
          SET_FILL.forEach(([re, v]) => { t = t.replace(re, v); });
          if (t !== t0) el.textContent = t;
        }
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
