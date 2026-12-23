import {
  accountRoutes,
  applyShopData,
  articles,
  closedCatalog,
  currentRoute,
  drawPage,
  escapeHtml,
  items,
  newAddress,
  ownPages,
  pageTitle,
  policies,
  tidyPath,
  visit,
  waiting,
} from "../../public/design-preview/pages.js";
import type { ShopData } from "./shop-data";
import { pageFacts } from "./shop-facts";
import { shopDocument } from "./shop-layout";

// Set SITE_URL to the shop's own domain, so every copy of a page names one address.
export const siteOrigin = (request: Request) => {
  if (process.env.SITE_URL) return new URL(process.env.SITE_URL).origin;
  const host = request.headers.get("host") ?? new URL(request.url).host;
  const scheme =
    request.headers.get("x-forwarded-proto")?.split(",")[0] ??
    new URL(request.url).protocol.replace(":", "");
  return `${scheme}://${host}`;
};
// A test copy sets HIDE_FROM_SEARCH=1 so it never competes with the real shop.
export const hidden = process.env.HIDE_FROM_SEARCH === "1";

let applied: ShopData | null = null;
let forBrowser: object | null = null;
export function takeShopData(data: ShopData) {
  if (applied === data) return;
  applyShopData(data);
  const lean = (entries: Record<string, unknown>[]) =>
    entries.map((entry) =>
      Object.fromEntries(
        Object.entries(entry).filter(
          ([name]) => !["id", "createdAt", "updatedAt"].includes(name),
        ),
      ),
    );
  forBrowser = Object.fromEntries(
    Object.entries(data).map(([name, entries]) => [
      name,
      Array.isArray(entries) ? lean(entries) : entries,
    ]),
  );
  applied = data;
}

// Draws one address from start to finish. Nothing here waits, so two visitors
// can never see each other's address or car.
export function shopPage(
  origin: string,
  pathname: string,
  search: string,
  cookie: string,
  data: ShopData | null,
): { status: number; location?: string; html?: string } {
  if (data) takeShopData(data);
  visit.address = () => ({ pathname, search });
  visit.cookie = () => cookie;

  const [current, query] = currentRoute() as [string, URLSearchParams];
  const oldView = current === "home" && query.get("view");
  if (oldView) {
    query.delete("view");
    const location = newAddress("#" + oldView, query.toString());
    if (location) {
      const next = new URL(location, origin);
      visit.address = () => next;
      return {
        status: 308,
        location: (tidyPath() || next.pathname) + next.search,
      };
    }
  }
  const tidy = tidyPath();
  if (tidy && tidy !== pathname && tidy !== encodeURI(pathname))
    return { status: 308, location: tidy + search };

  const needsCatalog =
    !data && !accountRoutes.includes(current) && !(current in policies);
  const lost =
    (current === "product" &&
      !items.some((item: string[]) => item[0] === query.get("id"))) ||
    (current === "article" &&
      !articles.some((entry: { id: string }) => entry.id === query.get("id")));
  const title = pageTitle();
  const missing = lost || title.startsWith("Page not found");
  const status = needsCatalog ? 503 : missing ? 404 : 200;
  const body = needsCatalog
    ? closedCatalog()
    : ownPages.includes(current)
      ? waiting()
      : drawPage();

  const facts = pageFacts(origin, current, query, pathname);
  const open = facts.indexed && status === 200 && !hidden;
  const meta = (attribute: string, name: string, content: string) =>
    `<meta ${attribute}="${name}" content="${escapeHtml(content)}">`;
  const shareTitle = title.replace(/ \| Suzuki Auto Centre$/, "");
  const head = [
    meta("name", "description", facts.description),
    meta(
      "name",
      "robots",
      open
        ? "index, follow, max-image-preview:large, max-snippet:-1"
        : "noindex, follow",
    ),
    ...(facts.indexed && status === 200
      ? [`<link rel="canonical" href="${escapeHtml(facts.canonical)}">`]
      : []),
    meta("property", "og:site_name", "Suzuki Auto Centre"),
    meta("property", "og:locale", "en_PK"),
    meta("property", "og:type", facts.kind),
    meta("property", "og:title", shareTitle),
    meta("property", "og:description", facts.description),
    meta("property", "og:url", facts.canonical),
    meta("property", "og:image", facts.image),
    meta("name", "twitter:card", "summary_large_image"),
  ].join("\n");
  return {
    status,
    html: shopDocument({
      title,
      head,
      body,
      facts: status === 200 ? facts.facts : [],
      data: forBrowser,
    }),
  };
}
