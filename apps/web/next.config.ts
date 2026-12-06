import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@dukaan/contracts",
    "@dukaan/db",
    "@dukaan/domain",
    "@dukaan/tokens",
    "@dukaan/ui",
  ],
};

export default nextConfig;
