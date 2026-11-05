import { Html, Head, Main, NextScript } from "next/document";
export default function Document() {
  return (
    <Html lang="zh">
      <Head>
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
