import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@cms/shared", "@cms/db"],
  experimental: {
    // Prisma/monorepo friendliness in some setups
    externalDir: true
  }
};

export default nextConfig;
