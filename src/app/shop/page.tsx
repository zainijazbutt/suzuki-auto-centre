import { Suspense } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/storefront";
import { categories, makes, models, products } from "@/lib/catalog";

export const metadata = { title: "Parts catalog" };

async function Results({
  searchParams,
}: Pick<PageProps<"/shop">, "searchParams">) {
  const params = await searchParams;
  function read(key: string) {
    const value = params[key];
    return typeof value === "string" ? value.trim() : "";
  }
  const q = read("q"),
    make = read("make"),
    model = read("model"),
    category = read("category"),
    brand = read("brand");
  const brands = [
    ...new Set(
      products.flatMap((item) =>
        item.manufacturer ? [item.manufacturer] : [],
      ),
    ),
  ];
  const result = products.filter(
    (item) =>
      (!make || item.make === make) &&
      (!model || item.model === model) &&
      (!category || item.category === category) &&
      (!brand || item.manufacturer === brand) &&
      q
        .toLowerCase()
        .split(/\s+/)
        .every((term) =>
          [item.name, item.make, item.model, item.manufacturer, item.category]
            .join(" ")
            .toLowerCase()
            .includes(term),
        ),
  );
  return (
    <div className="catalog-layout">
      <form key={JSON.stringify(params)} className="filters" action="/shop">
        <h2>Filter parts</h2>
        <label>
          Search
          <input
            name="q"
            defaultValue={q}
            placeholder="Name, vehicle or brand"
          />
        </label>
        <label>
          Make
          <select name="make" defaultValue={make}>
            <option value="">All makes</option>
            {makes.map((entry) => (
              <option key={entry}>{entry}</option>
            ))}
          </select>
        </label>
        <label>
          Model
          <select name="model" defaultValue={model}>
            <option value="">All models</option>
            {Object.values(models)
              .flat()
              .map((entry) => (
                <option key={entry}>{entry}</option>
              ))}
          </select>
        </label>
        <label>
          Category
          <select name="category" defaultValue={category}>
            <option value="">All categories</option>
            <option>Lights</option>
            {categories.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Part brand
          <select name="brand" defaultValue={brand}>
            <option value="">All brands</option>
            {brands.map((entry) => (
              <option key={entry}>{entry}</option>
            ))}
          </select>
        </label>
        <button className="button">Apply filters</button>
        <Link href="/shop">Clear filters</Link>
      </form>
      <div>
        <p className="result-count">
          {result.length}{" "}
          {result.length === 1 ? "sample listing" : "sample listings"}
          {q ? " matching " + q : ""}
        </p>
        {result.length ? (
          <div className="product-grid catalog-products">
            {result.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h2>No matching parts</h2>
            <p>
              We may still have this part in Lahore.{" "}
              <Link href="/contact">Ask the shop</Link> or clear your filters.
            </p>
            <Link className="outline" href="/shop">
              Show all parts
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Shop({ searchParams }: PageProps<"/shop">) {
  return (
    <main className="wrap inner">
      <p className="crumb">
        <Link href="/">Home</Link> / Parts catalog
      </p>
      <h1>Parts catalog</h1>
      <Suspense fallback={<p>Loading parts…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
