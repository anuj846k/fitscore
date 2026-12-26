import { createHash } from "node:crypto";
import type { NextConfig } from "next";
import { USTAD_LINES } from "./src/lib/coach/ustad.ts";

const securityHeaders = [
  // The camera is only used by this site's own pages; nothing else is needed.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  // Change the clip URLs when the voice or script changes. Keep the voice ID on the server.
  env: {
    NEXT_PUBLIC_USTAD_VOICE_VERSION: createHash("sha256")
      .update(process.env.SARVAM_USTAD_VOICE_ID?.trim() || "ratan_hi_sports")
      .update(JSON.stringify(USTAD_LINES))
      .digest("hex")
      .slice(0, 12),
  },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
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
      { source: "/:path*", headers: securityHeaders },
      // The model and wasm files never change for a given version, so browsers can keep them.
      { source: "/(models|mediapipe)/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
    ];
  },
};

export default nextConfig;
