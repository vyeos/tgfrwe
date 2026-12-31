import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The home pages and each app page have a root layout of their own, so the 404 page needs one too.
  experimental: { globalNotFound: true },
  redirects: async () => [
    // The blog is gone; send old links home.
    { source: "/blog/:path*", destination: "/", permanent: false },
    // Short addresses, easy to say in a video.
    { source: "/:app(hull|leaf|still|reel)", destination: "/projects/:app", permanent: false },
  ],
};

export default nextConfig;
