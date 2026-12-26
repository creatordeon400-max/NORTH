import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Disable Next.js auto-mutation of AGENTS.md; founder-controlled instructions remain authoritative.
  agentRules: false,
  // Allow local dev access via the named loopback host (no public exposure).
  allowedDevOrigins: ["north.localhost"],
  experimental: {
    // Enables forbidden()/forbidden.tsx so role violations return a real 403 UI.
    authInterrupts: true,
    // Disable auto-emitted upgrade-instruction mutations in AGENTS.md.
    agentUpgrade: false,
  },
};

export default nextConfig;
