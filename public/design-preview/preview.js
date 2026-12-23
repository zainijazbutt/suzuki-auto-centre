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
const stockLine = (item) => {
  const stock = stockQuantity(item[0]);
  if (!stock) return "Sold out";
  return stock < 5 ? "Only " + plural(stock, "piece") + " left" : "In stock";
};
const productHref = (item) => "/product/" + productSlug(item);

// The buyer's car is chosen once, kept on this device, and used on every page.
const carKey = "sac-car";
function savedCar() {
  try {
    const car = JSON.parse(localStorage.getItem(carKey) || "null");
    return car && Object.hasOwn(makes, car.make) ? car : null;
  } catch {
    return null;
  }
}
function saveCar(car) {
  sessionStorage.setItem("shop-vehicle", car ? carName(car) : "");
  try {
    if (car) localStorage.setItem(carKey, JSON.stringify(car));
    else localStorage.removeItem(carKey);
  } catch {
    // Private windows can refuse storage. The page still works without it.
  }
  updateCarButton();
}
const carName = ({ make = "", model = "" }) =>
  model.startsWith(make) ? model || make : make + " " + model;
const carHref = ({ make, model }) =>
  model
    ? `/vehicles/${slugOf(make)}/${slugOf(model)}`
    : "/catalog?make=" + encodeURIComponent(make);
// 2: listed for this car. 1: not tied to one model. 0: listed for another car.
function carFit(item, { make = "", model = "" }) {
  if (item[4] || (item[3] && !model))
    return (!make || item[3] === make) && matchesModel(item, model) ? 2 : 0;
  return !item[3] || !make || item[3] === make ? 1 : 0;
}

function tile(item, extra = "") {
  const art = productPhoto(item);
  return `<a class="tile ${extra}" href="${productHref(item)}" tabindex="-1" aria-hidden="true">${
    art ? picture(art) : '<span class="no-photo">Shop photo pending</span>'
  }</a>`;
}
// "Add" turns into a quantity control once the part is in the cart.
function adderBody(item, quantity) {
  const id = escapeHtml(item[0]);
  const name = escapeHtml(item[1] + (item[2] ? ", " + item[2] : ""));
  const stock = stockQuantity(item[0]);
  if (!stock) return '<span class="btn small sold">Sold out</span>';
  if (!quantity)
    return `<button type="button" class="btn small dark" data-add="${id}" aria-label="Add to cart: ${name}">Add</button>`;
  return `<span class="stepper" role="group" aria-label="Quantity, ${name}">
    <button type="button" data-adjust="${id}" data-to="${quantity - 1}" aria-label="One less">&minus;</button><span>${quantity}</span>
    <button type="button" data-adjust="${id}" data-to="${quantity + 1}" aria-label="One more"${quantity >= stock ? " disabled" : ""}>+</button></span>`;
}
function adder(item) {
  const quantity = getCart()[item[0]] || 0;
  return `<div class="adder" data-adder="${escapeHtml(item[0])}" data-count="${quantity}">${adderBody(item, quantity)}</div>`;
}
// One card for every list. The same part from several makers shares a card.
function card(group, level = "h3") {
  const [first] = group;
  const stocked = group.filter((item) => stockQuantity(item[0]));
  const several = group.length > 1;
  const stock = stockQuantity(first[0]);
  const note = several
    ? plural(group.length, "maker") + " to choose from"
    : productVehicle(first)
      ? "For " + productVehicle(first)
      : "Confirm your car with the shop";
  return `<article class="card">${tile(first)}
    <${level}><a href="${productHref(first)}">${escapeHtml(first[1])}</a></${level}>
    <p>${escapeHtml(note)}</p>
    ${!several && stock && stock < 5 ? `<p class="low">${stockLine(first)}</p>` : ""}
    <div class="card-end"><strong>${several ? "<small>From</small> " : ""}${pkr.format(lowestPrice(group))}</strong>${
      several
        ? `<a class="btn small outline" href="${productHref(stocked[0] ?? first)}" aria-label="Choose a maker: ${escapeHtml(first[1])}">Choose</a>`
        : adder(first)
    }</div></article>`;
}
const cardGrid = (groups, level, extra = "") =>
  `<div class="card-grid ${extra}">${groups.map((group) => card(group, level)).join("")}</div>`;
const sampleNote = (list) =>
  list.some((item) => !isVerified(item))
    ? '<p class="sample-note">Sample listings: photos, prices and stock are for testing.</p>'
    : "";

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
  const badge = document.querySelector("[data-cart-count]");
  badge.textContent = String(count);
  badge.hidden = !count;
  for (const box of page.querySelectorAll("[data-adder]")) {
    const id = box.dataset.adder;
    const quantity = cart[id] || 0;
    if (String(quantity) === box.dataset.count) continue;
    const pressed = box.contains(document.activeElement)
      ? document.activeElement.getAttribute("aria-label")
      : null;
    box.dataset.count = String(quantity);
    box.innerHTML = adderBody(
      items.find((item) => item[0] === id),
      quantity,
    );
    if (pressed === null) continue;
    const buttons = [...box.querySelectorAll("button:enabled")];
    const same = buttons.find(
      (button) => button.getAttribute("aria-label") === pressed,
    );
    (same ?? buttons.at(-1))?.focus();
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

// Home page: one film, one question, then the shop.
const smallScreen = window.matchMedia("(max-width: 480px)");
const filmIcons = {
  pause: '<path d="M6 4v12M14 4v12"/>',
  play: '<path d="M6 3.5v13l10-6.5z" fill="currentColor"/>',
};
const filmIcon = (name) =>
  `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">${filmIcons[name]}</svg>`;
// People who ask for less motion or less data get the finished brake as a still.
const filmWaits = () => calm.matches || Boolean(navigator.connection?.saveData);
function heroFilm() {
  const film = smallScreen.matches ? "brake-film-phone" : "brake-film";
  const waits = filmWaits();
  return `<div class="hero-film">
    <video muted loop playsinline disablepictureinpicture tabindex="-1" aria-hidden="true" width="${smallScreen.matches ? 960 : 1600}" height="${smallScreen.matches ? 800 : 1000}"
      poster="/assets/${film}${waits ? "-still" : ""}.webp" preload="${waits ? "none" : "auto"}"${waits ? "" : " autoplay"}>
      <source src="/assets/${film}.webm" type="video/webm"><source src="/assets/${film}.mp4" type="video/mp4"></video>
    <button type="button" class="film-button" data-film aria-label="${waits ? "Play the film" : "Pause the film"}">${filmIcon(waits ? "play" : "pause")}</button>
  </div>`;
}
// The film is loaded once and moved into place each time the home page opens.
let film = null;
let filmStopped = false;
const filmWatcher = new IntersectionObserver(([entry]) => {
  const video = film.querySelector("video");
  if (!entry.isIntersecting) video.pause();
  else if (!filmStopped) video.play().catch(() => {});
});
function mountFilm() {
  const slot = page.querySelector("[data-film-slot]");
  if (!slot) return;
  if (!film) {
    slot.innerHTML = heroFilm();
    film = slot.firstElementChild;
    filmStopped = filmWaits();
    filmWatcher.observe(film);
    film.querySelector("video").addEventListener("error", filmFailed);
  }
  slot.replaceWith(film);
}
// If a browser cannot play one format, try the other, then keep the still.
function filmFailed() {
  const video = film.querySelector("video");
  if (!video.error) return;
  const next = [...video.querySelectorAll("source")].at(-1).src;
  if (video.currentSrc === next) {
    video.poster = video.poster.replace(/(-still)?\.webp$/, "-still.webp");
    video.removeAttribute("src");
    video.replaceChildren();
    video.load();
    film.querySelector(".film-button").hidden = true;
    return;
  }
  video.src = next;
  if (!filmStopped) video.play().catch(() => {});
}
function toggleFilm(button) {
  const video = film.querySelector("video");
  filmStopped = !video.paused;
  if (filmStopped) video.pause();
  else video.play().catch(() => {});
  button.innerHTML = filmIcon(filmStopped ? "play" : "pause");
  button.setAttribute(
    "aria-label",
    filmStopped ? "Play the film" : "Pause the film",
  );
}

function heroSection() {
  const car = savedCar();
  const count = car ? partsFor(car) : 0;
  return `<section class="hero" aria-label="Find parts for your car">
    <div class="shell"><div class="hero-copy">
      ${
        car
          ? `<h1>Parts for your ${escapeHtml(carName(car))}</h1>
        <p>We remember your car, so its parts always come first.</p>
        <div data-film-slot></div>
        <div class="row">${link(count ? "See " + plural(count, "part") : "See parts", carHref(car))}
          <button type="button" class="btn ghost" data-choose-car>Change car</button></div>`
          : `<h1>The right part for your car</h1>
        <p>Choose your car to see its parts.</p>
        <div data-film-slot></div>
        <form class="finder" data-filter="vehicle" data-finder>
          <label><span>Make</span><select name="make"><option value="">Choose</option>${Object.keys(
            makes,
          )
            .map((make) => `<option>${escapeHtml(make)}</option>`)
            .join("")}</select></label>
          <label><span>Model</span><select name="model" disabled>${options([], "", "Choose")}</select></label>
          <button class="btn red">Show parts</button>
        </form>`
      }
      <p class="hero-note">We confirm the fit of every part before you pay.</p>
    </div></div>
  </section>`;
}

const logoMakes = ["Toyota", "Honda", "Suzuki", "Hyundai", "Kia", "MG"];
const makeLogo = (make) =>
  logoMakes.includes(make)
    ? `<img src="/assets/brand-${make.toLowerCase()}.png" alt="" width="168" height="168">`
    : "";
const makeButtons = (names) =>
  names
    .map(
      (make) =>
        `<button type="button" data-choose-make="${escapeHtml(make)}">${makeLogo(make)}<span>${escapeHtml(make)}</span></button>`,
    )
    .join("");

// Departments that already have products come first.
const countIn = (name) => items.filter((item) => item[5] === name).length;
const stockedFirst = () =>
  [...directoryNames].sort(
    (a, b) => Number(countIn(b) > 0) - Number(countIn(a) > 0),
  );
const categoryHref = (name) => "/category/" + slugOf(departmentName(name));
function categoryTile(name) {
  const art = directoryPhotos[name] ?? categoryArt[name];
  const count = countIn(name);
  return `<a class="category-tile" href="${categoryHref(name)}">
    <span class="tile">${art ? picture(art) : ""}</span>
    <span class="tile-label"><strong>${escapeHtml(departmentName(name))}</strong>${urdu(name)}</span>
    <span class="tile-count">${count ? plural(count, "part") : "Ask the shop"}</span></a>`;
}
function makerGroup() {
  return groupListings(items).find(
    (group) => new Set(group.map((item) => item[2]).filter(Boolean)).size > 1,
  );
}
function popularSection() {
  const car = savedCar();
  const own = car
    ? groupListings(items.filter((item) => carFit(item, car) === 2))
    : [];
  const personal = own.length > 1;
  // One of each kind of part, so the row shows what the shop sells.
  const groups = groupListings(items);
  const mixed = [
    ...new Map(groups.map((group) => [group[0][5], group])).values(),
  ];
  const picks = [...new Set([...mixed, ...groups])];
  const shown = (personal ? own : picks).slice(0, 8);
  return `<section class="band ground" aria-labelledby="popular-title"><div class="shell">
    <div class="section-head"><h2 id="popular-title">${personal ? "For your " + escapeHtml(carName(car)) : "Popular parts"}</h2><a href="${personal ? carHref(car) : "/catalog"}">${personal ? "See all" : "All parts"}</a></div>
    ${cardGrid(shown, "h3", "home-grid popular-grid")}
    ${sampleNote(shown.flat())}
  </div></section>`;
}
// What a mechanic writes down, in the words the counter hears every day.
const mechanicList = [
  "ویگن آر",
  "بریک پیڈ",
  "ہب بیئرنگ",
  "سپارک پلگ",
  "انجن آئل ۴ لیٹر",
];
const listSection = () => `<section class="band">
  <div class="shell list-grid">
    <div>
      <h2>Not sure which part you need?</h2>
      <p class="lede">Send a photo of the old part or your mechanic’s list. Our counter will help you confirm the fit, price and stock before you order.</p>
      <div class="row">${link("Send a photo on WhatsApp", whatsapp("Assalam o Alaikum. Here is my parts list. My vehicle model and year are:"))}${link("Call the counter", phoneLink, "outline")}</div>
    </div>
    <div class="note urdu" role="img" aria-label="A handwritten parts list in Urdu">${mechanicList.map((line) => `<div>${line}</div>`).join("")}</div>
  </div></section>`;
const guideCard = (article, level = "h3") =>
  `<a class="guide" href="/blog/${encodeURIComponent(article.id)}">
    <span class="tile">${picture([article.image, 950, 633])}</span>
    <span class="topic">${escapeHtml(article.topic)}</span>
    <${level}>${escapeHtml(article.title)}</${level}>
    <span class="muted">${escapeHtml(article.intro)}</span></a>`;

function home() {
  if (!items.length)
    return `<div class="shell page">${pageHead("Find a replacement part", "Send your vehicle details and part number to our Lahore counter for availability and pricing.")}${link("Ask on WhatsApp", whatsapp())}</div>`;
  return `${heroSection()}
  <section class="make-strip" aria-label="Start with your car’s make"><div class="shell">${makeButtons(logoMakes)}</div></section>
  <section class="band" aria-labelledby="category-title"><div class="shell">
    <div class="section-head"><h2 id="category-title">Shop by part</h2><a href="/categories">See all</a></div>
    <div class="category-grid home-grid">${stockedFirst().slice(0, 8).map(categoryTile).join("")}</div>
  </div></section>
  ${popularSection()}
  ${listSection()}
  ${
    bannerSlides.length
      ? `<section class="band ground" aria-label="Shop highlights"><div class="shell promo-grid">${bannerSlides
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
  ${
    articles.length
      ? `<section class="band" aria-labelledby="guides-title"><div class="shell">
    <div class="section-head"><h2 id="guides-title">Before you buy</h2><a href="/blog">All guides</a></div>
    <div class="guide-list">${articles
      .slice(0, 4)
      .map(
        (article) =>
          `<a href="/blog/${encodeURIComponent(article.id)}"><strong>${escapeHtml(article.title)}</strong><span>${escapeHtml(article.intro)}</span></a>`,
      )
      .join("")}</div>
  </div></section>`
      : ""
  }`;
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
// The price to start from: the cheapest one that can be bought now.
const lowestPrice = (group) => {
  const stocked = group.filter((item) => stockQuantity(item[0]));
  return Math.min(...(stocked.length ? stocked : group).map(unitPrice));
};

const categoryGrid = () => `<div class="shell page">${crumbs("All parts")}
    ${pageHead("All parts", "", '<a class="head-link" href="/catalog">See every product in one list</a>')}
    <div class="category-grid">${stockedFirst().map(categoryTile).join("")}</div>
    ${askBar()}</div>`;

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
// Search understands the words buyers use: "break pad", "disc pads", "back light", Urdu names.
const searchText = (text) =>
  String(text)
    .toLowerCase()
    .replace(/\bbreak/g, "brake")
    .replace(/\bdisk/g, "disc")
    .replace(/\bdisc (brake )?pad/g, "brake pad")
    .replace(/\bhead ?(light|lamp)/g, "headlight")
    .replace(/\b(back|tail|rear) ?(light|lamp)/g, "tail light")
    .replace(/\bwagon-?r\b/g, "wagon r");
const smallWords = new Set(
  "a an and auto car for my of part parts spare the".split(" "),
);
const searchTerms = (q) =>
  searchText(q)
    .split(/\s+/)
    .filter((word) => word && !smallWords.has(word))
    .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word));
const isYear = (term) => /^(19[89]\d|20[0-4]\d)$/.test(term);
function matchesSearch(item, terms) {
  const about = searchText(
    [
      ...item,
      productInfo.get(item[0])?.partNumber,
      "TEST-" + item[0],
      departmentName(item[5]),
      urduNames[item[5]],
    ].join(" "),
  );
  return terms.every(
    (term) => about.includes(term) || (isYear(term) && fitsYear(item, term)),
  );
}
const nearestCar = (car) => (a, b) => carFit(b, car) - carFit(a, car);

const carIcon =
  '<svg class="car-icon" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.6 5.2A2.6 2.6 0 0 1 8 3.5h8a2.6 2.6 0 0 1 2.4 1.7l1.5 4.3A3 3 0 0 1 22 12.4v5.1a1 1 0 0 1-1 1h-.7v1.2a1.3 1.3 0 0 1-1.3 1.3h-1a1.3 1.3 0 0 1-1.3-1.3v-1.2H7.3v1.2A1.3 1.3 0 0 1 6 21H5a1.3 1.3 0 0 1-1.3-1.3v-1.2H3a1 1 0 0 1-1-1v-5.1a3 3 0 0 1 2.1-2.9zm1.9.7L6.3 9.2h11.4l-1.2-3.3a.6.6 0 0 0-.5-.4H8a.6.6 0 0 0-.5.4zM6.5 15.6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/></svg>';
function carLine(car, everyCar, onlyMine, named) {
  if (!car && savedCar())
    return `<div class="car-line">${carIcon}<span>Showing all cars</span><a href="${escapeHtml(onlyMine)}">Only ${escapeHtml(carName(savedCar()))}</a></div>`;
  if (!car)
    return `<div class="car-line"><span>Which car is it for?</span><button type="button" class="btn small dark" data-choose-car>Choose your car</button></div>`;
  return `<div class="car-line">${carIcon}<span>${named ? "Not your car?" : `Parts for your <strong>${escapeHtml(carName(car))}</strong>`}</span>
    <button type="button" class="text-button" data-choose-car>Change</button><a href="${escapeHtml(everyCar)}">Show all cars</a></div>`;
}
const emptyState = () =>
  `<div class="empty"><h2>No matching parts</h2><p>Try a shorter search, or send us a photo of the old part. The shop can help identify it.</p><div class="row">${link("Send a photo", whatsapp("Assalam o Alaikum. I am looking for this part:"))}${link("See all parts", "/categories", "outline")}</div></div>`;
const emptyForCar = (car, everyCar, wanted) =>
  `<div class="empty"><h2>Nothing listed for your ${escapeHtml(carName(car))} yet</h2><p>We may still have it at the counter. Ask us for price and stock.</p><div class="row">${link("Ask on WhatsApp", whatsapp(`Assalam o Alaikum. I need ${wanted} for my ${carName(car)}. The model year is:`))}${link("Show all cars", everyCar, "outline")}</div></div>`;

function catalog(query, mode = "catalog") {
  const category =
    query.get("category") || (mode === "category" ? "Brake Pads" : "");
  const make = query.get("make") || (mode === "vehicle" ? "Suzuki" : "");
  const model = query.get("model") || (mode === "vehicle" ? "Wagon R" : "");
  const q = (query.get("q") || "").trim();
  const brand = query.get("brand") || "";
  const year = query.get("year") || "";
  const pads = category === "Brake Pads";
  const position =
    pads && ["Front", "Rear"].includes(query.get("position"))
      ? query.get("position")
      : "";
  const sort = query.get("sort") || "";
  const cars = query.get("cars") === "all" ? "all" : "";
  const filters = { category, make, model, q, brand, year, position, sort };
  // A car in the address wins. Otherwise the buyer's own car narrows the list.
  const asked = make || model ? { make, model } : null;
  const mine = asked || cars ? null : savedCar();
  const car = asked ?? mine;
  const narrows = Boolean(asked || (mine && !q));
  const terms = searchTerms(q);
  const found = items.filter(
    (item) =>
      (!category || item[5] === category) &&
      (!narrows || carFit(item, car)) &&
      fitsYear(item, year) &&
      (!position || item[1].includes(" " + position + " Brake Pads")) &&
      matchesSearch(item, terms),
  );
  const list = found.filter((item) => !brand || item[2] === brand);
  if (car) list.sort(nearestCar(car));
  if (sort === "stock")
    list.sort(
      (a, b) => Number(!!stockQuantity(b[0])) - Number(!!stockQuantity(a[0])),
    );
  const groups = groupListings(list);
  if (sort === "low" || sort === "high")
    groups.sort(
      (a, b) => (lowestPrice(a) - lowestPrice(b)) * (sort === "low" ? 1 : -1),
    );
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
  const everyCar = catalogUrl({
    ...filters,
    make: "",
    model: "",
    year: "",
    cars: savedCar() ? "all" : "",
  });
  // A search looks through every car, so the way back names the car.
  const onlyMine = catalogUrl({ ...filters, ...(q ? savedCar() : {}) });
  const title = category
    ? departmentName(category)
    : q
      ? `Results for “${q}”`
      : asked
        ? carName(car) + " parts"
        : "All products";
  // Categories help on mixed lists. On a category page they would only add noise.
  const chips = [...new Set([...directoryNames, ...items.map((i) => i[5])])]
    .filter(
      (name) =>
        name === category ||
        items.some(
          (item) =>
            item[5] === name &&
            (!narrows || carFit(item, car)) &&
            matchesSearch(item, terms),
        ),
    )
    .map((name) => [departmentName(name), name]);
  const mixed = !category || Boolean(asked || q);
  const brands = [...new Set(found.map((i) => i[2]).filter(Boolean))].sort();
  const years = items.some((item) => {
    const part = productInfo.get(item[0]);
    return part.yearFrom || part.yearTo;
  });
  const field = (label, name, body) =>
    `<label><span class="sr-only">${label}</span><select name="${name}">${body}</select></label>`;
  const keep = Object.entries({
    category,
    make,
    model,
    q,
    cars,
    year: years ? "" : year,
  })
    .filter(([, value]) => value)
    .map(
      ([name, value]) =>
        `<input type="hidden" name="${name}" value="${escapeHtml(value)}">`,
    )
    .join("");
  const exact = car
    ? groups.filter((group) => carFit(group[0], car) === 2).length
    : 0;
  const general = groups.length - exact;
  const count =
    narrows && exact && general
      ? `${plural(exact, "part")} for this car and ${plural(general, "general part")}`
      : narrows && !exact && general
        ? `Nothing is listed for this car alone. Ask us if ${general === 1 ? "this general part fits" : "these general parts fit"}.`
        : plural(groups.length, "part");
  const narrowed = brand || position || year;
  return `<div class="shell page">
    ${category ? crumbs(["All parts", "/categories"], title) : crumbs(["All parts", "/categories"], q ? "Search" : title)}
    <div class="page-head"><div class="title-row"><h1>${escapeHtml(title)}</h1>${category ? urdu(category, "big") : ""}</div>
      ${carLine(narrows && car, everyCar, onlyMine, asked && !category && !q)}</div>
    ${
      mixed && chips.length > 1
        ? `<nav class="chips" aria-label="Part category">
        <a href="${escapeHtml(catalogUrl({ ...filters, cars, category: "", position: "" }))}"${category ? "" : ' aria-current="true"'}>All</a>
        ${chips.map(([label, name]) => `<a href="${escapeHtml(catalogUrl({ ...filters, cars, category: name, position: "" }))}"${name === category ? ' aria-current="true"' : ""}>${escapeHtml(label)}</a>`).join("")}
      </nav>`
        : ""
    }
    <div class="list-bar">
      <p class="result-count" role="status">${count}${narrowed ? ` · <a href="${escapeHtml(catalogUrl({ category, make, model, q, cars }))}">Clear filters</a>` : ""}</p>
      ${
        groups.length > 3 || narrowed || sort
          ? `<form id="catalog-filters" class="filters" data-filter="catalog">${keep}
        ${years ? field("Model year", "year", options(yearList(), year, "Any year")) : ""}
        ${brands.length > 1 || brand ? field("Manufacturer", "brand", options(brands.length ? brands : [brand], brand, "All makers")) : ""}
        ${pads ? field("Position", "position", options(["Front", "Rear"], position, "Front and rear")) : ""}
        ${field(
          "Sort by",
          "sort",

          [
            ["", car ? "Best for my car" : "Recommended"],
            ["low", "Lowest price"],
            ["high", "Highest price"],
            ["stock", "In stock first"],
          ]
            .map(
              ([value, label]) =>
                `<option value="${value}"${value === sort ? " selected" : ""}>${label}</option>`,
            )
            .join(""),
        )}</form>`
          : ""
      }
    </div>
    ${
      visible.length
        ? `${cardGrid(visible, "h2")}${pagination({ ...filters, cars }, current, totalPages)}${sampleNote(visible.flat())}`
        : car && !q && !brand && !position
          ? emptyForCar(
              car,
              everyCar,
              category ? departmentName(category).toLowerCase() : "parts",
            )
          : emptyState()
    }
    ${visible.length ? askBar() : ""}</div>`;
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
  const own = productInfo.get(item[0])?.image;
  return `<div class="tile stage">${
    art
      ? picture(
          art,
          (own ? "" : "Illustrative ") + categoryLabel(item[5]).toLowerCase(),
        )
      : '<span class="no-photo">Shop photo pending</span>'
  }${!art || own ? "" : '<span class="tag">Illustrative photo</span>'}</div>`;
}
const fact = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
const signs = {
  yes: '<path d="M5.5 10.5l3 3 6-6.5"/>',
  ask: '<path d="M10 5.5v5.5M10 14.4v.1"/>',
};
const sign = (name) =>
  `<svg class="sign ${name}" width="28" height="28" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${signs[name]}</svg>`;
// Answers the buyer's first question: is this for my car?
function fitBox(item) {
  const car = savedCar();
  const details = productInfo.get(item[0]);
  const years =
    details.yearFrom || details.yearTo
      ? `, ${details.yearFrom ?? "earlier"} to ${details.yearTo ?? "now"}`
      : "";
  const listed = productVehicle(item);
  const box = (name, title, note, action) =>
    `<div class="fit-box ${name}">${sign(name)}<div><strong>${title}</strong><span>${note}</span></div><div class="fit-links">${action}</div></div>`;
  const change = `<button type="button" class="text-button" data-choose-car>${car ? "Change car" : "Choose your car"}</button>`;
  if (!car)
    return listed
      ? box(
          "ask",
          `Listed for ${escapeHtml(listed)}${years}`,
          "Is this your car?",
          change,
        )
      : box(
          "ask",
          "Listed for all makes",
          "We’ll confirm the match for your car.",
          change,
        );
  const name = escapeHtml(carName(car));
  const fit = carFit(item, car);
  if (fit === 2)
    return box(
      "yes",
      `Listed for your ${name}${years}`,
      "We confirm year and engine before you pay.",
      change,
    );
  if (fit === 1)
    return box(
      "ask",
      listed ? `Listed for ${escapeHtml(listed)}` : "Listed for all makes",
      `Ask us to confirm the match for your ${name}.`,
      change,
    );
  return box(
    "no ask",
    `Not listed for your ${name}`,
    `This part is for ${escapeHtml(listed)}.`,
    `<a href="${carHref(car)}">See parts for it</a>${change}`,
  );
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
  // More for the same car, or more of the same kind when it fits any car.
  const itsCar = item[4] && { make: item[3], model: item[4] };
  const others = items.filter((entry) => !family.includes(entry));
  const more = groupListings(
    itsCar
      ? others.filter((entry) => carFit(entry, itsCar)).sort(nearestCar(itsCar))
      : others.filter((entry) => entry[5] === item[5]),
  ).slice(0, 4);
  const message =
    "Assalam o Alaikum. Please confirm price, stock and fitment for " +
    item[1] +
    (item[2] ? " (" + item[2] + ")" : "") +
    (savedCar()
      ? `. My car is a ${carName(savedCar())}, model year:`
      : ". My vehicle model and year are:");
  const buyingNote =
    productBuyingNotes[item[5]] ??
    "Confirm the part number and fitment before ordering.";
  const sample = details.verified ? "" : " (sample)";
  const choice = (entry) =>
    `<a class="choice${stockQuantity(entry[0]) ? "" : " out"}" href="${productHref(entry)}"${entry === item ? ' aria-current="true"' : ""}>
      <span><strong>${escapeHtml(entry[2] || categoryLabel(entry[5]))}</strong>${stockLine(entry)}</span>
      <b>${pkr.format(unitPrice(entry))}</b></a>`;
  const fold = (title, body, open = false) =>
    `<details${open ? " open" : ""}><summary>${title}</summary><div>${body}</div></details>`;
  return `<div class="shell page product-page">
    ${crumbs(["All parts", "/categories"], [departmentName(item[5]), categoryHref(item[5])], item[1])}
    <div class="buy-grid">
      <div class="buy-photo">${gallery(item)}</div>
      <div class="buy-info">
        <div class="title-row"><h1>${escapeHtml(item[1])}</h1>${urdu(item[5])}</div>
        <p class="price-line"><strong>${pkr.format(unitPrice(item))}</strong><span${stock && stock >= 5 ? "" : ' class="low"'}>${stockLine(item)}</span></p>
        ${
          family.length > 1
            ? `<div class="choices" role="group" aria-label="Choose a manufacturer">
          <div class="choices-head"><h2>Choose a maker</h2><a href="/compare">Compare</a></div>${family.map(choice).join("")}</div>`
            : ""
        }
        ${fitBox(item)}
        <form class="buy-form" data-filter="add-cart" data-id="${escapeHtml(item[0])}">
          ${
            stock
              ? `<div class="stepper" role="group" aria-label="Quantity">
            <button type="button" data-quantity-step="-1" aria-label="One less">&minus;</button>
            <input name="quantity" type="number" min="1" max="${stock}" value="1" required aria-label="Quantity">
            <button type="button" data-quantity-step="1" aria-label="One more">+</button></div>`
              : ""
          }
          <button class="btn red"${stock ? "" : " disabled"}>${stock ? "Add to cart" : "Sold out"}</button>
        </form>
        <a class="btn outline wide" href="${escapeHtml(whatsapp(message))}">Ask on WhatsApp</a>
        <div class="folds">
          ${fold(
            "Details",
            `${details.description ? `<p>${escapeHtml(details.description)}</p>` : ""}<dl class="facts">
            ${fact("Vehicle", escapeHtml(productVehicle(item) || "Confirm with shop"))}
            ${fact("Model years", details.yearFrom || details.yearTo ? `${details.yearFrom ?? "Earlier"} to ${details.yearTo ?? "now"}` : "Confirm with shop")}
            ${fact("Manufacturer", escapeHtml(item[2] || "Pending verification"))}
            ${fact("Part number", escapeHtml(details.partNumber || "Confirm with shop"))}
            ${fact("Stock", stockLine(item) + sample)}
            ${fact(details.verified ? "SKU" : "Sample SKU", `<span class="sku">${escapeHtml(sku)}</span>`)}</dl>`,
            true,
          )}
          ${fold(
            "Will it fit my car?",
            `<p>${buyingNote}</p><p>Send the shop your vehicle model, model year and original part number if available. <a href="${escapeHtml(whatsapp("Assalam o Alaikum. Here is a photo of my old part. Please check if this matches: " + item[1]))}">Send a photo of the old part</a></p>`,
          )}
          ${fold("What is in the box?", "<p>Ask the shop whether the price covers one piece, a pair, or a set, and whether any mounting hardware is included.</p>")}
          ${fold("Delivery and returns", '<p>Pick up in Lahore, or request a delivery quote for your city. See <a href="/shipping">shipping and pickup</a>.</p><p>If it does not fit, check the <a href="/returns">returns page</a> and confirm eligibility with the shop before ordering or installing the part.</p>')}
        </div>
        ${details.verified ? "" : '<p class="sample-note">Sample listing: photo, price and stock are for testing.</p>'}
      </div>
    </div></div>
  ${
    more.length
      ? `<section class="band ground"><div class="shell"><div class="section-head"><h2>${itsCar ? "More for the " + escapeHtml(item[4]) : "More " + escapeHtml(departmentName(item[5]).toLowerCase())}</h2><a href="${itsCar ? carHref(itsCar) : categoryHref(item[5])}">See all</a></div>${cardGrid(more)}</div></section>`
      : ""
  }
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
          `<tr><th scope="row"><a href="${productHref(item)}">${escapeHtml(item[2] || "Pending verification")}</a></th><td data-label="Part number">${escapeHtml(productInfo.get(item[0])?.partNumber || "Confirm with shop")}</td><td data-label="Stock">${stockLine(item)}</td><td data-label="Price"><strong>${pkr.format(unitPrice(item))}</strong></td><td>${adder(item)}</td></tr>`,
      )
      .join("")}</tbody>
  </table></div>${askBar("Not sure which one to choose? Send us your car’s model and year.", "Assalam o Alaikum. Please help me choose between these: " + group[0][1], "Ask on WhatsApp")}</div>`;
}
// Exact listings for one car, counted the way the list shows them.
const partsFor = (car) =>
  groupListings(items.filter((item) => carFit(item, car) === 2)).length;
function vehicles() {
  return `<div class="shell page">${crumbs("Shop by car")}
  ${pageHead("Shop by car", "Choose your model. We remember it and show its parts first.")}
  <div class="vehicle-grid">${Object.entries(makes)
    .map(
      ([make, models]) => `<section class="vehicle-card">
      <h2>${makeLogo(make)}${escapeHtml(make)}</h2>
      ${models
        .map((model) => {
          const count = partsFor({ make, model });
          return `<a class="price-row" href="${carHref({ make, model })}" data-make="${escapeHtml(make)}" data-model="${escapeHtml(model)}"><span>${escapeHtml(modelLabels.get(model) ?? model)}</span><span>${count ? plural(count, "part") : "Ask the shop"}</span></a>`;
        })
        .join("")}</section>`,
    )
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
  const names = new Set(lines.map(({ item }) => item[1]));
  // Suggest parts for the car in this cart, then parts that suit any car.
  const its = lines.find(({ item }) => item[4])?.item;
  const car = its ? { make: its[3], model: its[4] } : savedCar();
  const more = items
    .filter(
      (item) =>
        !names.has(item[1]) &&
        stockQuantity(item[0]) &&
        (car ? carFit(item, car) : !item[4]),
    )
    .sort(car ? nearestCar(car) : () => 0)
    .slice(0, 3);
  const count = lines.reduce((sum, { quantity }) => sum + quantity, 0);
  return `<div class="shell page"><div class="page-head"><div><h1>Your cart</h1><p class="lede">We confirm the fit of every part before you pay.</p></div></div>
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
    ${more.length ? `<div class="cart-more"><h2>${car ? "More for the " + escapeHtml(carName(car)) : "You may also need"}</h2>${cardGrid(more.map((item) => [item]))}</div>` : ""}
  </div>
  <aside class="summary" aria-label="Order summary">
    ${sumLine("Items", count)}${sumLine("Delivery", "Confirmed for your city")}
    <div class="sum-total"><span>Subtotal</span><strong>${pkr.format(orderTotal(lines))}</strong></div>
    ${link("Checkout", "/checkout", "red tall")}
    <p>${samplePriceNote(lines)}Delivery charges and final prices need a shop quote. You pay nothing on this site.</p>
  </aside></div></div>
  <div class="buy-bar"><span><small>Subtotal</small><strong>${pkr.format(orderTotal(lines))}</strong></span>${link("Checkout", "/checkout")}</div>`;
}

const formField = (label, name, attributes = "", error = "", hint = "") =>
  `<div class="field"><label for="field-${name}">${label}</label><input id="field-${name}" name="${name}" ${attributes}${error || hint ? ` aria-describedby="${[hint && "hint-" + name, error && "error-" + name].filter(Boolean).join(" ")}"` : ""}>${hint ? `<p class="hint" id="hint-${name}">${hint}</p>` : ""}${error ? `<p class="field-error" id="error-${name}" hidden>${error}</p>` : ""}</div>`;
const method = (value, title, note, checked) =>
  `<label class="method"><input type="radio" name="method" value="${value}"${checked ? " checked" : ""}><span><strong>${title}</strong>${note}</span></label>`;
const optional = '<span class="optional">optional</span>';
const vehicleNote = () =>
  sessionStorage.getItem("shop-vehicle") ||
  (savedCar() ? carName(savedCar()) : "");

function checkoutView() {
  const lines = orderLines();
  if (!lines.length) return emptyCart();
  return `<div class="shell page">${crumbs(["Cart", "/cart"], "Checkout")}
  <div class="page-head"><div><h1>Checkout</h1><p class="lede">Send your order in one step. You pay only after we confirm it with you.</p></div></div>
  <form class="cart-grid checkout" data-filter="review-order" novalidate>
    <div class="cart-main">
      <fieldset><legend>Your details</legend>
        <p class="muted" data-identity><a href="/account?next=checkout">Sign in to save this order</a> or continue as a guest.</p>
        <div class="field-row">${formField("Your name", "customer", 'type="text" autocomplete="name" maxlength="100" required', "Please add your name.")}
        ${formField("Mobile number", "phone", 'type="tel" autocomplete="tel" maxlength="40" placeholder="03XX XXXXXXX" required', "Enter a valid phone number with 7 to 15 digits.", "We call or WhatsApp this number to confirm your order.")}</div></fieldset>
      <fieldset><legend>Pickup or delivery</legend>
        <div class="methods">${method("pickup", "Pick up in Lahore", "Near Bijli Ghar, Sabzazar, Multan Road", true)}${method("delivery", "Deliver to me", "We confirm the courier charge for your city first", false)}</div>
        <div class="field-row destination" data-destination hidden>
          ${formField("City", "city", 'type="text" autocomplete="address-level2" required', "Please add your city.")}
          ${formField("Postal code " + optional, "postal", 'type="text" inputmode="text" autocomplete="postal-code"')}
          ${formField("Country", "country", 'type="text" autocomplete="country-name" value="Pakistan" required', "Please add your country.")}</div></fieldset>
      <fieldset><legend>Your car</legend>
        <div class="field-row">${formField("Make, model, year and engine " + optional, "vehicle", `type="text" maxlength="150" placeholder="Suzuki Wagon R, 2018, 1000cc" value="${escapeHtml(vehicleNote())}"`, "", "Add the year and engine if you know them. We use this to check the parts match.")}</div></fieldset>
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
const story = (image, title, text, level = "h3") =>
  `<div class="story"><div class="tile"><img class="render" src="/assets/${image}.webp" alt="" loading="lazy"></div><div><${level}>${title}</${level}><p>${text}</p></div></div>`;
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
      ${story("part-plate", "Vehicle details", "List the vehicle make, model, year and engine or trim if known.", "h2")}
      ${story("part-wear", "Part identification", "Share the exact part number from the old part or packaging.", "h2")}
      ${story("part-parcel", "Confirm with the shop", "Ask the shop to verify the match before purchase.", "h2")}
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

const lists = ["catalog", "category", "vehicle"];
const searchForm = document.querySelector(".site-search");
const searchField = searchForm.elements.namedItem("q");
const suggestions = document.querySelector("#suggestions");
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
  mountFilm();
  updateCartCount();
  updateCarButton();
  if (document.activeElement !== searchField)
    searchField.value = lists.includes(current) ? query.get("q") || "" : "";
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
  menuButton.querySelector("span").textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => {
  closeAdded();
  openMenu(siteMenu.hidden);
});
siteMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) openMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeAdded();
  if (!suggestions.hidden) {
    searchField.focus();
    hideSuggestions();
  } else if (!siteMenu.hidden) {
    openMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (!searchForm.contains(event.target)) hideSuggestions();
  if (!event.target.closest(".site-header")) openMenu(false);
});

// Results while you type: the part, its car and its price.
function hideSuggestions() {
  suggestions.hidden = true;
}
function showSuggestions() {
  const q = searchField.value.trim();
  const terms = searchTerms(q);
  if (q.length < 2 || !terms.length || !items.length) return hideSuggestions();
  const car = savedCar();
  const found = items.filter((item) => matchesSearch(item, terms));
  if (car) found.sort(nearestCar(car));
  const groups = groupListings(found);
  const kinds = directoryNames
    .filter((name) => {
      const label = searchText(departmentName(name) + " " + urduNames[name]);
      return terms.every((term) => label.includes(term));
    })
    .slice(0, 2);
  const part = (group) => {
    const [item] = group;
    const art = productPhoto(item);
    return `<a class="suggest-part" href="${productHref(item)}"><span class="thumb">${art ? picture(art) : ""}</span>
      <span><strong>${escapeHtml(item[1])}</strong><small>${escapeHtml(productVehicle(item) || "All makes")}</small></span>
      <b>${group.length > 1 ? "<small>From</small> " : ""}${pkr.format(lowestPrice(group))}</b></a>`;
  };
  suggestions.innerHTML = groups.length
    ? `${kinds.map((name) => `<a class="suggest-kind" href="${categoryHref(name)}"><strong>${escapeHtml(departmentName(name))}</strong><small>Category</small></a>`).join("")}
      ${groups.slice(0, 5).map(part).join("")}
      <a class="suggest-all" href="${escapeHtml(catalogUrl({ q }))}">See ${groups.length === 1 ? "the result" : `all ${groups.length} results`}</a>`
    : `<p>No part matches “${escapeHtml(q)}”.</p><a class="suggest-all" href="${escapeHtml(whatsapp("Assalam o Alaikum. I am looking for this part: " + q))}">Ask for it on WhatsApp</a>`;
  suggestions.hidden = false;
}
searchField.addEventListener("input", showSuggestions);
searchField.addEventListener("focus", showSuggestions);
searchForm.addEventListener("keydown", (event) => {
  if (suggestions.hidden || !["ArrowDown", "ArrowUp"].includes(event.key))
    return;
  event.preventDefault();
  const stops = [searchField, ...suggestions.querySelectorAll("a")];
  const step = event.key === "ArrowDown" ? 1 : -1;
  const at = stops.indexOf(document.activeElement);
  stops[(at + step + stops.length) % stops.length].focus();
});
searchForm.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !searchForm.contains(event.relatedTarget))
    hideSuggestions();
});

// "My car": pick a make, then a model. Two taps, then every page knows it.
const carButton = document.querySelector(".car-button");
const carDialog = document.querySelector("#car-dialog");
function updateCarButton() {
  const car = savedCar();
  carButton.querySelector("span").textContent = car
    ? (modelLabels.get(car.model) ?? car.model) || car.make
    : "My car";
  carButton.setAttribute(
    "aria-label",
    car
      ? `Your car: ${carName(car)}. Change`
      : "My car. Choose your make and model",
  );
}
function openCarDialog(make = "") {
  const car = savedCar();
  const model = (name) => {
    const count = partsFor({ make, model: name });
    return `<button type="button" data-pick-model="${escapeHtml(name)}" data-pick-make="${escapeHtml(make)}"${car?.make === make && car.model === name ? ' aria-current="true"' : ""}><strong>${escapeHtml(modelLabels.get(name) ?? name)}</strong><span>${count ? plural(count, "part") : "Ask the shop"}</span></button>`;
  };
  carDialog.querySelector("[data-car-body]").innerHTML = make
    ? `<button type="button" class="text-button" data-choose-car>All makes</button>
      <h2 tabindex="-1">Which ${escapeHtml(make)}?</h2>
      <div class="model-list">${makes[make].map(model).join("")}
        <button type="button" data-pick-model="" data-pick-make="${escapeHtml(make)}"><strong>Any ${escapeHtml(make)}</strong><span>Show all models</span></button></div>`
    : `<h2 tabindex="-1">Which car do you have?</h2>
      ${car ? `<p class="car-now">${carIcon}<strong>${escapeHtml(carName(car))}</strong><button type="button" class="text-button" data-forget-car>Remove</button></p>` : ""}
      <div class="make-list">${makeButtons(Object.keys(makes))}</div>
      <p class="muted">We remember it on this device and show its parts first. Can’t see your car? <a href="${escapeHtml(whatsapp("Assalam o Alaikum. I need parts for this car:"))}">Ask on WhatsApp</a></p>`;
  if (!carDialog.open) carDialog.showModal();
  carDialog.querySelector("h2").focus();
}
carDialog.addEventListener("click", (event) => {
  if (event.target === carDialog || event.target.closest("a"))
    carDialog.close();
});
// Lists and product pages stay where they are and update for the new car.
function changeCar(car) {
  const vehicle = page.querySelector('.checkout [name="vehicle"]');
  const before = vehicleNote();
  carDialog.close();
  saveCar(car);
  const [current, query] = currentRoute();
  if (vehicle) {
    if (vehicle.value === before) vehicle.value = vehicleNote();
    return;
  }
  if (["catalog", "category"].includes(current)) {
    const keep = ["category", "q", "brand", "position", "sort"];
    const address = catalogUrl(
      Object.fromEntries(keep.map((name) => [name, query.get(name)])),
    );
    if (address !== location.pathname + location.search)
      return navigate(address);
  }
  if (car && ["home", "vehicle", "vehicles"].includes(current))
    return navigate(carHref(car));
  renderInPlace();
}

// A small receipt after adding, so nobody has to leave the page to check.
const addedPanel = document.querySelector("#added");
let addedTimer;
function closeAdded() {
  clearTimeout(addedTimer);
  addedPanel.hidden = true;
}
const closeLater = () => {
  clearTimeout(addedTimer);
  addedTimer = setTimeout(closeAdded, 7000);
};
function showAdded(id) {
  const item = items.find((entry) => entry[0] === id);
  const art = productPhoto(item);
  const lines = orderLines();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  addedPanel.innerHTML = `<p class="added-head"><strong>Added to your cart</strong><button type="button" data-close-added aria-label="Close">&times;</button></p>
    <div class="added-item"><span class="thumb">${art ? picture(art) : ""}</span><span><strong>${escapeHtml(item[1])}</strong><small>${escapeHtml([item[2], "Qty\u00a0" + getCart()[id]].filter(Boolean).join(" · "))}</small></span><b>${pkr.format(unitPrice(item))}</b></div>
    <p class="added-sum"><span>${plural(count, "item")} in cart</span><strong>${pkr.format(orderTotal(lines))}</strong></p>
    <div class="added-actions">${link("View cart", "/cart", "outline")}${link("Checkout", "/checkout")}</div>`;
  addedPanel.hidden = false;
  announcer.textContent = `${item[1]} added to cart. ${plural(count, "item")}, ${pkr.format(orderTotal(lines))}.`;
  closeLater();
}
for (const name of ["pointerenter", "focusin"])
  addedPanel.addEventListener(name, () => clearTimeout(addedTimer));
addedPanel.addEventListener("pointerleave", closeLater);
addedPanel.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeAdded();
});

const press = (buttons, chosen) => {
  for (const button of buttons)
    button.setAttribute("aria-pressed", String(button === chosen));
};
const clickActions = {
  add(button) {
    const id = button.dataset.add;
    setQuantity(id, 1);
    if (currentRoute()[0] === "cart") renderInPlace();
    showAdded(id);
  },
  adjust(button) {
    const id = button.dataset.adjust;
    const item = items.find((entry) => entry[0] === id);
    const quantity = Number(button.dataset.to);
    setQuantity(id, quantity);
    announcer.textContent = quantity
      ? `${item[1]}, quantity ${quantity}`
      : `${item[1]} removed from cart`;
    if (currentRoute()[0] === "cart") renderInPlace();
  },
  closeAdded,
  chooseCar() {
    openMenu(false);
    openCarDialog();
  },
  chooseMake(button) {
    openCarDialog(button.dataset.chooseMake);
  },
  pickMake(button) {
    changeCar({
      make: button.dataset.pickMake,
      model: button.dataset.pickModel,
    });
  },
  forgetCar() {
    changeCar(null);
  },
  film: toggleFilm,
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
  },
  buyNow() {
    page.querySelector(".buy-form").requestSubmit();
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
document.addEventListener("click", (event) => {
  const button = event.target.closest?.("button");
  if (!button) return;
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
  showAdded(id);
}
function openCatalog(form) {
  const params = new URLSearchParams();
  for (const [name, value] of new FormData(form))
    if (String(value).trim()) params.set(name, String(value).trim());
  navigate(catalogUrl(Object.fromEntries(params)));
}
function findParts(form) {
  const { make, model } = Object.fromEntries(new FormData(form));
  if (!make) return openCarDialog();
  saveCar({ make, model: model ?? "" });
  navigate(carHref({ make, model }));
}
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.dataset.filter) return;
  event.preventDefault();
  const intent = form.dataset.filter;
  if (intent === "contact-query") sendInquiry(form);
  else if (intent === "review-order") sendOrder(form);
  else if (intent === "add-cart") addToCart(form);
  else if (intent === "vehicle") findParts(form);
  else openCatalog(form);
});

page.addEventListener("input", (event) => {
  const field = event.target;
  if (field.getAttribute("aria-invalid") === "true")
    checkOrderField(field.form, field.name);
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
  if (form.matches("[data-finder]")) {
    if (field.name !== "make") return;
    const model = form.elements.namedItem("model");
    model.innerHTML = options(makes[field.value] ?? [], "", "Any model");
    model.disabled = !field.value;
    return;
  }
  if (form.id === "catalog-filters") form.requestSubmit();
});

let lastRoute = "";
function navigate(address, from) {
  const here = location.pathname + location.search + location.hash;
  if (address === here) return;
  history.pushState(null, "", address);
  if (!document.startViewTransition || calm.matches || document.hidden)
    return showPage();
  // The photo you tapped grows into the product page.
  const photo =
    address.startsWith("/product/") &&
    from?.closest(".card, .cart-line")?.querySelector(".tile");
  for (const old of page.querySelectorAll(".stage"))
    old.style.viewTransitionName = "none";
  if (photo) photo.style.viewTransitionName = "part";
  const change = document.startViewTransition(() => showPage());
  for (const step of [change.ready, change.finished]) step.catch(() => {});
}
document.addEventListener("click", (event) => {
  const anchor = event.target.closest?.("a[href]");
  if (!anchor || event.defaultPrevented || event.button) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (anchor.target || !isShopPage(anchor)) return;
  event.preventDefault();
  if (anchor.dataset.make)
    saveCar({ make: anchor.dataset.make, model: anchor.dataset.model });
  const address = anchor.pathname + anchor.search + anchor.hash;
  if (address === location.pathname + location.search + location.hash) {
    openMenu(false);
    hideSuggestions();
    window.scrollTo(0, 0);
  } else navigate(address, anchor);
});
window.addEventListener("popstate", () => {
  const moved = followOldLink();
  tidyAddress();
  showPage(!moved);
});
function showPage(returning = false) {
  const [current] = currentRoute();
  const field = document.activeElement;
  openMenu(false);
  hideSuggestions();
  closeAdded();
  if (carDialog.open) carDialog.close();
  // Changing a filter keeps your place in the list.
  if (
    lists.includes(current) &&
    lists.includes(lastRoute) &&
    field?.closest("#catalog-filters")
  )
    renderInPlace(`#catalog-filters [name="${field.name}"]`);
  else {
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
  // The home page shows its film and car picker while the catalog loads.
  if (currentRoute()[0] === "home") {
    page.querySelector(".loading")?.classList.add("under-hero");
    page.insertAdjacentHTML("afterbegin", heroSection());
    mountFilm();
  }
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
    // Keep a car that was picked before the catalog arrived.
    const early = page.querySelector("[data-finder]");
    const picked = early && Object.fromEntries(new FormData(early));
    render();
    const finder = page.querySelector("[data-finder]");
    if (finder && picked?.make) {
      const { make, model } = finder.elements;
      make.value = picked.make;
      make.dispatchEvent(new Event("change", { bubbles: true }));
      model.value = picked.model ?? "";
    }
    return;
  }
  page.innerHTML = `<div class="shell page">${pageHead("Parts catalog temporarily unavailable", `Call ${phoneLabel} for price and fitment help.`)}<div class="row"><button type="button" class="btn red" data-retry>Try again</button>${link("WhatsApp", whatsapp(), "outline")}</div></div>`;
  page
    .querySelector("[data-retry]")
    .addEventListener("click", loadShop, { once: true });
}
followOldLink();
loadShop();
