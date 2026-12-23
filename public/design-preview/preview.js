const productInfo = new Map();
const items = [];
const articles = [];
const bannerSlides = [];
const phoneLabel = "+92 323 8049787";
const phoneLink = "tel:+923238049787";
const whatsapp = (message = "") =>
  "https://wa.me/923238049787" +
  (message ? "?text=" + encodeURIComponent(message) : "");

const categoryLabel = (name) => {
  if (name === "Lighting") return "Head Lights";
  if (name === "Axle & CV Joints") return "CV Joints";
  return name.replace(/^Break /, "Brake ");
};
// "Wagon R Brake Pads" becomes "wagon-r-brake-pads".
const slugOf = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const findSlug = (names, slug) =>
  names.find((name) => slugOf(name) === slug) ?? "";
function readPart(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}
const oldProductSlugs = new Map([
  ["wagon-r-acer-brake-pads", "acer"],
  ["wagon-r-mk-brake-pads", "mk"],
  ["wagon-r-sml-brake-pads", "sml"],
  ["bearings", "wheel-bearings"],
  ["alto-660-brake-discs", "alto"],
  ["civic-reborn-brake-discs", "civic"],
]);
const productSlugs = new Map();
const productSlug = (item) => productSlugs.get(item[0]);
function nameProducts() {
  productSlugs.clear();
  const taken = new Set();
  for (const item of items) {
    let slug = slugOf(item[1] + " " + item[2]) || slugOf(item[0]);
    if (!slug || taken.has(slug))
      slug = (slug ? slug + "-" : "") + encodeURIComponent(item[0]);
    taken.add(slug);
    productSlugs.set(item[0], slug);
  }
}
const findProduct = (slug) =>
  items.find((item) => productSlug(item) === slug) ??
  items.find((item) => item[0] === slug) ??
  items.find((item) => item[0] === oldProductSlugs.get(slug));
const findCategory = (slug) => {
  const names = [
    ...new Set([...directoryNames, ...items.map((item) => item[5])]),
  ];
  return (
    names.find((name) => slugOf(departmentName(name)) === slug) ??
    findSlug(names, slug)
  );
};
function shopImage(name) {
  return name.startsWith("upload-")
    ? "/api/shop-photo?name=" + encodeURIComponent(name)
    : "/assets/" + encodeURIComponent(name);
}
function productPhoto(item) {
  const image = productInfo.get(item[0])?.image;
  if (image) return [image, 800, 800];
  return categoryArt[item[5]] ?? directoryPhotos[item[5]];
}
function fitsYear(item, year) {
  const part = productInfo.get(item[0]);
  if (!year || !part) return true;
  return (
    (!part.yearFrom || part.yearFrom <= Number(year)) &&
    (!part.yearTo || part.yearTo >= Number(year))
  );
}
const makes = {
  Suzuki: ["Wagon R", "Alto 660cc", "Cultus", "Swift", "Mehran"],
  Honda: ["Civic Reborn", "Civic Rebirth", "City"],
  Toyota: ["Corolla", "Yaris"],
  Kia: ["Sportage"],
  Hyundai: ["Tucson"],
  MG: ["HS"],
};
const pkr = {
  format: (amount) => "Rs\u00a0" + Number(amount).toLocaleString("en-US"),
};
const unitPrice = (item) => productInfo.get(item[0]).price;
const stockQuantity = (id) => productInfo.get(id)?.stock ?? 0;
const isVerified = (item) => Boolean(productInfo.get(item[0])?.verified);

const page = document.querySelector("#page");
const announcer = document.querySelector("[data-announce]");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const plural = (count, one, many = one + "s") =>
  count + " " + (count === 1 ? one : many);

const categories = [
  "Brake Pads",
  "Brake Discs",
  "Bearings",
  "Spark Plugs",
  "Engine Oils",
  "Lighting",
  "Axle & CV Joints",
];
const directoryNames = categories.concat(
  "Break Shoe",
  "Back Lights",
  "Break Master Cylinder",
  "Wheel Cylinder",
  "Ball Joints",
  "Tie Rod End",
  "Stabilizer Z-Links",
  "Wheel Hubs",
);
const departmentLabels = new Map();
const departmentName = (name) =>
  categoryLabel(departmentLabels.get(name) ?? name);
const urduNames = {
  "Brake Pads": "بریک پیڈ",
  "Brake Discs": "بریک ڈسک",
  Bearings: "بیئرنگ",
  "Spark Plugs": "سپارک پلگ",
  "Engine Oils": "انجن آئل",
  Lighting: "ہیڈ لائٹس",
  "Axle & CV Joints": "سی وی جوائنٹ",
  "Break Shoe": "بریک شو",
  "Back Lights": "بیک لائٹس",
  "Break Master Cylinder": "بریک ماسٹر سلنڈر",
  "Wheel Cylinder": "وہیل سلنڈر",
  "Ball Joints": "بال جوائنٹ",
  "Tie Rod End": "ٹائی راڈ اینڈ",
  "Stabilizer Z-Links": "سٹیبلائزر لنک",
  "Wheel Hubs": "وہیل حب",
  "Wheel Accessories": "وہیل کور",
};
const directoryPhotos = {
  Lighting: ["category-headlights.webp", 420, 315],
  "Axle & CV Joints": ["category-cv-joint.webp", 420, 315],
  "Break Shoe": ["category-brake-shoes.webp", 420, 315],
  "Back Lights": ["category-tail-light.webp", 420, 315],
  "Break Master Cylinder": ["category-master-cylinder.webp", 420, 315],
  "Wheel Cylinder": ["category-wheel-cylinder.webp", 420, 315],
  "Ball Joints": ["category-ball-joint.webp", 420, 315],
  "Tie Rod End": ["category-tie-rod.webp", 420, 315],
  "Stabilizer Z-Links": ["category-stabilizer-link.webp", 420, 315],
  "Wheel Hubs": ["category-wheel-hub.webp", 420, 315],
};
const categoryArt = {
  "Brake Pads": ["sample-brake-pads.webp", 950, 633],
  "Brake Discs": ["category-brake-discs.webp", 650, 650],
  "Spark Plugs": ["category-spark-plugs.webp", 650, 650],
  Bearings: ["category-bearings.webp", 650, 650],
  "Engine Oils": ["category-engine-oil.webp", 650, 650],
};
const modelLabels = new Map([
  ["HS", "MG-HS"],
  ["Sportage", "KIA-Sportage"],
  ["Honda", "HONDA"],
  ["Honda Civic", "All Civic models"],
]);

// Shared pieces of markup.
const link = (label, href, style = "red") =>
  `<a class="btn ${style}" href="${escapeHtml(href)}">${label}</a>`;
const crumbs = (...trail) =>
  `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${trail
    .map(
      (step) =>
        `<span aria-hidden="true">/</span>${
          Array.isArray(step)
            ? `<a href="${escapeHtml(step[1])}">${escapeHtml(step[0])}</a>`
            : `<span aria-current="page">${escapeHtml(step)}</span>`
        }`,
    )
    .join("")}</nav>`;
const urdu = (name, extra = "") =>
  urduNames[name]
    ? `<span lang="ur" dir="rtl" class="urdu ${extra}">${urduNames[name]}</span>`
    : "";
const options = (values, current, placeholder) =>
  `${placeholder === null ? "" : `<option value="">${placeholder}</option>`}${values
    .map(
      (value) =>
        `<option value="${escapeHtml(value)}"${String(current) === String(value) ? " selected" : ""}>${escapeHtml(modelLabels.get(value) ?? categoryLabel(String(value)))}</option>`,
    )
    .join("")}`;
const yearList = () =>
  Array.from(
    { length: new Date().getFullYear() - 1989 },
    (_, index) => new Date().getFullYear() - index,
  );
// The built-in catalog photos have a plain studio backdrop, so they can sit straight on the steel tile.
const photoClass = (name) =>
  /^(category|sample)-/.test(name)
    ? "studio"
    : name.startsWith("upload-")
      ? "own"
      : "scene";
const picture = (art, alt = "", extra = "") =>
  `<img class="${photoClass(art[0])} ${extra}" src="${shopImage(art[0])}" alt="${escapeHtml(alt)}" width="${art[1]}" height="${art[2]}" loading="lazy">`;
const pageHead = (title, intro = "", side = "") =>
  `<div class="page-head"><div><h1>${title}</h1>${intro ? `<p class="lede">${intro}</p>` : ""}</div>${side}</div>`;
const askBar = (
  text = "Can’t see your part? Send a photo of the old one and we’ll help you identify it.",
  message = "Assalam o Alaikum. I am looking for this part:",
  label = "Send a photo",
) =>
  `<div class="ask-bar"><p>${text}</p>${link(label, whatsapp(message))}</div>`;

function productVehicle(item) {
  return [item[3], item[4]].filter(Boolean).join(" ");
}
const vehicleLine = (item) =>
  productVehicle(item)
    ? "For " + escapeHtml(productVehicle(item))
    : "Confirm your car with the shop";
const stockLine = (item) => {
  const stock = stockQuantity(item[0]);
  if (!stock) return "Sold out";
  return stock < 5 ? "Only " + plural(stock, "piece") + " left" : "In stock";
};
// What sets one listing apart from another with the same name.
const optionName = (item) =>
  item[2] ||
  (item[4] ? item[1].replace(item[4] + " ", "") : "") ||
  categoryLabel(item[5]);
const sampleTag = (item) =>
  isVerified(item) ? "" : '<span class="tag">Sample listing</span>';
const productHref = (item) => "/product/" + productSlug(item);

function tile(item, extra = "") {
  const art = productPhoto(item);
  return `<a class="tile ${extra}" href="${productHref(item)}" tabindex="-1" aria-hidden="true">${
    art ? picture(art) : '<span class="no-photo">Shop photo pending</span>'
  }${sampleTag(item)}</a>`;
}
function addButton(item, style = "red") {
  const sold = !stockQuantity(item[0]);
  return `<button type="button" class="btn small ${sold ? "sold" : style}" data-add="${escapeHtml(item[0])}" data-style="${style}" data-name="${escapeHtml(item[1] + (item[2] ? ", " + item[2] : ""))}"${sold ? " disabled" : ""}>${sold ? "Sold out" : "Add"}</button>`;
}
const miniCard = (item) =>
  `<article class="mini">${tile(item)}
    <h3><a href="${productHref(item)}">${escapeHtml(item[1])}</a></h3>
    <p>${escapeHtml(item[2] || categoryLabel(item[5]))} · ${stockLine(item)}</p>
    <div class="mini-end"><strong>${pkr.format(unitPrice(item))}</strong>${addButton(item)}</div>
  </article>`;

const policies = {
  shipping: [
    "Shipping Policy",
    "Ordering for delivery or collecting in Lahore? Here is what to confirm before you pay.",
    [
      [
        "Get a delivery quote",
        "Send the part number, quantity, city, country and postal code to the shop. A brake pad set and a pair of brake discs can cost different amounts to ship. Ask for the total including carriage before confirming your order.",
      ],
      [
        "Dispatch and arrival",
        "Ask for both the expected dispatch date and the courier’s delivery estimate. Dispatch depends on stock and the agreed payment method. If your parcel is late, quote your order reference when asking for a tracking update.",
      ],
      [
        "Pickup in Lahore",
        "For collection, contact Suzuki Auto Centre (Butt Brothers), near Bijli Ghar, Sabzazar, Multan Road, Lahore. Wait for confirmation that the part is ready and agree a collection time before travelling.",
      ],
      [
        "Orders outside Pakistan",
        "Contact the shop before ordering. Availability depends on the part, destination and carrier. Ask which charges the quote covers and check any import duties, taxes or clearance charges payable at destination.",
      ],
      [
        "When your parcel arrives",
        "Check the quantity, part number and packaging. If something is missing or damaged, keep the packaging and contact the shop with your order reference. Photos of the label and damage can help identify the parcel.",
      ],
    ],
  ],
  returns: [
    "Return & Refund Policy",
    "If the wrong part arrives, a component is damaged or the fit looks wrong, contact us before installation or sending it back.",
    [
      [
        "Wrong, damaged or faulty parts",
        "Call or WhatsApp +92 323 8049787 with your order reference or receipt, the part number and a description of the problem. Include photos if available. If a fault appears after fitting, tell us when it appeared and what your mechanic found.",
      ],
      [
        "When a part does not fit",
        "Compare the number on the box and the part with the number ordered. Send your vehicle model, year and variant so we can check the match. Stop installation if a fixing point, connector or dimension differs.",
      ],
      [
        "Changed your mind or ordered the wrong item?",
        "Ask about eligibility, the return window and any carriage charge before purchasing. Keep unused parts, accessories and packaging together while the shop checks the conditions for your item.",
      ],
      [
        "Arranging a return",
        "Contact the shop for the correct return address, packing instructions and who will cover carriage. Include your order reference and keep the courier receipt. For a counter return, agree a visit time first.",
      ],
      [
        "Exchange or refund",
        "The shop will review the issue and explain the available remedy. Before sending a part back, ask for written confirmation of the proposed exchange or refund, any shipping adjustment, the payment method and expected timing. Your rights under applicable consumer law still apply.",
      ],
    ],
  ],
  terms: [
    "Terms & Conditions",
    "These terms cover product enquiries and order requests made through the Suzuki Auto Centre (Butt Brothers) website.",
    [
      [
        "Placing an order",
        "Review the part number, manufacturer, quantity and delivery or pickup details before sending a request. The shop checks stock and confirms the final price, fulfilment details and payment arrangements. Keep that confirmation with your receipt.",
      ],
      [
        "Prices and payment",
        "Storefront prices are displayed in Pakistani rupees. Products marked as samples carry test prices. Confirm the amount payable, including any carriage, directly with the shop before paying.",
      ],
      [
        "Vehicle compatibility",
        "The same model can use different parts depending on year, engine, trim and axle position. Share those details or the original part number when requesting a fitment check. Have a qualified mechanic verify safety-critical components before installation.",
      ],
      [
        "Changes and cancellations",
        "If your address, quantity or choice of part changes, contact the shop with your reference as soon as possible. The available options depend on whether the order has been packed, dispatched or collected.",
      ],
      [
        "Problems with an order",
        "The Shipping Policy explains delivery and pickup. The Return & Refund Policy explains what to do if an item is damaged, incorrect or faulty. For unresolved issues, contact the Lahore shop with your receipt. Applicable consumer rights continue to apply.",
      ],
    ],
  ],
  privacy: [
    "Privacy Policy",
    "This page explains what Suzuki Auto Centre (Butt Brothers) receives when you ask about a part, request an order or contact the shop.",
    [
      [
        "Order and vehicle details",
        "An order request records your name, phone number, selected items, quantities, fulfilment choice and any destination or vehicle details you provide. Shop staff use this record to check compatibility, prepare a quote, arrange fulfilment and help with the order afterwards.",
      ],
      [
        "Messages and service providers",
        "The contact form collects your name, email and message for the shop’s private enquiry inbox. When email delivery is enabled, Resend processes the message for delivery to the shop. If you choose WhatsApp, your message and phone number are handled through WhatsApp. A courier may receive contact and address details needed for delivery.",
      ],
      [
        "Cart storage and maps",
        "The storefront uses your browser’s session storage for the cart and the latest order-request summary. Clearing site data removes those local copies. The contact page also embeds Google Maps. Loading the map connects your browser to Google and can share technical information such as your IP address.",
      ],
      [
        "Order records and requests",
        "Clearing the cart leaves the shop’s submitted order record intact. To ask what information the shop holds, correct your contact details or request deletion, call or WhatsApp +92 323 8049787 with your order reference. Some records may need to be kept for accounting, disputes or legal obligations.",
      ],
      [
        "What to include in an enquiry",
        "A vehicle variant, part number or close-up photo of the component is usually enough for a fitment enquiry. Keep payment card details, passwords and identity documents out of order notes and messages.",
      ],
      [
        "Customer accounts and tracking",
        "When you register we store your name, email and a protected password hash. A session cookie keeps you signed in for up to seven days. Signed-in orders appear in your account. To check a guest order, enter its reference and checkout phone number. Keep both private.",
      ],
    ],
  ],
};
const policyTabs = [
  ["shipping", "Shipping"],
  ["returns", "Returns"],
  ["privacy", "Privacy"],
  ["terms", "Terms"],
];

// Cart, kept in this browser only.
const requestKey = "sac-design-request";
function lastRequest() {
  try {
    return JSON.parse(sessionStorage.getItem(requestKey) || "null");
  } catch {
    return null;
  }
}
const cartKey = "sac-design-cart";
function getCart() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(cartKey) || "{}");
    return Object.fromEntries(
      items.flatMap(([id]) =>
        Number.isInteger(saved?.[id]) && saved[id] > 0 && stockQuantity(id) > 0
          ? [[id, Math.min(saved[id], stockQuantity(id))]]
          : [],
      ),
    );
  } catch {
    return {};
  }
}
function saveCart(cart) {
  sessionStorage.setItem(cartKey, JSON.stringify(cart));
  updateCartCount();
}
function setQuantity(id, quantity) {
  if (!items.some((item) => item[0] === id)) return;
  const cart = getCart();
  if (quantity > 0) cart[id] = Math.min(quantity, stockQuantity(id));
  else delete cart[id];
  saveCart(cart);
}
function updateCartCount() {
  const cart = getCart();
  const count = Object.values(cart).reduce(
    (sum, quantity) => sum + quantity,
    0,
  );
  document.querySelector("[data-cart-count]").textContent = String(count);
  for (const button of page.querySelectorAll("[data-add]:not(.sold)")) {
    const added = Boolean(cart[button.dataset.add]);
    button.textContent = added ? "In cart" : button.dataset.label || "Add";
    button.classList.toggle("dark", added);
    button.classList.toggle(button.dataset.style, !added);
    button.setAttribute("aria-pressed", String(added));
    button.setAttribute(
      "aria-label",
      (added ? "Remove from cart: " : "Add to cart: ") + button.dataset.name,
    );
  }
}
function orderLines() {
  const cart = getCart();
  return items
    .filter((item) => cart[item[0]])
    .map((item) => ({ item, quantity: cart[item[0]] }));
}
const orderTotal = (lines) =>
  lines.reduce(
    (sum, { item, quantity }) => sum + unitPrice(item) * quantity,
    0,
  );

// Home page hero: a front brake that comes apart. Offsets are percentages of the stage.
const brakeParts = [
  {
    key: "bearing",
    category: "Bearings",
    name: "Wheel bearing",
    x: 12.6,
    lead: "15cqi",
    box: [6, 16, 13, 47],
    layers: [["hero-bearing", 23.622, 8.13]],
  },
  {
    key: "hub",
    category: "Wheel Hubs",
    name: "Wheel hub",
    x: 25.6,
    lead: "13cqi",
    box: [19, 20, 13, 47],
    layers: [["hero-hub", 21.757, 7.488]],
  },
  {
    key: "disc",
    category: "Brake Discs",
    name: "Brake disc",
    x: 46,
    lead: "0px",
    box: [32.4, 2, 26.6, 96],
    layers: [["hero-disc", 0, 0]],
  },
  {
    key: "pads",
    category: "Brake Pads",
    name: "Brake pads",
    x: 64.4,
    lead: "11cqi",
    box: [56.8, 42, 15.4, 29],
    layers: [
      ["hero-pad-back", -19.648, -38.79],
      ["hero-pad-front", -18.885, -38.732],
    ],
  },
  {
    key: "caliper",
    category: "",
    name: "Caliper",
    x: 84,
    lead: "2.4cqi",
    box: [70, 44, 28, 49],
    layers: [["hero-caliper", -37.257, -55.161]],
  },
];
const hero = {
  make: "Suzuki",
  model: "Wagon R",
  year: "",
  part: "pads",
  code: "",
  open: true,
  picked: false,
};
function heroOffers(part) {
  const list = items.filter(
    (item) => item[5] === part.category && fitsYear(item, hero.year),
  );
  const exact = list.filter(
    (item) => item[3] === hero.make && item[4] === hero.model,
  );
  if (exact.length) return { list: exact, exact: true };
  return {
    list: list.filter(
      (item) => !item[4] && (!item[3] || item[3] === hero.make),
    ),
    exact: false,
  };
}
const heroSelects = () => `
  <select name="make" aria-label="Make">${options(Object.keys(makes), hero.make, null)}</select>
  <select name="model" aria-label="Model">${options(makes[hero.make] ?? [], hero.model, "Any model")}</select>
  <select name="year" aria-label="Year">${options(yearList(), hero.year, "Year")}</select>`;
const heroModel = () => modelLabels.get(hero.model) ?? hero.model;

function heroSection() {
  return `<section class="hero spot" aria-label="Find a part">
    <div class="shell">
      <h1>The exact part for your <span data-hero-model></span></h1>
      <div class="hero-pick">
        <p>Choose your car to see the parts we list for it, with every maker’s price side by side.</p>
        <form class="hero-form" data-filter="vehicle" data-hero-form>
          <div class="hero-car">${heroSelects()}</div>
          <button class="btn red" data-hero-all></button>
        </form>
      </div>
      <div class="brake">
        <div class="brake-view">
          <div class="brake-stage">
            ${brakeParts
              .map(
                (
                  part,
                ) => `<div class="brake-part" data-brake-layer="${part.key}">
              ${part.layers
                .map(
                  ([image, x, y]) =>
                    `<img src="/assets/${image}.webp" alt="" style="--tx:${x}%;--ty:${y}%">`,
                )
                .join("")}
              <button type="button" tabindex="-1" aria-hidden="true" data-brake="${part.key}" style="left:${part.box[0]}%;top:${part.box[1]}%;width:${part.box[2]}%;height:${part.box[3]}%"></button>
            </div>`,
              )
              .join("")}
            <img class="brake-whole" src="/assets/hero-assembled.webp" alt="">
          </div>
          <div class="brake-labels" role="group" aria-label="Front brake parts">
            ${brakeParts
              .map(
                (part) =>
                  `<button type="button" data-brake="${part.key}" style="left:${part.x}%;--h:${part.lead}"><strong>${part.name}</strong><span data-brake-price="${part.key}"></span></button>`,
              )
              .join("")}
          </div>
        </div>
        <button type="button" class="btn ghost brake-toggle" data-brake-toggle></button>
      </div>
    </div>
  </section>
  <section class="pick-band" aria-label="Selected part">
    <div class="shell"><div class="pick-panel" data-hero-panel></div></div>
  </section>`;
}
function heroPanel(part) {
  const { list, exact } = heroOffers(part);
  const label = escapeHtml(heroModel() || hero.make);
  const car = escapeHtml(
    [hero.make, hero.model, hero.year].filter(Boolean).join(" "),
  );
  const heading = `<h2>${part.name}</h2>${urdu(part.category)}`;
  if (!list.length)
    return `<div aria-live="polite"><div class="pick-name">${heading}</div><p>For ${car}</p></div>
      <p class="pick-none">We don’t have ${part.name.toLowerCase()} prices online for ${label} yet. Ask the parts counter for price and stock.</p>
      <div class="pick-buy">${link("Ask on WhatsApp", whatsapp(`Assalam o Alaikum. Please check price and stock: ${part.name} for ${[hero.make, hero.model, hero.year].filter(Boolean).join(" ")}.`))}</div>`;
  const shown = list.slice(0, 3);
  const chosen =
    list.find((item) => item[0] === hero.code && stockQuantity(item[0])) ??
    shown.find((item) => stockQuantity(item[0])) ??
    shown[0];
  hero.code = chosen[0];
  const more = list.length - shown.length;
  return `<div aria-live="polite">
      <div class="pick-name">${heading}</div>
      <p>${exact ? "For " + car : escapeHtml(chosen[1]) + ", all makes"}</p>
      <p class="muted">${more ? `<a href="/catalog?${new URLSearchParams({ make: hero.make, model: hero.model, category: part.category })}">See all ${list.length} options</a>` : "Confirm fitment with the shop"}</p>
    </div>
    <div class="pick-options" role="group" aria-label="Choose an option">
      ${shown
        .map((item) => {
          const stock = stockQuantity(item[0]);
          return `<button type="button" data-hero-option="${escapeHtml(item[0])}" aria-pressed="${item === chosen}"${stock ? "" : " disabled"}>
          <span>${escapeHtml(optionName(item))}</span>
          <strong>${stock ? pkr.format(unitPrice(item)) : "Sold out"}</strong></button>`;
        })
        .join("")}
    </div>
    <div class="pick-buy">
      <button type="button" class="btn red" data-add="${escapeHtml(chosen[0])}" data-style="red" data-label="Add to cart" data-name="${escapeHtml(chosen[1] + (chosen[2] ? ", " + chosen[2] : ""))}"${stockQuantity(chosen[0]) ? "" : " disabled"}>Add to cart</button>
      <a href="${productHref(chosen)}">Details and fitment</a>
    </div>`;
}
function updateHero() {
  const root = page.querySelector(".hero");
  if (!root) return;
  const current = brakeParts.find((part) => part.key === hero.part);
  const model = heroModel() || hero.make;
  root.querySelector("[data-hero-model]").textContent = model;
  root.querySelector("[data-hero-all]").textContent =
    "See all " + model + " parts";
  const stage = root.querySelector(".brake-stage");
  stage.classList.toggle("closed", !hero.open);
  stage.classList.toggle("dimmed", hero.open && hero.picked);
  stage.style.setProperty("--cx", hero.open ? current.x : 46);
  const toggle = root.querySelector("[data-brake-toggle]");
  toggle.textContent = hero.open ? "Put it together" : "Take it apart";
  toggle.setAttribute("aria-pressed", String(!hero.open));
  for (const part of brakeParts) {
    const on = part.key === hero.part;
    root
      .querySelector(`[data-brake-layer="${part.key}"]`)
      .classList.toggle("on", on);
    root
      .querySelector(`.brake-labels [data-brake="${part.key}"]`)
      .setAttribute("aria-pressed", String(on));
    const { list } = heroOffers(part);
    const stocked = list.filter((item) => stockQuantity(item[0]));
    const prices = (stocked.length ? stocked : list).map(unitPrice);
    root.querySelector(`[data-brake-price="${part.key}"]`).textContent =
      prices.length
        ? (prices.length > 1 ? "from " : "") + pkr.format(Math.min(...prices))
        : "Ask the shop";
  }
  page.querySelector("[data-hero-panel]").innerHTML = heroPanel(current);
  updateCartCount();
}
function centreBrakeLabel(smooth) {
  const strip = page.querySelector(".brake-labels");
  const on = strip?.querySelector('[aria-pressed="true"]');
  if (!on || strip.scrollWidth <= strip.clientWidth) return;
  const button = on.getBoundingClientRect();
  const box = strip.getBoundingClientRect();
  strip.scrollTo({
    left:
      strip.scrollLeft +
      button.left -
      box.left -
      (box.width - button.width) / 2,
    behavior: smooth && !calm.matches ? "smooth" : "auto",
  });
}

const popularTabs = ["Featured", "New arrivals", "Trending"];
let popularTab = popularTabs[0];
function popularItems() {
  if (popularTab === "New arrivals")
    return items.filter(productPhoto).slice(-8).reverse();
  if (popularTab === "Trending")
    return items
      .slice(8)
      .filter((item) => stockQuantity(item[0]) > 0)
      .slice(0, 8);
  return items.slice(0, 8);
}
function popularSection() {
  const tabs = popularTabs.filter(
    (name) => name !== "Trending" || items.length > 8,
  );
  return `<section class="band" aria-labelledby="popular-title"><div class="shell">
    <div class="section-head"><h2 id="popular-title">Popular parts</h2>
      <div class="switch" role="group" aria-label="Choose a list">${tabs.map((name) => `<button type="button" data-popular="${name}" aria-pressed="${name === popularTab}">${name}</button>`).join("")}</div>
    </div>
    <div class="mini-grid" data-popular-grid>${popularItems().map(miniCard).join("")}</div>
    <p class="after-grid"><a href="/catalog">View the full catalog</a></p>
  </div></section>`;
}
// Departments that already have products come first.
const countIn = (name) => items.filter((item) => item[5] === name).length;
const stockedFirst = () =>
  [...directoryNames].sort(
    (a, b) => Number(countIn(b) > 0) - Number(countIn(a) > 0),
  );
const categoryHref = (name) => "/category/" + slugOf(departmentName(name));
function categoryTile(name) {
  const art = directoryPhotos[name] ?? categoryArt[name];
  return `<a class="tile category-tile" href="${categoryHref(name)}" data-directory-name="${escapeHtml(departmentName(name))}">
    ${art ? picture(art) : ""}
    <span class="tile-label"><strong>${escapeHtml(departmentName(name))}</strong>${urdu(name)}</span></a>`;
}
function makerGroup() {
  return groupListings(items).find(
    (group) => new Set(group.map((item) => item[2]).filter(Boolean)).size > 1,
  );
}
const countWords = ["", "one", "two", "three", "four", "five", "six"];
function makersSection() {
  const group = makerGroup();
  if (!group) return "";
  const list = group.slice(0, 3);
  return `<section class="spot band makers"><div class="shell">
    <div class="makers-top">
      <div><h2>${escapeHtml(group[0][1])}, ${countWords[list.length]} makers</h2>
        <p>The same part from different manufacturers. Compare the price and stock, then confirm the part number with our counter.</p>
        ${link("Compare all " + countWords[list.length], "/compare", "ghost")}</div>
      <img src="/assets/part-pads.webp" alt="" width="880" height="728" loading="lazy">
    </div>
    <div class="makers-grid">${list
      .map(
        (item) =>
          `<div><h3><a href="${productHref(item)}">${escapeHtml(item[2])}</a></h3><p class="maker-price">${pkr.format(unitPrice(item))}</p><p>${stockLine(item)}</p>${addButton(item)}</div>`,
      )
      .join("")}</div>
  </div></section>`;
}
// A sample mechanic's list. Prices always come from the live catalog.
const sampleList = [
  ["acer", "بریک پیڈ"],
  ["demo-wagon-r-hub-bearing", "ہب بیئرنگ"],
  ["spark-plugs", "سپارک پلگ"],
  ["demo-engine-oil-4l", "انجن آئل ۴ لیٹر"],
];
function listSection() {
  const lines = sampleList.flatMap(([code, note]) => {
    const item = items.find((entry) => entry[0] === code);
    return item ? [{ item, note }] : [];
  });
  const total = lines.reduce((sum, { item }) => sum + unitPrice(item), 0);
  return `<section id="send-list" class="band ground"><div class="shell list-grid">
    <div>
      <h2>Got a list from your mechanic? Send a photo.</h2>
      <p class="lede">WhatsApp it to our parts counter with your car’s make, model and year. We’ll help you confirm fitment, price and stock before you order.</p>
      <div class="row">${link("Send it on WhatsApp", whatsapp("Assalam o Alaikum. Here is my parts list. My vehicle model and year are:"))}${link("Call the counter", phoneLink, "outline")}</div>
    </div>
    ${
      lines.length > 2
        ? `<div class="list-pair">
      <div class="note urdu" role="img" aria-label="A handwritten parts list in Urdu"><div>ویگن آر</div>${lines.map(({ note }) => `<div>${note}</div>`).join("")}</div>
      <div class="list-card"><p>Suzuki Wagon R</p>
        ${lines
          .map(({ item }) => {
            const art = productPhoto(item);
            return `<a href="${productHref(item)}"><span class="thumb">${art ? picture(art) : ""}</span><span>${escapeHtml(item[1])}</span><strong>${pkr.format(unitPrice(item))}</strong></a>`;
          })
          .join("")}
        <div class="list-total"><span>Total</span><span>${pkr.format(total)}</span></div>
      </div></div>`
        : ""
    }
  </div></section>`;
}
const makeTiles = () =>
  ["Toyota", "Honda", "Suzuki", "Hyundai", "Kia", "MG"]
    .map(
      (make) =>
        `<a href="/catalog?make=${encodeURIComponent(make)}"><img src="/assets/brand-${make.toLowerCase()}.png" alt="" width="168" height="168" loading="lazy"><span>${make}</span></a>`,
    )
    .join("");
const guideCard = (article, level = "h3") =>
  `<a class="guide" href="/blog/${encodeURIComponent(article.id)}">
    <span class="tile">${picture([article.image, 950, 633])}</span>
    <span class="topic">${escapeHtml(article.topic)}</span>
    <${level}>${escapeHtml(article.title)}</${level}>
    <span class="muted">${escapeHtml(article.intro)}</span></a>`;

function home() {
  if (!items.length)
    return `<div class="shell page">${pageHead("Find a replacement part", "Send your vehicle details and part number to our Lahore counter for availability and pricing.")}${link("Ask on WhatsApp", whatsapp())}</div>`;
  const tiles = stockedFirst().slice(0, 8);
  return `${heroSection()}
  <section class="band ground tight-top" aria-labelledby="category-title"><div class="shell">
    <div class="section-head"><h2 id="category-title">Shop by category</h2><a href="/categories">All ${directoryNames.length} categories</a></div>
    <div class="category-grid">${tiles.map(categoryTile).join("")}</div>
  </div></section>
  ${popularSection()}
  ${makersSection()}
  ${listSection()}
  ${
    bannerSlides.length
      ? `<section class="band" aria-label="Shop highlights"><div class="shell promo-grid">${bannerSlides
          .map(
            (
              slide,
            ) => `<a class="promo" href="${escapeHtml(bannerHref(slide.href))}">
      <span class="tile">${picture([slide.image, 1440, 960])}</span>
      <span class="topic">${slide.label}</span><h2>${slide.title}</h2><span class="muted">${slide.text}</span><span class="more">${slide.action}</span></a>`,
          )
          .join("")}</div></section>`
      : ""
  }
  <section class="band ground" aria-labelledby="makes-title"><div class="shell">
    <div class="section-head"><h2 id="makes-title">Shop by brand</h2><a href="/vehicles">All models</a></div>
    <div class="make-grid">${makeTiles()}</div>
  </div></section>
  ${
    articles.length
      ? `<section class="band" aria-labelledby="guides-title"><div class="shell">
    <div class="section-head"><h2 id="guides-title">From the blog</h2><a href="/blog">View all guides</a></div>
    <div class="guide-grid four">${articles
      .slice(0, 4)
      .map((article) => guideCard(article))
      .join("")}</div>
  </div></section>`
      : ""
  }
  <section class="help-band" aria-label="Help with your order"><div class="shell">
    <a href="/fitment"><strong>Fitment help</strong><span>Model year, engine and part number</span></a>
    <a href="/shipping"><strong>Delivery &amp; pickup</strong><span>Request a destination quote</span></a>
    <a href="/returns"><strong>Returns</strong><span>Eligibility and process</span></a>
    <a href="/contact"><strong>Visit the parts counter</strong><span>Sabzazar, Multan Road, Lahore</span></a>
  </div></section>`;
}

// Listings of the same part from different makers share one card.
function groupListings(list) {
  const groups = new Map();
  for (const item of list) {
    const key = item[1] + "|" + item[5];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return [...groups.values()];
}
const lowestPrice = (group) => Math.min(...group.map(unitPrice));

function categoryGrid() {
  const row = (group) =>
    `<a class="price-row" href="${productHref(group[0])}"><span>${escapeHtml(group[0][1])}</span><span>${group.length > 1 ? "from " : ""}${pkr.format(lowestPrice(group))}</span></a>`;
  function card(name) {
    const listed = items.filter((item) => item[5] === name);
    const groups = groupListings(listed);
    const label = escapeHtml(departmentName(name));
    const art = directoryPhotos[name] ?? categoryArt[name];
    return `<section class="category-card" aria-label="${label}" data-directory-name="${label}">
      <a class="tile" href="${categoryHref(name)}" tabindex="-1" aria-hidden="true">${art ? picture(art) : ""}</a>
      <div><div class="category-title"><h2><a href="${categoryHref(name)}">${label}</a></h2>${urdu(name)}</div>
      ${groups.slice(0, 4).map(row).join("")}
      <a class="price-row all" href="${categoryHref(name)}"><span>${groups.length > 4 ? "See all " + plural(listed.length, "product") : "Open this category"}</span></a></div>
    </section>`;
  }
  const names = stockedFirst();
  const listed = names.filter(countIn);
  const asked = names.filter((name) => !countIn(name));
  return `<div class="shell page">${crumbs("All parts")}
    ${pageHead("All parts", "", '<input type="search" class="directory-search" data-directory-search aria-label="Search categories" placeholder="Search categories">')}
    <div class="category-list">${listed.map(card).join("")}</div>
    ${
      asked.length
        ? `<div data-directory-more><h2 class="sub-title">Ask our counter for these</h2>
    <p class="muted">Prices for these parts are not online yet. Open one to ask for availability.</p>
    <div class="category-grid">${asked.map(categoryTile).join("")}</div></div>`
        : ""
    }
    <p class="lede" data-directory-empty hidden>No matching categories.</p>
    ${askBar()}</div>`;
}

const partsPerPage = 24;
function catalogUrl(filters) {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value),
  );
  let path = "/catalog";
  if (filters.category && !filters.make && !filters.q) {
    path = categoryHref(filters.category);
    params.delete("category");
  }
  return path + (params.size ? "?" + params : "");
}
function pagination(filters, current, total) {
  if (total < 2) return "";
  const to = (label, number) =>
    `<a href="${escapeHtml(catalogUrl({ ...filters, page: number > 1 ? String(number) : "" }))}"${number === current && typeof label === "number" ? ' aria-current="page"' : ""}>${label}</a>`;
  const shown = [
    ...new Set(
      [1, current - 1, current, current + 1, total].filter(
        (number) => number >= 1 && number <= total,
      ),
    ),
  ].sort((a, b) => a - b);
  return `<nav class="pages" aria-label="Products pagination">
    ${current > 1 ? to("Previous", current - 1) : ""}
    ${shown
      .map(
        (number, index) =>
          (index && number - shown[index - 1] > 1
            ? '<span aria-hidden="true">&hellip;</span>'
            : "") + to(number, number),
      )
      .join("")}
    ${current < total ? to("Next", current + 1) : ""}</nav>`;
}
function matchesModel(item, model) {
  if (!model || item[4] === model) return true;
  if (item[3] !== "Honda") return false;
  if (model === "Honda Civic")
    return ["Civic", "Civic Reborn", "Civic Rebirth"].includes(item[4]);
  return (
    model === "Honda" ||
    (model === "Honda City" && item[4] === "City") ||
    (model === "Honda BRV" && ["BRV", "BR-V"].includes(item[4]))
  );
}
function modelOptions(make, model) {
  const list = (name) =>
    name === "Honda" ? ["Honda Civic", ...makes.Honda] : (makes[name] ?? []);
  if (make) return options(list(make), model, "Any model");
  return `<option value="">Any model</option>${Object.keys(makes)
    .map(
      (name) =>
        `<optgroup label="${escapeHtml(name)}">${options(list(name), model, null)}</optgroup>`,
    )
    .join("")}`;
}
function listingCard(group) {
  const first = group[0];
  return `<article class="listing">${tile(first)}
    <div class="listing-title"><h2><a href="${productHref(first)}">${escapeHtml(first[1])}</a></h2>${urdu(first[5])}</div>
    <p class="muted">${vehicleLine(first)}</p>
    <div class="offers" role="group" aria-label="Prices for ${escapeHtml(first[1])}">${group
      .map(
        (
          item,
        ) => `<div class="offer"><a href="${productHref(item)}">${escapeHtml(item[2] || stockLine(item))}${item[2] && stockQuantity(item[0]) < 5 ? `<small>${stockLine(item)}</small>` : ""}</a>
        <strong>${pkr.format(unitPrice(item))}</strong>${addButton(item)}</div>`,
      )
      .join("")}</div></article>`;
}
const emptyState = () =>
  `<div class="empty"><h2>No matching parts</h2><p>Try a shorter search or clear the filters. The shop can also help identify your part.</p><div class="row">${link("Clear filters", "/catalog", "dark")}${link("Ask on WhatsApp", whatsapp(), "outline")}</div></div>`;

function catalog(query, mode = "catalog") {
  const category =
    query.get("category") || (mode === "category" ? "Brake Pads" : "");
  const make = query.get("make") || (mode === "vehicle" ? "Suzuki" : "");
  const model = query.get("model") || (mode === "vehicle" ? "Wagon R" : "");
  const q = query.get("q") || "";
  const brand = query.get("brand") || "";
  const year = query.get("year") || "";
  const pads = category === "Brake Pads";
  const position =
    pads && ["Front", "Rear"].includes(query.get("position"))
      ? query.get("position")
      : "";
  const sort = query.get("sort") || "";
  const list = items.filter(
    (item) =>
      (!category || item[5] === category) &&
      (!make || item[3] === make) &&
      matchesModel(item, model) &&
      fitsYear(item, year) &&
      (!position || item[1].includes(" " + position + " Brake Pads")) &&
      (!brand || item[2] === brand) &&
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((term) =>
          [
            ...item,
            productInfo.get(item[0])?.partNumber,
            "TEST-" + item[0],
            departmentName(item[5]),
          ]
            .join(" ")
            .toLowerCase()
            .includes(term),
        ),
  );
  if (sort === "low" || sort === "high")
    list.sort(
      (a, b) => (unitPrice(a) - unitPrice(b)) * (sort === "low" ? 1 : -1),
    );
  if (sort === "stock")
    list.sort(
      (a, b) => Number(!!stockQuantity(b[0])) - Number(!!stockQuantity(a[0])),
    );
  const groups = groupListings(list);
  const totalPages = Math.max(1, Math.ceil(groups.length / partsPerPage));
  const rawPage = query.get("page") || "1";
  const current = Math.min(
    /^[1-9][0-9]*$/.test(rawPage) ? Number(rawPage) : 1,
    totalPages,
  );
  const visible = groups.slice(
    (current - 1) * partsPerPage,
    current * partsPerPage,
  );
  const filters = { category, make, model, q, brand, year, position, sort };
  const car = [make, modelLabels.get(model) ?? model, year]
    .filter(Boolean)
    .join(" ");
  const title = category
    ? departmentName(category)
    : car
      ? car + " parts"
      : "Parts catalog";
  const chips = [
    ...directoryNames,
    ...new Set(items.map((item) => item[5])),
  ].filter(
    (name, index, all) =>
      all.indexOf(name) === index && (countIn(name) || name === category),
  );
  const field = (label, name, body) =>
    `<label><span>${label}</span><select name="${name}">${body}</select></label>`;
  const active = [make, model, brand, year, position, q].filter(Boolean).length;
  return `<div class="shell page">
    ${category ? crumbs(["All parts", "/categories"], title) : crumbs(title)}
    <div class="page-head"><div class="title-row"><h1>${escapeHtml(title)}</h1>${category ? urdu(category, "big") : ""}</div>
      ${
        car
          ? `<p class="car-line"><span>Showing parts for <strong>${escapeHtml(car)}</strong></span><a href="${escapeHtml(catalogUrl({ ...filters, make: "", model: "", year: "" }))}">Clear car</a></p>`
          : '<p class="car-line muted">Choose your car below to narrow the list.</p>'
      }</div>
    <div class="filter-bar">
      <nav class="chips" aria-label="Part category">
        <a href="${escapeHtml(catalogUrl({ ...filters, category: "", position: "" }))}"${category ? "" : ' aria-current="true"'}>All</a>
        ${chips.map((name) => `<a href="${escapeHtml(catalogUrl({ ...filters, category: name, position: "" }))}"${name === category ? ' aria-current="true"' : ""}>${escapeHtml(departmentName(name))}</a>`).join("")}
      </nav>
      <button type="button" class="btn outline filter-toggle" aria-expanded="false" aria-controls="catalog-filters">Filter and sort${active ? " (" + active + ")" : ""}</button>
      <form id="catalog-filters" class="filters" data-filter="catalog">
        <input type="hidden" name="category" value="${escapeHtml(category)}">
        ${field("Make", "make", options(Object.keys(makes), make, "Any make"))}
        ${field("Model", "model", modelOptions(make, model))}
        ${field("Year", "year", options(yearList(), year, "Any year"))}
        ${field("Manufacturer", "brand", options([...new Set(items.map((item) => item[2]).filter(Boolean))].sort(), brand, "All"))}
        ${pads ? field("Position", "position", options(["Front", "Rear"], position, "Front and rear")) : ""}
        <label class="filter-search"><span>Search in this list</span><input type="search" name="q" value="${escapeHtml(q)}" placeholder="Name or number"></label>
        ${field(
          "Sort by",
          "sort",
          [
            ["", "Recommended"],
            ["low", "Lowest price"],
            ["high", "Highest price"],
            ["stock", "In stock first"],
          ]
            .map(
              ([value, label]) =>
                `<option value="${value}"${value === sort ? " selected" : ""}>${label}</option>`,
            )
            .join(""),
        )}
        <button class="sr-only">Apply filters</button>
      </form>
    </div>
    <p class="result-count" role="status">${plural(list.length, "listing")}${active ? ` · <a href="${escapeHtml(catalogUrl({ category }))}">Clear filters</a>` : ""}</p>
    ${visible.length ? `<div class="listing-grid">${visible.map(listingCard).join("")}</div>${pagination(filters, current, totalPages)}` : emptyState()}
    ${askBar()}</div>`;
}

const productBuyingNotes = {
  "Brake Pads":
    "Confirm whether you need front or rear pads. Match the original part number or send a photo of the existing pad and its markings so the shop can check the pad shape and brake setup.",
  "Brake Discs":
    "Check axle position, disc diameter, and whether your vehicle uses a solid or ventilated disc. The original part number can help narrow down the correct option.",
  Bearings:
    "Confirm the wheel position and whether you need a standalone bearing or a complete hub assembly. Mention whether the vehicle has ABS so the shop can check the correct variant.",
  "Spark Plugs":
    "Share the engine code or the markings on the current spark plug. The shop can use that information to check the correct plug specification for your engine.",
  "Engine Oils":
    "Check the viscosity and manufacturer specification in your owner’s manual. Ask the shop to confirm that the oil meets both and that the pack size suits your service.",
  Lighting:
    "Confirm the light position, whether you need the left or right side, and the connector or bulb type. A photo of the original housing can help identify the right version.",
  "Axle & CV Joints":
    "Confirm the side, transmission type, and whether you need an inner joint, outer joint, or a complete axle. Share the existing part number if you have it.",
  "Wheel Accessories":
    "Share the wheel size and any measurements or mounting details shown on the original item. Ask the shop to match those details before you order.",
};

function gallery(item) {
  const art = productPhoto(item);
  const views = ["Full image", "Close-up"];
  return `<div class="gallery">
    <div class="tile stage" data-product-image>${
      art
        ? picture(
            art,
            (productInfo.get(item[0])?.image ? "" : "Illustrative ") +
              categoryLabel(item[5]).toLowerCase(),
          )
        : '<span class="no-photo">Shop photo pending</span>'
    }
      ${!art || productInfo.get(item[0])?.image ? "" : '<span class="tag">Illustrative photo</span>'}</div>
    ${art ? `<div class="views" role="group" aria-label="Product image views">${views.map((view, index) => `<button type="button" data-product-view="${index}" aria-pressed="${index === 0}">${view}</button>`).join("")}</div>` : ""}
  </div>`;
}
const fact = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
function smallOffer(item, note) {
  const art = productPhoto(item);
  return `<div class="extra"><a class="tile" href="${productHref(item)}" tabindex="-1" aria-hidden="true">${art ? picture(art) : ""}</a>
    <div><a href="${productHref(item)}">${escapeHtml(item[1])}</a><span>${escapeHtml(note)}</span><strong>${pkr.format(unitPrice(item))}</strong></div>${addButton(item, "outline")}</div>`;
}
function product(query) {
  const item = items.find((entry) => entry[0] === query.get("id"));
  if (!item)
    return `<div class="shell page">${crumbs(["All parts", "/categories"], "Not found")}${pageHead("Part not found")}${emptyState()}</div>`;
  const details = productInfo.get(item[0]) || {};
  const family = items.filter(
    (entry) => entry[1] === item[1] && entry[5] === item[5],
  );
  const sku = (details.verified ? "" : "TEST-") + item[0].toUpperCase();
  const stock = stockQuantity(item[0]);
  const sameCar = item[4]
    ? items.filter(
        (entry) =>
          entry[3] === item[3] && entry[4] === item[4] && entry[1] !== item[1],
      )
    : [];
  const related = items.filter(
    (entry) => entry[5] === item[5] && !family.includes(entry),
  );
  const message =
    "Assalam o Alaikum. Please confirm price, stock and fitment for " +
    item[1] +
    (item[2] ? " (" + item[2] + ")" : "") +
    ". My vehicle model and year are:";
  const buyingNote =
    productBuyingNotes[item[5]] ??
    "Confirm the part number and fitment before ordering.";
  const samples = details.verified ? "" : " (sample)";
  const choice = (entry) => {
    const on = entry === item;
    const left = stockQuantity(entry[0]);
    return `<a class="choice${left ? "" : " out"}" href="${productHref(entry)}"${on ? ' aria-current="true"' : ""}>
      <span><strong>${escapeHtml(entry[2] || stockLine(entry))}</strong>${entry[2] ? stockLine(entry) + (isVerified(entry) ? "" : ", sample stock") : isVerified(entry) ? "" : "Sample price and stock"}</span>
      <b>${pkr.format(unitPrice(entry))}</b></a>`;
  };
  return `<div class="shell page product-page">
    ${crumbs(["All parts", "/categories"], [departmentName(item[5]), categoryHref(item[5])], item[1])}
    <div class="buy-grid">
      <div class="buy-photo">${gallery(item)}</div>
      <div class="buy-info">
        <h1>${escapeHtml(item[1])}</h1>
        ${urdu(item[5], "under")}
        <p class="sku">${details.verified ? "SKU" : "Sample SKU"} <strong>${escapeHtml(sku)}</strong>${details.partNumber ? " · Part " + escapeHtml(details.partNumber) : ""}</p>
        <p class="fit-line"><span>${productVehicle(item) ? "Listed for " + escapeHtml(productVehicle(item)) : "Ask us if it fits your car"}${details.yearFrom || details.yearTo ? `, ${details.yearFrom ?? "earlier"} to ${details.yearTo ?? "now"}` : ""}</span><a href="/vehicles">Change car</a></p>
        <div class="choices" role="group" aria-label="${family.length > 1 ? "Choose a manufacturer" : "Price"}">
          <h2>${family.length > 1 ? "Choose a manufacturer" : "Price"}</h2>${family.map(choice).join("")}</div>
        <form class="buy-form" data-filter="add-cart" data-id="${escapeHtml(item[0])}">
          ${
            stock
              ? `<div class="stepper" role="group" aria-label="Quantity">
            <button type="button" data-quantity-step="-1" aria-label="One less">&minus;</button>
            <input name="quantity" type="number" min="1" max="${stock}" value="1" required aria-label="Quantity">
            <button type="button" data-quantity-step="1" aria-label="One more">+</button></div>`
              : ""
          }
          <button class="btn red"${stock ? "" : " disabled"}>${stock ? `<span>Add to cart, <span data-buy-total data-price="${unitPrice(item)}">${pkr.format(unitPrice(item))}</span></span>` : "Sold out"}</button>
        </form>
        <a class="btn outline wide" href="${escapeHtml(whatsapp(message))}">Ask on WhatsApp</a>
        <ul class="buy-notes">
          <li>Pickup in Lahore, or a delivery quote for your city. <a href="/shipping">Shipping</a></li>
          <li>Doesn’t fit? Check the <a href="/returns">return policy</a> before you order.</li>
          <li><a href="${escapeHtml(whatsapp("Assalam o Alaikum. Here is a photo of my old part. Please check if this matches: " + item[1]))}">Not sure? Send us a photo of the old part</a></li>
        </ul>
      </div>
      <div class="buy-about">
        <h2>About this part</h2>
        <p>${escapeHtml(item[1])} ${item[2] ? "by " + escapeHtml(item[2]) + " " : ""}${productVehicle(item) ? "is listed for " + escapeHtml(productVehicle(item)) : "is listed for all makes"}.</p>
        ${details.description ? `<p>${escapeHtml(details.description)}</p>` : ""}
        <h3>Before you order</h3><p>${buyingNote}</p>
        <p>Send the shop your vehicle model, model year and original part number if available. Ask for the exact part number, a current product photo and confirmation of what comes in the box.</p>
      </div>
    </div></div>
  <section class="band ground"><div class="shell fit-grid">
    <div><h2>Details and fitment</h2>
      <dl class="facts">
        ${fact("Vehicle", escapeHtml(productVehicle(item) || "Confirm with shop"))}
        ${fact("Model years", details.yearFrom || details.yearTo ? `${details.yearFrom ?? "Earlier"} to ${details.yearTo ?? "now"}` : "Confirm with shop")}
        ${fact("Manufacturer", escapeHtml(item[2] || "Pending verification"))}
        ${fact("Part number", escapeHtml(details.partNumber || "Confirm with shop"))}
        ${fact("Stock", stockLine(item) + samples)}
      </dl>
      <p class="muted">Confirm exact fitment with the shop using your model year, engine and original part number.</p></div>
    <div>${
      sameCar.length || related.length
        ? `<h2>${sameCar.length ? "More for your " + escapeHtml(item[4]) : "Related parts"}</h2>
      <div class="extras">${(sameCar.length ? sameCar : related)
        .slice(0, 4)
        .map((entry) =>
          smallOffer(
            entry,
            entry[2] ||
              categoryLabel(entry[5]) + ", " + stockLine(entry).toLowerCase(),
          ),
        )
        .join("")}</div>`
        : `<h2>Need another part?</h2><p>Send your vehicle details to our counter and we’ll check availability.</p><div class="row">${link("Browse all parts", "/categories", "dark")}</div>`
    }</div>
  </div></section>
  <section class="band"><div class="shell fit-grid">
    <h2>Questions about this part</h2>
    <div class="questions">${[
      ["Will this fit my vehicle?", buyingNote],
      [
        "What is included with this listing?",
        "Ask the shop whether the price covers one piece, a pair, or a set, and whether any mounting hardware is included.",
      ],
      [
        "Can I pick up my order or have it delivered?",
        'Ask about pickup in Lahore or request a delivery quote for your destination. See the <a href="/shipping">shipping and pickup page</a>.',
      ],
      [
        "Can I return it if it does not fit?",
        'Check the <a href="/returns">returns page</a> and confirm eligibility with the shop before ordering or installing the part.',
      ],
    ]
      .map(
        ([question, answer]) =>
          `<details><summary>${question}</summary><p>${answer}</p></details>`,
      )
      .join("")}</div>
  </div>
  ${
    sameCar.length && related.length
      ? `<div class="shell related"><div class="section-head"><h2>Related ${escapeHtml(departmentName(item[5]).toLowerCase())}</h2><a href="${categoryHref(item[5])}">See all</a></div><div class="mini-grid">${related.slice(0, 4).map(miniCard).join("")}</div></div>`
      : ""
  }</section>
  ${stock ? `<div class="buy-bar"><span><small>${escapeHtml(item[2] || stockLine(item))}</small><strong>${pkr.format(unitPrice(item))}</strong></span><button type="button" class="btn red" data-buy-now>Add to cart</button></div>` : ""}`;
}
function compare() {
  const group = makerGroup() ?? [];
  if (!group.length)
    return `<div class="shell page">${crumbs("Compare")}${pageHead("Compare manufacturers", "No part has more than one manufacturer listed right now.")}${link("Browse parts", "/categories", "dark")}</div>`;
  return `<div class="shell page">${crumbs(["All parts", "/categories"], "Compare")}
  ${pageHead("Compare " + escapeHtml(group[0][1]), "Compare the options before asking the shop to confirm the exact part number and fitment.")}
  <div class="table-wrap"><table>
    <thead><tr><th scope="col">Manufacturer</th><th scope="col">Part number</th><th scope="col">Stock</th><th scope="col">Price</th><th scope="col"><span class="sr-only">Cart</span></th></tr></thead>
    <tbody>${group
      .map(
        (item) =>
          `<tr><th scope="row"><a href="${productHref(item)}">${escapeHtml(item[2] || "Pending verification")}</a></th><td data-label="Part number">${escapeHtml(productInfo.get(item[0])?.partNumber || "Confirm with shop")}</td><td data-label="Stock">${stockLine(item)}</td><td data-label="Price"><strong>${pkr.format(unitPrice(item))}</strong></td><td>${addButton(item)}</td></tr>`,
      )
      .join("")}</tbody>
  </table></div>${askBar("Not sure which one to choose? Send us your car’s model and year.", "Assalam o Alaikum. Please help me choose between these: " + group[0][1], "Ask on WhatsApp")}</div>`;
}
function vehicles() {
  return `<div class="shell page">${crumbs("Shop by vehicle")}
  ${pageHead("Shop by vehicle", "Choose the make and model to view available listings.")}
  <div class="vehicle-grid">${Object.entries(makes)
    .map(([make, models]) => {
      const logo = [
        "Toyota",
        "Honda",
        "Suzuki",
        "Hyundai",
        "Kia",
        "MG",
      ].includes(make);
      return `<section class="vehicle-card"><a class="tile" href="/catalog?make=${encodeURIComponent(make)}" tabindex="-1" aria-hidden="true">${logo ? `<img class="logo" src="/assets/brand-${make.toLowerCase()}.png" alt="" width="168" height="168">` : ""}</a>
      <div><h2><a href="/catalog?make=${encodeURIComponent(make)}">${escapeHtml(make)}</a></h2>${models
        .map((model) => {
          const count = items.filter(
            (item) => item[3] === make && item[4] === model,
          ).length;
          return `<a class="price-row" href="/vehicles/${slugOf(make)}/${slugOf(model)}"><span>${escapeHtml(modelLabels.get(model) ?? model)}</span><span>${count ? plural(count, "part") : "Ask the shop"}</span></a>`;
        })
        .join("")}</div></section>`;
    })
    .join(
      "",
    )}</div>${askBar("Don’t see your car? Tell us the make, model and year.", "Assalam o Alaikum. I need parts for this car:", "Ask on WhatsApp")}</div>`;
}

// Cart, checkout and the order-received page.
const moment = (title, text, actions, art) =>
  `<section class="spot moment"><div class="shell"><div><h1>${title}</h1><p>${text}</p><div class="row">${actions}</div></div>
    <div aria-hidden="true"><img class="${art[1]}" src="/assets/${art[0]}.webp" alt=""></div></div></section>`;
const sumLine = (label, value) =>
  `<div class="sum-line"><span>${label}</span><span>${value}</span></div>`;
const orderRow = (name, note, price, art) =>
  `<div class="order-row">${art ? `<span class="thumb">${picture(art)}</span>` : ""}<span><strong>${escapeHtml(name)}</strong><small>${escapeHtml(note)}</small></span><b>${price}</b></div>`;
const samplePriceNote = (lines) =>
  lines.some(({ item }) => !isVerified(item))
    ? "Sample prices for testing. "
    : "";
const emptyCart = () =>
  moment(
    "Your cart is empty",
    "Choose a vehicle or search for a part to get started. You can also send us your mechanic’s list.",
    link("Browse parts", "/categories") +
      link(
        "Send a list",
        whatsapp("Assalam o Alaikum. Here is my parts list:"),
        "ghost",
      ),
    ["part-bearing", "tall"],
  );

function cartView() {
  const lines = orderLines();
  if (!lines.length) return emptyCart();
  const inCart = new Set(lines.map(({ item }) => item[0]));
  const cars = new Set(lines.map(({ item }) => item[4]).filter(Boolean));
  const names = new Set(lines.map(({ item }) => item[1]));
  const more = items
    .filter(
      (item) =>
        !inCart.has(item[0]) &&
        !names.has(item[1]) &&
        stockQuantity(item[0]) &&
        (cars.size ? cars.has(item[4]) : !item[4]),
    )
    .slice(0, 3);
  const count = lines.reduce((sum, { quantity }) => sum + quantity, 0);
  return `<div class="shell page"><div class="page-head"><h1>Your cart</h1><p class="car-line muted">We confirm the fit of every part before you pay.</p></div>
  <div class="cart-grid"><div class="cart-main">
    <div class="cart-lines">${lines
      .map(({ item, quantity }) => {
        const art = productPhoto(item);
        const id = escapeHtml(item[0]);
        return `<article class="cart-line"><a class="tile" href="${productHref(item)}" tabindex="-1" aria-hidden="true">${art ? picture(art) : ""}</a>
        <div class="cart-name"><h2><a href="${productHref(item)}">${escapeHtml(item[1])}</a></h2><p>${escapeHtml([item[2] || categoryLabel(item[5]), productVehicle(item)].filter(Boolean).join(" · "))}</p>
          <button type="button" class="text-button" data-cart-set="${id}" data-to="0" aria-label="Remove ${escapeHtml(item[1])}">Remove</button></div>
        <div class="cart-end"><div class="stepper" role="group" aria-label="Quantity, ${escapeHtml(item[1])}">
          <button type="button" data-cart-set="${id}" data-to="${quantity - 1}" aria-label="One less">&minus;</button><span>${quantity}</span>
          <button type="button" data-cart-set="${id}" data-to="${quantity + 1}" aria-label="One more"${quantity >= stockQuantity(item[0]) ? " disabled" : ""}>+</button></div>
          <strong>${pkr.format(unitPrice(item) * quantity)}</strong></div></article>`;
      })
      .join("")}</div>
    ${more.length ? `<div class="cart-more"><h2>${cars.size === 1 ? "More for your " + escapeHtml([...cars][0]) : "You may also need"}</h2><div class="mini-grid three">${more.map(miniCard).join("")}</div></div>` : ""}
  </div>
  <aside class="summary" aria-label="Order summary">
    ${sumLine("Items", count)}${sumLine("Delivery", "Confirmed for your city")}
    <div class="sum-total"><span>Subtotal</span><strong>${pkr.format(orderTotal(lines))}</strong></div>
    ${link("Review order", "/checkout", "red tall")}
    <p>${samplePriceNote(lines)}Delivery charges and final prices need a shop quote. You pay nothing on this site.</p>
  </aside></div></div>`;
}

const formField = (label, name, attributes = "", error = "") =>
  `<div class="field"><label for="field-${name}">${label}</label><input id="field-${name}" name="${name}" ${attributes}${error ? ` aria-describedby="error-${name}"` : ""}>${error ? `<p class="field-error" id="error-${name}" hidden>${error}</p>` : ""}</div>`;
const method = (value, title, note, checked) =>
  `<label class="method"><input type="radio" name="method" value="${value}"${checked ? " checked" : ""}><span><strong>${title}</strong>${note}</span></label>`;

function checkoutView() {
  const lines = orderLines();
  if (!lines.length) return emptyCart();
  return `<div class="shell page"><nav class="crumbs" aria-label="Breadcrumb"><a href="/cart">Back to your cart</a></nav>
  <div class="page-head"><h1>Review your order</h1></div>
  <form class="cart-grid checkout" data-filter="review-order" novalidate>
    <div class="cart-main">
      <fieldset><legend>Who is it for?</legend>
        <p class="muted" data-identity><a href="/account?next=checkout">Sign in to save this order</a> or continue as a guest.</p>
        <div class="field-row">${formField("Your name", "customer", 'type="text" autocomplete="name" maxlength="100"', "Please add your name.")}
        ${formField("Contact number", "phone", 'type="tel" autocomplete="tel" maxlength="40" placeholder="03XX XXXXXXX"', "Enter a valid phone number with 7 to 15 digits.")}</div></fieldset>
      <fieldset><legend>How should it reach you?</legend>
        <div class="methods">${method("pickup", "Shop pickup in Lahore", "Near Bijli Ghar, Sabzazar, Multan Road", true)}${method("delivery", "Request a delivery quote", "We confirm the courier charge for your city", false)}</div>
        <div class="field-row destination" data-destination hidden>
          ${formField("Country", "country", 'type="text" autocomplete="country-name" value="Pakistan"', "Please add your country.")}
          ${formField("City", "city", 'type="text" autocomplete="address-level2"', "Please add your city.")}
          ${formField("Postal code, if applicable", "postal", 'type="text" autocomplete="postal-code"')}</div></fieldset>
      <fieldset><legend>Which car is it for?</legend>
        <div class="plate-row"><div>${formField("Vehicle details, optional", "vehicle", `type="text" maxlength="150" placeholder="Make, model, year and engine" value="${escapeHtml(sessionStorage.getItem("shop-vehicle") || "")}"`)}
          <p class="muted">The same model can use different parts depending on year, engine and trim. These details help us check the match.</p></div>
          <img src="/assets/part-plate.webp" alt="" width="900" height="699" loading="lazy"></div></fieldset>
    </div>
    <aside class="summary" aria-label="Order summary">
      ${lines.map(({ item, quantity }) => orderRow(item[1], [item[2], "Qty\u00a0" + quantity].filter(Boolean).join(" · "), pkr.format(unitPrice(item) * quantity), productPhoto(item))).join("")}
      ${sumLine("Delivery", "<span data-delivery-line>Pickup in Lahore</span>")}
      <div class="sum-total"><span>Subtotal</span><strong>${pkr.format(orderTotal(lines))}</strong></div>
      <button class="btn red tall">Send order request</button>
      <p class="order-status" role="alert" data-order-status></p>
      <p>${samplePriceNote(lines)}The shop confirms the final price, delivery and payment with you before anything is packed. Before sending, review our <a href="/shipping" target="_blank" rel="noopener">Shipping</a>, <a href="/returns" target="_blank" rel="noopener">Return &amp; Refund</a>, <a href="/terms" target="_blank" rel="noopener">Terms</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy</a> policies.</p>
    </aside>
  </form></div>`;
}
const requestMessage = (order) =>
  "Please update me on request " + order.reference;
function receivedView() {
  const order = lastRequest();
  if (!order?.reference)
    return `<div class="shell page">${pageHead("No recent order", "Track an order with its reference and the phone number you used at checkout.")}${link("Track an order", "/track", "dark")}</div>`;
  const step = (number, title, text) =>
    `<li><span aria-hidden="true">${number}</span><div><strong>${title}</strong>${text}</div></li>`;
  return `${moment(
    "Order request received",
    `Keep this reference for follow-up: <strong class="reference">${escapeHtml(order.reference)}</strong>`,
    link("Ask about this request", whatsapp(requestMessage(order))) +
      link("Track order", "/track", "ghost"),
    ["part-parcel", "wide"],
  )}
  <div class="shell page received"><div><h2>What happens next</h2><ol class="steps">
    ${step(1, "We check your order", "The shop confirms fitment, availability and the final quote.")}
    ${step(2, "You confirm with us", "Agree the payment method, and pickup time or delivery charge, before you pay.")}
    ${step(3, "You collect it or we dispatch it", "Follow the status here with your reference and phone number.")}</ol></div>
    <div class="received-box"><h2>Your request</h2>
      ${(order.lines ?? []).map((line) => orderRow(line.name, [line.manufacturer, "Qty\u00a0" + line.quantity].filter(Boolean).join(" · "), pkr.format(line.unitPrice * line.quantity))).join("")}
      ${sumLine("Pickup or delivery", escapeHtml(order.destination))}
      <div class="sum-total"><span>Parts subtotal</span><strong>${pkr.format(order.total)}</strong></div></div>
  </div>`;
}
function receipt() {
  const order = lastRequest();
  if (!order?.reference) return "";
  return `<section class="receipt"><div><h2>Your latest order request</h2><p><strong class="reference">${escapeHtml(order.reference)}</strong></p>
    <p>${escapeHtml(order.destination)} · Parts subtotal ${pkr.format(order.total)}</p></div>${link("Ask about this request", whatsapp(requestMessage(order)), "dark")}</section>`;
}
function account() {
  const [current] = currentRoute();
  const tracking = current === "track";
  const title = tracking ? "Track your order" : "My account";
  return `<div class="shell page">${crumbs(title)}${pageHead(title)}${["account", "track"].includes(current) ? receipt() : ""}
    <div class="customer-grid" data-account><p role="status">Loading account…</p></div></div>`;
}

// Reading pages: blog, about, contact, help and policies.
function blogs(query = new URLSearchParams()) {
  const topics = [
    "All guides",
    ...new Set(articles.map((article) => article.topic)),
  ];
  const selected =
    topics.find((topic) => topic === query.get("topic")) ?? topics[0];
  const list =
    selected === topics[0]
      ? articles
      : articles.filter((article) => article.topic === selected);
  const [lead, ...rest] = list;
  return `<div class="shell page">
    <div class="page-head"><div><h1>Auto parts guides &amp; advice</h1><p class="lede">Compare replacement parts and know what to check before you order.</p></div>
    <nav class="chips" aria-label="Guide topics">${topics.map((topic, index) => `<a href="${index ? "/blog?topic=" + encodeURIComponent(topic) : "/blog"}"${topic === selected ? ' aria-current="page"' : ""}>${escapeHtml(topic)}</a>`).join("")}</nav></div>
    ${
      lead
        ? `<a class="lead-guide spot" href="/blog/${encodeURIComponent(lead.id)}"><span class="lead-photo">${picture([lead.image, 1440, 960])}</span>
      <span><span class="topic">${escapeHtml(lead.topic)}</span><h2>${escapeHtml(lead.title)}</h2><span class="lead-text">${escapeHtml(lead.intro)}</span><span class="more">Read the guide</span></span></a>`
        : ""
    }
    ${rest.length ? `<div class="guide-grid">${rest.map((article) => guideCard(article, "h2")).join("")}</div>` : ""}</div>`;
}
const topicCategories = {
  Fitment: "",
  Brakes: "Brake Pads",
  Ignition: "Spark Plugs",
  Bearings: "Bearings",
};
function blogArticle(query) {
  const article = articles.find((entry) => entry.id === query.get("id"));
  if (!article) return blogs();
  const category = topicCategories[article.topic] ?? "";
  const picks = groupListings(
    items.filter((item) => category && item[5] === category),
  ).slice(0, 3);
  const others = articles.filter((entry) => entry !== article).slice(0, 3);
  return `<div class="shell page">${crumbs(["Blog", "/blog"], article.title)}
    <h1 class="article-title">${escapeHtml(article.title)}</h1><p class="lede">${escapeHtml(article.intro)}</p>
    <figure class="tile article-photo ${photoClass(article.image)}-frame">${picture([article.image, 1440, 960])}</figure>
    <div class="article-grid"><article class="article-body"><h2>What to check</h2><ol>${article.body.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
      <div class="row">${link("Shop parts", category ? categoryHref(category) : "/categories")}${link("Contact us", "/contact", "outline")}</div></article>
      <aside class="article-aside"><h2>${category ? escapeHtml(departmentName(category)) + " in our catalog" : "Need help with a number?"}</h2>
        ${
          picks.length
            ? picks
                .map(
                  (group) =>
                    `<a class="price-row" href="${productHref(group[0])}"><span>${escapeHtml(group[0][1])}</span><span>${group.length > 1 ? "from " : ""}${pkr.format(lowestPrice(group))}</span></a>`,
                )
                .join("") + link("See all", categoryHref(category), "dark wide")
            : `<p>Send a clear photo of the part or its box. Our counter can help you confirm the match.</p>${link("Send a photo", whatsapp("Assalam o Alaikum. Please check this part number:"), "red wide")}`
        }</aside></div></div>
    ${others.length ? `<section class="band ground"><div class="shell"><div class="section-head"><h2>Read next</h2><a href="/blog">All guides</a></div><div class="guide-grid">${others.map((entry) => guideCard(entry)).join("")}</div></div></section>` : ""}`;
}
const story = (image, title, text) =>
  `<div class="story"><div class="tile"><img class="render" src="/assets/${image}.webp" alt="" loading="lazy"></div><div><h3>${title}</h3><p>${text}</p></div></div>`;
function about() {
  return `<section class="spot about-hero"><div class="shell"><div>
      <p class="topic">Butt Brothers · Sabzazar, Lahore</p><h1>Suzuki Auto Centre</h1>
      <p>We’re an independent auto parts shop serving car owners, mechanics and workshops. Our catalog covers brakes, bearings, spark plugs, engine oils and other replacement parts for Suzuki and other makes.</p>
      <div class="row">${link("Browse parts", "/categories")}${link("Visit the shop", "/contact", "ghost")}</div></div>
      <img src="/assets/part-caliper.webp" alt="A red front brake caliper" width="880" height="538"></div></section>
    <section class="band"><div class="shell">
      <h2 class="narrow">Help finding the right part</h2>
      <p class="lede">Start with your vehicle details or the part number. Our parts counter can help you confirm fitment, price and stock before you order.</p>
      <div class="stories">
        ${story("part-plate", "Vehicle details", "Have the make, model, year and engine or trim ready.")}
        ${story("part-wear", "Part identification", "Share the original part number or a clear photo of the part and its label.")}
        ${story("part-parcel", "Pickup or delivery", "Ask us to confirm availability for Lahore pickup or quote delivery to your destination.")}
      </div></div></section>
    <section class="photo-band"><img src="/assets/replacement-parts-banner.webp" alt="Assortment of replacement automotive parts" width="1440" height="960" loading="lazy"><p class="shell">Illustrative parts photography</p></section>
    <section class="band ground"><div class="shell"><h2>Visit our Lahore parts counter</h2>
      <div class="visit-grid">
        <div><h3>Address</h3><address>Near Bijli Ghar, Sabzazar<br>Multan Road, Lahore, Pakistan</address><a href="/contact">Contact &amp; directions</a></div>
        <div><h3>Call us</h3><p><a href="${phoneLink}">${phoneLabel}</a></p><span class="muted">Price, stock and fitment help</span></div>
        <div><h3>WhatsApp</h3><p><a href="${whatsapp()}">Message the shop</a></p><span class="muted">Send a photo of the part, its box or your list</span></div>
      </div></div></section>`;
}
function contact() {
  const profileUrl = "https://share.google/GQcYIrx2EXGDllt9Z";
  const place = encodeURIComponent(
    "Suzuki Auto Centre Butt Brothers, near Bijli Ghar, Sabzazar, Multan Road, Lahore, Pakistan",
  );
  return `<div class="shell page">${crumbs("Contact")}
    ${pageHead("Contact us", "Speak with our parts counter or visit the shop in Sabzazar, Lahore.")}
    <div class="contact-grid">
      <section class="contact-card spot" aria-labelledby="contact-shop"><div><h2 id="contact-shop">Suzuki Auto Centre</h2><p>Butt Brothers</p></div>
        <address>Near Bijli Ghar, Sabzazar<br>Multan Road, Lahore, Pakistan</address>
        <a class="contact-phone" href="${phoneLink}">${phoneLabel}</a>
        <div class="row">${link("Call the shop", phoneLink)}${link("WhatsApp", whatsapp(), "ghost")}</div>
        <a href="${profileUrl}">Open our Google Business Profile</a></section>
      <section class="contact-map" aria-label="Shop location">
        <iframe title="Suzuki Auto Centre location on Google Maps" src="https://maps.google.com/maps?q=${place}&amp;output=embed" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
        ${link("Get directions", "https://www.google.com/maps/dir/?api=1&destination=" + place, "dark")}</section>
    </div></div>
    <section class="band ground"><div class="shell inquiry-grid"><div><h2>Send an inquiry</h2><p class="lede">For a parts inquiry, include your vehicle make, model and year. Include the original part number or a clear description if you have one.</p><p><a href="/fitment">Fitment help</a></p></div>
      <form data-filter="contact-query" method="post" action="/api/contact">
        <div class="field-row"><div class="field"><label for="inquiry-name">Name</label><input id="inquiry-name" name="name" autocomplete="name" maxlength="100" required></div>
        <div class="field"><label for="inquiry-email">Email</label><input id="inquiry-email" name="email" type="email" autocomplete="email" maxlength="254" required></div></div>
        <div class="field"><label for="inquiry-message">Message</label><textarea id="inquiry-message" name="message" rows="6" minlength="10" maxlength="3000" required></textarea></div>
        <p class="muted">The shop uses your contact details and message to answer your enquiry. <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a></p>
        <button class="btn red">Send inquiry</button><p class="form-status" role="status" data-contact-status></p></form>
    </div></section>`;
}
function faq() {
  return `<div class="shell page">${crumbs("FAQs")}${pageHead("Frequently asked questions", "Help with selecting, confirming and collecting parts.")}
    <div class="questions wide">${[
      [
        "How do I find a part for my car?",
        'Search by name or <a href="/vehicles">choose your vehicle make and model</a>. Share the year with the shop to confirm fitment.',
      ],
      [
        "Can I confirm price and stock before visiting?",
        "Select WhatsApp on a product page to ask the shop about current stock and pricing.",
      ],
      [
        "How do I check delivery and returns?",
        'Read the <a href="/shipping">shipping policy</a> and <a href="/returns">return policy</a>. Share your city and part number for a delivery quote.',
      ],
    ]
      .map(
        ([question, answer]) =>
          `<details open><summary>${question}</summary><p>${answer}</p></details>`,
      )
      .join(
        "",
      )}</div>${askBar("Still have a question? Ask the parts counter.", "Assalam o Alaikum. I have a question:", "Ask on WhatsApp")}</div>`;
}
function fitment() {
  return `<div class="shell page">${crumbs("Fitment help")}${pageHead("Fitment help", "Have your vehicle details ready before asking about a part.")}
    <div class="stories">
      ${story("part-plate", "Vehicle details", "List the vehicle make, model, year and engine or trim if known.")}
      ${story("part-wear", "Part identification", "Share the exact part number from the old part or packaging.")}
      ${story("part-parcel", "Confirm with the shop", "Ask the shop to verify the match before purchase.")}
    </div>${askBar()}</div>`;
}
function inquiry(query) {
  const item = items.find((entry) => entry[0] === query.get("id"));
  const subject = item
    ? item[1] + (item[2] ? " (" + item[2] + ")" : "")
    : "a spare part";
  const message = `Assalam o Alaikum, please confirm the price, availability and fitment for ${subject}. My vehicle model and year are:`;
  return `<div class="shell page">${crumbs("Product inquiry")}${pageHead("Product inquiry", "Review the details you would share with the shop.")}
    <div class="message-box"><p>${escapeHtml(message)}</p>${link("Ask on WhatsApp", whatsapp(message))}</div>
    <p class="muted">Include your vehicle make, model and year. Add the part number or a clear photo when available. <a href="/fitment">Fitment help</a></p></div>`;
}

function returnsHelper() {
  const topics = policies.returns[2].slice(0, 3);
  if (topics.length < 2) return "";
  return `<div class="returns-helper"><div role="group" aria-label="What went wrong?"><h2>What went wrong?</h2>${topics
    .map(
      ([heading], index) =>
        `<button type="button" data-return-topic="${index}" aria-pressed="${index === 0}">${escapeHtml(heading)}</button>`,
    )
    .join(
      "",
    )}</div><div aria-live="polite" data-return-answer>${returnAnswer(0)}</div></div>`;
}
function returnAnswer(index) {
  const [heading, text] = policies.returns[2][index];
  return `<h2>${escapeHtml(heading)}</h2><p>${escapeHtml(text)}</p>`;
}
const shippingFeature = () =>
  `<div class="shipping-feature"><div>
      <div><h2>Collect in Lahore</h2><p>Near Bijli Ghar, Sabzazar, Multan Road. Wait for confirmation that the part is ready.</p></div>
      <div><h2>Delivery to your city</h2><p>Send the part number, quantity and city for a quote that includes carriage.</p>${link("Get a delivery quote", whatsapp("Assalam o Alaikum. Please quote delivery. Part, quantity and city:"))}</div>
    </div><div class="tile" aria-hidden="true"><img class="render" src="/assets/part-parcel.webp" alt="" width="900" height="695"></div></div>`;
function policy(key) {
  const [title, intro, topics] = policies[key];
  const anchor = (index) => "topic-" + (index + 1);
  const feature =
    key === "shipping"
      ? shippingFeature()
      : key === "returns"
        ? returnsHelper()
        : "";
  return `<div class="policy-head"><div class="shell">
      <nav class="chips light" aria-label="Policies">${policyTabs.map(([code, label]) => `<a href="/${code}"${code === key ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
      <h1>${escapeHtml(title)}</h1><p class="lede">${escapeHtml(intro)}</p></div></div>
    <div class="shell page policy-page">${feature}
      <div class="policy-grid"><nav aria-label="On this page">${topics.map(([heading], index) => `<button type="button" data-scroll-to="${anchor(index)}">${escapeHtml(heading)}</button>`).join("")}</nav>
      <div class="policy-copy">${topics
        .map(
          ([heading, text], index) =>
            `<section id="${anchor(index)}" tabindex="-1"><h2>${escapeHtml(heading)}</h2>${escapeHtml(
              text,
            )
              .split(/\n\s*\n/)
              .map((part) => `<p>${part}</p>`)
              .join("")}</section>`,
        )
        .join("")}
        <p>${link("Contact the shop on WhatsApp", whatsapp(), "dark")}</p></div></div></div>`;
}

const missing = () =>
  `<div class="shell page">${pageHead("Page not found", "The page or product you were looking for could not be found.")}<div class="row">${link("Back to homepage", "/")}${link("Browse catalog", "/catalog", "outline")}</div></div>`;
const accountRoutes = [
  "account",
  "register",
  "track",
  "forgot",
  "reset",
  "verify",
  "resend",
];
// The page and its details, read from the address.
function currentRoute() {
  const [section = "home", first, second] = location.pathname
    .split("/")
    .filter(Boolean)
    .map(readPart);
  const query = new URLSearchParams(location.search);
  if (first === undefined)
    return [section === "blog" ? "blogs" : section, query];
  if (section === "product" && second === undefined) {
    query.set("id", findProduct(first)?.[0] ?? first);
    return ["product", query];
  }
  if (section === "blog" && second === undefined) {
    query.set("id", first);
    return ["article", query];
  }
  if (section === "category" && second === undefined) {
    const name = findCategory(first);
    query.set("category", name);
    return [name ? "category" : "missing", query];
  }
  if (section === "vehicles" && second !== undefined) {
    const make = findSlug(Object.keys(makes), first);
    const model = findSlug(makes[make] ?? [], second);
    query.set("make", make);
    query.set("model", model);
    return [model ? "vehicle" : "missing", query];
  }
  return ["missing", query];
}
const isShopPage = (url) =>
  url.origin === location.origin && !url.pathname.startsWith("/api/");
// Links from before each page had its own address: "/#product?id=acer".
function newAddress(hash, search = "") {
  const [key, raw = ""] = hash.slice(1).split("?", 2);
  const query = new URLSearchParams(raw);
  for (const [name, value] of new URLSearchParams(search))
    if (!query.has(name)) query.set(name, value);
  const take = (name) => {
    const value = query.get(name) ?? "";
    query.delete(name);
    return value;
  };
  let path = "/" + key;
  let secret = "";
  if (key === "home") path = "/";
  else if (key === "admin") path = "/account";
  else if (key === "vehicle-finder") path = "/vehicles";
  else if (key === "blogs") path = "/blog";
  else if (key === "article") path = "/blog/" + encodeURIComponent(take("id"));
  else if (key === "product")
    path = "/product/" + encodeURIComponent(take("slug") || take("id"));
  else if (key === "category")
    path = "/category/" + slugOf(take("category") || "Brake Pads");
  else if (key === "vehicle")
    path =
      "/vehicles/" +
      slugOf(take("make") || "Suzuki") +
      "/" +
      slugOf(take("model") || "Wagon R");
  else if (!Object.hasOwn(routes, key)) return "";
  // One-time codes stay after the "#", which browsers never send to a server.
  else if (query.has("token")) secret = "#token=" + take("token");
  return path + (query.size ? "?" + query : "") + secret;
}
const bannerHref = (href) =>
  href.startsWith("#") ? newAddress(href) || "/catalog" : href;
function followOldLink() {
  const params = new URLSearchParams(location.search);
  const view = params.get("view");
  params.delete("view");
  let address = "";
  if (location.pathname === "/" && location.hash)
    address = newAddress(location.hash);
  else if (location.pathname === "/" && view)
    address = newAddress("#" + view, params);
  if (address) history.replaceState(null, "", address);
  return Boolean(address);
}
// Once the catalog is here, a product or category gets its full name in the address.
function tidyAddress() {
  const [current, query] = currentRoute();
  const item =
    current === "product" &&
    items.find((entry) => entry[0] === query.get("id"));
  const path = item
    ? productHref(item)
    : current === "category"
      ? categoryHref(query.get("category"))
      : "";
  if (path && path !== location.pathname)
    history.replaceState(null, "", path + location.search);
}
const routes = {
  home,
  blogs,
  article: blogArticle,
  categories: categoryGrid,
  catalog: (query) => catalog(query, "catalog"),
  category: (query) => catalog(query, "category"),
  vehicle: (query) => catalog(query, "vehicle"),
  vehicles,
  product,
  compare,
  cart: cartView,
  checkout: checkoutView,
  received: receivedView,
  about,
  contact,
  faq,
  fitment,
  inquiry,
};
for (const code of Object.keys(policies)) routes[code] = () => policy(code);
for (const code of accountRoutes) routes[code] = account;

function render() {
  const [current, query] = currentRoute();
  page.innerHTML = Object.hasOwn(routes, current)
    ? routes[current](query)
    : missing();
  document.title =
    (current === "home"
      ? "Auto Parts in Lahore"
      : page.querySelector("h1")?.textContent || "Page not found") +
    " | Suzuki Auto Centre";
  updateHero();
  centreBrakeLabel(false);
  updateCartCount();
  window.shopCustomer.loadAccount();
  window.shopCustomer.checkoutIdentity();
  for (const entry of document.querySelectorAll(".site-header a")) {
    if (isShopPage(entry) && entry.pathname === location.pathname)
      entry.setAttribute("aria-current", "page");
    else entry.removeAttribute("aria-current");
  }
}
// Redraw the page and put the keyboard focus back on the same control.
function renderInPlace(selector) {
  const top = window.scrollY;
  render();
  window.scrollTo(0, top);
  const target = selector && page.querySelector(selector);
  if (target && !target.disabled) target.focus({ preventScroll: true });
  else page.focus({ preventScroll: true });
}

const menuButton = document.querySelector(".menu-button");
const siteMenu = document.querySelector("#site-menu");
function openMenu(open) {
  siteMenu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => openMenu(siteMenu.hidden));
siteMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) openMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || siteMenu.hidden) return;
  openMenu(false);
  menuButton.focus();
});

const press = (buttons, chosen) => {
  for (const button of buttons)
    button.setAttribute("aria-pressed", String(button === chosen));
};
function updateBuyTotal(form) {
  const total = form.querySelector("[data-buy-total]");
  const input = form.elements.namedItem("quantity");
  if (total && input?.validity.valid)
    total.textContent = pkr.format(Number(total.dataset.price) * input.value);
}
const clickActions = {
  add(button) {
    const id = button.dataset.add;
    const adding = !getCart()[id];
    setQuantity(id, adding ? 1 : 0);
    announcer.textContent =
      button.dataset.name + (adding ? " added to cart" : " removed from cart");
    if (currentRoute()[0] === "cart") renderInPlace();
  },
  cartSet(button) {
    const id = button.dataset.cartSet;
    const label = button.getAttribute("aria-label");
    setQuantity(id, Number(button.dataset.to));
    renderInPlace(
      `[data-cart-set="${CSS.escape(id)}"][aria-label="${CSS.escape(label)}"]`,
    );
  },
  quantityStep(button) {
    const input = button.form.elements.namedItem("quantity");
    const value = Math.trunc(input.valueAsNumber || 1);
    input.value = String(
      Math.min(
        Number(input.max),
        Math.max(1, value + Number(button.dataset.quantityStep)),
      ),
    );
    updateBuyTotal(button.form);
  },
  buyNow() {
    page.querySelector(".buy-form").requestSubmit();
  },
  productView(button) {
    const gallery = button.closest(".gallery");
    gallery
      .querySelector("[data-product-image]")
      .classList.toggle("closeup", button.dataset.productView === "1");
    press(gallery.querySelectorAll("[data-product-view]"), button);
  },
  brake(button) {
    Object.assign(hero, {
      part: button.dataset.brake,
      open: true,
      picked: true,
      code: "",
    });
    updateHero();
    centreBrakeLabel(true);
  },
  brakeToggle() {
    hero.open = !hero.open;
    updateHero();
  },
  heroOption(button) {
    const code = button.dataset.heroOption;
    hero.code = code;
    updateHero();
    page.querySelector(`[data-hero-option="${CSS.escape(code)}"]`)?.focus();
  },
  popular(button) {
    popularTab = button.dataset.popular;
    press(page.querySelectorAll("[data-popular]"), button);
    page.querySelector("[data-popular-grid]").innerHTML = popularItems()
      .map(miniCard)
      .join("");
    updateCartCount();
  },
  returnTopic(button) {
    press(page.querySelectorAll("[data-return-topic]"), button);
    page.querySelector("[data-return-answer]").innerHTML = returnAnswer(
      Number(button.dataset.returnTopic),
    );
  },
  scrollTo(button) {
    const section = document.getElementById(button.dataset.scrollTo);
    section.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" });
    section.focus({ preventScroll: true });
  },
};
page.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.matches(".filter-toggle")) {
    const open = page
      .querySelector("#catalog-filters")
      .classList.toggle("open");
    button.setAttribute("aria-expanded", String(open));
    return;
  }
  const action = Object.keys(clickActions).find((name) =>
    Object.hasOwn(button.dataset, name),
  );
  if (action) clickActions[action](button);
});

async function sendInquiry(form) {
  const button = form.querySelector("button");
  const status = form.querySelector("[data-contact-status]");
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = "Sending your inquiry…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new URLSearchParams(new FormData(form)),
      signal: AbortSignal.timeout(30000),
    });
    const result = await response.json();
    status.textContent = result.message;
    if (response.ok) form.reset();
  } catch {
    status.textContent =
      "We couldn’t send your inquiry. Please try again or contact us by phone or WhatsApp.";
  } finally {
    button.disabled = false;
  }
}

const orderChecks = {
  customer: (value) => Boolean(value),
  phone: (value) =>
    /^[+\d][\d ()-]*$/.test(value) &&
    /^\d{7,15}$/.test(value.replace(/\D/g, "")),
  country: (value, delivery) => !delivery || Boolean(value),
  city: (value, delivery) => !delivery || Boolean(value),
};
function checkOrderField(form, name) {
  const input = form.elements.namedItem(name);
  const delivery = form.elements.namedItem("method").value === "delivery";
  const valid = orderChecks[name](input.value.trim(), delivery);
  input.setAttribute("aria-invalid", String(!valid));
  form.querySelector("#error-" + name).hidden = valid;
  return valid;
}
async function sendOrder(form) {
  const button = form.querySelector("button.tall");
  const status = form.querySelector("[data-order-status]");
  if (button.disabled) return;
  const wrong = Object.keys(orderChecks).filter(
    (name) => !checkOrderField(form, name),
  );
  if (wrong.length) {
    status.textContent = "";
    form.elements.namedItem(wrong[0]).focus();
    return;
  }
  const fields = new FormData(form);
  const destination =
    fields.get("method") === "pickup"
      ? "Lahore shop pickup"
      : ["city", "postal", "country"]
          .map((name) => String(fields.get(name) || "").trim())
          .filter(Boolean)
          .join(", ");
  const lines = orderLines();
  const subtotal = orderTotal(lines);
  const payload = {
    lines: lines.map(({ item, quantity }) => [item[0], quantity]),
    subtotal,
    destination,
    vehicle: fields.get("vehicle"),
    customer: fields.get("customer"),
    phone: fields.get("phone"),
  };
  // The same order keeps the same reference, so a retry never creates a second one.
  const signature = JSON.stringify(payload);
  if (form.dataset.signature !== signature) {
    form.dataset.signature = signature;
    form.dataset.reference = crypto.randomUUID();
  }
  button.disabled = true;
  status.textContent = "Sending your request…";
  try {
    const response = await fetch("/api/shop-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, reference: form.dataset.reference }),
    });
    const result = await response.json();
    if (!response.ok)
      throw new Error(result.error || "Please check your order details.");
    sessionStorage.setItem(
      requestKey,
      JSON.stringify({
        reference: result.reference,
        destination,
        total: result.total ?? subtotal,
        lines: lines.map(({ item, quantity }) => ({
          name: item[1],
          manufacturer: item[2],
          quantity,
          unitPrice: unitPrice(item),
        })),
      }),
    );
    saveCart({});
    navigate("/received");
  } catch (error) {
    status.textContent = error.message;
    button.disabled = false;
  }
}
function addToCart(form) {
  const id = form.dataset.id;
  const quantity = Number(new FormData(form).get("quantity"));
  if (!Number.isInteger(quantity) || quantity < 1) return;
  if (quantity > stockQuantity(id)) return;
  setQuantity(id, (getCart()[id] || 0) + quantity);
  navigate("/cart");
}
function openCatalog(form) {
  const params = new URLSearchParams();
  for (const [name, value] of new FormData(form))
    if (String(value).trim()) params.set(name, String(value).trim());
  if (form.dataset.filter !== "global")
    sessionStorage.setItem(
      "shop-vehicle",
      ["year", "make", "model"]
        .map((name) => params.get(name))
        .filter(Boolean)
        .join(" "),
    );
  navigate(catalogUrl(Object.fromEntries(params)));
}
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.dataset.filter) return;
  event.preventDefault();
  const intent = form.dataset.filter;
  if (intent === "contact-query") sendInquiry(form);
  else if (intent === "review-order") sendOrder(form);
  else if (intent === "add-cart") addToCart(form);
  else openCatalog(form);
});

page.addEventListener("input", (event) => {
  const field = event.target;
  if (field.closest(".buy-form")) updateBuyTotal(field.form);
  if (field.getAttribute("aria-invalid") === "true")
    checkOrderField(field.form, field.name);
  if (!field.matches("[data-directory-search]")) return;
  const query = field.value.trim().toLowerCase();
  const cards = [...page.querySelectorAll("[data-directory-name]")];
  for (const card of cards)
    card.hidden = !card.dataset.directoryName.toLowerCase().includes(query);
  const more = page.querySelector("[data-directory-more]");
  if (more)
    more.hidden = !more.querySelector("[data-directory-name]:not([hidden])");
  page.querySelector("[data-directory-empty]").hidden = cards.some(
    (card) => !card.hidden,
  );
});
page.addEventListener("change", (event) => {
  const field = event.target;
  const form = field.form;
  if (!form) return;
  if (field.name === "method") {
    const delivery = field.value === "delivery";
    form.querySelector("[data-destination]").hidden = !delivery;
    form.querySelector("[data-delivery-line]").textContent = delivery
      ? "Confirmed for your city"
      : "Pickup in Lahore";
    return;
  }
  if (form.matches("[data-hero-form]")) {
    hero[field.name] = field.value;
    hero.code = "";
    if (field.name === "make") {
      hero.model = makes[hero.make]?.[0] ?? "";
      form.elements.namedItem("model").innerHTML = options(
        makes[hero.make] ?? [],
        hero.model,
        "Any model",
      );
    }
    updateHero();
    return;
  }
  if (form.id === "catalog-filters") {
    if (field.name === "make") form.elements.namedItem("model").value = "";
    form.requestSubmit();
  }
});

let lastRoute = "";
function navigate(address) {
  const here = location.pathname + location.search + location.hash;
  if (address === here) return;
  history.pushState(null, "", address);
  showPage();
}
document.addEventListener("click", (event) => {
  const anchor = event.target.closest?.("a[href]");
  if (!anchor || event.defaultPrevented || event.button) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (anchor.target || !isShopPage(anchor)) return;
  event.preventDefault();
  const address = anchor.pathname + anchor.search + anchor.hash;
  if (address === location.pathname + location.search + location.hash)
    window.scrollTo(0, 0);
  else navigate(address);
});
window.addEventListener("popstate", () => {
  const moved = followOldLink();
  tidyAddress();
  showPage(!moved);
});
function showPage(returning = false) {
  const [current] = currentRoute();
  const lists = ["catalog", "category", "vehicle"];
  const field = document.activeElement;
  openMenu(false);
  // Changing a filter keeps your place in the list.
  if (
    lists.includes(current) &&
    lists.includes(lastRoute) &&
    field?.closest("#catalog-filters")
  ) {
    const open = page.querySelector("#catalog-filters").matches(".open");
    renderInPlace(`#catalog-filters [name="${field.name}"]`);
    if (open) page.querySelector(".filter-toggle").click();
    page
      .querySelector(`#catalog-filters [name="${field.name}"]`)
      ?.focus({ preventScroll: true });
  } else {
    render();
    // Going back returns to where you were; a new page starts at the top.
    if (!returning) window.scrollTo(0, 0);
    page.focus({ preventScroll: true });
  }
  lastRoute = current;
}

function applyShopData({
  products,
  blogs: posts,
  departments,
  policies: shopPolicies,
  banners,
}) {
  productInfo.clear();
  for (const entry of products) {
    if (
      entry.code === "demo-corolla-tail-lamp" &&
      entry.category === "Lighting"
    )
      entry.category = "Back Lights";
    productInfo.set(entry.code, entry);
  }
  directoryNames.splice(
    0,
    directoryNames.length,
    ...departments.map((department) => department.name),
  );
  for (const { name, label, image } of departments) {
    departmentLabels.set(name, label);
    if (image) directoryPhotos[name] = [image, 650, 650];
  }
  for (const { make, model } of products) {
    if (!make || !model || Object.hasOwn(Object.prototype, make)) continue;
    makes[make] ??= [];
    if (!makes[make].includes(model)) makes[make].push(model);
  }
  for (const entry of shopPolicies)
    policies[entry.code] = [
      entry.title,
      entry.intro,
      (entry.sections ?? []).map(({ heading, body }) => [heading, body]),
    ];
  bannerSlides.splice(
    0,
    bannerSlides.length,
    ...banners.map((slide) => ({
      ...slide,
      label: escapeHtml(slide.label),
      title: escapeHtml(slide.title),
      text: escapeHtml(slide.text),
      action: escapeHtml(slide.action),
    })),
  );
  items.splice(
    0,
    items.length,
    ...products.map((entry) => [
      entry.code,
      entry.name,
      entry.manufacturer || "",
      entry.make || "",
      entry.model || "",
      entry.category,
    ]),
  );
  nameProducts();
  articles.splice(
    0,
    articles.length,
    ...posts.map((post) => ({
      ...post,
      id: post.code,
      body: post.body.split(/\n\s*\n/),
    })),
  );
}
async function loadShop() {
  let loaded = false;
  try {
    const response = await fetch("/api/shop-data", { cache: "no-store" });
    if (!response.ok) throw new Error("Shop data is currently unavailable.");
    applyShopData(await response.json());
    loaded = true;
    tidyAddress();
  } catch {
    // Accounts and policies still work without the catalog.
  }
  const [current] = currentRoute();
  lastRoute = current;
  if (
    loaded ||
    accountRoutes.includes(current) ||
    Object.hasOwn(policies, current)
  ) {
    render();
    return;
  }
  page.innerHTML = `<div class="shell page">${pageHead("Parts catalog temporarily unavailable", `Call ${phoneLabel} for price and fitment help.`)}<div class="row"><button type="button" class="btn red" data-retry>Try again</button>${link("WhatsApp", whatsapp(), "outline")}</div></div>`;
  page
    .querySelector("[data-retry]")
    .addEventListener("click", loadShop, { once: true });
}
followOldLink();
loadShop();
