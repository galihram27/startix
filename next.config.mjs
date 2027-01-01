/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Thumbnail dari bucket publik Supabase
    remotePatterns: [new URL("/storage/v1/object/public/artworks/**", process.env.NEXT_PUBLIC_SUPABASE_URL)],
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
