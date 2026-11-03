// /admin 订单后台：用 ADMIN_PASSWORD 保护（用户名随便填）
import { NextResponse } from "next/server";

export function middleware(req) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return new NextResponse("Admin disabled (set ADMIN_PASSWORD)", { status: 404 });
  const auth = req.headers.get("authorization") || "";
  if (auth.startsWith("Basic ")) {
    try {
      const [, pass] = atob(auth.slice(6)).split(":");
      if (pass === pw) return NextResponse.next();
    } catch {}
  }
  return new NextResponse("需要密码", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Kata Zen Admin", charset="UTF-8"' } });
}

export const config = { matcher: ["/admin/:path*"] };
