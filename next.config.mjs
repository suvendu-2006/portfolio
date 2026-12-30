/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "t8dgxtkdndohast0.public.blob.vercel-storage.com",
        pathname: "/studio/**",
      },
    ],
  },
  experimental: {
    outputFileTracingExcludes: {
      "/api/landsat-og": ["./public/images/**", "./public/videos/**"],
    },
  },
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
