import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {source: "/shop", destination: "/catalog", permanent: false},
      {source: "/shop/:slug", destination: "/product/:slug", permanent: false},
      // Links shared before the shop moved to the site's own address.
      {source: "/design-preview", destination: "/", permanent: false},
      {source: "/design-preview/index.html", destination: "/", permanent: false},
    ];
  },
  // Pages come finished from src/app/storefront; their styles, scripts and
  // pictures live in public/design-preview. Visitors see neither folder name.
  async rewrites() {
    const folder = "/design-preview";
    const pages = [
      "categories", "catalog", "vehicles", "compare", "cart", "checkout", "received",
      "about", "contact", "faq", "fitment", "inquiry", "blog",
      "shipping", "returns", "privacy", "terms",
      "account", "register", "track", "forgot", "reset", "verify", "resend",
    ];
    const shop = [
      "/:page(" + pages.join("|") + ")",
      "/product/:slug", "/category/:slug", "/blog/:slug", "/vehicles/:make/:model",
    ];
    return {
      beforeFiles: [
        {source: "/", destination: "/storefront"},
        ...shop.map((source) => ({source, destination: "/storefront" + source.replace(/\(.*\)/, "")})),
        {source: "/:file(store\\.css|pages\\.js|customer\\.js|motion\\.js|preview\\.js)", destination: folder + "/:file"},
        {source: "/assets/:path*", destination: folder + "/assets/:path*"},
      ],
      afterFiles: [],
      // Any other address gets the shop's own "Page not found".
      fallback: [{source: "/:path*", destination: "/storefront/:path*"}],
    };
  },
  // Photos, film and fonts are kept by the browser for a day, then checked again.
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [{
      source: "/assets/:path*",
      headers: [{key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800"}],
    }];
  },
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
