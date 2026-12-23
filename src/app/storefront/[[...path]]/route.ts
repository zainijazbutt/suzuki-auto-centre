import { getShopData } from "@/lib/shop-data";
import { shopPage, siteOrigin } from "@/lib/shop-page";

// Every shop address is answered here with a finished page (see next.config.ts).
export async function GET(
  request: Request,
  { params }: RouteContext<"/storefront/[[...path]]">,
) {
  const { path = [] } = await params;
  const page = shopPage(
    siteOrigin(request),
    "/" + path.map(encodeURIComponent).join("/"),
    new URL(request.url).search,
    request.headers.get("cookie") ?? "",
    await getShopData(),
  );
  if (page.location)
    return new Response(null, {
      status: page.status,
      headers: { Location: page.location },
    });
  return new Response(page.html, {
    status: page.status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-cache",
      ...(page.status === 503 ? { "Retry-After": "120" } : {}),
    },
  });
}
