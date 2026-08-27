import type { NextConfig } from "next";

// STATIC_DEMO=1 produces a fully static export used to build the shareable
// single-file preview. It has no backend at all — see lib/api/config.ts.
const staticDemo = process.env.STATIC_DEMO === "1";

const backend = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  ...(staticDemo ? { output: "export" as const, distDir: ".next-demo" } : {}),

  // مرورگر همیشه بک‌اند را هم‌ریشه می‌بیند. بدون این، کوکی نشست لاراول
  // cross-site می‌شود و برای فرستادنش هم SameSite=None لازم است هم CORS با
  // credentials — دو چیزی که هیچ‌کدام لازم نیستند وقتی یک rewrite کافی است.
  ...(staticDemo
    ? {}
    : {
        async rewrites() {
          return [
            { source: "/api/:path*", destination: `${backend}/api/:path*` },
            { source: "/sanctum/:path*", destination: `${backend}/sanctum/:path*` },
          ];
        },
      }),
};

export default nextConfig;
