import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const config: NextConfig = {
  transpilePackages: ["@repo/core"],
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default createNextIntlPlugin()(config);
