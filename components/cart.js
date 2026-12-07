import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS, MAX_QTY, formatRM, priceCart } from "../lib/catalog";

const CartCtx = createContext(null);

// 按钮文字 → 动作（Plasmic 里改了按钮文字的话，在这里同步改）
export const TEXT_ACTIONS = [
  [/^购物袋(\s*\(\d*\))?$/, "open"],
  [/^(购买配套|立即购买配套)$/, "set"], // 看这一页是哪一个配套（完整护理配套 / Basic Duo Set）
  [/^升级配套/, "bundle"],
  [/^加入购物袋/, "page"], // 看这一页的标题是哪个产品
];
function matchText(txt) {
  for (const [re, act] of TEXT_ACTIONS) if (re.test(txt)) return act;
  return null;
}
function productFromPage() {
  // 先看网址：配套页（/bundle、/basic-duo、/triple-preshampoo）在 lib/catalog.js 的 path 里设定
  const path = window.location.pathname.replace(/\/$/, "");
  const byPath = Object.values(PRODUCTS).find((p) => p.path && p.path === path);
  if (byPath) return byPath.id;
  const h = (document.querySelector("h1")?.textContent || "").trim();
  const hit = Object.values(PRODUCTS).find((p) => h.includes(p.name) || h.toLowerCase().includes(p.nameEn.toLowerCase()));
  return hit ? hit.id : null;
}
const KEY = "kz-cart-v1";

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((i) => PRODUCTS[i.id]) : [];
  } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [flash, setFlash] = useState(null);
  const loaded = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => { setItems(load()); loaded.current = true; setReady(true); }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items]);

  const add = useCallback((id, qty = 1) => {
    if (!PRODUCTS[id]) { console.warn("[cart] 未知产品:", id); return; }
    setItems((cur) => {
      const found = cur.find((i) => i.id === id);
      if (found) return cur.map((i) => i.id === id ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY) } : i);
      return [...cur, { id, qty: Math.min(qty, MAX_QTY) }];
    });
    setFlash(id);
    setOpen(true);
  }, []);
  const setQty = useCallback((id, qty) => {
    setItems((cur) => qty < 1 ? cur.filter((i) => i.id !== id) : cur.map((i) => i.id === id ? { ...i, qty: Math.min(qty, MAX_QTY) } : i));
  }, []);
  const remove = useCallback((id) => setItems((cur) => cur.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  // 让 Plasmic 里的普通按钮也能操作购物车：
  //   加 HTML 属性 data-cart-add="shampoo"  → 加入购物袋
  //   加 HTML 属性 data-cart-open            → 打开购物袋
  useEffect(() => {
    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0) return;
      const t = e.target;
      // 1) 精准方式：元素有 data-cart-add / data-cart-open 属性
      const el = t.closest && t.closest("[data-cart-add],[data-cart-open]");
      if (el) {
        e.preventDefault();
        if (el.hasAttribute("data-cart-add")) {
          const qty = parseInt(el.getAttribute("data-cart-qty") || "1", 10) || 1;
          add(el.getAttribute("data-cart-add"), qty);
        } else setOpen(true);
        return;
      }
      // 2) 自动方式：认得 Plasmic 设计里现有的按钮文字（不用在 Plasmic 另外设定）
      const btn = t.closest && t.closest("a,button");
      if (!btn || btn.closest("[role=dialog]")) return;
      const txt = (btn.textContent || "").replace(/\s+/g, " ").trim();
      const action = matchText(txt);
      if (!action) return;
      e.preventDefault();
      if (action === "open") setOpen(true);
      else if (action === "set") {
        const id = productFromPage();
        add(id && PRODUCTS[id].isSet ? id : "bundle");
      } else if (action === "page") {
        const id = productFromPage();
        if (id) add(id); else setOpen(true);
      } else add(action);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [add]);

  // 把数量写到 <html data-cart-count>，任何 data-cart-count-label 元素会显示数量
  const count = items.reduce((s, i) => s + i.qty, 0);
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll("a,button,p,span").forEach((el) => {
        if (el.children.length === 0 && /^购物袋\s*\(\d+\)$/.test((el.textContent || "").trim()) && !el.closest("[role=dialog]")) {
          const txt = `购物袋 (${count})`;
          if (el.textContent !== txt) el.textContent = txt;
        }
      });
      document.querySelectorAll("[data-cart-count-label]").forEach((el) => {
        const tpl = el.getAttribute("data-cart-count-label") || "购物袋 ({n})";
        const txt = tpl.replace("{n}", String(count));
        if (el.textContent !== txt) el.textContent = txt;
      });
    };
    apply();
    // Plasmic 换页时会重新渲染页首，所以持续留意
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, [count]);

  const value = useMemo(() => ({ ready, items, count, open, setOpen, add, setQty, remove, clear, flash, priced: priceCart(items) }),
    [ready, items, count, open, add, setQty, remove, clear, flash]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart 必须在 CartProvider 里使用");
  return c;
}

const C = { bg: "#F6F2EB", ink: "#34302B", mute: "#6A645B", line: "#E6DED2", line2: "#A99E8E", card: "#ECE5DA" };
const serif = "'Noto Serif SC', serif";

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove, priced } = useCart();
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <div aria-hidden={!open} style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: open ? "auto" : "none" }}>
      <div onClick={() => setOpen(false)} style={{ position: "absolute", inset: 0, background: "rgba(52,48,43,0.32)", opacity: open ? 1 : 0, transition: "opacity .45s ease" }} />
      <aside role="dialog" aria-label="购物袋" style={{
        position: "absolute", top: 0, right: 0, height: "100%", width: "min(440px, 100vw)", background: C.bg, color: C.ink,
        fontFamily: "'Noto Serif SC', serif", fontWeight: 300, letterSpacing: "0.04em",
        transform: open ? "translateX(0)" : "translateX(100%)", transition: "transform .55s cubic-bezier(.22,.61,.36,1)",
        display: "flex", flexDirection: "column", boxShadow: open ? "-20px 0 60px rgba(52,48,43,0.08)" : "none",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "32px 36px 24px", borderBottom: `1px solid ${C.line}` }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>YOUR BAG</p>
            <h2 style={{ margin: "6px 0 0", fontFamily: serif, fontWeight: 300, fontSize: 22, letterSpacing: "0.14em" }}>购物袋</h2>
          </div>
          <button onClick={() => setOpen(false)} aria-label="关闭" style={btnReset({ fontSize: 13, letterSpacing: "0.2em", color: C.mute })}>关闭 ✕</button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "8px 36px" }}>
          {items.length === 0 ? (
            <div style={{ padding: "80px 0", textAlign: "center", color: C.mute }}>
              <p style={{ fontFamily: serif, fontSize: 18, letterSpacing: "0.14em", color: C.ink, margin: "0 0 12px" }}>购物袋是空的</p>
              <p style={{ fontSize: 13, lineHeight: 2, margin: 0 }}>慢慢挑，不着急。</p>
            </div>
          ) : priced.lines.map((l) => (
            <div key={l.id} style={{ display: "flex", gap: 18, padding: "24px 0", borderBottom: `1px solid ${C.line}` }}>
              <div style={{ width: 76, height: 96, background: C.card, flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", padding: 8, boxSizing: "border-box" }}>
                {PRODUCTS[l.id].image && <img src={PRODUCTS[l.id].image} alt={l.name} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />}
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 14 }}>{l.name}</p>
                <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.2em", color: C.mute }}>{l.nameEn.toUpperCase()}</p>
                <p style={{ margin: 0, fontSize: 12, color: C.mute }}>{PRODUCTS[l.id].size}</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                  <div style={{ display: "flex", alignItems: "center", border: `1px solid ${C.line2}` }}>
                    <button aria-label="减少" onClick={() => setQty(l.id, l.qty - 1)} style={btnReset({ width: 32, height: 32 })}>−</button>
                    <span style={{ width: 28, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
                    <button aria-label="增加" onClick={() => setQty(l.id, l.qty + 1)} style={btnReset({ width: 32, height: 32 })}>+</button>
                  </div>
                  <span style={{ fontSize: 13 }}>{formatRM(l.total)}</span>
                </div>
                <button onClick={() => remove(l.id)} style={btnReset({ alignSelf: "flex-start", fontSize: 11, letterSpacing: "0.2em", color: C.mute, borderBottom: `1px solid ${C.line2}`, paddingBottom: 2, marginTop: 6 })}>移除</button>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div style={{ padding: "24px 36px 32px", borderTop: `1px solid ${C.ink}`, display: "flex", flexDirection: "column", gap: 12 }}>
            <Row k="小计" v={formatRM(priced.subtotal)} />
            <Row k="运费（西马）" v={priced.shipping ? formatRM(priced.shipping) : <><s style={{ opacity: 0.6, marginRight: 8 }}>RM 12.00</s>免运费</>} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 8 }}>
              <span style={{ fontSize: 14 }}>总额</span>
              <span style={{ fontFamily: serif, fontSize: 22, letterSpacing: "0.1em" }}>{formatRM(priced.total)}</span>
            </div>
            <a href="/pay" style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "center", height: 54, background: C.ink, color: C.bg, textDecoration: "none", fontSize: 13, letterSpacing: "0.3em" }}>去结账</a>
            <button onClick={() => setOpen(false)} style={btnReset({ fontSize: 12, letterSpacing: "0.24em", color: C.mute, padding: 8 })}>继续选购</button>
          </div>
        )}
      </aside>
    </div>
  );
}

function Row({ k, v }) {
  return <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}><span style={{ color: C.mute }}>{k}</span><span>{v}</span></div>;
}

export function btnReset(extra = {}) {
  return { background: "none", border: "none", padding: 0, margin: 0, font: "inherit", color: "inherit", cursor: "pointer", letterSpacing: "inherit", ...extra };
}

// ---- 给 Plasmic Studio 用的代码组件（设定 app host 之后可以直接拖进页面） ----
export function AddToCartButton({ productId = "shampoo", quantity = 1, className, children }) {
  const { add } = useCart();
  return <button type="button" className={className} onClick={() => add(productId, quantity)} style={btnReset()}>{children || "加入购物袋"}</button>;
}

export function CartButton({ className, label = "购物袋" }) {
  const { count, setOpen } = useCart();
  return <button type="button" className={className} onClick={() => setOpen(true)} style={btnReset()}>{label} ({count})</button>;
}
