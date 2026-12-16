import { PlasmicComponent, PlasmicRootProvider, extractPlasmicQueryData } from "@plasmicapp/loader-nextjs";
import Error from "next/error";
import { useRouter } from "next/router";
import { PLASMIC, plasmicConfigured } from "../plasmic-init";
import { usePreview } from "../lib/preview";

// Plasmic 的全局变体：Locale = English（英文版）、Preview = On（预览模式才看得到的内容）
function variantsFor(locale, preview) {
  const v = [];
  if (locale === "en") v.push({ name: "Locale", value: "English" });
  if (preview) v.push({ name: "Preview", value: "On" });
  return v;
}

export default function PlasmicLoaderPage({ plasmicData, queryCache, notConfigured }) {
  const router = useRouter();
  const preview = usePreview();
  if (notConfigured) {
    return (
      <div style={{ padding: 60, fontFamily: "sans-serif", lineHeight: 2 }}>
        <h1>Kata Zen</h1>
        <p>还没设定 Plasmic：请在 Netlify 加入环境变量 NEXT_PUBLIC_PLASMIC_PROJECT_ID 和 NEXT_PUBLIC_PLASMIC_PROJECT_TOKEN。</p>
        <p><a href="/demo">→ 打开购物车测试页</a></p>
      </div>
    );
  }
  if (!plasmicData || plasmicData.entryCompMetas.length === 0) return <Error statusCode={404} />;
  const pageMeta = plasmicData.entryCompMetas[0];
  return (
    <PlasmicRootProvider loader={PLASMIC} prefetchedData={plasmicData} prefetchedQueryData={queryCache}
      pageRoute={pageMeta.path} pageParams={pageMeta.params} pageQuery={router.query}
      globalVariants={variantsFor(router.locale, preview)}>
      <PlasmicComponent component={pageMeta.displayName} />
    </PlasmicRootProvider>
  );
}

export const getStaticProps = async (context) => {
  if (!plasmicConfigured) return { props: { notConfigured: true } };
  const { catchall } = context.params ?? {};
  const plasmicPath = typeof catchall === "string" ? catchall : Array.isArray(catchall) ? `/${catchall.join("/")}` : "/";
  const plasmicData = await PLASMIC.maybeFetchComponentData(plasmicPath);
  if (!plasmicData) return { props: {}, notFound: true };
  const pageMeta = plasmicData.entryCompMetas[0];
  const queryCache = await extractPlasmicQueryData(
    <PlasmicRootProvider loader={PLASMIC} prefetchedData={plasmicData} pageRoute={pageMeta.path} pageParams={pageMeta.params}
      globalVariants={variantsFor(context.locale, false)}>
      <PlasmicComponent component={pageMeta.displayName} />
    </PlasmicRootProvider>
  );
  return { props: { plasmicData, queryCache }, revalidate: 60 };
};

export const getStaticPaths = async () => {
  if (!plasmicConfigured) return { paths: [{ params: { catchall: [] } }], fallback: "blocking" };
  const pageModules = await PLASMIC.fetchPages();
  return {
    paths: pageModules.map((mod) => ({ params: { catchall: mod.path.substring(1).split("/").filter(Boolean) } })),
    fallback: "blocking",
  };
};
