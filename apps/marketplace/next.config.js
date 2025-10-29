/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@demo-saas/ui'],
  images: {
    domains: ['example.com', 'images.unsplash.com'],
  },
};

module.exports = nextConfig;
