/** @type {import('next').NextConfig} */
const nextConfig = {
  // create-next-app 16.5 bật sẵn cacheComponents: true -> npm run build báo lỗi ở /checkout/success.
  // Đổi thành false và bỏ partialPrefetching để code Buổi 1 build được.
  cacheComponents: false,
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
