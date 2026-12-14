import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Programs live outside public/ and are read by the members-only program route at run time.
  outputFileTracingIncludes: {
    "/tour/events/[slug]/program": ["./programs/**/*"],
  },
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
      // Programs used to be public files here; send old links to the event page, where members open them.
      { source: "/events/:slug/program.:ext(pdf|html)", destination: "/tour/events/:slug", permanent: false },
      { source: "/events/:slug", destination: "/tour/events/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
