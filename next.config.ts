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
  // The shop's files live in public/design-preview; visitors never see that folder.
  async rewrites() {
    const folder = "/design-preview";
    const pages = [
      "categories", "catalog", "vehicles", "compare", "cart", "checkout", "received",
      "about", "contact", "faq", "fitment", "inquiry", "blog",
      "shipping", "returns", "privacy", "terms",
      "account", "register", "track", "forgot", "reset", "verify", "resend",
    ];
    const shop = [
      "/", "/:page(" + pages.join("|") + ")",
      "/product/:slug", "/category/:slug", "/blog/:slug", "/vehicles/:make/:model",
    ];
    return {
      beforeFiles: [
        ...shop.map((source) => ({source, destination: folder + "/index.html"})),
        {source: "/:file(store\\.css|customer\\.js|preview\\.js)", destination: folder + "/:file"},
        {source: "/assets/:path*", destination: folder + "/assets/:path*"},
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
