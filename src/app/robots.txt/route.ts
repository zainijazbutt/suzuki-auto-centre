import { hidden, siteOrigin } from "@/lib/shop-page";

// Every crawler may read the shop. Product photos live under /api, so they are
// opened one by one; the rest of /api is for the shop's own forms.
export async function GET(request: Request) {
  const lines = hidden
    ? ["User-agent: *", "Allow: /"]
    : [
        "User-agent: *",
        "Allow: /",
        "Allow: /api/shop-photo",
        "Disallow: /api/",
        "",
        `Sitemap: ${siteOrigin(request)}/sitemap.xml`,
      ];
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
