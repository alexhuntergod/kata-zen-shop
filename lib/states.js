export const MY_STATES = ["槟城 Penang","吉打 Kedah","玻璃市 Perlis","霹雳 Perak","雪兰莪 Selangor","吉隆坡 Kuala Lumpur","布城 Putrajaya","森美兰 Negeri Sembilan","马六甲 Melaka","柔佛 Johor","彭亨 Pahang","登嘉楼 Terengganu","吉兰丹 Kelantan","沙巴 Sabah"];
// 配送范围：西马（半岛）+ 沙巴（内陆地区 Bahagian Pedalaman 除外）。砂拉越、纳闽暂不配送。
export const SHIP_NOTE = "配送范围：西马（半岛）及沙巴。沙巴内陆地区（Keningau、Tambunan、Tenom、Nabawan、Beaufort、Membakut、Kuala Penyu、Sipitang）暂不提供配送；砂拉越及纳闽订单，请 WhatsApp 我们。";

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

// 检查地址能不能配送：可以 → 回 null；不行 → 回 { field, msg }
export function shippingAreaError(state, postcode) {
  const n = Number(postcode);
  const sabahState = state === "沙巴 Sabah";
  if (/^(87|9[3-8])/.test(postcode)) return { field: "postcode", msg: "目前暂不配送砂拉越及纳闽，如有需要，欢迎 WhatsApp 我们。" };
  if (isSabahPostcode(n)) {
    const hit = SABAH_INTERIOR.find(([a, b]) => n >= a && n <= b);
    if (hit) return { field: "postcode", msg: `抱歉，沙巴内陆地区（${hit[2]}）暂不提供配送。如有需要，欢迎 WhatsApp 我们。` };
    if (!sabahState) return { field: "state", msg: "这是沙巴的邮区编号，请将州属选为「沙巴 Sabah」。" };
    return null;
  }
  if (sabahState) return { field: "postcode", msg: "沙巴的邮区编号以 88–91 开头，请检查一下。" };
  return null;
}
