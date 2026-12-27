import type { NextConfig } from "next";

// Cloudflare hang fix: this site is fully client-side (Supabase from the
// browser, no API routes, no middleware, no server data), so it does not
// need a Worker rendering every request. Static export serves plain HTML
// from Cloudflare assets — no cross-request promise, no 1101, no hang.
// cacheComponents / PPR stay OFF (never enable them here).
const nextConfig: NextConfig = {
  output: "export",
  cacheComponents: false,
  images: { unoptimized: true },
};

export default nextConfig;
