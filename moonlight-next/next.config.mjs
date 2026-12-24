/** @type {import('next').NextConfig} */
const isPages = process.env.GITHUB_PAGES === 'true';

const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  basePath: isPages ? '/moonlight-app' : '',
  assetPrefix: isPages ? '/moonlight-app/' : '',
};

export default nextConfig;
