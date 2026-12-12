/** @type {import('next').NextConfig} */
const nextConfig = {
  // Old browse pages were folded into the single /shop catalog (filters live in the
  // query string); keep old links working.
  async redirects() {
    return [
      { source: "/shop/major", destination: "/shop?category=major", permanent: false },
      { source: "/shop/major/:slug", destination: "/shop?major=:slug", permanent: false },
      { source: "/shop/merch", destination: "/shop?category=merch", permanent: false },
      { source: "/shop/universities", destination: "/shop", permanent: false },
      { source: "/shop/university", destination: "/shop", permanent: false },
      {
        source: "/shop/university/:slug*",
        destination: "/shop",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
    unoptimized: true, // For MVP, can optimize later
  },
}

module.exports = nextConfig
