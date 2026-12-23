import {
  carHref,
  catalogUrl,
  categoryHref,
  escapeHtml,
  items,
  makes,
  partsFor,
  policies,
  productHref,
} from "../../../public/design-preview/pages.js";
import { getShopData } from "@/lib/shop-data";
import { siteOrigin, takeShopData } from "@/lib/shop-page";

export async function GET(request: Request) {
  const data = await getShopData();
  if (!data)
    return new Response(null, {
      status: 503,
      headers: { "Retry-After": "120" },
    });
  takeShopData(data);
  const dates = new Map(
    [...data.products, ...data.blogs, ...data.policies].map((entry) => [
      entry.code,
      entry.updatedAt,
    ]),
  );
  const entries: [string, string?][] = [
    ["/"],
    ["/categories"],
    ["/catalog"],
    ["/vehicles"],
    ...Object.keys(makes)
      .filter((make) => partsFor({ make }))
      .map((make): [string] => [catalogUrl({ make })]),
    ...[...new Set(items.map((item) => item[5]))].map((name): [string] => [
      categoryHref(name),
    ]),
    ...Object.entries(makes as Record<string, string[]>).flatMap(
      ([make, models]) =>
        models
          .filter((model) => partsFor({ make, model }))
          .map((model): [string] => [carHref({ make, model })]),
    ),
    ...data.products.map((entry): [string, string] => [
      productHref([entry.code]),
      entry.updatedAt,
    ]),
    ["/blog"],
    ...data.blogs.map((entry): [string, string] => [
      "/blog/" + encodeURIComponent(entry.code),
      entry.updatedAt,
    ]),
    ["/about"],
    ["/contact"],
    ["/faq"],
    ["/fitment"],
    ["/compare"],
    ...Object.keys(policies).map((code): [string, string?] => [
      "/" + code,
      dates.get(code),
    ]),
  ];
  const origin = siteOrigin(request);
  const urls = entries.map(
    ([path, changed]) =>
      `<url><loc>${escapeHtml(origin + path)}</loc>${changed ? `<lastmod>${changed.slice(0, 10)}</lastmod>` : ""}</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
