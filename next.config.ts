import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Data lives in a local JSON file (see src/lib/db.ts) and is read on every
  // request, so we use the classic dynamic rendering model.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: {
      // Allow image uploads from the admin dashboard.
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
