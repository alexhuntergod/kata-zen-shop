// 产品目录 —— 价钱以「仙」(sen) 为单位存整数，避免小数误差。
// price = 现在卖的价钱；was = 原价（网页上划线显示，并自动算「省 RMxx」）。
// 结账时服务器只认这里的价钱，前端传来的价钱一律不用，所以客户改不了价。

export const PRODUCTS = {
  shampoo: {
    id: "shampoo",
    name: "Hair Shampoo II",
    nameEn: "洗发露",
    size: "300 ml",
    image: "/products/shampoo.webp",
    price: 13800, // RM 138（原价 RM 168，省 RM 30）
    was: 16800, // 原价（划线显示）
    bundleOnly: false,
  },
  preshampoo: {
    id: "preshampoo",
    name: "Pre-Shampoo",
    nameEn: "洗前头皮精华",
    size: "100 ml",
    image: "/products/preshampoo.webp",
    price: 13800, // RM 138（原价 RM 168，省 RM 30）
    was: 16800, // 原价（划线显示）
    bundleOnly: false,
  },
  tonic: {
    id: "tonic",
    name: "Hair Tonic II",
    nameEn: "头皮精华水",
    size: "80 ml",
    image: "/products/tonic.webp",
    price: 17800, // RM 178（原价 RM 228，省 RM 50）
    was: 22800, // 原价（划线显示）
    bundleOnly: false,
  },
  emulsion: {
    id: "emulsion",
    name: "Hair Emulsion Fluid",
    nameEn: "护发乳",
    size: "80 ml",
    image: "/products/emulsion.webp",
    price: 16800, // RM 168（原价 RM 218，省 RM 50）
    was: 21800, // 原价（划线显示）
    bundleOnly: false,
  },
  oil: {
    id: "oil",
    name: "Hair Essence Oil",
    nameEn: "精华油",
    size: "80 ml",
    image: "/products/oil.webp",
    price: 16800, // RM 168（原价 RM 218，省 RM 50）
    was: 21800, // 原价（划线显示）
    bundleOnly: false,
  },
  bundle: {
    id: "bundle",
    name: "完整护理配套",
    nameEn: "Complete Set",
    en: "Complete Set", // 英文电邮（订单通知 / 发货通知）用的配套名称
    size: "Pre-Shampoo · Hair Shampoo II · Hair Tonic II · Hair Emulsion Fluid · Hair Essence Oil",
    image: "/products/bundle.webp",
    price: 62800, // RM 628（原价 RM 790，省 RM 162）
    was: 79000, // 原价（划线显示）
    bundleOnly: false,
    isSet: true,
    path: "/bundle",
    contains: ["preshampoo", "shampoo", "tonic", "emulsion", "oil"],
  },
  duo: {
    id: "duo",
    name: "基本护理配套",
    en: "Basic Duo Set",
    nameEn: "Hair Shampoo II + Hair Tonic II",
    size: "Hair Shampoo II 300 ml · Hair Tonic II 80 ml",
    image: "/products/duo.webp",
    price: 25800, // RM 258（原价 RM 316，省 RM 58）
    was: 31600, // 原价（划线显示）
    bundleOnly: false,
    isSet: true,
    path: "/basic-duo",
  },
  triple: {
    id: "triple",
    name: "洗前精华三入组",
    en: "Pre-Shampoo Trio Set",
    nameEn: "Pre-Shampoo × 3",
    size: "Pre-Shampoo 100 ml × 3",
    image: "/products/preshampoo.webp",
    price: 29800, // RM 298（原价 RM 414，省 RM 116）
    was: 41400, // 原价（划线显示）
    bundleOnly: false,
    isSet: true,
    path: "/triple-preshampoo",
  },
  protection: {
    id: "protection",
    name: "发丝防护配套",
    en: "Hair Protection Set",
    nameEn: "Hair Emulsion Fluid + Hair Essence Oil",
    size: "Hair Emulsion Fluid 80 ml · Hair Essence Oil 80 ml",
    image: "/products/emulsion.webp",
    price: 28800, // RM 288（原价 RM 336，省 RM 48）
    was: 33600, // 原价（划线显示）
    bundleOnly: false,
    isSet: true,
    path: "/protection-set",
  },
};

// 运费：西马及沙巴统一 RM 12，没有免运费门槛（配送范围见 lib/states.js）。（单位：仙）
// 以后要设免运费：把 FREE_SHIPPING_MIN 改成门槛金额，例如 RM 300 → 30000。
export const SHIPPING_FEE = 0; // 目前免运费（原价 RM 12.00，页面上显示划线 RM12）。要恢复收运费就改回 1200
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
