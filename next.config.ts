import type { NextConfig } from "next";

// STATIC_DEMO=1 produces a fully static export used to build the shareable
// single-file preview. The normal build is unaffected.
const staticDemo = process.env.STATIC_DEMO === "1";

const nextConfig: NextConfig = {
  ...(staticDemo ? { output: "export" as const, distDir: ".next-demo" } : {}),
};

export default nextConfig;
