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
// Plasmic 里的横幅文字：旧版「全马订单满 RM[金额] 免运费」或新版「西马及东马运费 RM12 免运费 · …」都会被换成下面的样式
const BANNER_RE = /^(全马订单满.*免运费|西马及东马运费 RM12 免运费.*)$/;
export const BANNER = "西马及东马运费 RM12 免运费 · 部分东马偏远地区除外";
// 横幅实际显示的版本：RM12 加删除线，表示现在免运费
const BANNER_HTML = '西马及东马运费 <s style="opacity:.65">RM12</s> 免运费 · 部分东马偏远地区除外';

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

// 原价 + 省多少：网页上只要写着现价（例如「RM 138」），就自动在旁边加上划线原价和「省 RMxx」。
// 每个现价只对应一种原价（RM 138 → 原价 168），所以不用猜是哪个产品。
// 只加 data 属性 + CSS，不改文字，React 不会和它打架（不会闪）。
const WAS_BY_PRICE = {};
Object.values(PRODUCTS).forEach((p) => {
  if (p.was && p.was > p.price) WAS_BY_PRICE[p.price] = p.was;
});
const PRICE_ONLY = /^RM\s*(\d+)$/;
// 配套页本身已经有「单买合计 / 省下」的设计，那里不再加
const SET_PAGES = ["/bundle", "/basic-duo", "/triple-preshampoo", "/protection-set"];
const DECO_CSS = `
[data-kz-was]::after{content:attr(data-kz-was);text-decoration:line-through;opacity:.5;font-size:max(11px,.7em);margin-left:.45em;font-weight:400;letter-spacing:0}
[data-kz-save]::before{content:attr(data-kz-save);display:block;font-size:max(10px,.5em);letter-spacing:.12em;color:#a4503c;margin-bottom:.3em;font-weight:500;line-height:1.2}
`;

function decorate() {
  if (SET_PAGES.some((p) => location.pathname.replace(/\/$/, "") === p)) return;
  document.querySelectorAll("p,span,div,h3,h4").forEach((el) => {
    if (el.children.length || el.closest("[data-kz-nodeco]")) return;
    const m = PRICE_ONLY.exec((el.textContent || "").trim());
    const sen = m ? Number(m[1]) * 100 : 0;
    const was = WAS_BY_PRICE[sen];
    if (!was) {
      if (el.dataset.kzWas) { delete el.dataset.kzWas; delete el.dataset.kzSave; }
      return;
    }
    const w = show(was), s = "省 " + show(was - sen);
    if (el.dataset.kzWas !== w) el.dataset.kzWas = w;
    if (el.dataset.kzSave !== s) el.dataset.kzSave = s;
  });
}

export default function PriceFill() {
  useEffect(() => {
    if (!document.getElementById("kz-price-deco")) {
      const st = document.createElement("style");
      st.id = "kz-price-deco";
      st.textContent = DECO_CSS;
      document.head.appendChild(st);
    }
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
      decorate();
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, []);
  return null;
}
