/** @type {import('next').NextConfig} */
const nextConfig = {
  // School browsing was removed from the store; keep old links working.
  async redirects() {
    return [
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
