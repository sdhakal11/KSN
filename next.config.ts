import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // 404 page for URLs outside /ne and /en (the root layout lives under [lang]).
    globalNotFound: true,
  },
  // Lets phones on the same Wi-Fi open the dev server by the computer's IP
  // (e.g. http://192.168.1.5:3000). Only affects `npm run dev`.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
  // exceljs is only used on the server to read the Google Sheet export.
  serverExternalPackages: ["exceljs"],
  cacheLife: {
    // Data from the Google Sheet: the site checks for changes every 5 minutes.
    sheet: {
      stale: 60,
      revalidate: 300,
      expire: 60 * 60 * 24,
    },
  },
  async redirects() {
    // Default language is Nepali. Paths without a language prefix go to /ne.
    return [
      { source: "/", destination: "/ne", permanent: false },
      { source: "/products", destination: "/ne/products", permanent: false },
      { source: "/products/:id", destination: "/ne/products/:id", permanent: false },
      { source: "/branches", destination: "/ne/branches", permanent: false },
    ];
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
