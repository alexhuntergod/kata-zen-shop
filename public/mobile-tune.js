/* Kata Zen — 手机版自动微调
 * 读取 Plasmic 的样式，在手机（≤640px）上把字号、字距、留白按比例缩小，并整理页首。
 * 在 Plasmic 里为 Mobile 单独设定过的元素不会被改动。 */
(function () {
  var BP = 640, ID = "kz-mobile-tune", ID2 = "kz-mobile-edges";
  var px = function (v) { var m = /^(-?\d+(?:\.\d+)?)px$/.exec(v || ""); return m ? parseFloat(m[1]) : null; };
  var em = function (v) { var m = /^(-?\d+(?:\.\d+)?)em$/.exec(v || ""); return m ? parseFloat(m[1]) : null; };
  var r = function (n) { return Math.round(n) + "px"; };

  function font(f) { return f > 16 ? r(16 + (f - 16) * 0.5) : null; }
  function vspace(v) { return v > 32 ? r(24 + (v - 32) * 0.35) : null; }
  function hspace(v) { return v > 24 ? "24px" : null; }
  function gap(v) { return v > 24 ? r(16 + (v - 16) * 0.4) : null; }

  function tuneRule(st) {
    var out = [];
    var f = px(st.fontSize); if (f != null && font(f)) { out.push("font-size:" + font(f)); if (f >= 24) out.push("text-wrap:balance"); }
    var ls = em(st.letterSpacing); if (ls != null && ls > 0.2) out.push("letter-spacing:" + (ls * 0.6).toFixed(3) + "em");
    ["Top", "Bottom"].forEach(function (s) {
      ["padding", "margin"].forEach(function (p) { var v = px(st[p + s]); if (v != null && vspace(v)) out.push(p + "-" + s.toLowerCase() + ":" + vspace(v)); });
    });
    ["Left", "Right"].forEach(function (s) {
      var v = px(st["padding" + s]); if (v != null && hspace(v)) out.push("padding-" + s.toLowerCase() + ":" + hspace(v));
    });
    ["rowGap", "columnGap"].forEach(function (g) {
      var v = px(st[g]); if (v != null && gap(v)) out.push(g.replace("G", "-g") + ":" + gap(v));
    });
    var w = px(st.width), h = px(st.height);
    if (w != null && w > 330) {
      // 太宽的元素：改成占满手机宽度，保持原本的长宽比例（例如圆形、照片）
      out.push("width:100%", "max-width:" + r(w));
      if (h != null) out.push("height:auto", "aspect-ratio:" + w + "/" + h);
    }
    else if (h != null && h > 120) out.push("height:" + r(h * 0.55));
    // 只有左边线的元素（桌面版并排的分隔线）→ 手机版改成上方的横线
    var bl = px(st.borderLeftWidth);
    if (bl && !px(st.borderTopWidth) && !px(st.borderRightWidth) && !px(st.borderBottomWidth)) {
      out.push("border-left:0", "border-top:" + st.borderLeftWidth + " " + (st.borderLeftStyle || "solid") + " " + (st.borderLeftColor || "currentColor"), "padding-top:28px");
    }
    var mh = px(st.minHeight); if (mh != null && mh > 120) out.push("min-height:" + r(mh * 0.55));
    return out;
  }

  function lastPlasmicClass(el) {
    var cs = (el && el.className && el.className.baseVal === undefined ? el.className : "").split(/\s+/);
    for (var i = cs.length - 1; i >= 0; i--) if (/^ρ[A-Za-z0-9_-]+$/.test(cs[i]) && !/__/.test(cs[i]) && cs[i] !== "ρt") return "." + cs[i] + "." + cs[i];
    return null;
  }

  function headerCss() {
    // 页首：第一行置中 KATA ZEN，第二行左边菜单、右边 搜索 / 购物袋
    // 找页首：左边菜单（「产品」所在的那一组）→ 中间的标志（文字 KATA ZEN 或标志图片）→ 右边 搜索 / 购物袋
    var as = document.querySelectorAll("a"), logo = null, i;
    for (i = 0; i < as.length && !logo; i++) {
      if ((as[i].textContent || "").trim() !== "产品" || as[i].closest("[role=dialog]")) continue;
      var grp = as[i].parentElement, nx = grp && grp.nextElementSibling;
      if (nx && nx.nextElementSibling && grp.parentElement && grp.parentElement.children.length === 3) logo = nx;
    }
    if (!logo) logo = Array.prototype.find.call(as, function (a) { return (a.textContent || "").trim() === "KATA ZEN"; });
    if (!logo || !logo.parentElement) return "";
    var row = logo.parentElement, nav = logo.previousElementSibling, right = logo.nextElementSibling;
    var sr = lastPlasmicClass(row), sl = lastPlasmicClass(logo), sn = lastPlasmicClass(nav), sg = lastPlasmicClass(right);
    var css = "";
    if (sr) css += sr + "{justify-content:space-between;row-gap:18px;padding:22px 20px 0;height:auto;min-height:0}";
    if (sl) css += sl + "{order:-1;flex:1 1 100%;text-align:center;font-size:19px;letter-spacing:0.42em;height:auto;display:flex;justify-content:center;width:auto}" + sl + " img{height:34px;width:auto;max-width:none}";
    if (sn) css += sn + "{flex:0 1 auto;gap:18px;font-size:12px;letter-spacing:0.12em}";
    if (sg) css += sg + "{flex:0 0 auto;gap:16px;font-size:12px;letter-spacing:0.12em}";
    return css;
  }

  // 图文并排的一行（桌面版：文字在左、照片在右）→ 手机版照片放在文字上方
  function isPhoto(el) {
    if (!el) return false;
    var txt = (el.textContent || "").trim();
    if (el.tagName === "IMG" || (el.classList && el.classList.contains("__wab_img-wrapper"))) return true;
    if (el.querySelector("img,picture,video") && txt.length < 40) return true;
    return /^\[/.test(txt) && /照片|图|photo/i.test(txt) && txt.length < 60;
  }
  function photoFirstCss() {
    var css = "", seen = {};
    var rows = document.querySelectorAll("div,section");
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i], kids = row.children;
      if (kids.length !== 2) continue;
      var cs = getComputedStyle(row);
      if (cs.display !== "flex" || !((cs.flexDirection === "row" && cs.flexWrap === "wrap") || cs.flexDirection === "column")) continue;
      var p0 = isPhoto(kids[0]), p1 = isPhoto(kids[1]);
      if (p0 === p1) continue;
      var photo = p1 ? kids[1] : kids[0], sel = lastPlasmicClass(photo);
      if (!sel || seen[sel]) continue;
      seen[sel] = 1;
      var rule = p1 ? "order:-1;" : "";
      // 手机上：照片延伸到屏幕两边（抵消外层的左右留白）
      if (window.innerWidth <= BP) {
        var pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
        rule += "margin-left:-" + pl + "px;margin-right:-" + pr + "px;max-width:none;" + (cs.flexDirection === "column" ? "flex:0 0 auto;" : "flex:1 1 100%;") + "width:auto;min-width:0;align-self:stretch;";
      }
      if (rule) css += sel + "{" + rule + "}";
    }
    return css;
  }

  // 成分页（手机）：产品照完整显示、文字对齐、成分列表一行一个
  var ingrMemo = {};
  function ingredientsCss() {
    var css = "";
    var rows = document.querySelectorAll("div");
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i], kids = row.children;
      if (kids.length === 2 && getComputedStyle(row).display === "flex" && isPhoto(kids[0]) !== isPhoto(kids[1])) {
        var photo = isPhoto(kids[0]) ? kids[0] : kids[1], text = photo === kids[0] ? kids[1] : kids[0];
        if (photo.matches('a[href="/"]') || photo.querySelector('a[href="/"]')) continue; // 跳过页首 logo
        var ts = lastPlasmicClass(text); if (ts) css += ts + "{padding-left:0;padding-right:0}";
        var wraps = photo.classList.contains("__wab_img-wrapper") ? [photo] : photo.querySelectorAll(".__wab_img-wrapper");
        for (var w = 0; w < wraps.length; w++) {
          var ws = lastPlasmicClass(wraps[w]); if (!ws) continue;
          css += ws + "{height:auto;max-height:420px;width:100%;max-width:none;aspect-ratio:auto;margin-left:auto;margin-right:auto;overflow:hidden}";
          css += ws + " img.__wab_img{object-fit:contain}";
        }
        var ps = lastPlasmicClass(photo);
        if (ps && photo !== wraps[0]) css += ps + "{height:auto;min-height:0;align-items:center;justify-content:center}";
      }
      // 换行不整齐的小格子（例如 2 个 + 1 个）→ 一行一个
      var allBlocks = kids.length >= 3 && !row.querySelector("a") && Array.prototype.every.call(kids, function (c) { return c.tagName === "DIV" && c.children.length >= 2; });
      if (allBlocks) {
        var cs = getComputedStyle(row);
        if (cs.display === "flex" && cs.flexWrap === "wrap") {
          var tops = {}, n = 0;
          for (var k = 0; k < kids.length; k++) { var tp = Math.round(kids[k].getBoundingClientRect().top); if (!tops[tp]) { tops[tp] = 1; n++; } }
          if (n > 1 && n < kids.length) for (var k2 = 0; k2 < kids.length; k2++) { var s2 = lastPlasmicClass(kids[k2]); if (s2) ingrMemo[s2] = 1; }
        }
      }
    }
    for (var key in ingrMemo) css += key + "{flex:1 1 100%;width:100%}";
    return css;
  }

  function build() {
    var skip = {}, rules = [];
    var sheets = document.styleSheets;
    for (var i = 0; i < sheets.length; i++) {
      var s = sheets[i], list;
      if (s.ownerNode && (s.ownerNode.id === ID || s.ownerNode.id === ID2)) continue;
      try { list = s.cssRules; } catch (e) { continue; }
      for (var j = 0; j < list.length; j++) {
        var rule = list[j];
        if (rule.media && rule.cssRules) { for (var k = 0; k < rule.cssRules.length; k++) { var sel = rule.cssRules[k].selectorText; if (sel) sel.split(",").forEach(function (x) { skip[x.trim()] = 1; }); } continue; }
        if (rule.media || !rule.selectorText || !/^\.ρ[A-Za-z0-9_-]+$/.test(rule.selectorText) || /__/.test(rule.selectorText)) continue;
        rules.push(rule);
      }
    }
    var css = "";
    rules.forEach(function (rule) {
      if (skip[rule.selectorText]) return;
      var d = tuneRule(rule.style);
      if (d.length) css += rule.selectorText + rule.selectorText + "{" + d.join(";") + "}";
    });
    css += headerCss();
    css += photoFirstCss();
    if (window.innerWidth <= BP && /^\/ingredients\/?$/.test(location.pathname)) css += ingredientsCss();
    var tag = document.getElementById(ID);
    if (!tag) { tag = document.createElement("style"); tag.id = ID; document.head.appendChild(tag); }
    var full = "@media (max-width:" + BP + "px){" + css + "}";
    if (tag.textContent !== full) { tag.textContent = full; schedule(); }
    if (window.innerWidth <= BP) requestAnimationFrame(edgePass);
  }

  // 文字太贴近屏幕左右边缘（少于 14px）时，给它左右各 20px 的留白
  var edgeSel = {};
  function edgePass() {
    var vw = document.documentElement.clientWidth, changed = false;
    var els = document.querySelectorAll("h1,h2,h3,h4,p");
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (el.closest("[role=dialog]")) continue;
      var sel = lastPlasmicClass(el); if (!sel || edgeSel[sel]) continue;
      var rc = el.getBoundingClientRect();
      if (rc.width > 0 && (rc.left < 14 || vw - rc.right < 14)) { edgeSel[sel] = 1; changed = true; }
    }
    if (!changed) return;
    var t2 = document.getElementById(ID2);
    if (!t2) { t2 = document.createElement("style"); t2.id = ID2; document.head.appendChild(t2); }
    t2.textContent = "@media (max-width:" + BP + "px){" + Object.keys(edgeSel).join(",") + "{padding-left:20px;padding-right:20px;box-sizing:border-box}}";
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(build, 30); }
  build();
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.target && (m.target.id === ID || m.target.id === ID2)) continue;
      for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeName === "STYLE" || n.nodeName === "LINK" || n.nodeType === 1) { schedule(); return; } }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.__kzMobileTune = build;
})();
