import type { NextConfig } from "next";
import redirectsConfig from "./redirects.config";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: { authInterrupts: true },
  // v7 is its own project; don't let Next pick the parent folder's lockfile as the root
  turbopack: { root: __dirname },
  // Keep URLs of the previous site working
  redirects: async () => redirectsConfig,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "play-lh.googleusercontent.com" }
    ]
  }
};

export default nextConfig;
