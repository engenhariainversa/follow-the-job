import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/api-client", "@repo/types"],
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
