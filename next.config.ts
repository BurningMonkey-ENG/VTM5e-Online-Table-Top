import type { NextConfig } from "next";

// No usage reports to the maker of Next.js, on any computer.
process.env.NEXT_TELEMETRY_DISABLED = "1";

export default {
  poweredByHeader: false,
  // CLAUDE.md holds our rules, and an update is a pull request that somebody asked for.
  agentRules: false,
  experimental: { agentUpgrade: false },
} satisfies NextConfig;
