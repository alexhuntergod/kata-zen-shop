import { PlasmicComponent, PlasmicRootProvider, extractPlasmicQueryData } from "@plasmicapp/loader-nextjs";
import Error from "next/error";
import { useRouter } from "next/router";
import { PLASMIC, plasmicConfigured } from "../plasmic-init";

export default function PlasmicLoaderPage({ plasmicData, queryCache, notConfigured }) {
  const router = useRouter();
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
      pageRoute={pageMeta.path} pageParams={pageMeta.params} pageQuery={router.query}>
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
    <PlasmicRootProvider loader={PLASMIC} prefetchedData={plasmicData} pageRoute={pageMeta.path} pageParams={pageMeta.params}>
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
