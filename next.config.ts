import type { NextConfig } from "next";

// Static export (output: "export") + basePath were needed for GitHub Pages,
// which can only serve static files. On the VPS the site runs as a normal
// Node.js process (`next start`) served from the domain root — see
// ADMIN-ARCHITECTURE.html — so neither is needed anymore.
const nextConfig: NextConfig = {
  async rewrites() {
    return { beforeFiles: [{ source: "/images/:filename", destination: "/api/media/:filename" }] };
  },
};

export default nextConfig;
