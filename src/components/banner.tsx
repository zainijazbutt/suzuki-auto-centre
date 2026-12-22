"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

export function Navigation() {
  const path = usePathname();

  return (
    <nav aria-label="Main">
      <Link aria-current={path === "/" ? "page" : undefined} href="/">
        Home
      </Link>
      <Link
        aria-current={path.startsWith("/shop") ? "page" : undefined}
        href="/shop"
      >
        Shop parts
      </Link>
      <Link
        aria-current={path === "/categories" ? "page" : undefined}
        href="/categories"
      >
        Categories
      </Link>
      <Link
        aria-current={path === "/contact" ? "page" : undefined}
        href="/contact"
      >
        Contact
      </Link>
    </nav>
  );
}
const slides = [
  [
    "replacement-parts-banner",
    "The right parts.",
    "The right fit.",
    "Browse all parts",
    "/shop",
  ],
  [
    "workshop-rotor",
    "Brake pads",
    "& discs.",
    "Shop brake pads",
    "/shop?category=Brake+Pads",
  ],
  [
    "delivery-banner",
    "Need help",
    "finding a part?",
    "Contact the shop",
    "/contact",
  ],
];
export function Banner() {
  const [index, change] = useState(0);
  const [pic, title, accent, label, url] = slides[index];
  return (
    <section className="hero" aria-label="Shop highlights">
      <div
        key={pic}
        className="photo"
        style={{
          backgroundImage: "url(/design-preview/assets/" + pic + ".webp)",
        }}
      />
      <div className="wrap stage">
        <div aria-live="polite">
          <p className="eyebrow">Suzuki Auto Centre &middot; Lahore</p>
          <h1>
            {title}
            <em>{accent}</em>
          </h1>
          <p className="lead">
            {
              [
                "Genuine and aftermarket auto parts for Suzuki, Toyota, Honda and more.",
                "Explore brake options for your car and check fitment with our team.",
                "Send a photo or part number to our team in Sabzazar, Lahore.",
              ][index]
            }
          </p>
          <Link className="button" href={url}>
            {label} <span aria-hidden>→</span>
          </Link>
        </div>
        <div className="controls">
          {slides.map(([id], i) => (
            <button
              key={id}
              aria-label={"Show slide " + (i + 1)}
              aria-pressed={index === i}
              onClick={() => change(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
