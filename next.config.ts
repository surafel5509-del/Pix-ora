import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
    // Provider media comes from third-party CDNs; we optimize via our proxy where needed.
    unoptimized: false,
  },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
