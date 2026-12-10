import { useEffect } from "react";
import Router from "next/router";

// 点链接换页时，新页面一定从最上面开始显示。
// 原因：平滑滚动（Lenis）在换页时如果还在滑动（触控板/手机惯性滚动很常见），
// 会把旧页面的滚动位置带到新页面，结果一进产品页就在底部。
// 做法：换页开始时停下平滑滚动；换页完成后先锁住滚动 0.4 秒并把页面钉在顶部
// （这段时间的惯性滚动不算），之后再连续检查几次，期间用户自己滚动就不再干预。
// 后退/前进不处理，保留浏览器原本的位置。
const LOCK_MS = 400;

export default function ScrollTopOnNav() {
  useEffect(() => {
    let isPop = false;
    let userMoved = false;
    let lockedUntil = 0;
    let timers = [];

    const lenis = () => window.__lenis;
    const stopLenis = () => { try { const l = lenis(); if (l && l.stop) l.stop(); } catch (e) {} };
    const startLenis = () => { try { const l = lenis(); if (l && l.start) l.start(); } catch (e) {} };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    const markUser = () => { if (Date.now() > lockedUntil) userMoved = true; };

    const toTop = () => {
      if (userMoved) return;
      try { const l = lenis(); if (l && l.scrollTo) l.scrollTo(0, { immediate: true, force: true }); } catch (e) {}
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    const onStart = () => { if (!isPop) stopLenis(); };

    const onDone = (url) => {
      if (isPop) { isPop = false; startLenis(); return; }
      if (String(url || "").includes("#")) { startLenis(); return; }
      clearTimers();
      userMoved = false;
      lockedUntil = Date.now() + LOCK_MS;
      stopLenis();
      toTop();
      requestAnimationFrame(toTop);
      [0, 60, 150, 300].forEach((ms) => timers.push(setTimeout(toTop, ms)));
      timers.push(setTimeout(() => { toTop(); startLenis(); toTop(); }, LOCK_MS));
      [600, 900, 1300].forEach((ms) => timers.push(setTimeout(toTop, ms)));
    };

    const onError = () => { isPop = false; startLenis(); };

    Router.beforePopState(() => { isPop = true; return true; });
    Router.events.on("routeChangeStart", onStart);
    Router.events.on("routeChangeComplete", onDone);
    Router.events.on("routeChangeError", onError);
    window.addEventListener("wheel", markUser, { passive: true });
    window.addEventListener("touchmove", markUser, { passive: true });
    window.addEventListener("keydown", markUser);

    return () => {
      clearTimers();
      Router.events.off("routeChangeStart", onStart);
      Router.events.off("routeChangeComplete", onDone);
      Router.events.off("routeChangeError", onError);
      window.removeEventListener("wheel", markUser);
      window.removeEventListener("touchmove", markUser);
      window.removeEventListener("keydown", markUser);
    };
  }, []);
  return null;
}
