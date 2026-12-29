import type { NextConfig } from "next";

// No usage reports to the maker of Next.js, on any computer.
process.env.NEXT_TELEMETRY_DISABLED = "1";

export default {
  poweredByHeader: false,
  skipProxyUrlNormalize: true, // The proxy sees addresses as they were sent (PERM-3).
  images: { unoptimized: true },
  // PERM-9: search engines are asked not to list anything.
  headers: async () => [
    { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
  ],
  // CLAUDE.md holds our rules, and an update is a pull request that somebody asked for.
  agentRules: false,
  experimental: { agentUpgrade: false },
} satisfies NextConfig;
