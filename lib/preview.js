import { useEffect, useState } from "react";

// 预览模式（Preview）：只有打开过秘密链接的浏览器才看得到还没公开的内容。
// 打开：katazenhq.com/?preview=你的预览密码（Netlify 环境变量 PREVIEW_KEY）
// 关闭：katazenhq.com/?preview=off
export const PREVIEW_COOKIE = "kz_preview";

// 英文版是否已经公开：Netlify 环境变量 NEXT_PUBLIC_ENGLISH_SITE=on（改完要重新部署）
export const ENGLISH_LIVE = process.env.NEXT_PUBLIC_ENGLISH_SITE === "on";

export function hasPreviewCookie() {
  if (typeof document === "undefined") return false;
  return new RegExp("(?:^|;\\s*)" + PREVIEW_COOKIE + "=1(?:;|$)").test(document.cookie);
}

// 在页面里用：const preview = usePreview();（第一次渲染一定是 false，载入后才读 cookie）
export function usePreview() {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(hasPreviewCookie()); }, []);
  return on;
}
