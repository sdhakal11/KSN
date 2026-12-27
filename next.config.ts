import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages: the GitHub Actions workflow sets KSN_STATIC_EXPORT=1
 * and NEXT_PUBLIC_BASE_PATH ("/KSN" on sdhakal11.github.io, empty on a custom domain).
 * The site is rebuilt from the Google Sheet every hour, so it has no server.
 */
const staticExport = process.env.KSN_STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  ...(staticExport && { output: "export", trailingSlash: true, basePath }),
  // Static exports don't support Cache Components yet, so the export build turns them off
  // and keeps "use cache" working with experimental.useCache.
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  experimental: {
    ...(staticExport && { useCache: true }),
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
  // Redirects need a server, so the static export handles "/" with scripts/static-extras.mjs.
  ...(!staticExport && { redirects }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

async function redirects() {
  // Default language is Nepali. Paths without a language prefix go to /ne.
  return [
    { source: "/", destination: "/ne", permanent: false },
    { source: "/products", destination: "/ne/products", permanent: false },
    { source: "/products/:id", destination: "/ne/products/:id", permanent: false },
    { source: "/branches", destination: "/ne/branches", permanent: false },
  ];
}

export default nextConfig;
