import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Events moved under /tour; keep the old links working.
  async redirects() {
    return [
      { source: "/events", destination: "/tour/events", permanent: true },
      {
        source: "/events/homecoming-2025",
        destination: "/tour/events/homecoming-major-2025",
        permanent: true,
      },
      {
        source: "/events/mistwood-2026",
        destination: "/tour/events/bachelor-major-2026",
        permanent: true,
      },
      { source: "/events/:slug", destination: "/tour/events/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
