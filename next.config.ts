import type { NextConfig } from "next";

// Every URL of the previous Wix site keeps working.
const moved: Record<string, string> = {
  "/kuta": "/",
  "/kuta-deluxe-room": "/#rooms",
  "/kuta-pool-access-room": "/#rooms",
  "/kuta-amnaya-room": "/#rooms",
  "/kuta-junior-suite": "/#rooms",
  "/kuta-amnaya-suite": "/#rooms",
  "/kuta-services-facilities": "/#services",
  "/kuta-about-bali": "/#contact",
  "/kuta-safety-security": "/#services",
  "/sukun-kuta-menu": "/#dining",
  "/sukunrestaurant": "/#dining",
  "/bhavaspa": "/#spa",
  "/amnaya-moments": "/#moments",
  "/compendium-kuta": "/#services",
  "/explore": "/",
  "/nusadua": "/#contact",
  "/nusadua-deluxe-room": "/#contact",
  "/nusadua-amnaya-room": "/#contact",
  "/nusadua-junior-suite": "/#contact",
  "/nusadua-amnaya-suite": "/#contact",
  "/sukun-nusadua-menu": "/#contact",
  "/nusadua-services-facilities": "/#contact",
  "/nusadua-about-bali": "/#contact",
  "/nusadua-safety-security": "/#contact",
  "/compendium-nusadua": "/#contact",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Photos are resized and compressed ahead of time (scripts/images.mjs), so Vercel Image Optimization is not used.
  images: { unoptimized: true },
  async redirects() {
    return Object.entries(moved).map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      // File names carry a content hash, so browsers may keep them for good.
      { source: "/img/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
