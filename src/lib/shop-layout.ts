import {
  carIcon,
  categoryHref,
  countIn,
  departmentName,
  directoryNames,
  escapeHtml,
  makeLinks,
  makes,
  phoneLabel,
  phoneLink,
  plural,
  productPhoto,
  picture,
  stockedFirst,
  whatsapp,
} from "../../public/design-preview/pages.js";
import { mark, shortName, wideName } from "./logo";

const icon = (body: string, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const icons = {
  search: icon(
    '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></g>',
  ),
  go: icon(
    '<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    20,
  ),
  clear: icon(
    '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    18,
  ),
  account: icon(
    '<path fill="currentColor" d="M12 12.2a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2zm0 2c-4.6 0-8.4 2.5-8.4 5.6 0 .7.5 1.2 1.2 1.2h14.4c.7 0 1.2-.5 1.2-1.2 0-3.1-3.8-5.6-8.4-5.6z"/>',
  ),
  cart: icon(
    '<path fill="currentColor" d="M2.2 3h2.1c.9 0 1.6.6 1.8 1.4L6.5 6h14.300c.8 0 1.4.8 1.1 1.6l-2.2 6.8c-.3.9-1.1 1.5-2 1.5H8.700c-1 0-1.8-.7-2-1.6L4.3 5H2.200a1 1 0 0 1 0-2zM9 21.2a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8zm8 0a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8z"/>',
  ),
  grid: icon(
    '<path fill="currentColor" d="M4 3h6v7.500H3V4a1 1 0 0 1 1-1zm10 0h6a1 1 0 0 1 1 1v3.500h-7zM3 13.5h7V21H4a1 1 0 0 1-1-1zm11-3h7V20a1 1 0 0 1-1 1h-6z"/>',
    18,
  ),
  down: icon(
    '<path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    14,
  ),
};

const logo = (id: string) =>
  `<a class="logo" href="/" aria-label="Suzuki Auto Centre, Butt Brothers, home">${mark(id)}${wideName}${shortName}</a>`;

const searchHints = ["brake pads", "Wagon R", "a part number"];
const search =
  () => `<form class="site-search" action="/catalog" data-filter="global" role="search">
    ${icons.search}
    <input type="search" name="q" autocomplete="off" aria-label="Search by part, part number or vehicle" placeholder=" ">
    <span class="search-hint" aria-hidden="true">Search <span class="roll">${[...searchHints, "parts or cars"].map((hint) => `<span>${hint}</span>`).join("")}</span></span>
    <button type="button" class="search-clear" aria-label="Clear search" data-clear-search>${icons.clear}</button>
    <kbd aria-hidden="true">/</kbd>
    <button class="search-go" aria-label="Search">${icons.go}</button>
    <div id="suggestions" class="suggestions" hidden></div>
  </form>`;

const tools = () => `<div class="tools">
    <a class="tool car-button" href="/vehicles" data-choose-car aria-label="My car. Choose your make and model">${carIcon}<span>My car</span></a>
    <a class="tool account-link" href="/account" aria-label="Account">${icons.account}<span>Account</span></a>
    <a class="tool cart-link" href="/cart" aria-label="Cart">${icons.cart}<span>Cart</span><b data-cart-count hidden>0</b></a>
    <button type="button" class="tool menu-button" aria-label="Menu" aria-expanded="false" aria-controls="site-menu"><i></i></button>
  </div>`;

const departmentLink = (name: string) =>
  `<a href="${categoryHref(name)}">${escapeHtml(departmentName(name))}</a>`;
const pageBar =
  () => `<nav class="nav-bar" aria-label="Main navigation"><div class="shell">
    <a class="all-parts" href="/categories">${icons.grid}<span>All parts</span>${icons.down}</a>
    ${stockedFirst().slice(0, 6).map(departmentLink).join("")}
    <a class="push" href="/vehicles">Shop by car</a><a href="/track">Track order</a><a href="/blog">Guides</a><a href="/contact">Contact</a>
    <i class="nav-line" aria-hidden="true"></i>
  </div></nav>`;

// Every department with its photo, one hover away from any page.
const partsPanel =
  () => `<div id="parts-panel" class="parts-panel" hidden><div class="shell">
    <nav aria-label="All departments">${stockedFirst()
      .map((name) => {
        const art = productPhoto(["", "", "", "", "", name]);
        const count = countIn(name);
        return `<a href="${categoryHref(name)}"><span class="thumb">${art ? picture(art) : ""}</span><span><strong>${escapeHtml(departmentName(name))}</strong><small>${count ? plural(count, "part") : "Ask the shop"}</small></span></a>`;
      })
      .join("")}</nav>
    <nav class="panel-makes" aria-label="Shop by make"><h2>Shop by make</h2><div>${makeLinks(Object.keys(makes).slice(0, 6))}</div>
      <a class="btn small ghost" href="/vehicles">Choose your model</a></nav>
  </div></div>`;

const menu =
  () => `<div id="site-menu" class="site-menu" hidden><div class="shell">
    <nav aria-label="Shop"><h2>Shop</h2><a href="/categories">All parts</a><a href="/vehicles">Shop by car</a><a href="/fitment">Fitment help</a></nav>
    <nav aria-label="Orders"><h2>Orders</h2><a href="/track">Track order</a><a href="/account">My account</a><a href="/shipping">Shipping</a><a href="/returns">Returns</a></nav>
    <nav aria-label="About the shop"><h2>The shop</h2><a href="/about">About us</a><a href="/blog">Guides</a><a href="/faq">FAQs</a><a href="/contact">Contact us</a></nav>
    <div class="menu-contact"><a class="btn red" href="${phoneLink}">Call the counter</a><a class="btn ghost" href="${whatsapp()}">WhatsApp</a>
      <address>Near Bijli Ghar, Sabzazar, Lahore</address></div>
  </div></div>`;

const header = () => `<header class="site-header">
  <div class="top-bar"><div class="shell masthead">${logo("top")}${search()}${tools()}</div></div>
  ${directoryNames.length ? pageBar() + partsPanel() : ""}
  ${menu()}
</header>
<div class="scrim" aria-hidden="true"></div>`;

const footer =
  () => `<footer class="site-footer"><div class="shell footer-grid">
    <div class="footer-brand">${logo("end")}<p>Replacement parts for Suzuki, Toyota, Honda and more.</p></div>
    <nav aria-label="Find parts"><h2>Find parts</h2><a href="/catalog">Parts catalog</a><a href="/categories">Categories</a><a href="/vehicles">Shop by vehicle</a><a href="/fitment">Fitment help</a></nav>
    <nav aria-label="Shop support"><h2>Shop support</h2><a href="/track">Track order</a><a href="/faq">FAQs</a><a href="/shipping">Shipping</a><a href="/returns">Returns</a></nav>
    <nav aria-label="Information"><h2>Information</h2><a href="/about">About us</a><a href="/blog">Blog</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms &amp; conditions</a></nav>
    <div><h2>Contact</h2><a href="${phoneLink}">${phoneLabel}</a><a href="${whatsapp()}">WhatsApp</a><address>Near Bijli Ghar, Sabzazar,<br>Multan Road, Lahore</address><a href="/contact">Map and directions</a></div>
  </div></footer>`;

const scripts = ["pages", "customer", "motion", "preview"];
// `<` is written as a code, so text in the shop's data can never end the script.
const json = (value: unknown) =>
  JSON.stringify(value).replaceAll("<", "\\u003c");

export const shopDocument = (page: {
  title: string;
  head: string;
  body: string;
  facts: object[];
  data: object | null;
}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
${page.head}
<meta name="theme-color" content="#0d0e10">
<link rel="icon" href="/store-mark.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/store.css">
${scripts.map((name) => `<link rel="modulepreload" href="/${name}.js">`).join("\n")}
${page.facts.map((fact) => `<script type="application/ld+json">${json(fact)}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#page">Skip to content</a>
${header()}
<aside id="added" class="added" aria-label="Added to cart" hidden></aside>
<main id="page" tabindex="-1">${page.body}</main>
<dialog id="car-dialog" class="car-dialog" aria-label="Choose your car"><form method="dialog"><button class="dialog-close" aria-label="Close">&times;</button></form><div data-car-body></div></dialog>
<p class="sr-only" role="status" data-announce></p>
${footer()}
${page.data ? `<script type="application/json" id="shop-data">${json(page.data)}</script>` : ""}
<script type="module" src="/preview.js"></script>
</body>
</html>`;
