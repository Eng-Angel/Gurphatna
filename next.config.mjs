/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    const immutable = [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    ];
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      { source: "/fonts/(.*)", headers: immutable },
      { source: "/room/(.*)", headers: immutable },
      { source: "/book/(.*)", headers: immutable },
      { source: "/stickers/(.*)", headers: immutable },
      { source: "/sfx/(.*)", headers: immutable },
      { source: "/music/(.*)", headers: immutable },
      { source: "/models/(.*)", headers: immutable },
      { source: "/icons/(.*)", headers: immutable },
      {
        source: "/photos/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
