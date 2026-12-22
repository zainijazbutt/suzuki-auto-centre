import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryLink, PartArt, ProductCard } from "@/components/storefront";
import { products } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export default async function ProductPage({
  params,
}: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const alternatives = products.filter(
    (item) => item.slug !== slug && item.name === product.name,
  );
  return (
    <main className="wrap inner">
      <p className="crumb">
        <Link href="/">Home</Link> / <Link href="/shop">Parts catalog</Link> /{" "}
        {product.name}
      </p>
      <div className="detail">
        <div className="product-art detail-art">
          <span className="sample">Sample listing</span>
          <PartArt kind={product.icon} />
        </div>
        <div>
          <p className="eyebrow">{product.manufacturer || product.category}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">Contact for price</p>
          <dl>
            <div>
              <dt>Vehicle</dt>
              <dd>
                {product.make || "Confirm with shop"} {product.model}
              </dd>
            </div>
            <div>
              <dt>Part number</dt>
              <dd>Pending verification</dd>
            </div>
            <div>
              <dt>Model year and fitment</dt>
              <dd>Confirm with shop</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>Confirm with shop</dd>
            </div>
          </dl>
          <InquiryLink product={product} />
        </div>
      </div>
      {alternatives.length > 0 && (
        <section className="block">
          <div className="section-head">
            <h2>Other brands for {product.model}</h2>
          </div>
          <div className="product-grid">
            {alternatives.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
