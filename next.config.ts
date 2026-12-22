import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const isCapacitor = process.env.CAPACITOR_BUILD === "true";
const basePath = isGitHubPages ? "/home-designer-3d" : "";

const nextConfig: NextConfig = {
  ...(isGitHubPages || isCapacitor
    ? {
        output: "export",
        ...(basePath ? { basePath } : {}),
        trailingSlash: true,
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
