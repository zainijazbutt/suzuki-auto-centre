export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name");
  if (!name || !/^upload-[a-f0-9-]{36}\.webp$/.test(name)) return new Response(null, { status: 404 });
  const photo = await fetch("http://127.0.0.1:3003/shop-photo?name=" + name, {
    signal: AbortSignal.timeout(15000),
  });
  if (!photo.ok) return new Response(null, { status: photo.status });
  return new Response(photo.body, {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
