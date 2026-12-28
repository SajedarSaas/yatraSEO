import type { NextConfig } from "next";

const NOINDEX_HEADER = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: ["@prisma/client", "prisma"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        has: [{ type: "host", value: "(.*)\\.vercel\\.app" }],
        headers: NOINDEX_HEADER,
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      { source: "/api/:path*", headers: NOINDEX_HEADER },
      { source: "/admin", headers: NOINDEX_HEADER },
      { source: "/admin/:path*", headers: NOINDEX_HEADER },
      { source: "/dashboard", headers: NOINDEX_HEADER },
      { source: "/dashboard/:path*", headers: NOINDEX_HEADER },
      { source: "/onboarding", headers: NOINDEX_HEADER },
      { source: "/billing", headers: NOINDEX_HEADER },
      { source: "/integrations", headers: NOINDEX_HEADER },
      { source: "/plan", headers: NOINDEX_HEADER },
      { source: "/schedule", headers: NOINDEX_HEADER },
      { source: "/articles", headers: NOINDEX_HEADER },
      { source: "/articles/:path*", headers: NOINDEX_HEADER },
      { source: "/login", headers: NOINDEX_HEADER },
    ];
  },
};

export default nextConfig;
