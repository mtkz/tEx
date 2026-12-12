import type { NextConfig } from "next";
import withBundleAnalyzer from "@next/bundle-analyzer";

const nextConfig: NextConfig = {
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'payhubix.storage.iran.liara.space',
        pathname: '/**',
      },
    ],
  },
  async rewrites() {
    return [
      { source: '/api/v1/auth/:path*', destination: 'http://127.0.0.1:8081/api/v1/auth/:path*' },
      { source: '/api/v1/users/:path*', destination: 'http://127.0.0.1:8082/api/v1/users/:path*' },
      { source: '/api/v1/wallet/:path*', destination: 'http://127.0.0.1:8083/api/v1/wallet/:path*' },
      { source: '/api/v1/:path*', destination: 'http://127.0.0.1:8084/api/v1/:path*' },
      { source: '/ws/account', destination: 'http://127.0.0.1:8084/ws/account' },
    ];
  },
};

export default withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
})(nextConfig);