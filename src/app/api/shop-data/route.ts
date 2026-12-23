import { getShopData } from "@/lib/shop-data";

export async function GET() {
  const data = await getShopData();
  return data
    ? Response.json(data, { headers: { "Cache-Control": "no-store" } })
    : Response.json({ error: "Shop data unavailable" }, { status: 503 });
}
