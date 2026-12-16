import { Html, Head, Main, NextScript } from "next/document";
export default function Document(props) {
  return (
    <Html lang={props.locale === "en" ? "en" : "zh"}>
      <Head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#F6F2EB" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400&family=Noto+Serif+SC:wght@300;400&display=swap" rel="stylesheet" />
      </Head>
      <body style={{ margin: 0, background: "#F6F2EB" }}>
        <Main />
        {/* 手机版自动微调（字号、留白、页首），只在屏幕 ≤640px 时生效 */}
        <script src="/mobile-tune.js" />
        <NextScript />
      </body>
    </Html>
  );
}
