import { initPlasmicLoader } from "@plasmicapp/loader-nextjs";
import { AddToCartButton, CartButton } from "./components/cart";

export const plasmicConfigured = Boolean(process.env.NEXT_PUBLIC_PLASMIC_PROJECT_ID && process.env.NEXT_PUBLIC_PLASMIC_PROJECT_TOKEN);

export const PLASMIC = initPlasmicLoader({
  projects: [
    {
      id: process.env.NEXT_PUBLIC_PLASMIC_PROJECT_ID || "missing",
      token: process.env.NEXT_PUBLIC_PLASMIC_PROJECT_TOKEN || "missing",
    },
  ],
  // 设成 true：你在 Plasmic 里一改，网站马上更新（不用重新部署）
  preview: process.env.PLASMIC_PREVIEW === "true",
});

PLASMIC.registerComponent(AddToCartButton, {
  name: "AddToCartButton",
  displayName: "加入购物袋按钮",
  props: {
    productId: { type: "choice", options: ["shampoo", "tonic", "bundle"], defaultValue: "shampoo" },
    quantity: { type: "number", defaultValue: 1 },
    children: { type: "slot", defaultValue: { type: "text", value: "加入购物袋" } },
  },
  importPath: "./components/cart",
});

PLASMIC.registerComponent(CartButton, {
  name: "CartButton",
  displayName: "购物袋按钮（含数量）",
  props: { label: { type: "string", defaultValue: "购物袋" } },
  importPath: "./components/cart",
});
