export type ShopData = {
  products: {
    code: string;
    name: string;
    category: string;
    make?: string;
    model?: string;
    updatedAt: string;
    [field: string]: unknown;
  }[];
  blogs: { code: string; updatedAt: string; [field: string]: unknown }[];
  departments: { name: string; [field: string]: unknown }[];
  policies: { code: string; updatedAt: string; [field: string]: unknown }[];
  banners: Record<string, unknown>[];
};

const freshFor = 10_000;
let kept: { at: number; data: ShopData } | undefined;
let loading: Promise<ShopData | null> | undefined;

async function load() {
  // A cold development server compiles the CMS routes on first request.
  const timeout = process.env.NODE_ENV === "development" ? 60000 : 15000;
  try {
    const response = await fetch("http://127.0.0.1:3003/shop-data", {
      cache: "no-store",
      signal: AbortSignal.timeout(timeout),
    });
    if (response.ok) kept = { at: Date.now(), data: await response.json() };
  } catch {
    // The last copy keeps the shop open while the CMS is offline.
  }
  return kept?.data ?? null;
}

// Edits in the CMS show in the shop within ten seconds.
export function getShopData(): Promise<ShopData | null> {
  if (kept && Date.now() - kept.at < freshFor)
    return Promise.resolve(kept.data);
  loading ??= load().finally(() => {
    loading = undefined;
  });
  return loading;
}
