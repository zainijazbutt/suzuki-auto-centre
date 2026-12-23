import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {source: "/shop", destination: "/?view=catalog", permanent: false},
      {source: "/categories", destination: "/?view=categories", permanent: false},
      {source: "/contact", destination: "/?view=contact", permanent: false},
      {source: "/shop/:slug", destination: "/?view=product&slug=:slug", permanent: false},
      // Links shared before the shop moved to the site's own address.
      {source: "/design-preview", destination: "/", permanent: false},
      {source: "/design-preview/index.html", destination: "/", permanent: false},
    ];
  },
  // The shop's files live in public/design-preview; visitors only see "/".
  async rewrites() {
    const folder = "/design-preview";
    return {
      beforeFiles: [
        {source: "/", destination: folder + "/index.html"},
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
