// 网站门口的检查：
// 1. /admin 订单后台（和 /api/admin/*）：用 ADMIN_PASSWORD 保护（用户名随便填）
// 2. 预览模式：?preview=密码 打开、?preview=off 关闭（密码 = Netlify 环境变量 PREVIEW_KEY）
// 3. 英文版（/en/…）：还没公开时（NEXT_PUBLIC_ENGLISH_SITE 不是 on），只有预览模式的浏览器能看，其他人自动转回中文版
import { NextResponse } from "next/server";

const COOKIE = "kz_preview";

function adminGate(req) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return new NextResponse("Admin disabled (set ADMIN_PASSWORD)", { status: 404 });
  const auth = req.headers.get("authorization") || "";
  if (auth.startsWith("Basic ")) {
    try {
      // 用户名随便填；密码可以含冒号、中文等任何字符，前后空格会忽略
      const bin = atob(auth.slice(6).trim());
      const text = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
      const pass = text.slice(text.indexOf(":") + 1);
      if (pass === pw || pass.trim() === pw.trim()) return NextResponse.next();
    } catch {}
  }
  return new NextResponse("需要密码", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Kata Zen Admin", charset="UTF-8"' } });
}

const SKIP = /^\/(api\/|_next\/|plasmic-host)|\.[a-zA-Z0-9]+$/;

export function middleware(req) {
  const url = req.nextUrl;
  if (url.pathname.startsWith("/api/admin/")) return adminGate(req);
  if (SKIP.test(url.pathname)) return NextResponse.next();

  if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return adminGate(req);

  // 预览模式开关
  const p = url.searchParams.get("preview");
  if (p !== null) {
    const clean = url.clone();
    clean.searchParams.delete("preview");
    const res = NextResponse.redirect(clean);
    const key = process.env.PREVIEW_KEY;
    if (p === "off") {
      res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
    } else if (key && p === key) {
      res.cookies.set(COOKIE, "1", { path: "/", maxAge: 60 * 60 * 24 * 60, sameSite: "lax", secure: true });
    }
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  // 英文版还没公开 → 非预览的访客转回中文版
  if (url.locale === "en" && process.env.NEXT_PUBLIC_ENGLISH_SITE !== "on" && req.cookies.get(COOKIE)?.value !== "1") {
    const zh = url.clone();
    zh.locale = "zh";
    const res = NextResponse.redirect(zh);
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  return NextResponse.next();
}

// 不用 matcher（带语言前缀的首页 /en 会被 matcher 漏掉），改在上面用代码略过不需要检查的请求。
