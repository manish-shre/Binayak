import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// Lets "npm run dev" work from 127.0.0.1 and from a phone on the same Wi-Fi, not only from localhost.
const localAddresses = ["127.0.0.1", ...Object.values(networkInterfaces()).flatMap((list) => (list ?? []).filter((a) => a.family === "IPv4").map((a) => a.address))];

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: [...new Set(localAddresses)],
  poweredByHeader: false,
  // Always treat this folder as the project, whatever lies in the folders above it.
  outputFileTracingRoot: process.cwd(),
  // sharp loads these libraries at run time, so the build cannot find them on its own.
  outputFileTracingIncludes: { "/*": ["./node_modules/@img/**/*"] },
  images: {
    // Uploaded files get a random name and never change, so keep resized copies for a month.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [640, 960, 1440, 2000],
    imageSizes: [128, 320, 480],
  },
  turbopack: {
    root: process.cwd(),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
