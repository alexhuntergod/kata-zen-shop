export const MY_STATES = ["槟城 Penang","吉打 Kedah","玻璃市 Perlis","霹雳 Perak","雪兰莪 Selangor","吉隆坡 Kuala Lumpur","布城 Putrajaya","森美兰 Negeri Sembilan","马六甲 Melaka","柔佛 Johor","彭亨 Pahang","登嘉楼 Terengganu","吉兰丹 Kelantan","沙巴 Sabah","砂拉越 Sarawak"];
// 配送范围：西马（半岛）+ 沙巴（内陆地区 Bahagian Pedalaman 除外）+ 砂拉越主要城市（见 SARAWAK_TOWNS）。纳闽暂不配送。
export const SHIP_NOTE = "配送范围：西马（半岛）；沙巴（内陆地区 Keningau、Tambunan、Tenom、Nabawan、Beaufort、Membakut、Kuala Penyu、Sipitang 除外）；砂拉越 Kuching、Kota Samarahan、Sibu、Miri、Bintulu、Sarikei、Sri Aman、Mukah 及 Limbang。其他地区及纳闽订单，请 WhatsApp 我们。";

// 沙巴内陆地区（Bahagian Pedalaman）的邮区编号范围 → 暂不配送
export const SABAH_INTERIOR = [
  [89000, 89049, "Keningau"],
  [89650, 89659, "Tambunan"],
  [89720, 89729, "Membakut"],
  [89740, 89749, "Kuala Penyu"],
  [89760, 89769, "Menumbok"],
  [89800, 89809, "Beaufort"],
  [89850, 89859, "Sipitang"],
  [89900, 89909, "Tenom"],
  [89950, 89959, "Nabawan"],
];
const isSabahPostcode = (n) => n >= 88000 && n <= 91999;

// 砂拉越：只配送以下城市（邮区编号范围）；砂拉越其他地区暂不配送
export const SARAWAK_TOWNS = [
  [93000, 93999, "Kuching"],
  [94300, 94309, "Kota Samarahan"],
  [95000, 95009, "Sri Aman"],
  [96000, 96099, "Sibu"],
  [96100, 96109, "Sarikei"],
  [96400, 96409, "Mukah"],
  [97000, 97099, "Bintulu"],
  [97300, 97309, "Bintulu"],
  [98000, 98049, "Miri"],
  [98700, 98709, "Limbang"],
];
const isSarawakPostcode = (n) => n >= 93000 && n <= 98999;

// 检查地址能不能配送：可以 → 回 null；不行 → 回 { field, msg }
export function shippingAreaError(state, postcode) {
  const n = Number(postcode);
  const sabahState = state === "沙巴 Sabah";
  const sarawakState = state === "砂拉越 Sarawak";
  if (/^87/.test(postcode)) return { field: "postcode", msg: "目前暂不配送纳闽，如有需要，欢迎 WhatsApp 我们。" };
  if (isSarawakPostcode(n)) {
    const ok = SARAWAK_TOWNS.some(([a, b]) => n >= a && n <= b);
    if (!ok) return { field: "postcode", msg: "抱歉，砂拉越目前只配送至 Kuching、Kota Samarahan、Sibu、Miri、Bintulu、Sarikei、Sri Aman、Mukah 及 Limbang。其他地区请 WhatsApp 我们。" };
    if (!sarawakState) return { field: "state", msg: "这是砂拉越的邮区编号，请将州属选为「砂拉越 Sarawak」。" };
    return null;
  }
  if (sarawakState) return { field: "postcode", msg: "砂拉越的邮区编号以 93–98 开头，请检查一下。" };
  if (isSabahPostcode(n)) {
    const hit = SABAH_INTERIOR.find(([a, b]) => n >= a && n <= b);
    if (hit) return { field: "postcode", msg: `抱歉，沙巴内陆地区（${hit[2]}）暂不提供配送。如有需要，欢迎 WhatsApp 我们。` };
    if (!sabahState) return { field: "state", msg: "这是沙巴的邮区编号，请将州属选为「沙巴 Sabah」。" };
    return null;
  }
  if (sabahState) return { field: "postcode", msg: "沙巴的邮区编号以 88–91 开头，请检查一下。" };
  return null;
}
