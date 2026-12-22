import Link from "next/link";
import { InquiryLink } from "@/components/storefront";
import { shop } from "@/lib/catalog";

export const metadata = { title: "Contact and directions" };

export default function Contact() {
  return (
    <main className="wrap inner">
      <p className="crumb">
        <Link href="/">Home</Link> / Contact
      </p>
      <h1>Visit the shop</h1>
      <div className="contact-grid">
        <section className="contact-card">
          <h2>{shop.name}</h2>
          <p>Butt Brothers</p>
          <a href="tel:+923238049787">+92 323 8049787</a>
          <address>{shop.address}</address>
          <a
            className="button"
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(shop.name + " " + shop.address)
            }
          >
            Get directions
          </a>
        </section>
        <section className="contact-card">
          <h2>Need help finding a part?</h2>
          <p>
            Bring your car make, model, year and the part number or a photo if
            available.
          </p>
          {!!shop.whatsapp && <InquiryLink />}
        </section>
      </div>
    </main>
  );
}
