// 网站政策（服务条款、退款与退货、配送、隐私）。
// 每一份政策的内容写在 sections 里：[{ h: "小标题", p: ["段落一", "段落二"] }]。
// 改了任何政策内容，记得更新 POLICY_VERSION（结账时会把客户同意的版本记在订单里）。
export const POLICY_VERSION = "2026-12-16";

export const POLICIES = {
  terms: { path: "/terms", title: "服务条款", en: "Terms of Service", updated: "", sections: [] },
  refund: { path: "/refund-policy", title: "退款与退货政策", en: "Refund & Return Policy", updated: "", sections: [] },
  shipping: { path: "/shipping-policy", title: "配送政策", en: "Shipping Policy", updated: "", sections: [] },
  privacy: { path: "/privacy-policy", title: "隐私政策", en: "Privacy Policy", updated: "", sections: [] },
};
