/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  transpilePackages: ['@demo-saas/ui', '@demo-saas/themes'],
  images: {
    domains: ['demo-saas-assets.s3.eu-north-1.amazonaws.com', 'images.unsplash.com'],
  },
}

module.exports = nextConfig
