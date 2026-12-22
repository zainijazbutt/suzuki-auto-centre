"use client";
import { useState } from "react";
import Link from "next/link";
import { categories, products, catalogUrl, shop } from "@/lib/catalog";
import { PartArt, Icon } from "@/components/storefront";
const groups = ["All categories", "Brakes", "Wheels", "Engine"];
export default function Directory() {
  const [group, set] = useState(0),
    [q, search] = useState("");
  const shown = categories.filter(
    ({ name }, i) =>
      (!group || [1, 1, 2, 3, 3][i] === group) &&
      (
        name +
        " " +
        ["ceramic", "rotor", "wheel hub", "ignition", "lubricants"][i]
      )
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <section className="wrap directory">
      <div className="toolbar">
        <div>
          {groups.map((label, i) => (
            <button
              key={label}
              aria-pressed={group === i}
              onClick={() => set(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search categories"
            placeholder="Search categories..."
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="tiles">
        {shown.map(({ name, icon }) => {
          const n = products.filter((p) => p.category === name).length;
          return (
            <Link
              className="tile"
              key={name}
              href={catalogUrl({ category: name })}
            >
              <PartArt kind={icon} />
              <h2>{name}</h2>
              <p>
                {n} {n === 1 ? "listing" : "listings"}
              </p>
              <b aria-hidden>&rarr;</b>
            </Link>
          );
        })}
        {!shown.length && (
          <div className="empty">
            <h2>No categories found</h2>
            <button
              className="button"
              onClick={() => {
                search("");
                set(0);
              }}
            >
              Reset filters
            </button>
          </div>
        )}
        <div className="tile help">
          <h2>Need another part?</h2>
          <p>Send us a photo or part number.</p>
          <a
            href={
              "https://wa.me/" +
              shop.whatsapp +
              "?text=" +
              encodeURIComponent(
                "Assalam o Alaikum, I need help finding a part: " + q,
              )
            }
          >
            Ask on WhatsApp &rarr;
          </a>
        </div>
      </div>
    </section>
  );
}
