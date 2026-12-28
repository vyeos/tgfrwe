import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The blog is gone; send old links home.
  redirects: async () => [{ source: "/blog/:path*", destination: "/", permanent: false }],
};

export default nextConfig;
