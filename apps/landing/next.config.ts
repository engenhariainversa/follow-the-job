import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Imagem de produção = .next/standalone. Com a raiz do monorepo como tracing root, o standalone leva os
  // packages do workspace e o server fica em .next/standalone/apps/<app>/server.js. public/ e .next/static
  // NÃO vão junto: o Dockerfile copia os dois.
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../.."),
  transpilePackages: ["@repo/api-client", "@repo/types", "@repo/brand", "@repo/ui"],
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
