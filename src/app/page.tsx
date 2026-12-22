import { Banner } from "@/components/banner";
import Link from "next/link";
import { CategoryLink, ProductCard } from "@/components/storefront";
import { VehicleFinder } from "@/components/vehicle-finder";
import { catalogUrl, categories, makes, products } from "@/lib/catalog";

export default function Home() {
  return (
    <main>
      <Banner />
      <div className="wrap finder-wrap" id="vehicles">
        <VehicleFinder />
      </div>
      <section className="wrap block" id="categories">
        <div className="section-head">
          <h2>Shop by category</h2>
          <Link href="/categories">All categories &rarr;</Link>
        </div>
        <div className="categories">
          {categories.map((item) => (
            <CategoryLink key={item.name} {...item} />
          ))}
        </div>
      </section>
      <section className="wrap block vehicle-block">
        <div className="section-head">
          <h2>Browse by car make</h2>
        </div>
        <div className="makes">
          {makes.map((make) => (
            <Link key={make} href={catalogUrl({ make })}>
              <span
                style={{
                  backgroundImage:
                    "url(/design-preview/assets/brand-" +
                    make.toLowerCase() +
                    ".png)",
                }}
              />
              {make}
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap block">
        <div className="section-head">
          <h2>Featured parts</h2>
          <Link href="/shop">View all parts</Link>
        </div>
        <div className="product-grid">
          {[products[3], products[6], products[7], products[4]].map(
            (product) => (
              <ProductCard key={product.slug} product={product} />
            ),
          )}
        </div>
      </section>
      <section className="wrap block visit">
        <div>
          <h2>Visit our shop in Lahore</h2>
          <p>Sabzazar, near Bijli Ghar, Multan Road</p>
        </div>
        <Link className="button" href="/contact">
          Shop details
        </Link>
      </section>
    </main>
  );
}
