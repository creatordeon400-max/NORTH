import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Disable Next.js auto-mutation of AGENTS.md; founder-controlled instructions remain authoritative.
  agentRules: false,
  experimental: {
    // Disable auto-emitted upgrade-instruction mutations in AGENTS.md.
    agentUpgrade: false,
  },
};

export default nextConfig;
