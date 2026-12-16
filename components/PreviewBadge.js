import { usePreview } from "../lib/preview";

// 预览模式提示：只有开着预览模式的浏览器看得到（左下角小标签）
export default function PreviewBadge() {
  const on = usePreview();
  if (!on) return null;
  return (
    <a
      href="?preview=off"
      title="点击退出预览模式"
      style={{ position: "fixed", left: 16, bottom: 16, zIndex: 9000, background: "#34302B", color: "#F6F2EB", fontSize: 12, letterSpacing: "0.16em", padding: "10px 14px", textDecoration: "none", boxShadow: "0 6px 20px rgba(0,0,0,0.18)" }}
    >
      预览模式 PREVIEW · 退出 ✕
    </a>
  );
}
