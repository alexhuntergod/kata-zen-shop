// 产品目录 —— 价钱以「仙」(sen) 为单位存整数，避免小数误差。
// ⚠️ 这里是占位价。上线前把 price 改成真实价钱（例如 RM 89.00 → 8900）。
// 结账时服务器只认这里的价钱，前端传来的价钱一律不用，所以客户改不了价。

export const PRODUCTS = {
  shampoo: {
    id: "shampoo",
    name: "洗发露",
    nameEn: "Shampoo",
    size: "300 ml",
    image: "/products/shampoo.webp",
    price: 12800, // RM 128.00
    bundleOnly: false,
  },
  preshampoo: {
    id: "preshampoo",
    name: "洗前头皮精华",
    nameEn: "Pre-Shampoo",
    size: "100 ml",
    image: "/products/preshampoo.webp",
    price: 12800, // RM 128.00
    bundleOnly: false,
  },
  tonic: {
    id: "tonic",
    name: "头皮精华水",
    nameEn: "Hair Tonic II",
    size: "80 ml",
    image: "/products/tonic.webp",
    price: 17800, // RM 178.00
    bundleOnly: false,
  },
  emulsion: {
    id: "emulsion",
    name: "护发乳",
    nameEn: "Hair Emulsion",
    size: "80 ml",
    image: "/products/emulsion.webp",
    price: 12800, // RM 128.00
    bundleOnly: false,
  },
  oil: {
    id: "oil",
    name: "精华油",
    nameEn: "Hair Oil",
    size: "80 ml",
    image: "/products/oil.webp",
    price: 12800, // RM 128.00
    bundleOnly: false,
  },
  bundle: {
    id: "bundle",
    name: "完整护理配套",
    nameEn: "Complete Set",
    size: "洗前头皮精华 · 洗发露 · 头皮精华水 · 护发乳 · 精华油",
    image: "/products/bundle.webp",
    price: 52800, // RM 528.00（单买合计 RM 690，省 RM 162）
    bundleOnly: false,
    isSet: true,
    contains: ["preshampoo", "shampoo", "tonic", "emulsion", "oil"],
  },
  duo: {
    id: "duo",
    name: "Basic Duo Set",
    nameEn: "Shampoo + Hair Tonic II",
    size: "洗发露 300 ml · 头皮精华水 80 ml",
    image: "/products/duo.webp",
    price: 25800, // RM 258.00（单买 RM 306，省 RM 48）
    bundleOnly: false,
    isSet: true,
  },
  // 付款测试用（只在 /demo 页出现，不寄货、不收运费）。测试完可以删掉这一项。
  paytest: {
    id: "paytest",
    name: "付款测试",
    nameEn: "Payment Test",
    size: "测试用 · 不寄货",
    image: "",
    price: 1000, // RM 10.00
    bundleOnly: false,
    noShipping: true,
  },
};

// 运费：西马统一 RM 12，没有免运费门槛（只配送西马，见 lib/states.js）。（单位：仙）
// 以后要设免运费：把 FREE_SHIPPING_MIN 改成门槛金额，例如 RM 300 → 30000。
export const SHIPPING_FEE = 1200; // RM 12.00
export const FREE_SHIPPING_MIN = 0;

export const MAX_QTY = 20;

export function formatRM(sen) {
  return "RM " + (sen / 100).toFixed(2);
}

// 根据购物车内容在服务器端计算金额。items: [{id, qty}]
export function priceCart(items) {
  const lines = [];
  for (const raw of Array.isArray(items) ? items : []) {
    const p = PRODUCTS[raw && raw.id];
    const qty = Math.floor(Number(raw && raw.qty));
    if (!p || !Number.isFinite(qty) || qty < 1) continue;
    const q = Math.min(qty, MAX_QTY);
    lines.push({ id: p.id, name: p.name, nameEn: p.nameEn, qty: q, unit: p.price, total: p.price * q });
  }
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const onlyNoShip = lines.length > 0 && lines.every((l) => PRODUCTS[l.id].noShipping);
  const shipping = subtotal === 0 || onlyNoShip || subtotal >= FREE_SHIPPING_MIN && FREE_SHIPPING_MIN > 0 ? 0 : SHIPPING_FEE;
  return { lines, subtotal, shipping, total: subtotal + shipping };
}
