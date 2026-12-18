import Head from "next/head";
import { useRouter } from "next/router";
import { PRODUCTS } from "../lib/catalog";

// 搜索引擎资料：每一页的标题、描述、分享预览，以及给 Google 看的产品资料（价钱、品牌）。
// 想改某一页在 Google 显示的标题/描述，改下面 PAGES 里对应的那一行就可以。
export const SITE = "https://katazenhq.com";
const BRAND = "Kata Zen";
const DEFAULT_IMAGE = "/products/bundle.webp";

const PAGES = {
  "/": {
    title: "Kata Zen｜马来西亚头皮与护发专家 · 配方师亲自研发",
    description: "Kata Zen 头皮与护发系列，由槟城配方师杨哥亲自研发：洗前头皮精华、洗发露、头皮精华水、护发乳与精华油。温和、天天可用，西马及东马免运费配送（部分偏远地区除外）。",
  },
  "/products": {
    title: "全部产品与配套｜Kata Zen 护发系列",
    description: "选购 Kata Zen 护发产品：Pre-Shampoo、Hair Shampoo II、Hair Tonic II、Hair Emulsion Fluid、Hair Essence Oil，以及完整护理配套、基本护理配套等优惠组合。",
  },
  "/ingredients": {
    title: "产品成分说明｜Kata Zen",
    description: "Kata Zen 五款护发产品的核心成分与用途，一次说明清楚：每一个配方都由配方师亲自研发，只放真正有作用的成分。",
  },
  "/guide": {
    title: "五步头皮与头发护理指南｜Kata Zen 使用方法",
    description: "Kata Zen 五步护理怎么用：洗前头皮净化、洗发、头皮精华、护发乳与精华油的正确使用步骤和小提示。",
  },
  "/about": {
    title: "关于 Kata Zen｜配方师杨哥的护发品牌故事",
    description: "大马杨哥，近 20 年经验的美妆护肤配方师，在槟城拥有自己的工厂 YKL。认识 Kata Zen 的理念：好的护发，从耐心与温和开始。",
  },
  "/pre-shampoo": {
    product: "preshampoo",
    title: "Pre-Shampoo 洗前头皮精华｜Kata Zen",
    description: "洗发前先作用于头皮，软化多余油脂与角质，让清洁更彻底、头皮更清爽。温和不负担，可每天使用。100 ml。",
  },
  "/hairshampoo": {
    product: "shampoo",
    title: "Hair Shampoo II 洗发露｜Kata Zen",
    description: "温和洁净头皮与发丝，洗后轻盈不干涩。适合每天使用，为后续的头皮精华与护发步骤打好基础。300 ml。",
  },
  "/hair-tonic": {
    product: "tonic",
    title: "Hair Tonic II 头皮精华水｜Kata Zen",
    description: "好头发，从头皮开始。洗发后直接喷在头皮与发根，日常养护头皮环境，让发根更有力。免冲洗，80 ml。",
  },
  "/hair-emulsion": {
    product: "emulsion",
    title: "Hair Emulsion Fluid 护发乳｜Kata Zen",
    description: "修护发中至发尾，抚平毛躁，让发丝柔顺有序。轻盈不厚重，免冲洗，80 ml。",
  },
  "/hair-oil": {
    product: "oil",
    title: "Hair Essence Oil 护发精华油｜Kata Zen",
    description: "滋润发尾，锁住水分，减少毛躁开叉，留下自然光泽。免冲洗，80 ml。",
  },
  "/bundle": {
    product: "bundle",
    title: "完整护理配套（五件）｜Kata Zen",
    description: "从洗前到发尾，五款一次备齐：Pre-Shampoo、Hair Shampoo II、Hair Tonic II、Hair Emulsion Fluid、Hair Essence Oil，比单买更省。",
  },
  "/basic-duo": {
    product: "duo",
    title: "基本护理配套 Basic Duo｜Kata Zen",
    description: "洗发露 + 头皮精华水：先温和洁净，再养护发根。每天的基本功，从这两步开始，比单买更省。",
  },
  "/triple-preshampoo": {
    product: "triple",
    title: "Pre-Shampoo 三入组｜Kata Zen",
    description: "三瓶 Pre-Shampoo 一次备足，每次洗发前的第一步，日常护理不中断，比单买更省。",
  },
  "/protection-set": {
    product: "protection",
    title: "发丝防护配套 Protection Set｜Kata Zen",
    description: "护发乳 + 精华油：先抚平毛鳞片、滋养发丝，再锁住水分，减少毛躁开叉，让头发从中段到发尾柔顺有光泽。",
  },
};

const abs = (p) => (p && p.startsWith("http") ? p : SITE + (p || ""));

// 给 Google 的配送与退货资料（跟《配送政策》《退款与退货政策》一致；政策改了这里也要改）
// 配送：西马（半岛）+ 沙巴（内陆地区除外）+ 砂拉越主要城市，免运费。（跟 lib/states.js 一致；改配送范围时两边都要改）
// 西马用州属代码 ISO 3166-2:MY；沙巴用邮区编号范围，跳过内陆地区（Keningau、Tambunan、Tenom 等）
const PENINSULAR = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "14", "16"];
const SARAWAK_OK = [[93000, 93999], [94300, 94309], [95000, 95009], [96000, 96109], [96400, 96409], [97000, 97099], [97300, 97309], [98000, 98049], [98700, 98709]];
const SABAH_OK = [[88000, 88999], [89050, 89649], [89660, 89719], [89730, 89739], [89750, 89759], [89770, 89799], [89810, 89849], [89860, 89899], [89910, 89949], [89960, 91999]];
const SHIPPING = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "MYR" },
  shippingDestination: [
    ...PENINSULAR.map((r) => ({ "@type": "DefinedRegion", addressCountry: "MY", addressRegion: r })),
    { "@type": "DefinedRegion", addressCountry: "MY", postalCodeRange: [...SABAH_OK, ...SARAWAK_OK].map(([a, b]) => ({ "@type": "PostalCodeRangeSpecification", postalCodeBegin: String(a), postalCodeEnd: String(b) })) },
  ],
};
// 退货：一经售出，恕不退货（损坏／瑕疵／发错货另按政策处理）
const RETURNS = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "MY",
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  merchantReturnLink: SITE + "/refund-policy",
};

function productJson(p, url, description) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.isSet ? `${BRAND} ${p.name}` : `${BRAND} ${p.name} ${p.nameEn || ""}`.trim(),
    image: [abs(p.image)],
    description,
    brand: { "@type": "Brand", name: BRAND },
    sku: p.id,
    url,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "MYR",
      price: (p.price / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: BRAND },
      shippingDetails: SHIPPING,
      hasMerchantReturnPolicy: RETURNS,
    },
  };
  return data;
}

const ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: BRAND,
  legalName: "YKL Multi Sdn Bhd",
  url: SITE,
  logo: abs("/icon-512.png"),
  address: {
    "@type": "PostalAddress",
    streetAddress: "No. 8, Lorong Inang 1, Taman Bunga Raya, Jalan Baru",
    addressLocality: "Bukit Mertajam",
    postalCode: "13700",
    addressRegion: "Pulau Pinang",
    addressCountry: "MY",
  },
};

const WEBSITE = { "@context": "https://schema.org", "@type": "WebSite", name: BRAND, url: SITE, inLanguage: "zh" };

export default function Seo() {
  const router = useRouter();
  const path = (router.asPath || "/").split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const page = PAGES[path];
  if (!page) return null; // 其他页面（结账、后台等）不加

  const url = SITE + (path === "/" ? "/" : path);
  const product = page.product ? PRODUCTS[page.product] : null;
  const image = abs(product ? product.image : DEFAULT_IMAGE);
  const ld = product ? [productJson(product, url, page.description)] : path === "/" ? [ORG, WEBSITE] : [];

  return (
    <Head>
      <title key="title">{page.title}</title>
      <meta key="description" name="description" content={page.description} />
      <link key="canonical" rel="canonical" href={url} />
      <meta key="og:type" property="og:type" content={product ? "product" : "website"} />
      <meta key="og:site_name" property="og:site_name" content={BRAND} />
      <meta key="og:title" property="og:title" content={page.title} />
      <meta key="og:description" property="og:description" content={page.description} />
      <meta key="og:url" property="og:url" content={url} />
      <meta key="og:image" property="og:image" content={image} />
      <meta key="og:locale" property="og:locale" content="zh_MY" />
      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      {ld.map((d, i) => (
        <script key={"ld" + i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
    </Head>
  );
}
