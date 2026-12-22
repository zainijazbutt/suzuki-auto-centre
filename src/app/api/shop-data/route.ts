export async function GET() {
  // A cold development server compiles the CMS routes on first request.
  const timeout = process.env.NODE_ENV === "development" ? 60000 : 15000;
  try {
    const response = await fetch("http://127.0.0.1:3003/shop-data", {
      cache: "no-store",
      signal: AbortSignal.timeout(timeout),
    });
    if (response.ok) {
      return Response.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
    }
  } catch {
    // The storefront offers a retry and direct contact when the CMS is offline.
  }
  return Response.json({error: "Shop data unavailable"}, {status: 503});
}
