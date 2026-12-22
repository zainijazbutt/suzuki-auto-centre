import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    const shop = "/design-preview/index.html";
    return [
      {source: "/", destination: shop, permanent: false},
      {source: "/shop", destination: shop + "?view=catalog", permanent: false},
      {source: "/categories", destination: shop + "?view=categories", permanent: false},
      {source: "/contact", destination: shop + "?view=contact", permanent: false},
      {source: "/shop/:slug", destination: shop + "?view=product&slug=:slug", permanent: false},
    ];
  },
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
