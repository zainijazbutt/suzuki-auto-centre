import Link from "next/link";
import { catalogUrl, shop, type Product } from "@/lib/catalog";
import { Navigation } from "./banner";
export function Icon({ name }: { name: string }) {
  const shapes: Record<string, string> = {
    pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    phone: "M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q0 2-3 2Q3 19 2 5Q2 3 4 3Z",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",
    car: "M3 11l3-7h12l3 7M3 11h18l1 2v6H2v-6zM5 19v2m14-2v2M6 15h2m8 0h2M1 9h2m18 0h2",
  };
  return (
    <svg
      aria-hidden
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={shapes[name]} />
    </svg>
  );
}
function Logo() {
  return (
    <Link className="logo" href="/">
      <b>Suzuki Auto Centre</b>
      <small>Butt Brothers</small>
    </Link>
  );
}
export function Header() {
  return (
    <header>
      <div className="top">
        <div className="wrap">
          <Link href="/contact">
            <Icon name="pin" />
            Sabzazar, Multan Road, Lahore
          </Link>
          <a href="tel:+923238049787">
            <Icon name="phone" />
            +92 323 8049787
          </a>
        </div>
      </div>
      <div className="wrap mast">
        <Logo />
        <Navigation />
        <form action="/shop" className="search">
          <button aria-label="Search">
            <Icon name="search" />
          </button>
          <input
            name="q"
            aria-label="Search parts"
            type="search"
            placeholder="Search parts…"
          />
        </form>
        <a className="wa" href={"https://wa.me/" + shop.whatsapp}>
          WhatsApp
        </a>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Logo />
        <p>{shop.address}</p>
        <Link href="/shop">Shop parts</Link>
        <Link href="/contact">Contact & directions</Link>
        <Link href="/design-preview/index.html#shipping">Shipping Policy</Link>
        <Link href="/design-preview/index.html#returns">Return &amp; Refund Policy</Link>
        <Link href="/design-preview/index.html#terms">Terms &amp; Conditions</Link>
        <Link href="/design-preview/index.html#privacy">Privacy Policy</Link>
      </div>
    </footer>
  );
}
export function PartArt({ kind }: { kind: string }) {
  return (
    <span
      className="art"
      aria-hidden
      style={{
        backgroundImage: "url(/design-preview/assets/" + kind + ".webp)",
      }}
    />
  );
}
export function CategoryLink({ name, icon }: { name: string; icon: string }) {
  return (
    <Link href={catalogUrl({ category: name })} className="category">
      <PartArt kind={icon} />
      <strong>{name}</strong>
      <span aria-hidden>↗</span>
    </Link>
  );
}
export function ProductCard({ product: p }: { product: Product }) {
  return (
    <Link className="product-card" href={"/shop/" + p.slug}>
      <div className="product-art">
        <PartArt kind={p.icon} />
        <span className="sample">Sample listing</span>
      </div>
      <div className="product-text">
        <small>{p.manufacturer || p.make || p.category}</small>
        <h3>{p.name}</h3>
        <span>Check price & fitment →</span>
      </div>
    </Link>
  );
}
export function InquiryLink({ product: p }: { product?: Product }) {
  return (
    <a
      className="button"
      href={
        "https://wa.me/" +
        shop.whatsapp +
        "?text=" +
        encodeURIComponent(
          "Assalam o Alaikum, please confirm price and availability for " +
            (p
              ? [p.name, p.manufacturer].filter(Boolean).join(" – ")
              : "a spare part") +
            ". My vehicle and year: ",
        )
      }
    >
      Ask on WhatsApp
    </a>
  );
}
