import Head from "next/head";
import { useState, useCallback } from "react";
import Shell, { C, serif } from "../components/Shell";
import { useCart } from "../components/cart";
import { formatRM, PRODUCTS } from "../lib/catalog";
import { MY_STATES, SHIP_NOTE } from "../lib/states";
import { POLICIES } from "../lib/policies";
import PolicyModal from "../components/PolicyModal";

const FIELDS = { name: "", email: "", phone: "", address: "", postcode: "", city: "", state: "槟城 Penang", note: "" };

export default function Pay() {
  const { items, priced, setOpen } = useCart();
  const [f, setF] = useState(FIELDS);
  const [errs, setErrs] = useState({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState({ terms: false, privacy: false });
  const [policy, setPolicy] = useState(null);
  const closePolicy = useCallback(() => setPolicy(null), []);
  const tick = (k) => (e) => { setAgree({ ...agree, [k]: e.target.checked }); if (errs.agree) setErrs({ ...errs, agree: undefined }); if (msg) setMsg(""); };
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); if (errs[k]) setErrs({ ...errs, [k]: undefined }); if (msg) setMsg(""); };

  async function submit(e) {
    e.preventDefault();
    if (!agree.terms || !agree.privacy) {
      setErrs({ ...errs, agree: "请先勾选同意以下条款与政策，才能继续付款。" });
      setMsg("请先勾选同意条款与政策。");
      return;
    }
    setBusy(true); setMsg(""); setErrs({});
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, customer: f, agree }) });
      const j = await r.json();
      if (!r.ok) { setErrs(j.fields || {}); setMsg(j.error || "出了点问题，请再试一次。"); setBusy(false); return; }
      window.location.href = j.url; // 转去 DOKU（senangPay）付款
    } catch { setMsg("网络有问题，请再试一次。"); setBusy(false); }
  }

  const wrap = { maxWidth: 1200, margin: "0 auto", padding: "0 clamp(20px,5vw,56px)" };
  return (
    <Shell>
      <Head><title>结账 · Kata Zen</title></Head>
      <div style={{ ...wrap, paddingTop: 40 }}>
        <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.4em", color: C.mute }}>SECURE CHECKOUT</p>
        <h1 style={{ margin: "12px 0 0", fontFamily: serif, fontWeight: 300, fontSize: 32, letterSpacing: "0.14em" }}>结账</h1>
      </div>

      {items.length === 0 ? (
        <div style={{ ...wrap, padding: "100px 24px", textAlign: "center" }}>
          <p style={{ fontFamily: serif, fontSize: 20, letterSpacing: "0.14em" }}>购物袋是空的</p>
          <a href="/" style={{ fontSize: 13, letterSpacing: "0.24em", color: C.ink, borderBottom: `1px solid ${C.line2}`, paddingBottom: 6, textDecoration: "none" }}>回去挑选</a>
        </div>
      ) : (
        <form onSubmit={submit} noValidate style={{ ...wrap, paddingTop: 56, display: "flex", flexWrap: "wrap", gap: "48px 80px", alignItems: "flex-start" }}>
          <div style={{ flex: "58 1 340px", minWidth: 0, display: "flex", flexDirection: "column", gap: 26 }}>
            <H2>1 · 联络资料</H2>
            <Grid>
              <Field label="姓名" v={f.name} on={set("name")} err={errs.name} auto="name" />
              <Field label="电邮" type="email" v={f.email} on={set("email")} err={errs.email} auto="email" ph="you@example.com" />
              <Field label="手机号码" type="tel" v={f.phone} on={set("phone")} err={errs.phone} auto="tel" ph="012-345 6789" />
            </Grid>
            <H2 style={{ marginTop: 20 }}>2 · 配送地址</H2>
            <Field label="地址" v={f.address} on={set("address")} err={errs.address} auto="street-address" ph="门牌号、街道、花园" />
            <Grid>
              <Field label="邮区编号" v={f.postcode} on={set("postcode")} err={errs.postcode} auto="postal-code" inputMode="numeric" />
              <Field label="城市" v={f.city} on={set("city")} err={errs.city} auto="address-level2" />
              <label style={lab}>
                <span style={labTxt}>州属</span>
                <select value={f.state} onChange={set("state")} style={{ ...inp, appearance: "none" }}>
                  {MY_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
                {errs.state && <Err>{errs.state}</Err>}
                <span style={{ fontSize: 12, color: C.mute, lineHeight: 1.7 }}>{SHIP_NOTE}</span>
              </label>
            </Grid>
            <Field label="备注（选填）" v={f.note} on={set("note")} />
            <H2 style={{ marginTop: 20 }}>3 · 付款</H2>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 2.1, color: C.mute }}>
              按下付款后会转去 senangPay-DOKU 的安全付款页面，可以选择 FPX 网上银行、信用卡 / 借记卡或电子钱包（Touch 'n Go、GrabPay、ShopeePay）。
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "18px 20px", background: C.panel, border: `1px solid ${errs.agree ? "#9A4A3A" : C.line}` }}>
              <Check checked={agree.terms} on={tick("terms")}>
                我已阅读并同意 <PL p={POLICIES.terms} open={setPolicy} />、<PL p={POLICIES.refund} open={setPolicy} /> 及 <PL p={POLICIES.shipping} open={setPolicy} />。
              </Check>
              <Check checked={agree.privacy} on={tick("privacy")}>
                我已阅读并同意 <PL p={POLICIES.privacy} open={setPolicy} />，同意 Kata Zen 按照该政策收集及使用我的个人资料，以处理订单与配送。
              </Check>
              {errs.agree && <Err>{errs.agree}</Err>}
            </div>
            {msg && <p role="alert" style={{ margin: 0, fontSize: 13, color: "#9A4A3A" }}>{msg}</p>}
            <button type="submit" disabled={busy} style={{ height: 56, background: C.ink, color: C.bg, border: "none", fontSize: 13, letterSpacing: "0.3em", cursor: busy ? "wait" : "pointer", opacity: busy ? 0.7 : 1 }}>
              {busy ? "正在前往付款…" : `付款 ${formatRM(priced.total)}`}
            </button>
          </div>

          <aside style={{ flex: "42 1 300px", minWidth: 0, background: C.panel, padding: 36, display: "flex", flexDirection: "column", gap: 16 }}>
            <H2>订单摘要</H2>
            {priced.lines.map((l) => (
              <div key={l.id} style={{ display: "flex", gap: 16, alignItems: "center" }}>
                <div style={{ width: 64, height: 80, background: C.card, flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", padding: 7, boxSizing: "border-box" }}>
                  {PRODUCTS[l.id].image && <img src={PRODUCTS[l.id].image} alt={l.name} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 14 }}>{l.name}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: C.mute }}>{PRODUCTS[l.id].size} · 数量 {l.qty}</p>
                </div>
                <span style={{ fontSize: 13 }}>{formatRM(l.total)}</span>
              </div>
            ))}
            <button type="button" onClick={() => setOpen(true)} style={{ alignSelf: "flex-start", background: "none", border: "none", padding: 0, fontSize: 12, letterSpacing: "0.2em", color: C.mute, borderBottom: `1px solid ${C.line2}`, cursor: "pointer" }}>修改购物袋</button>
            <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 18, display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
              <Row k="小计" v={formatRM(priced.subtotal)} />
              <Row k="运费（西马）" v={priced.shipping ? formatRM(priced.shipping) : <><s style={{ opacity: 0.6, marginRight: 8 }}>RM 12.00</s>免运费</>} />
            </div>
            <div style={{ borderTop: `1px solid ${C.ink}`, paddingTop: 18, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 14 }}>总额</span>
              <span style={{ fontFamily: serif, fontSize: 24, letterSpacing: "0.1em" }}>{formatRM(priced.total)}</span>
            </div>
          </aside>
        </form>
      )}
      <PolicyModal p={policy} onClose={closePolicy} />
    </Shell>
  );
}

const lab = { display: "flex", flexDirection: "column", gap: 8, minWidth: 0 };
const labTxt = { fontSize: 12, letterSpacing: "0.16em", color: C.mute };
const inp = { height: 48, border: "none", borderBottom: `1px solid ${C.line2}`, background: "transparent", fontSize: 15, color: C.ink, outline: "none", padding: "0 2px", borderRadius: 0, width: "100%" };
function H2({ children, style }) { return <h2 style={{ margin: 0, fontFamily: serif, fontWeight: 300, fontSize: 20, letterSpacing: "0.14em", ...style }}>{children}</h2>; }
function Grid({ children }) { return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "26px 32px" }}>{children}</div>; }
function Err({ children }) { return <span style={{ fontSize: 12, color: "#9A4A3A" }}>{children}</span>; }
function Row({ k, v }) { return <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: C.mute }}>{k}</span><span>{v}</span></div>; }
function Field({ label, v, on, err, type = "text", auto, ph, inputMode }) {
  return (
    <label style={lab}>
      <span style={labTxt}>{label}</span>
      <input type={type} value={v} onChange={on} autoComplete={auto} placeholder={ph} inputMode={inputMode} style={{ ...inp, borderBottomColor: err ? "#9A4A3A" : C.line2 }} />
      {err && <Err>{err}</Err>}
    </label>
  );
}
function PL({ p, open }) {
  const show = (e) => { e.preventDefault(); e.stopPropagation(); open(p); };
  return <a href={p.path} onClick={show} aria-haspopup="dialog" style={{ color: C.ink, textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer" }}>{p.title}</a>;
}
function Check({ checked, on, children }) {
  return (
    <label style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 13, lineHeight: 1.9, color: C.ink, cursor: "pointer" }}>
      <input type="checkbox" checked={checked} onChange={on} required style={{ width: 18, height: 18, margin: "4px 0 0", flex: "0 0 auto", accentColor: C.ink, cursor: "pointer" }} />
      <span>{children}</span>
    </label>
  );
}
