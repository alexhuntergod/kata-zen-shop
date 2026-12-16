/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // 中文版（默认，网址不变）+ 英文版（网址前加 /en）。英文版公开前由 middleware.js 挡住。
  i18n: { locales: ["zh", "en"], defaultLocale: "zh", localeDetection: false },
  // Plasmic 里原本的结账页只是设计稿，真正的结账在 /pay
  async redirects() {
    return [
      { source: "/checkout", destination: "/pay", permanent: false },
      { source: "/bundle-checkout", destination: "/pay", permanent: false },
      { source: "/bundlecheckout", destination: "/pay", permanent: false },
    ];
  },
};
