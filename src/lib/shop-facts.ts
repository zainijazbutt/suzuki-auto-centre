import {
  articles,
  carHref,
  carName,
  categoryHref,
  categoryLabel,
  catalogUrl,
  countIn,
  departmentName,
  items,
  isVerified,
  partsFor,
  phoneLabel,
  phoneLink,
  policies,
  productBuyingNotes,
  productHref,
  productInfo,
  productPhoto,
  productVehicle,
  shopImage,
  stockQuantity,
} from "../../public/design-preview/pages.js";

type Item = string[];
type Fact = Record<string, unknown>;
const shopName = "Suzuki Auto Centre";
const homeText =
  "Replacement car parts from Suzuki Auto Centre (Butt Brothers) in Sabzazar, Lahore: brakes, bearings, spark plugs and engine oils for Suzuki, Toyota, Honda and more.";

const shorten = (text: string, most = 160) =>
  text.length <= most
    ? text
    : text.slice(0, text.lastIndexOf(" ", most - 1)).replace(/[,.;:]$/, "") +
      "…";

const crumbList = (origin: string, trail: [string, string][]): Fact => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...trail].map(([name, path], index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: origin + path,
  })),
});
const partList = (origin: string, list: Item[]): Fact => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: list.slice(0, 24).map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item[1],
    url: origin + productHref(item),
  })),
});
const shop = (origin: string): Fact => ({
  "@context": "https://schema.org",
  "@type": "AutoPartsStore",
  "@id": origin + "/#shop",
  name: shopName,
  alternateName: "Butt Brothers",
  description: homeText,
  url: origin + "/",
  logo: origin + "/assets/icon-512.png",
  image: origin + "/assets/share.jpg",
  telephone: phoneLink.replace("tel:", ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Near Bijli Ghar, Sabzazar, Multan Road",
    addressLocality: "Lahore",
    addressCountry: "PK",
  },
  hasMap: "https://share.google/GQcYIrx2EXGDllt9Z",
});

function productFacts(origin: string, item: Item): Fact {
  const details = productInfo.get(item[0]);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: [item[1], item[2]].filter(Boolean).join(", "),
    category: categoryLabel(item[5]),
    url: origin + productHref(item),
    ...(details.description ? { description: details.description } : {}),
    ...(item[2] ? { brand: { "@type": "Brand", name: item[2] } } : {}),
    ...(details.partNumber ? { mpn: details.partNumber } : {}),
    ...(details.image ? { image: origin + shopImage(details.image) } : {}),
    ...(productVehicle(item)
      ? {
          isAccessoryOrSparePartFor: {
            "@type": "Car",
            name: productVehicle(item),
          },
        }
      : {}),
    // Sample prices stay out of search results until the shop approves the listing.
    ...(isVerified(item)
      ? {
          sku: item[0].toUpperCase(),
          offers: {
            "@type": "Offer",
            url: origin + productHref(item),
            price: details.price,
            priceCurrency: "PKR",
            itemCondition: "https://schema.org/NewCondition",
            availability:
              "https://schema.org/" +
              (stockQuantity(item[0]) ? "InStock" : "OutOfStock"),
            seller: { "@id": origin + "/#shop" },
          },
        }
      : {}),
  };
}

const privateRoutes = new Set([
  "cart",
  "checkout",
  "received",
  "inquiry",
  "account",
  "register",
  "forgot",
  "reset",
  "verify",
  "resend",
]);

// What search engines, link previews and assistants are told about a page.
export function pageFacts(
  origin: string,
  current: string,
  query: URLSearchParams,
  path: string,
) {
  const get = (name: string) => query.get(name) ?? "";
  const pageNumber = /^[1-9]\d*$/.test(get("page")) ? Number(get("page")) : 1;
  const withPage = (address: string) =>
    pageNumber > 1
      ? address + (address.includes("?") ? "&" : "?") + "page=" + pageNumber
      : address;
  let description = homeText;
  let canonical = path;
  let image = "/assets/share.jpg";
  let indexed = !privateRoutes.has(current);
  let kind = "website";
  const facts: Fact[] = [];

  if (current === "home") {
    facts.push(shop(origin), {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: shopName,
      url: origin + "/",
      publisher: { "@id": origin + "/#shop" },
    });
  } else if (current === "product") {
    const item = items.find((entry: Item) => entry[0] === get("id"));
    if (item) {
      const car = productVehicle(item);
      const maker = item[2] ? " by " + item[2] : "";
      const details = productInfo.get(item[0]);
      description = details.description
        ? details.description
        : `${item[1]}${maker}${car ? ", listed for " + car : ""}. Check price, stock and fit with Suzuki Auto Centre in Lahore, then pick up or ask for delivery.`;
      const art = productPhoto(item);
      if (art) image = shopImage(art[0]);
      facts.push(
        productFacts(origin, item),
        crumbList(origin, [
          ["All parts", "/categories"],
          [departmentName(item[5]), categoryHref(item[5])],
          [item[1], productHref(item)],
        ]),
      );
    }
  } else if (current === "category") {
    const category = get("category");
    const name = departmentName(category);
    description = `${name} for your car from Suzuki Auto Centre in Lahore. ${productBuyingNotes[category as keyof typeof productBuyingNotes] ?? "Send a photo of the old part and the shop will help you confirm the match."}`;
    canonical = withPage(categoryHref(category));
    indexed = countIn(category) > 0;
    facts.push(
      crumbList(origin, [
        ["All parts", "/categories"],
        [name, canonical],
      ]),
      partList(
        origin,
        items.filter((item: Item) => item[5] === category),
      ),
    );
  } else if (current === "vehicle") {
    const car = { make: get("make"), model: get("model") };
    const count = partsFor(car);
    description = `Replacement parts listed for the ${carName(car)}: brakes, bearings and service parts. Suzuki Auto Centre in Lahore confirms the fit of every part before you pay.`;
    canonical = withPage(path);
    indexed = count > 0;
    facts.push(
      crumbList(origin, [
        ["Shop by car", "/vehicles"],
        [carName(car), path],
      ]),
    );
  } else if (current === "catalog") {
    // The same parts can be listed many ways. Each list names one main page.
    const make = get("make");
    canonical = get("model")
      ? carHref({ make, model: get("model") })
      : get("category")
        ? categoryHref(get("category"))
        : withPage(catalogUrl({ make }));
    indexed = !get("q");
    description = get("make")
      ? `Replacement parts for ${get("make")} cars from Suzuki Auto Centre in Lahore. Choose your model, then confirm price, stock and fit with the shop.`
      : "Every part in the Suzuki Auto Centre catalog: brake pads, brake discs, bearings, spark plugs, engine oils and more, with pickup in Lahore or delivery on request.";
  } else if (current === "article") {
    const article = articles.find(
      (entry: { id: string }) => entry.id === get("id"),
    );
    if (article) {
      kind = "article";
      description = article.intro;
      image = shopImage(article.image);
      facts.push(
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.intro,
          image: origin + image,
          mainEntityOfPage: origin + path,
          author: {
            "@type": "Organization",
            name: shopName,
            url: origin + "/",
          },
          publisher: { "@id": origin + "/#shop" },
        },
        crumbList(origin, [
          ["Blog", "/blog"],
          [article.title, path],
        ]),
      );
    }
  } else if (Object.hasOwn(policies, current)) {
    description = policies[current as keyof typeof policies][1] as string;
  } else {
    const texts: Record<string, string> = {
      categories:
        "Browse every department at Suzuki Auto Centre in Lahore, from brake pads, discs and bearings to spark plugs, engine oils and lights.",
      vehicles:
        "Choose your make and model to see the replacement parts Suzuki Auto Centre lists for it, for Suzuki, Honda, Toyota, Kia, Hyundai and MG.",
      blogs:
        "Compare replacement parts and know what to check before you order.",
      about:
        "Suzuki Auto Centre (Butt Brothers) is an independent auto parts shop in Sabzazar, Lahore, serving car owners, mechanics and workshops.",
      contact: `Call or WhatsApp ${phoneLabel}, or visit Suzuki Auto Centre near Bijli Ghar, Sabzazar, Multan Road, Lahore.`,
      faq: "How to find a part for your car, confirm price and stock, and check delivery and returns at Suzuki Auto Centre in Lahore.",
      fitment:
        "What to have ready before you order: vehicle make, model, year, engine and the part number from the old part.",
      compare:
        "Compare manufacturers of the same part side by side on price and stock before you confirm the fit with the shop.",
      track:
        "Check your order with its reference and the phone number you used.",
    };
    description = texts[current] ?? homeText;
    if (current === "contact" || current === "about") facts.push(shop(origin));
  }
  return {
    description: shorten(description),
    canonical: origin + canonical,
    image: origin + image,
    indexed,
    kind,
    facts,
  };
}
