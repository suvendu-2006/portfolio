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
};

export default nextConfig;
