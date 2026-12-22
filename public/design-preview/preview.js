function resolveShopLink() {
  const params = new URLSearchParams(location.search);
  const view = params.get("view");
  if (!view || location.hash) return;
  params.delete("view");
  if (view === "product") {
    const codes = new Map([
      ["wagon-r-acer-brake-pads","acer"], ["wagon-r-mk-brake-pads","mk"],
      ["wagon-r-sml-brake-pads","sml"], ["bearings","wheel-bearings"],
      ["alto-660-brake-discs","alto"], ["civic-reborn-brake-discs","civic"],
    ]);
    const slug = params.get("slug");
    params.set("id", codes.get(slug) || slug);
    params.delete("slug");
  }
  history.replaceState(null, "", location.pathname + "#" + view + (params.size ? "?" + params : ""));
}
resolveShopLink();
const productInfo = new Map();
const categoryLabel = name => {
  if (name === "Lighting") return "Head Lights";
  if (name === "Axle & CV Joints") return "CV Joints";
  return name.replace(/^Break /, "Brake ");
};
function shopImage(name) {
  return name.startsWith("upload-") ? "/api/shop-photo?name=" + encodeURIComponent(name) : "assets/" + encodeURIComponent(name);
}
function productPhoto(item) {
  const image = productInfo.get(item[0])?.image;
  if (image) return [image, 800, 800];
  return categoryArt[item[5]] ?? directoryPhotos[item[5]];
}
function fitsYear(item, year) {
  const part = productInfo.get(item[0]);
  if (!year || !part) return true;
  return (!part.yearFrom || part.yearFrom <= Number(year)) && (!part.yearTo || part.yearTo >= Number(year));
}
const categories = [
  "Brake Pads",
  "Brake Discs",
  "Bearings",
  "Spark Plugs",
  "Engine Oils",
  "Lighting",
  "Axle & CV Joints",
  "Wheel Accessories",
];
const makes = {
  Suzuki: ["Wagon R", "Alto 660cc", "Cultus", "Swift", "Mehran"],
  Honda: ["Civic Reborn", "Civic Rebirth", "City"],
  Toyota: ["Corolla", "Yaris"],
  Kia: ["Sportage"],
  Hyundai: ["Tucson"],
  MG: ["HS"],
};
const items = [];
const pkr = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  currencyDisplay: "code",
  maximumFractionDigits: 0,
});
const unitPrice = item => productInfo.get(item[0]).price;
const stockQuantity = id => productInfo.get(id)?.stock ?? 0;

const titles = {
  home: "Homepage",
  blogs: "Blogs",
  article: "Buying guide",
  account: "My Account",
  catalog: "Parts catalog & search",
  categories: "Categories",
  category: "Category detail",
  vehicles: "Vehicle directory",
  vehicle: "Vehicle detail",
  product: "Product detail",
  compare: "Compare manufacturers",
  cart: "Cart",
  checkout: "Order review",
  about: "About us",
  contact: "Contact us",
  faq: "FAQs",
  fitment: "Fitment help",
  shipping: "Shipping policy",
  returns: "Return policy",
  terms: "Terms & conditions",
  privacy: "Privacy policy",
  inquiry: "Product inquiry",
  empty: "No results",
  missing: "404 page",
  admin: "Admin dashboard",
};
const page = document.querySelector("#page");
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const btn = (label, href, style = "") =>
  `<a class="button ${style}" href="${href}">${label}</a>`;
const crumbs = (name, parent = "") =>
  `<p class="crumb"><a href="#home">Home</a> / ${parent}${escapeHtml(name)}</p>`;
const banner = (name, description, eyebrow = "", parent = "") =>
  `${crumbs(name, parent)}<section class="page-banner">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ""}<h1>${escapeHtml(name)}</h1><p>${escapeHtml(description)}</p></section>`;
const section = (name, body, extra = "") =>
  `<section class="section"><div class="section-head"><h2>${name}</h2>${extra}</div>${body}</section>`;
const card = (title, text, action = "") =>
  `<section class="card panel"><h3>${title}</h3><p>${text}</p>${action ? `<p>${action}</p>` : ""}</section>`;
const modelLabels = new Map([["HS", "MG-HS"], ["Sportage", "KIA-Sportage"], ["Honda", "HONDA"]]);
const options = (values, current, placeholder) =>
  `<option value="">${placeholder}</option>${values.map((item) => `<option value="${escapeHtml(item)}"${current === item ? " selected" : ""}>${escapeHtml(modelLabels.get(item) ?? categoryLabel(item))}</option>`).join("")}`;
const select = (title, key, values, selected, placeholder) =>
  `<label class="field">${title}<select name="${key}">${options(values, selected, placeholder)}</select></label>`;
const search = (value = "") =>
  `<div class="parts-search"><input type="search" name="q" aria-label="Search parts" placeholder="Search part name or brand" value="${escapeHtml(value)}"><button class="button">Search</button></div>`;
const directoryNames = categories
    .map((name) => name === "Wheel Accessories" ? "Break Shoe" : name)
    .concat("Back Lights", "Break Master Cylinder", "Wheel Cylinder", "Ball Joints", "Tie Rod End", "Stabilizer Z-Links", "Wheel Hubs");
const departmentLabels = new Map();
const departmentName = (name) => categoryLabel(departmentLabels.get(name) ?? name);
const directoryPhotos = {
  "Lighting": ["category-headlights.webp", 420, 315],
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
function categoryGrid() {
  function tile(name) {
    const art = directoryPhotos[name] ?? categoryArt[name];
    const label = escapeHtml(departmentName(name));
    const count = items.filter((item) => item[5] === name).length;
    return `<a href="#category?category=${encodeURIComponent(name)}" data-directory-name="${label}">
      ${art ? `<img src="${shopImage(art[0])}" alt="" loading="lazy" width="${art[1]}" height="${art[2]}">` : ""}
      <span><strong>${label}</strong><small>${count ? count + (count === 1 ? " product" : " products") : "Ask for availability"}</small></span><b aria-hidden="true">&rarr;</b>
    </a>`;
  }
  return `<section class="parts-directory"><header><div><a href="#home">Home</a><h1>Shop by category</h1></div><input type="search" data-directory-search aria-label="Search categories" placeholder="Search categories"></header>
    <div class="department-tiles department-gallery">${directoryNames.map(tile).join("")}</div>
    <p data-directory-empty hidden>No matching categories.</p></section>`;
}
const categoryArt = {
  "Brake Pads": ["sample-brake-pads.webp", 950, 633],
  "Brake Discs": ["category-brake-discs.webp", 650, 650],
  "Spark Plugs": ["category-spark-plugs.webp", 650, 650],
  Bearings: ["category-bearings.webp", 650, 650],
  "Engine Oils": ["category-engine-oil.webp", 650, 650],
};
function productArt(item, extra = "") {
  const art = productPhoto(item);
  return `<div class="part-image ${extra}">
    ${productInfo.get(item[0])?.verified ? "" : '<span class="sample">Sample listing</span>'}
    ${
      art
        ? `<img src="${shopImage(art[0])}" alt="Illustrative ${escapeHtml(item[5].toLowerCase())}" width="${art[1]}" height="${art[2]}" loading="lazy">`
        : '<span class="image-pending">Shop photo pending</span>'
    }</div>`;
}
function productVehicle(item) {
  return escapeHtml([item[3], item[4]].filter(Boolean).join(" ") || "Confirm with shop");
}
const productGrid = (list, columns = "four") =>
  `<div class="grid product-grid ${columns}">${list
    .map(
      (item) =>
        `<a class="card product" href="#product?id=${item[0]}">${productArt(item)}<div class="card-body"><small>${escapeHtml(item[2] || categoryLabel(item[5]))}</small><h3>${escapeHtml(item[1])}</h3><div class="listing-end"><span class="price">${pkr.format(unitPrice(item))}</span><span class="availability" data-empty="${!stockQuantity(item[0])}">${stockQuantity(item[0]) ? "In stock" : "Sold out"}</span></div></div></a>`,
    )
    .join("")}</div>`;
const contactNote = (label = "Contact the shop") =>
  btn(label, "#contact", "outline");
const navSupport = `<aside class="card panel content-nav"><h3>Shop support</h3><a href="#contact">Contact us</a><a href="#faq">FAQs</a><a href="#shipping">Shipping policy</a><a href="#returns">Return policy</a><a href="#privacy">Privacy policy</a><a href="#terms">Terms &amp; conditions</a></aside>`;
const policies = {
  "shipping": [
    "Shipping Policy",
    "Ordering for delivery or collecting in Lahore? Here is what to confirm before you pay.",
    [
      [
        "Get a delivery quote",
        "Send the part number, quantity, city, country and postal code to the shop. A brake pad set and a pair of brake discs can cost different amounts to ship. Ask for the total including carriage before confirming your order."
      ],
      [
        "Dispatch and arrival",
        "Ask for both the expected dispatch date and the courier’s delivery estimate. Dispatch depends on stock and the agreed payment method. If your parcel is late, quote your order reference when asking for a tracking update."
      ],
      [
        "Pickup in Lahore",
        "For collection, contact Suzuki Auto Centre (Butt Brothers), near Bijli Ghar, Sabzazar, Multan Road, Lahore. Wait for confirmation that the part is ready and agree a collection time before travelling."
      ],
      [
        "Orders outside Pakistan",
        "Contact the shop before ordering. Availability depends on the part, destination and carrier. Ask which charges the quote covers and check any import duties, taxes or clearance charges payable at destination."
      ],
      [
        "When your parcel arrives",
        "Check the quantity, part number and packaging. If something is missing or damaged, keep the packaging and contact the shop with your order reference. Photos of the label and damage can help identify the parcel."
      ]
    ]
  ],
  "returns": [
    "Return & Refund Policy",
    "If the wrong part arrives, a component is damaged or the fit looks wrong, contact us before installation or sending it back.",
    [
      [
        "Wrong, damaged or faulty parts",
        "Call or WhatsApp +92 323 8049787 with your order reference or receipt, the part number and a description of the problem. Include photos if available. If a fault appears after fitting, tell us when it appeared and what your mechanic found."
      ],
      [
        "When a part does not fit",
        "Compare the number on the box and the part with the number ordered. Send your vehicle model, year and variant so we can check the match. Stop installation if a fixing point, connector or dimension differs."
      ],
      [
        "Changed your mind or ordered the wrong item?",
        "Ask about eligibility, the return window and any carriage charge before purchasing. Keep unused parts, accessories and packaging together while the shop checks the conditions for your item."
      ],
      [
        "Arranging a return",
        "Contact the shop for the correct return address, packing instructions and who will cover carriage. Include your order reference and keep the courier receipt. For a counter return, agree a visit time first."
      ],
      [
        "Exchange or refund",
        "The shop will review the issue and explain the available remedy. Before sending a part back, ask for written confirmation of the proposed exchange or refund, any shipping adjustment, the payment method and expected timing. Your rights under applicable consumer law still apply."
      ]
    ]
  ],
  "terms": [
    "Terms & Conditions",
    "These terms cover product enquiries and order requests made through the Suzuki Auto Centre (Butt Brothers) website.",
    [
      [
        "Placing an order",
        "Review the part number, manufacturer, quantity and delivery or pickup details before sending a request. The shop checks stock and confirms the final price, fulfilment details and payment arrangements. Keep that confirmation with your receipt."
      ],
      [
        "Prices and payment",
        "Storefront prices are displayed in Pakistani rupees. Products marked as samples carry test prices. Confirm the amount payable, including any carriage, directly with the shop before paying."
      ],
      [
        "Vehicle compatibility",
        "The same model can use different parts depending on year, engine, trim and axle position. Share those details or the original part number when requesting a fitment check. Have a qualified mechanic verify safety-critical components before installation."
      ],
      [
        "Changes and cancellations",
        "If your address, quantity or choice of part changes, contact the shop with your reference as soon as possible. The available options depend on whether the order has been packed, dispatched or collected."
      ],
      [
        "Problems with an order",
        "The Shipping Policy explains delivery and pickup. The Return & Refund Policy explains what to do if an item is damaged, incorrect or faulty. For unresolved issues, contact the Lahore shop with your receipt. Applicable consumer rights continue to apply."
      ]
    ]
  ],
  "privacy": [
  "Privacy Policy",
  "This page explains what Suzuki Auto Centre (Butt Brothers) receives when you ask about a part, request an order or contact the shop.",
  [
    [
      "Order and vehicle details",
      "An order request records your name, phone number, selected items, quantities, fulfilment choice and any destination or vehicle details you provide. Shop staff use this record to check compatibility, prepare a quote, arrange fulfilment and help with the order afterwards."
    ],
    [
      "Messages and service providers",
      "The contact form collects your name, email and message for the shop’s private enquiry inbox. When email delivery is enabled, Resend processes the message for delivery to the shop. If you choose WhatsApp, your message and phone number are handled through WhatsApp. A courier may receive contact and address details needed for delivery."
    ],
    [
      "Cart storage and maps",
      "The storefront uses your browser’s session storage for the cart and the latest order-request summary. Clearing site data removes those local copies. The contact page also embeds Google Maps. Loading the map connects your browser to Google and can share technical information such as your IP address."
    ],
    [
      "Order records and requests",
      "Clearing the cart leaves the shop’s submitted order record intact. To ask what information the shop holds, correct your contact details or request deletion, call or WhatsApp +92 323 8049787 with your order reference. Some records may need to be kept for accounting, disputes or legal obligations."
    ],
    [
      "What to include in an enquiry",
      "A vehicle variant, part number or close-up photo of the component is usually enough for a fitment enquiry. Keep payment card details, passwords and identity documents out of order notes and messages."
    ],
    [
      "Customer accounts and tracking",
      "When you register we store your name, email and a protected password hash. A session cookie keeps you signed in for up to seven days. Signed-in orders appear in your account. To check a guest order, enter its reference and checkout phone number. Keep both private."
    ]
  ]
]
};
const bannerSlides = [];
function homepageBanner() {
  return `<section class="sales-carousel" aria-label="Shop highlights" aria-roledescription="carousel">
    <h1 class="carousel-sr">Suzuki Auto Centre parts shop</h1>
    <div id="banner-slides" class="carousel-track">
      ${bannerSlides
        .map(
          (
            slide,
            index,
          ) => `<article class="banner-slide banner-${slide.type}" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${bannerSlides.length}" ${index ? "hidden" : ""}>
        <div class="banner-visual"><img src="${shopImage(slide.image)}" alt="" ${index ? 'loading="lazy"' : 'fetchpriority="high"'}><span>Illustrative photo</span></div>
        <div class="banner-copy"><p class="banner-label">${slide.label}</p><h2>${slide.title}</h2><p class="banner-description">${slide.text}</p>
          <a class="button banner-action" href="${slide.href}" ${slide.href === "#vehicle-finder" ? "data-focus-finder" : ""}>${slide.action}</a>
        </div>
      </article>`,
        )
        .join("")}
    </div>
    <div class="banner-controls">
      <div class="banner-selectors" aria-label="Choose a slide">
        ${bannerSlides.map((slide, index) => `<button type="button" data-banner-index="${index}" aria-controls="banner-slides" aria-label="Show ${slide.label}" aria-pressed="${index === 0}"><span></span></button>`).join("")}
      </div>
      <div class="banner-arrows">
        <button type="button" data-banner-step="-1" aria-label="Previous slide"><span aria-hidden="true"></span></button>
        <button type="button" data-banner-step="1" aria-label="Next slide"><span aria-hidden="true"></span></button>
      </div>
    </div>
    <span class="carousel-sr" role="status" data-banner-status></span>
  </section>`;
}

function home() {
  if (!items.length) return banner("Find a replacement part", "Send your vehicle details and part number to our Lahore counter for availability and pricing.") + btn("Ask on WhatsApp","https://wa.me/923238049787","accent");
  const arrivals = items.filter(productPhoto).slice(-8).reverse();
  return `<div class="shop-lead">${bannerSlides.length ? homepageBanner() : ""}
  <section id="vehicle-finder" class="standalone-finder" aria-labelledby="finder-title">
    <form class="counter-finder" data-filter="vehicle">
      <div class="finder-intro"><h2 id="finder-title">Find parts by vehicle</h2><p>Choose your car to narrow the catalog.</p></div>
      ${select("Make", "make", Object.keys(makes), "", "Select make")}
      ${select("Model", "model", [], "", "Any model")}
      ${select("Part category", "category", categories, "", "All parts")}
      <label class="field">Model year <span class="optional">(optional)</span><input name="year" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="e.g. 2019"></label>
      <button class="button accent">Find parts <span aria-hidden="true">→</span></button>
    </form>
  </section></div>
  <section class="section retail-products" aria-labelledby="home-category-title">
    <div class="section-head"><h2 id="home-category-title">Shop by Category</h2><a href="#categories">View all categories</a></div>
    <div class="blog-slider" role="region" aria-label="Shop by Category" aria-roledescription="carousel">
      <button class="blog-arrow" type="button" data-card-step="-1" aria-label="Previous category" aria-controls="home-category-track"><span aria-hidden="true"></span></button>
      <div id="home-category-track" class="grid product-grid related-track">${directoryNames.map((name) => {
      const [photo, width, height] = directoryPhotos[name] ?? categoryArt[name];
      const count = items.filter((item) => item[5] === name).length;
      return `<a class="card product" href="#category?category=${encodeURIComponent(name)}">
        <div class="part-image"><img src="${shopImage(photo)}" alt="" width="${width}" height="${height}" loading="lazy"></div>
        <div class="card-body"><h3>${escapeHtml(departmentName(name))}</h3><div class="listing-end"><span>${count ? count + (count === 1 ? " product" : " products") : "Ask for availability"}</span><span aria-hidden="true">&rarr;</span></div></div>
      </a>`;
    }).join("")}</div>
      <button class="blog-arrow" type="button" data-card-step="1" aria-label="Next category" aria-controls="home-category-track"><span aria-hidden="true"></span></button>
    </div>
  </section>
  <section class="section retail-products">
    <div class="section-head"><h2>Featured Products</h2><a href="#catalog">View catalog</a></div>
    ${productGrid(items.slice(0, 8))}
  </section>
  <section class="section retail-products" aria-labelledby="arrivals-title">
    <div class="section-head"><h2 id="arrivals-title">New Arrivals</h2><a href="#catalog">View catalog</a></div>
    ${productGrid(arrivals)}
  </section>
  <section class="retail-makes" aria-labelledby="makes-title">
    <div class="section-head"><h2 id="makes-title">Shop by Brand</h2><a href="#vehicles">All brands</a></div>
    <div class="make-tiles">${[
      "Toyota",
      "Honda",
      "Suzuki",
      "Hyundai",
      "Kia",
      "MG",
    ]
      .map(
        (make) =>
          `<a href="#catalog?make=${encodeURIComponent(make)}"><img src="assets/brand-${make.toLowerCase()}.png" alt="" width="168" height="168" loading="lazy"><span>${make}</span></a>`,
      )
      .join("")}</div>
  </section>
  <section class="section retail-products" aria-labelledby="trending-title" ${items.length <= 8 ? "hidden" : ""}>
    <div class="section-head"><h2 id="trending-title">Trending Products</h2><a href="#catalog">View catalog</a></div>
    ${productGrid(items.slice(8).filter(item => stockQuantity(item[0]) > 0).slice(0, 8))}
  </section>
  <section class="section retail-products" aria-labelledby="home-blogs-title">
    <div class="section-head"><h2 id="home-blogs-title">Blogs</h2><a href="#blogs">View all blogs</a></div>
    <div class="blog-slider" aria-label="Blog guides" aria-roledescription="carousel">
      <button class="blog-arrow" type="button" data-card-step="-1" aria-label="Previous blog slide" aria-controls="home-blog-track"><span aria-hidden="true"></span></button>
      ${blogCards(true)}
      <button class="blog-arrow" type="button" data-card-step="1" aria-label="Next blog slide" aria-controls="home-blog-track"><span aria-hidden="true"></span></button>
    </div>
  </section>
  <div class="buy-support"><a href="#fitment"><strong>Fitment help</strong><span>Model year, engine and part number</span></a><a href="#shipping"><strong>Delivery &amp; pickup</strong><span>Request a destination quote</span></a><a href="#returns"><strong>Returns</strong><span>Eligibility and process</span></a><a href="#contact"><strong>Visit the parts counter</strong><span>Sabzazar, Multan Road, Lahore</span></a></div>`;
}
const productsPerPage = 25;

function catalogPagination(mode, filters, current, totalPages) {
  if (totalPages < 2) return "";
  function link(label, number, currentPage = false) {
    const params = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value),
    );
    if (number > 1) params.set("page", String(number));
    const href = "#" + mode + (params.size ? "?" + params : "");
    return `<a href="${escapeHtml(href)}"${currentPage ? ' aria-current="page"' : ""}>${label}</a>`;
  }

  const pages = [1, current - 1, current, current + 1, totalPages].filter(
    (number) => number >= 1 && number <= totalPages,
  );
  const visiblePages = [...new Set(pages)].sort((a, b) => a - b);
  return `<nav class="catalog-pagination" aria-label="Products pagination">
    ${current > 1 ? link("Previous", current - 1) : ""}
    ${visiblePages
      .map((number, index) => {
        const gap = index && number - visiblePages[index - 1] > 1;
        return (
          (gap ? '<span aria-hidden="true">&hellip;</span>' : "") +
          link(number, number, number === current)
        );
      })
      .join("")}
    ${current < totalPages ? link("Next", current + 1) : ""}
  </nav>`;
}

const hondaModels = ["Honda Civic", "Honda City", "Honda BRV"];

function brakePadModelChoices(model) {
  const row = (value, label) => `<label><input type="radio" name="model" value="${escapeHtml(value)}"${value === model ? " checked" : ""}><span>${escapeHtml(label)}</span></label>`;
  const groups = ["Toyota", "Honda", ...Object.keys(makes).filter((brand) => brand !== "Toyota" && brand !== "Honda")];
  return `<div class="model-options">
    ${row("", "All models")}
    ${groups.map((brand) => {
      const models = brand === "Honda" ? hondaModels : makes[brand];
      const expanded = models.includes(model) || model === brand;
      return `<details class="vehicle-brand-models"${expanded ? " open" : ""}>
        <summary>${escapeHtml(brand)}</summary>
        <div class="vehicle-brand-choices">${models.map((name) => row(name, modelLabels.get(name) ?? name)).join("")}</div>
      </details>`;
    }).join("")}
  </div>`;
}

function matchesCatalogModel(item, model) {
  if (!model || item[4] === model) return true;
  if (item[3] !== "Honda") return false;
  if (model === "Honda Civic") return ["Civic", "Civic Reborn", "Civic Rebirth"].includes(item[4]);
  return model === "Honda" || (model === "Honda City" && item[4] === "City") ||
    (model === "Honda BRV" && ["BRV", "BR-V"].includes(item[4]));
}

function catalog(query, mode = "catalog") {
  const category =
    query.get("category") || (mode === "category" ? "Brake Pads" : "");
  const showYearFilter = mode === "category" && category === "Brake Pads";
  const make = query.get("make") || (mode === "vehicle" ? "Suzuki" : "");
  const model = query.get("model") || (mode === "vehicle" ? "Wagon R" : "");
  const q = query.get("q") || "";
  const brand = query.get("brand") || "";
  const year = query.get("year") || "";
  const padPositions = ["Front", "Rear"];
  const requestedPosition = query.get("position");
  const showPadPositions = category === "Brake Pads";
  const position = showPadPositions && padPositions.includes(requestedPosition) ? requestedPosition : "";
  const sort = query.get("sort") || "";
  const list = items.filter(
    (item) =>
      (!category || item[5] === category) &&
      (!make || item[3] === make) &&
      matchesCatalogModel(item, model) && fitsYear(item, year) &&
      (!position || item[1].includes(" " + position + " Brake Pads")) &&
      (!brand || item[2] === brand) &&
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((term) => [...item, productInfo.get(item[0])?.partNumber, "TEST-" + item[0], departmentName(item[5])].join(" ").toLowerCase().includes(term)),
  );
  if (sort === "low" || sort === "high") list.sort((a,b) => (unitPrice(a) - unitPrice(b)) * (sort === "low" ? 1 : -1));
  if (sort === "stock") list.sort((a,b) => Number(!!stockQuantity(b[0])) - Number(!!stockQuantity(a[0])));
  const totalPages = Math.ceil(list.length / productsPerPage);
  const rawPage = query.get("page") || "1";
  const requestedPage = /^[1-9][0-9]*$/.test(rawPage) ? Number(rawPage) : 1;
  const current = Math.min(requestedPage, Math.max(1, totalPages));
  const start = (current - 1) * productsPerPage;
  const visible = list.slice(start, start + productsPerPage);
  const pagination = catalogPagination(
    mode,
    { category, make, model, q, brand, year, position, sort },
    current,
    totalPages,
  );
  const name =
    mode === "category"
      ? categoryLabel(category)
      : mode === "vehicle"
        ? [make, model].filter(Boolean).join(" ")
        : "Parts catalog";
  const desc =
    mode === "category"
      ? "Browse options in this part category."
      : mode === "vehicle"
        ? "Browse parts for this model. Confirm exact fitment before purchase."
        : "Search or filter by part category, vehicle and manufacturer.";
  const heading = mode === "category"
    ? `<header class="department-heading"><div><a href="#categories">All categories</a><h1>${escapeHtml(departmentName(category))}</h1></div>${categoryArt[category] ? `<img src="${shopImage(categoryArt[category][0])}" alt="">` : ""}</header>`
    : banner(name, desc, "", mode === "vehicle" ? '<a href="#vehicles">Vehicles</a> / ' : "");
  return `${heading}
  <button class="button filter-toggle" aria-expanded="false" aria-controls="catalog-filters">Filter products</button>
  <div class="catalog"><form id="catalog-filters" class="card panel filters" data-filter="catalog"${showYearFilter ? " data-honda-models" : ""}><h2>Filter parts</h2>
  ${showYearFilter ? "" : select("Vehicle make", "make", category === "Brake Pads" ? [...Object.keys(makes), "Daihatsu"] : Object.keys(makes), make, "All makes")}
  ${showYearFilter
    ? `<details class="vehicle-model-filter" aria-label="Vehicle model" open><summary>Vehicle model <span data-model-current>${escapeHtml(modelLabels.get(model) ?? (model || "All models"))}</span></summary>${brakePadModelChoices(model)}</details>`
    : select("Vehicle model", "model", make ? (Object.hasOwn(makes, make) ? makes[make] : []) : Object.values(makes).flat(), model, "All models")}
  ${showYearFilter
    ? `<input type="hidden" name="category" value="Brake Pads"><input type="hidden" name="make" value="${escapeHtml(make)}"><label class="field">Year for shop review<input name="year" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="e.g. 2019" value="${escapeHtml(year)}"></label>`
    : select("Category", "category", categories, category, "All categories")}
  <fieldset class="pad-position-filter" aria-label="Brake pad position"${showPadPositions ? "" : " hidden disabled"}>
    ${padPositions.map((name) => `<label><input type="radio" name="position" value="${name}"${name === position ? " checked" : ""}><span>${name} - Disc Pad</span></label>`).join("")}
  </fieldset>
  ${select(
    "Manufacturer",
    "brand",
    [...new Set(items.map(item => item[2]).filter(Boolean))].sort(),
    brand,
    "All brands",
  )}
  <input type="hidden" name="q" value="${escapeHtml(q)}">${showYearFilter ? "" : `<input type="hidden" name="year" value="${escapeHtml(year)}">`}<button class="button">Apply filters</button><a href="${showYearFilter ? "#category?category=Brake%20Pads" : "#catalog"}">Clear filters</a>
  </form><div><form data-filter="preserve" class="count">${search(q)}</form>${make || year || model ? `<p class="vehicle-context"><strong>Vehicle:</strong> ${escapeHtml([year, make, model].filter(Boolean).join(" "))} · Confirm model year and fitment with the shop</p>` : ""}
    <div class="result-toolbar"><p class="count">${totalPages > 1 ? `Showing ${start + 1}&ndash;${start + visible.length} of ` : ""}${list.length} ${list.length === 1 ? "listing" : "listings"}</p><select aria-label="Sort products" data-sort><option value="">Recommended</option>${[["low","Price · low to high"],["high","Price · high to low"],["stock","In stock first"]].map(([value,label]) => `<option value="${value}" ${sort === value ? "selected" : ""}>${label}</option>`).join("")}</select></div>${visible.length ? productGrid(visible, "catalog-five") + pagination : emptyState()}</div></div>`;
}
const emptyState = () =>
  `<div class="card panel empty"><h2>No matching parts</h2><p>Try a shorter search or clear the filters. The shop can also help identify your part.</p><div class="row">${btn("Clear filters", "#catalog")}${btn("Ask on WhatsApp", "https://wa.me/923238049787", "outline")}</div></div>`;
function productGallery(item) {
  const art = productPhoto(item);
  if (!art) return productArt(item, "detail-art");
  const [image, width, height] = art;
  return `<div class="pdp-gallery">
    <div class="pdp-image" data-product-image>
      <img src="${shopImage(image)}" alt="Illustrative ${escapeHtml(item[5].toLowerCase())}" width="${width}" height="${height}">
      ${productInfo.get(item[0])?.image ? "" : '<span class="sample">Illustrative photo</span>'}
    </div>
    <div class="pdp-thumbnails" aria-label="Product image views">
      ${["Full image", "Close-up"]
        .map(
          (
            view,
            index,
          ) => `<button type="button" data-product-view="${index}" aria-label="${view}" aria-pressed="${index === 0}">
        <img src="${shopImage(image)}" alt="" width="70" height="60"> <span>${view}</span></button>`,
        )
        .join("")}
    </div>
  </div>`;
}

const productBuyingNotes = {
  "Brake Pads": "Confirm whether you need front or rear pads. Match the original part number or send a photo of the existing pad and its markings so the shop can check the pad shape and brake setup.",
  "Brake Discs": "Check axle position, disc diameter, and whether your vehicle uses a solid or ventilated disc. The original part number can help narrow down the correct option.",
  Bearings: "Confirm the wheel position and whether you need a standalone bearing or a complete hub assembly. Mention whether the vehicle has ABS so the shop can check the correct variant.",
  "Spark Plugs": "Share the engine code or the markings on the current spark plug. The shop can use that information to check the correct plug specification for your engine.",
  "Engine Oils": "Check the viscosity and manufacturer specification in your owner’s manual. Ask the shop to confirm that the oil meets both and that the pack size suits your service.",
  Lighting: "Confirm the light position, whether you need the left or right side, and the connector or bulb type. A photo of the original housing can help identify the right version.",
  "Axle & CV Joints": "Confirm the side, transmission type, and whether you need an inner joint, outer joint, or a complete axle. Share the existing part number if you have it.",
  "Wheel Accessories": "Share the wheel size and any measurements or mounting details shown on the original item. Ask the shop to match those details before you order.",
};

function productDescription(item) {
  const [, name, brand, make, model, category] = item;
  const vehicle = [make, model].filter(Boolean).join(" ");
  return section("Product Description", `<div class="card panel pdp-description">
    <p><strong>${escapeHtml(name)}</strong> is listed in our ${escapeHtml(category.toLowerCase())} range${vehicle ? " for " + escapeHtml(vehicle) : ""}.${brand ? " This listing is for the " + escapeHtml(brand) + " option." : ""}</p>
    ${productInfo.get(item[0])?.description ? `<p>${escapeHtml(productInfo.get(item[0]).description)}</p>` : ""}<h3>Before you order</h3>
    <p>${productBuyingNotes[category] ?? "Confirm the part number and fitment before ordering."}</p>
    <p>Send the shop your vehicle model, model year and original part number if available. Ask for the exact part number, a current product photo and confirmation of what comes in the box.</p>
  </div>`);
}

function productFaq(item) {
  const questions = [
    ["Will this fit my vehicle?", productBuyingNotes[item[5]] ?? "Confirm fitment with the shop."],
    ["What is included with this listing?", "Ask the shop whether the price covers one piece, a pair, or a set, and whether any mounting hardware is included."],
    ["Can I pick up my order or have it delivered?", `Ask about pickup in Lahore or request a delivery quote for your destination. See the <a href="#shipping">shipping and pickup page</a>.`],
    ["Can I return it if it does not fit?", `Check the <a href="#returns">returns page</a> and confirm eligibility with the shop before ordering or installing the part.`],
  ];
  return section("Product FAQs", `<div class="pdp-details">${questions.map(([question, answer]) =>
    `<details><summary>${question}</summary><div><p>${answer}</p></div></details>`,
  ).join("")}</div>`);
}

function relatedProducts(item) {
  const related = items.filter(([id, , , , , category]) => id !== item[0] && category === item[5]);
  if (!related.length) return "";
  return section("Related Products", `<div class="related-slider">${productGrid(related, "related-track")}</div>`);
}

function product(query) {
  const item = items.find((entry) => entry[0] === query.get("id"));
  if (!item) return emptyState();
  const alternatives = items.filter(
    (entry) => entry[1] === item[1] && entry[0] !== item[0],
  );
  const details = productInfo.get(item[0]) || {};
  const sku = (details.verified ? "" : "TEST-") + item[0].toUpperCase();
  const stock = stockQuantity(item[0]);
  const stockStatus = stock === 0 ? "Out of stock" : "In stock";
  const lowStock = stock > 0 && stock < 5;
  const message =
    "Assalam o Alaikum. Please confirm price, stock and fitment for " +
    item[1] +
    (item[2] ? " (" + item[2] + ")" : "") +
    ". My vehicle model and year are:";
  const categoryHref = "#category?category=" + encodeURIComponent(item[5]);
  return `<div class="pdp-layout">
    <div>${productGallery(item)}</div>
    <div class="pdp-info">
      ${crumbs(item[1], '<a href="#catalog">Parts catalog</a> / <a href="' + categoryHref + '">' + escapeHtml(categoryLabel(item[5])) + "</a> / ")}
      <h1>${escapeHtml(item[1])}</h1>
      ${details.yearFrom || details.yearTo ? `<p>Model years ${details.yearFrom ?? "Earlier"} – ${details.yearTo ?? "onwards"}</p>` : ""}
      <p class="pdp-sku">${details.verified ? "SKU" : "Sample SKU"} <strong>${escapeHtml(sku)}</strong> ${details.partNumber ? " · Part " + escapeHtml(details.partNumber) : ""}</p>
      <div class="pdp-price-row"><p class="pdp-price">${pkr.format(unitPrice(item))}</p>${details.verified ? "" : "<span>Sample price</span>"}</div>
      <p class="pdp-stock" data-stock-state="${stock === 0 ? "out" : lowStock ? "low" : "in"}"><strong>${stockStatus}</strong>${lowStock ? " &middot; Only " + stock + (stock === 1 ? " piece left" : " pieces left") : ""} ${details.verified ? "" : "<span>(sample stock)</span>"}</p>
      <form class="pdp-buy" data-filter="add-cart" data-id="${item[0]}">
        ${stock > 0 ? `<label for="pdp-quantity">Quantity</label>
        <div class="pdp-quantity">
          <button type="button" data-quantity-step="-1" aria-label="Decrease quantity">&minus;</button>
          <input id="pdp-quantity" name="quantity" type="number" min="1" max="${stock}" value="1" required>
          <button type="button" data-quantity-step="1" aria-label="Increase quantity">+</button>
        </div>` : ""}
        <div class="pdp-actions">
          <button class="button accent"${stock === 0 ? " disabled" : ""}>Add to cart</button>
          <a class="button pdp-whatsapp" href="https://wa.me/923238049787?text=${encodeURIComponent(message)}"><img src="assets/whatsapp-icon.png" alt="" width="18" height="18">WhatsApp</a>
        </div>
      </form>
      <div class="pdp-details">
        <details><summary>Product Details &amp; Fitment</summary><div>
          <dl class="spec"><div><dt>Vehicle</dt><dd>${productVehicle(item)}</dd></div><div><dt>Manufacturer</dt><dd>${escapeHtml(item[2] || "Pending verification")}</dd></div><div><dt>Part number</dt><dd>${escapeHtml(details.partNumber || "Confirm with shop")}</dd></div></dl>
          <p>Confirm exact fitment with the shop using your model year, engine and original part number.</p>
        </div></details>
        <details><summary>Shipping &amp; Returns</summary><div><p>Ask about Lahore pickup or a delivery quote for your destination. Confirm return eligibility with the shop before ordering.</p><p><a href="#shipping">Shipping policy</a> &middot; <a href="#returns">Return policy</a></p></div></details>
      </div>
    </div>
  </div>
  ${productDescription(item)}
  ${productFaq(item)}
  ${relatedProducts(item)}
  ${item[5] !== "Brake Pads" && alternatives.length ? section("Other manufacturer options", productGrid(alternatives), '') : ""}`;
}
function compare() {
  return `${banner("Compare Wagon R brake pads", "Compare the three options before asking the shop to confirm the exact part number and fitment.")}
  <div class="scroll-table"><table class="compare-table">
    <thead><tr><th scope="col">Manufacturer</th><th scope="col">Part number</th><th scope="col">Fitment</th><th scope="col">Price</th><th scope="col">Product</th></tr></thead>
    <tbody>${items
      .slice(0, 3)
      .map(
        (item) =>
          `<tr><th scope="row">${escapeHtml(item[2])}</th><td>Pending verification</td><td>Confirm with shop</td><td>${pkr.format(unitPrice(item))}</td><td><a href="#product?id=${item[0]}">View ${escapeHtml(item[2])}</a></td></tr>`,
      )
      .join("")}</tbody>
  </table></div>`;
}
function vehicles() {
  return `${banner("Shop by vehicle", "Choose the make and model to view available listings.")}
  <div class="grid three">${Object.entries(makes)
    .map(
      ([make, models]) =>
        `<section class="card panel model-card"><h3>${escapeHtml(make)}</h3>${models.length ? models.map((model) => `<a href="#vehicle?make=${encodeURIComponent(make)}&amp;model=${encodeURIComponent(model)}">${escapeHtml(model)}</a>`).join("") : `<p>More models to be added.</p><a href="#contact">Ask the shop</a>`}</section>`,
    )
    .join("")}</div>`;
}
function policy(key) {
  const [title, desc, topics] = policies[key];
  return `${banner(title, desc, "Shop information")}<div class="content-layout"><article class="policy-copy">${topics.map(([heading, text]) => `<section class="card panel"><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(text)}</p></section>`).join("")}<p><a href="https://wa.me/923238049787">Contact the shop on WhatsApp</a></p></article>${navSupport}</div>`;
}
function contact() {
  const profileUrl = "https://share.google/GQcYIrx2EXGDllt9Z";
  const location = encodeURIComponent("Suzuki Auto Centre Butt Brothers, near Bijli Ghar, Sabzazar, Multan Road, Lahore, Pakistan");
  const directionsUrl = "https://www.google.com/maps/dir/?api=1&amp;destination=" + location;
  return `<div class="contact-page">
    <header class="contact-intro"><h1>Contact Us</h1><p>Speak with our parts counter or visit the shop in Sabzazar, Lahore.</p></header>
    <div class="contact-location-grid">
      <section class="contact-location" aria-labelledby="contact-shop-name">
        <h2 id="contact-shop-name">Suzuki Auto Centre</h2><p class="contact-business-name">Butt Brothers</p>
        <address>Near Bijli Ghar, Sabzazar<br>Multan Road, Lahore, Pakistan</address>
        <a class="contact-phone" href="tel:+923238049787">+92 323 8049787</a>
        <div class="row"><a class="button accent" href="tel:+923238049787">Call the shop</a><a class="button outline" href="https://wa.me/923238049787">WhatsApp</a></div>
        <div class="contact-profile"><h3>Google Business Profile</h3><p>View our shop listing on Google.</p><a href="${profileUrl}">Open Google profile <span aria-hidden="true">&rarr;</span></a></div>
      </section>
      <section class="contact-map" aria-labelledby="contact-map-title">
        <iframe title="Suzuki Auto Centre location on Google Maps" src="https://maps.google.com/maps?q=${location}&amp;output=embed" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
        <div class="contact-map-footer"><h2 id="contact-map-title">Shop location</h2><a class="button outline" href="${directionsUrl}">Get directions</a></div>
      </section>
    </div>
    <section class="contact-query" aria-labelledby="contact-query-title">
      <div><h2 id="contact-query-title">Send an inquiry</h2><p>For a parts inquiry, include your vehicle make, model and year.</p></div>
      <form data-filter="contact-query" method="post" action="/api/contact">
        <label class="field">Name<input name="name" autocomplete="name" maxlength="100" required></label>
        <label class="field">Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
        <label class="field contact-query-message">Message<textarea name="message" rows="5" minlength="10" maxlength="3000" required></textarea></label>
        <p class="contact-query-message">The shop uses your contact details and message to answer your enquiry. <a href="#privacy" target="_blank" rel="noopener">Privacy Policy</a></p><div class="contact-query-actions"><button class="button accent" type="submit">Send inquiry</button><p role="status" data-contact-status></p></div>
      </form>
    </section>
    <section class="contact-parts-help"><div><h2>Asking about a part?</h2><p>Share your vehicle make, model and year. Include the original part number or a clear photo if you have one.</p></div>${btn("Fitment help", "#fitment", "outline")}</section>
  </div>`;
}
function about() {
  return `<div class="about-story">
    <nav class="about-crumb" aria-label="Breadcrumb"><a href="#home">Home</a> <span aria-hidden="true">/</span> <span aria-current="page">About Us</span></nav>
    <section class="about-intro" aria-labelledby="about-title">
      <div class="about-intro-copy">
        <p class="about-byline">Butt Brothers · Sabzazar, Lahore</p>
        <h1 id="about-title">Suzuki Auto Centre</h1>
        <p>We’re an independent auto parts shop serving car owners, mechanics and workshops. Our catalog covers brakes, bearings, spark plugs, engine oils and other replacement parts for Suzuki and other makes.</p>
        <div class="row">${btn("Browse parts", "#catalog", "accent")}${btn("Visit the shop", "#contact", "outline")}</div>
      </div>
      <figure class="about-photo"><img src="assets/replacement-parts-banner.webp" alt="Assortment of replacement automotive parts" width="1440" height="960"><figcaption>Illustrative parts photography</figcaption></figure>
    </section>
    <section class="about-service" aria-labelledby="about-service-title">
      <div><h2 id="about-service-title">Help finding the right part</h2><p>Start with your vehicle details or the part number. Our parts counter can help you confirm fitment, price and stock before you order.</p></div>
      <dl class="about-checklist">
        <div><dt>Vehicle details</dt><dd>Have the make, model, year and engine or trim ready.</dd></div>
        <div><dt>Part identification</dt><dd>Share the original part number or a clear photo of the part and its label.</dd></div>
        <div><dt>Pickup or delivery</dt><dd>Ask us to confirm availability for Lahore pickup or quote delivery to your destination.</dd></div>
      </dl>
    </section>
    <section class="about-visit" aria-labelledby="about-visit-title">
      <div><h2 id="about-visit-title">Visit our Lahore parts counter</h2><address>Near Bijli Ghar, Sabzazar<br>Multan Road, Lahore, Pakistan</address></div>
      <div class="row">${btn("Contact & directions", "#contact", "outline")}<a class="button accent" href="https://wa.me/923238049787">WhatsApp the shop</a></div>
    </section>
  </div>`;
}
const faq = () =>
  `${banner("Frequently asked questions", "Help with selecting, confirming and collecting parts.")}<div class="content-layout"><div class="faq">${[
    [
      "How do I find a part for my car?",
      "Search by name or choose your vehicle make and model. Share the year with the shop to confirm fitment.",
    ],
    [
      "Can I confirm price and stock before visiting?",
      "Select WhatsApp on a product page to ask the shop about current stock and pricing.",
    ],
    [
      "How do I check delivery and returns?",
      "Use the Shipping and Returns links below. Share your city and part number for a delivery quote.",
    ],
  ]
    .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
    .join("")}</div>${navSupport}</div>`;
function inquiry(query) {
  const item = items.find((entry) => entry[0] === query.get("id"));
  return `${banner("Product inquiry", "Review the details you would share with the shop.")}<div class="grid two detail-grid">
  <section class="card panel"><h2>${item ? escapeHtml(item[1]) : "Ask about a part"}</h2>${item?.[2] ? `<p>${escapeHtml(item[2])}</p>` : ""}
  <div class="message-box">Assalam o Alaikum, please confirm the price, availability and fitment for ${item ? escapeHtml(item[1] + (item[2] ? " (" + item[2] + ")" : "")) : "this part"}. My vehicle model and year are …</div>
  <a class="button accent" href="https://wa.me/923238049787?text=${encodeURIComponent("Please check price and fitment for " + (item?.[1] || "a spare part"))}">Ask on WhatsApp</a></section>
  ${card("Include these details", "Vehicle make, model and year. Add the part number or a clear photo when available.", btn("Fitment help", "#fitment", "outline"))}</div>`;
}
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
function updateCartCount() {
  const count = Object.values(getCart()).reduce((n, q) => n + q, 0);
  document.querySelector("[data-cart-count]").textContent = String(count);
}
function orderLines() {
  const cart = getCart();
  return items
    .filter((item) => cart[item[0]])
    .map((item) => ({ item, quantity: cart[item[0]] }));
}
function cartView(review = false) {
  const lines = orderLines();
  const title = review ? "Review your order" : "Your cart";
  if (!lines.length)
    return (
      banner(title, "Your cart is empty.") +
      card(
        "Find your parts",
        "Choose a vehicle or search for a part to get started.",
        btn("Browse parts", "#catalog", "accent"),
      )
    );
  const list = lines
    .map(
      ({ item, quantity }) => `<div class="order-line">
    <div><a href="#product?id=${item[0]}"><strong>${escapeHtml(item[1])}</strong></a><span>${escapeHtml(item[2] || item[5])} &middot; ${productVehicle(item)}</span><span>${pkr.format(unitPrice(item))} each &middot; Fitment pending</span><strong>${pkr.format(unitPrice(item) * quantity)}</strong></div>
    ${review ? `<strong>Qty ${quantity}</strong>` : `<form data-filter="update-cart" data-id="${item[0]}"><label class="field">Qty<input name="quantity" type="number" min="1" max="${stockQuantity(item[0])}" value="${quantity}" required></label><button class="button outline">Update</button><button class="remove-line" type="submit" name="remove" value="yes" formnovalidate>Remove</button></form>`}
    </div>`,
    )
    .join("");
  const delivery = review
    ? `<section class="card panel order-destination"><h2>Pickup or delivery</h2><p data-identity><a href="#account?next=checkout">Sign in to save this order</a> or continue as a guest.</p><form data-filter="review-order">
    <label class="field">Fulfillment<select name="method"><option value="pickup">Shop pickup in Lahore</option><option value="delivery">Request delivery quote</option></select></label>
    <div class="destination-fields" hidden><label class="field">Country<input name="country" autocomplete="country-name"></label><label class="field">City<input name="city" autocomplete="address-level2"></label><label class="field">Postal code, if applicable<input name="postal" autocomplete="postal-code"></label></div>
    <label class="field">Vehicle details<input name="vehicle" maxlength="150" value="${escapeHtml(sessionStorage.getItem("shop-vehicle") || "")}" placeholder="Add the details you know"></label>
    <label class="field">Your name<input name="customer" autocomplete="name" maxlength="100" required></label>
    <label class="field">Contact number<input type="tel" name="phone" autocomplete="tel" maxlength="40" required></label>
    <p>Before sending your request, review our <a href="#shipping" target="_blank" rel="noopener">Shipping Policy</a>, <a href="#returns" target="_blank" rel="noopener">Return &amp; Refund Policy</a>, <a href="#terms" target="_blank" rel="noopener">Terms &amp; Conditions</a> and <a href="#privacy" target="_blank" rel="noopener">Privacy Policy</a>.</p>
    <button class="button accent">Send order request</button></form><p class="order-status" role="status"></p></section>`
    : "";
  return `${banner(title, review ? "Review the parts and tell us how you would like to receive them." : "Review your parts and quantities before choosing pickup or delivery.")}
  <div class="order-layout"><div><div class="card">${list}</div>${delivery}</div>
  <aside class="card panel order-summary"><h2>Order summary</h2><dl class="spec"><div><dt>Items</dt><dd>${lines.reduce((sum, line) => sum + line.quantity, 0)}</dd></div><div><dt>Subtotal</dt><dd>${pkr.format(lines.reduce((sum, { item, quantity }) => sum + unitPrice(item) * quantity, 0))}</dd></div><div><dt>Delivery</dt><dd>Confirm after destination</dd></div></dl>
  <p>${lines.some(({item})=>!productInfo.get(item[0])?.verified) ? "Sample prices for testing. " : ""}Delivery charges and final prices require a shop quote.</p>
  ${review ? btn("Edit cart", "#cart", "outline") : btn("Review order", "#checkout", "accent")}
  </aside></div>`;
}
const articles = [];
function blogCards(slider = false) {
  return `<div ${slider ? 'id="home-blog-track" class="blog-cards blog-track"' : 'class="grid four blog-cards"'}>${articles
    .map(
      (article) =>
        `<a class="card blog-card" href="#article?id=${article.id}">
      <img src="${shopImage(article.image)}" alt="" loading="lazy">
      <div class="card-body"><h3>${escapeHtml(article.title)}</h3><p>${escapeHtml(article.intro)}</p><span>Read guide</span></div>
    </a>`,
    )
    .join("")}</div>`;
}
function blogs(query = new URLSearchParams()) {
  const topics = ["All guides", ...new Set(articles.map((article) => article.topic))];
  const selected = topics.find((topic) => topic === query.get("topic")) ?? topics[0];
  const guides = selected === topics[0] ? articles : articles.filter((article) => article.topic === selected);
  return `<div class="parts-journal">
    <header class="journal-header">
      <div class="journal-inner">
        <p class="journal-byline">Suzuki Auto Centre Blog</p>
        <h1>Auto parts guides &amp; advice</h1>
        <p>Compare replacement parts and know what to check before you order.</p>
      </div>
    </header>
    <div class="journal-inner journal-content">
      <nav class="journal-topics" aria-label="Guide topics">${topics.map((topic, index) =>
        `<a href="${index ? "#blogs?topic=" + encodeURIComponent(topic) : "#blogs"}"${topic === selected ? ' aria-current="page"' : ""}>${escapeHtml(topic)}</a>`
      ).join("")}</nav>
      <section class="journal-grid" aria-label="${escapeHtml(selected)}">${guides.map((article) => `<article class="journal-card">
        <a class="journal-card-link" href="#article?id=${encodeURIComponent(article.id)}">
          <div class="journal-card-image"><img src="${shopImage(article.image)}" alt="" loading="lazy"><span>${escapeHtml(article.topic)}</span></div>
          <div class="journal-card-copy">
            <h2>${escapeHtml(article.title)}</h2>
            <p>${escapeHtml(article.intro)}</p>
            <span class="journal-read">Read guide <span aria-hidden="true">&rarr;</span></span>
          </div>
        </a>
      </article>`).join("")}</section>
    </div>
  </div>`;
}
function blogArticle(query) {
  const article = articles.find((entry) => entry.id === query.get("id"));
  if (!article) return blogs();
  return (
    banner(
      article.title,
      article.intro,
      "Buying guide",
      '<a href="#blogs">Blogs</a> / ',
    ) +
    `<section class="card panel guide-article"><h2>What to check</h2><ol>${article.body.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
    <div class="row">${btn("Shop parts", "#catalog")}${btn("Contact us", "#contact", "outline")}</div></section>`
  );
}
function receipt() {
  const order = lastRequest();
  if (!order?.reference) return "";
  const message = encodeURIComponent("Please update me on request " + order.reference);
  return `<section class="panel card receipt"><h2>Order request received</h2>
    <p>Keep this reference for follow-up. The shop will confirm fitment, availability and the final quote.</p>
    <strong>${escapeHtml(order.reference)}</strong>
    <p>${escapeHtml(order.destination)} · Parts subtotal ${pkr.format(order.total)}</p>
    <a class="button" href="https://wa.me/923238049787?text=${message}">Ask about this request</a></section>`;
}
function account() {
  const title = location.hash.startsWith("#track") ? "Track your order" : "My Account";
  return `<div class="account-area">${crumbs(title)}<h1>${title}</h1>${/^#(account|track)/.test(location.hash) ? receipt() : ""}
    <div class="customer-grid" data-account><p role="status">Loading account…</p></div></div>`;
}
const bannerMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let bannerTimer;
let cardSliderTimer;

function render() {
  const [key = "", raw = ""] = location.hash.slice(1).split("?", 2);
  const current = key || "home";
  const query = new URLSearchParams(raw);
  const simple = {
    categories: categoryGrid,
    about,
    blogs: () => blogs(query),
    account, register:account, track:account, forgot:account, reset:account, verify:account, resend:account,
    fitment: () =>
      banner(
        "Fitment help",
        "Have your vehicle details ready before asking about a part.",
      ) +
      `<div class="grid three">${card("Vehicle details", "List the vehicle make, model, year and engine or trim if known.")}${card("Part identification", "Share the exact part number from the old part or packaging.")}${card("Confirm with the shop", "Ask the shop to verify the match before purchase.", contactNote())}</div>`,
    empty: () =>
      banner("Search results", "Example of a search that returns no parts.") +
      emptyState(),
    missing: () =>
      banner(
        "Page not found",
        "The page or product you were looking for could not be found.",
      ) +
      `<div class="row">${btn("Back to homepage", "#home")}${btn("Browse catalog", "#catalog", "outline")}</div>`,
  };
  if (Object.hasOwn(policies, current)) page.innerHTML = policy(current);
  else if (Object.hasOwn(simple, current)) page.innerHTML = simple[current]();
  else if (["catalog", "category", "vehicle"].includes(current))
    page.innerHTML = catalog(query, current);
  else if (current === "vehicles") page.innerHTML = vehicles();
  else if (current === "product") page.innerHTML = product(query);
  else if (current === "article") page.innerHTML = blogArticle(query);
  else if (current === "compare") page.innerHTML = compare();
  else if (current === "cart") page.innerHTML = cartView();
  else if (current === "checkout") page.innerHTML = cartView(true);
  else if (current === "contact") page.innerHTML = contact();
  else if (current === "faq") page.innerHTML = faq();
  else if (current === "inquiry") page.innerHTML = inquiry(query);
  else if (current === "admin") location.replace("#account");
  else if (current === "home") page.innerHTML = home();
  else page.innerHTML = simple.missing();
  const title = Object.hasOwn(titles, current)
    ? titles[current]
    : titles.missing;
  document.title = (page.querySelector("h1")?.textContent || title) + " | Suzuki Auto Centre";
  updateCartCount();
  window.shopCustomer.loadAccount();
  window.shopCustomer.checkoutIdentity();
  scheduleBannerRotation();
  scheduleCardRotation();
  document
    .querySelectorAll(".header-menu a, .utility-nav a")
    .forEach((link) => {
      if (link.hash === "#" + current)
        link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
}
const departmentMenu = document.querySelector(".department-menu");
const departmentPanel = document.querySelector("#header-departments");
function updateDepartments() {
  departmentPanel.innerHTML =
  directoryNames
    .map(
      (name) =>
        `<a href="#category?category=${encodeURIComponent(name)}">${escapeHtml(departmentName(name))}</a>`,
    )
    .join("") + '<a href="#categories">Browse all categories</a>';
}
updateDepartments();
departmentMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) departmentMenu.open = false;
});
document.addEventListener("click", (event) => {
  if (!departmentMenu.contains(event.target)) departmentMenu.open = false;
});
departmentMenu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && departmentMenu.open) {
    departmentMenu.open = false;
    departmentMenu.querySelector("summary").focus();
  }
});
function showBannerSlide(carousel, index, announce = true) {
  const slides = [...carousel.querySelectorAll(".banner-slide")];
  const next = (index + slides.length) % slides.length;
  slides.forEach((slide, key) => {
    slide.hidden = key !== next;
  });
  carousel.querySelectorAll("[data-banner-index]").forEach((button, key) => {
    button.setAttribute("aria-pressed", String(key === next));
  });
  if (announce)
    carousel.querySelector("[data-banner-status]").textContent =
      bannerSlides[next].label +
      ", slide " +
      (next + 1) +
      " of " +
      slides.length;
}
function activeBannerIndex(carousel) {
  return Number(
    carousel.querySelector('[data-banner-index][aria-pressed="true"]').dataset
      .bannerIndex,
  );
}

function scheduleBannerRotation() {
  window.clearInterval(bannerTimer);
  const carousel = page.querySelector(".sales-carousel");
  if (!carousel || bannerMotion.matches) return;
  bannerTimer = window.setInterval(() => {
    if (document.hidden || carousel.matches(":hover, :focus-within")) return;
    showBannerSlide(carousel, activeBannerIndex(carousel) + 1, false);
  }, 6000);
}

function stepCardSlide(track, direction) {
  const edge = track.scrollWidth - track.clientWidth;
  const first = track.firstElementChild;
  const second = first?.nextElementSibling;
  if (!second || edge <= 0) return;
  const stride = second.offsetLeft - first.offsetLeft;
  const current = track.scrollLeft;
  const atStart = current <= 2;
  const atEnd = current >= edge - 2;
  const position =
    direction > 0 && atEnd
      ? 0
      : direction < 0 && atStart
        ? edge
        : Math.min(
            edge,
            Math.max(0, (Math.round(current / stride) + direction) * stride),
          );
  track.scrollTo({
    left: position,
    behavior: bannerMotion.matches ? "instant" : "smooth",
  });
}
function scheduleCardRotation() {
  window.clearInterval(cardSliderTimer);
  const tracks = page.querySelectorAll("#home-blog-track, .related-track");
  if (!tracks.length || bannerMotion.matches) return;
  cardSliderTimer = window.setInterval(() => {
    if (document.hidden) return;
    for (const track of tracks) {
      const area = track.getBoundingClientRect();
      if (area.bottom <= 0 || area.top >= window.innerHeight) continue;
      if (!track.closest(".blog-slider, .related-slider").matches(":hover, :focus-within"))
        stepCardSlide(track, 1);
    }
  }, 6000);
}

bannerMotion.addEventListener("change", () => {
  window.shopCustomer.loadAccount();
  window.shopCustomer.checkoutIdentity();
  scheduleBannerRotation();
  scheduleCardRotation();
});

page.addEventListener("click", (event) => {
  const toggle = event.target.closest(".filter-toggle");
  if (toggle) {
    const open = document.getElementById("catalog-filters").classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Hide filters" : "Filter products";
    return;
  }
  const view = event.target.closest("[data-product-view]");
  if (view) {
    const gallery = view.closest(".pdp-gallery");
    gallery
      .querySelector("[data-product-image]")
      .classList.toggle("pdp-closeup", view.dataset.productView === "1");
    gallery.querySelectorAll("[data-product-view]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button === view));
    });
    return;
  }
  const quantityButton = event.target.closest("[data-quantity-step]");
  if (quantityButton) {
    const input = quantityButton.form.elements.namedItem("quantity");
    const value = Math.trunc(input.valueAsNumber || 1);
    input.value = String(
      Math.min(
        Number(input.max),
        Math.max(1, value + Number(quantityButton.dataset.quantityStep)),
      ),
    );
    return;
  }

  const cardArrow = event.target.closest("[data-card-step]");
  if (cardArrow) {
    stepCardSlide(
      document.getElementById(cardArrow.getAttribute("aria-controls")),
      Number(cardArrow.dataset.cardStep),
    );
    return;
  }
  if (event.target.closest("[data-focus-finder]")) {
    event.preventDefault();
    document.querySelector("#vehicle-finder").scrollIntoView({block:"center"});
    document.querySelector("#vehicle-finder select").focus({preventScroll:true});
    return;
  }
  const control = event.target.closest(
    "[data-banner-step], [data-banner-index]",
  );
  if (!control) return;
  const carousel = control.closest(".sales-carousel");
  const current = activeBannerIndex(carousel);
  const next =
    control.dataset.bannerIndex ?? current + Number(control.dataset.bannerStep);
  showBannerSlide(carousel, Number(next));
});
page.addEventListener("keydown", (event) => {
  const carousel = event.target.closest(".sales-carousel");
  if (!carousel || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  const current = activeBannerIndex(carousel);
  event.preventDefault();
  showBannerSlide(carousel, current + (event.key === "ArrowRight" ? 1 : -1));
});
document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.dataset.filter) return;
  event.preventDefault();
  const intent = form.dataset.filter;
  if (intent === "contact-query") {
    const button = form.querySelector("button");
    const status = form.querySelector("[data-contact-status]");
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = "Sending your inquiry…";
    try {
      const response = await fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(30000) });
      const result = await response.json();
      status.textContent = result.message;
      if (response.ok) form.reset();
    } catch {
      status.textContent = "We couldn’t send your inquiry. Please try again or contact us by phone or WhatsApp.";
    } finally {
      button.disabled = false;
    }
    return;
  }
  if (intent === "add-cart" || intent === "update-cart") {
    const id = form.dataset.id;
    if (!items.some((item) => item[0] === id)) return;
    const cart = getCart();
    const qty = Number(new FormData(form).get("quantity"));
    if (event.submitter?.name === "remove") delete cart[id];
    else if (Number.isInteger(qty) && qty >= 1 && qty <= stockQuantity(id))
      cart[id] =
        intent === "add-cart" ? Math.min(stockQuantity(id), (cart[id] || 0) + qty) : qty;
    else return;
    saveCart(cart);
    if (intent === "add-cart") location.hash = "cart";
    else render();
    return;
  }
  if (intent === "review-order") {
    const fields = new FormData(form);
    if (fields.get("method") === "delivery" && ["country","city"].some(field => !fields.get(field).trim())) {
      form.nextElementSibling.textContent = "Enter your city and country for a delivery quote.";
      return;
    }
    const destination =
      fields.get("method") === "pickup"
        ? "Lahore shop pickup"
        : [fields.get("city"), fields.get("postal"), fields.get("country")]
            .map((field) => String(field || "").trim())
            .filter(Boolean)
            .join(", ");
    const button = form.querySelector("button");
    if (button.disabled) return;
    if (!/^[+\d][\d ()-]*$/.test(fields.get("phone").trim()) || !/^\d{7,15}$/.test(fields.get("phone").replace(/\D/g,""))) {
      form.nextElementSibling.textContent = "Enter a valid phone number with 7 to 15 digits.";
      return;
    }
    button.disabled = true;
    form.nextElementSibling.textContent = "Sending your request…";
    const lines = orderLines().map(({item,quantity}) => [item[0],quantity]);
    const subtotal = orderLines().reduce((sum, {item,quantity}) => sum + unitPrice(item)*quantity, 0);
    const payload = {lines,subtotal,destination,vehicle:fields.get("vehicle"),customer:fields.get("customer"),phone:fields.get("phone")};
    const signature = JSON.stringify(payload);
    if (form.dataset.signature !== signature) {
      form.dataset.signature = signature;
      form.dataset.reference = crypto.randomUUID();
    }
    try {
      const response = await fetch("/api/shop-orders", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,reference:form.dataset.reference})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Please check your order details.");
      sessionStorage.setItem(requestKey, JSON.stringify({reference: result.reference, destination, total: result.total ?? subtotal}));
      saveCart({});
      location.hash = "account";
    } catch (error) {
      form.nextElementSibling.textContent = error.message;
      button.disabled = false;
    }
    return;
  }
  const params =
    form.dataset.filter === "preserve"
      ? new URLSearchParams(location.hash.split("?")[1])
      : new URLSearchParams();
  for (const [key, value] of new FormData(form)) {
    if (String(value).trim()) params.set(key, String(value).trim());
    else params.delete(key);
  }
  if (intent === "vehicle" || intent === "catalog") {
    const vehicle = ["year","make","model"].map(k=>params.get(k)).filter(Boolean).join(" ");
    sessionStorage.setItem("shop-vehicle",vehicle);
  }
  params.delete("page");
  const keepBrakePadsPage =
    location.hash.startsWith("#category?") && params.get("category") === "Brake Pads";
  location.hash = (keepBrakePadsPage ? "category" : "catalog") + (params.size ? "?" + params : "");
});
page.addEventListener("input", (event) => {
  if (!event.target.matches("[data-directory-search]")) return;
  const query = event.target.value.trim().toLowerCase();
  const tiles = [...page.querySelectorAll("[data-directory-name]")];
  for (const tile of tiles) tile.hidden = !tile.dataset.directoryName.toLowerCase().includes(query);
  page.querySelector("[data-directory-empty]").hidden = tiles.some(tile => !tile.hidden);
});
page.addEventListener("change", (event) => {
  if (event.target.matches("[data-sort]")) {
    const [route, raw] = location.hash.split("?");
    const params = new URLSearchParams(raw);
    params.set("sort", event.target.value);
    params.delete("page");
    location.hash = route + "?" + params;
    return;
  }
  if (event.target.name === "method") {
    const destination = event.target.form.querySelector(".destination-fields");
    const delivery = event.target.value === "delivery";
    destination.hidden = !delivery;
    destination.querySelector('[name="country"]').required = delivery;
    destination.querySelector('[name="city"]').required = delivery;
    return;
  }
  const changedField = event.target;
  if (changedField.name === "category") {
    const positions = changedField.form?.querySelector(".pad-position-filter");
    if (positions) {
      positions.hidden = positions.disabled = changedField.value !== "Brake Pads";
      const selected = positions.querySelector(":checked");
      if (positions.hidden && selected) selected.checked = false;
    }
    return;
  }
  if (changedField.form?.hasAttribute("data-honda-models") && changedField.name === "model") {
    const form = changedField.form;
    const value = changedField.value;
    form.querySelector("[data-model-current]").textContent = modelLabels.get(value) ?? (value || "All models");
    return;
  }
  if (event.target.name !== "make") return;
  const form = event.target.form;
  const model = form.elements.namedItem("model");
  if (!(model instanceof HTMLSelectElement)) return;
  model.innerHTML = options(makes[event.target.value] || [], "", "Any model");
});
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
  page.focus({ preventScroll: true });
});
async function loadShop() {
  try {
    const response = await fetch("/api/shop-data", {cache:"no-store"});
    if (!response.ok) throw new Error("Shop data is currently unavailable. Please refresh or contact the shop.");
    const {products, blogs, departments, policies: shopPolicies, banners} = await response.json();
    productInfo.clear();
    for (const product of products) {
      if (product.code === "demo-corolla-tail-lamp" && product.category === "Lighting") product.category = "Back Lights";
      productInfo.set(product.code, product);
    }
    directoryNames.splice(0,directoryNames.length,...departments.map(d=>d.name));
    for(const department of departments){
      departmentLabels.set(department.name,department.label);
      directoryPhotos[department.name]=[department.image,650,650];
    }
    categories.splice(0, categories.length, ...directoryNames);
    for (const {make, model} of products) {
      if (!make || !model || Object.hasOwn(Object.prototype, make)) continue;
      makes[make] ??= [];
      if (!makes[make].includes(model)) makes[make].push(model);
    }
    updateDepartments();
    for(const policy of shopPolicies) policies[policy.code]=[policy.title,policy.intro,(policy.sections??[]).map(section=>[section.heading,section.body])];
    bannerSlides.splice(0,bannerSlides.length,...banners.map(b=>({...b,type:b.code,label:escapeHtml(b.label),title:escapeHtml(b.title),text:escapeHtml(b.text),action:escapeHtml(b.action)})));
    items.splice(0,items.length,...products.map(p => [p.code,p.name,p.manufacturer || "",p.make || "",p.model || "",p.category]));
    articles.splice(0,articles.length,...blogs.map(a=>({...a,id:a.code,body:a.body.split(/\n\s*\n/)})));
    render();
  } catch {
    if (/^#(account|register|track|forgot|reset|verify|resend)(\?|$)/.test(location.hash)) { render(); return; }
    if (Object.hasOwn(policies, location.hash.slice(1))) { render(); return; }
    page.innerHTML = '<section class="card panel"><h1>Parts catalog temporarily unavailable</h1><p>Call +92 323 8049787 for price and fitment help.</p><div class="row"><button class="button accent" data-retry>Try again</button><a class="button" href="https://wa.me/923238049787">WhatsApp</a></div></section>';
    page.querySelector("[data-retry]").addEventListener("click", loadShop, {once:true});
  }
}
loadShop();
