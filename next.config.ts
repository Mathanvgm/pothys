import type { NextConfig } from 'next';

const isGithubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  serverExternalPackages: ['@imgly/background-removal-node', 'onnxruntime-node', 'sharp'],
  ...(isGithubPages
    ? {
        output: 'export' as const,
        basePath: '/pothys',
        trailingSlash: true,
        pageExtensions: ['tsx', 'jsx'],
        env: {
          NEXT_PUBLIC_BASE_PATH: '/pothys',
        },
      }
    : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
