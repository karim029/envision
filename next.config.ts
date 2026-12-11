import type { NextConfig } from "next";
import "./src/env";
import "./src/env.public";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    serverActions: {
      // CV upload: 2 MB max (MAX_CV_BYTES) + JD (≤ 10k chars, ≤ 40 KB) + multipart overhead.
      // Global: applies to every Server Action, so keep it just above the largest real need.
      bodySizeLimit: "3mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
