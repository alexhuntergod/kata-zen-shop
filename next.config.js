/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Plasmic 里原本的结账页只是设计稿，真正的结账在 /pay
  async redirects() {
    return [
      { source: "/checkout", destination: "/pay", permanent: false },
      { source: "/bundle-checkout", destination: "/pay", permanent: false },
      { source: "/bundlecheckout", destination: "/pay", permanent: false },
    ];
  },
};
