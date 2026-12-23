// What happens in the browser: moving between pages, the cart, the car and the
// search. The pages themselves are drawn by pages.js, here and on the server.
import { checkoutIdentity, loadAccount } from "./customer.js";
import { arrive, calm, fly, restLine } from "./motion.js";
import {
  accountRoutes,
  adderBody,
  applyShopData,
  carHref,
  carIcon,
  carKey,
  carName,
  cartKey,
  catalogUrl,
  categoryHref,
  countIn,
  currentRoute,
  departmentName,
  directoryNames,
  drawPage,
  escapeHtml,
  getCart,
  groupListings,
  items,
  link,
  lowestPrice,
  makeButtons,
  makes,
  matchesSearch,
  modelLabels,
  nearestCar,
  newAddress,
  options,
  orderLines,
  orderTotal,
  pageTitle,
  partsFor,
  picture,
  pkr,
  plural,
  productHref,
  productPhoto,
  productVehicle,
  requestKey,
  returnAnswer,
  savedCar,
  searchTerms,
  searchText,
  stockQuantity,
  stockedFirst,
  tidyPath,
  unitPrice,
  urduNames,
  vehicleNote,
  visit,
  whatsapp,
} from "./pages.js";

export const page = document.querySelector("#page");
const announcer = document.querySelector("[data-announce]");
Object.assign(visit, {
  address: () => location,
  cookie: () => document.cookie,
  read(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
});

// A cookie, so the server can send the right parts for the car straight away.
function saveCar(car) {
  const value = car ? encodeURIComponent(`${car.make}|${car.model ?? ""}`) : "";
  document.cookie = `${carKey}=${value}; path=/; max-age=${car ? 31536000 : 0}; samesite=lax`;
  updateCarButton();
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
  badge.parentElement.setAttribute(
    "aria-label",
    count ? `Cart, ${plural(count, "item")}` : "Cart",
  );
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
// The film plays over its first picture, so the banner is complete before it loads.
const filmIcons = {
  pause: '<path d="M6 4v12M14 4v12"/>',
  play: '<path d="M6 3.5v13l10-6.5z" fill="currentColor"/>',
};
let film = null;
let filmStopped = false;
const filmWatcher = new IntersectionObserver(([entry]) => {
  const video = film.querySelector("video");
  if (!entry.isIntersecting) video?.pause();
  else if (!filmStopped) playFilm();
});
// The film is loaded once and moved into place each time the home page opens.
function mountFilm() {
  const slot = page.querySelector(".hero-film");
  if (!slot || slot === film) return;
  if (film) return slot.replaceWith(film);
  film = slot;
  // People who ask for less motion or less data start the film themselves.
  filmStopped = calm.matches || Boolean(navigator.connection?.saveData);
  film.querySelector(".film-button").hidden = false;
  showFilmButton();
  filmWatcher.observe(film);
}
function playFilm() {
  const video = film.querySelector("video") ?? addVideo();
  video.play().catch(() => {});
}
function addVideo() {
  const small = window.matchMedia("(max-width: 480px)").matches;
  const video = document.createElement("video");
  Object.assign(video, {
    muted: true,
    loop: true,
    playsInline: true,
    disablePictureInPicture: true,
    tabIndex: -1,
  });
  video.setAttribute("aria-hidden", "true");
  const formats = ["webm", "mp4"].map(
    (type) => `/assets/brake-film${small ? "-phone" : ""}.${type}`,
  );
  video.addEventListener("playing", () => film.classList.add("playing"));
  // The names under the film light up as each part is fitted.
  video.addEventListener("timeupdate", () => {
    for (const name of film.querySelectorAll("[data-from]"))
      name.classList.toggle(
        "fitted",
        video.currentTime >= name.dataset.from &&
          video.currentTime < name.dataset.to,
      );
  });
  // If a browser cannot play one format, try the other, then keep the picture.
  video.addEventListener("error", () => {
    const next = formats.shift();
    if (next) {
      video.src = next;
      if (!filmStopped) video.play().catch(() => {});
      return;
    }
    video.remove();
    film.classList.remove("playing");
    film.querySelector(".film-button").hidden = true;
    filmWatcher.disconnect();
  });
  video.src = formats.shift();
  film.querySelector("picture").after(video);
  return video;
}
function showFilmButton() {
  const button = film.querySelector(".film-button");
  button.innerHTML = `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">${filmIcons[filmStopped ? "play" : "pause"]}</svg>`;
  button.setAttribute(
    "aria-label",
    filmStopped ? "Play the film" : "Pause the film",
  );
}
function toggleFilm() {
  filmStopped = !filmStopped;
  if (filmStopped) film.querySelector("video")?.pause();
  else playFilm();
  showFilmButton();
}

const isShopPage = (url) =>
  url.origin === location.origin && !url.pathname.startsWith("/api/");
// Links from before each page had its own address: "/#product?id=acer".
function followOldLink() {
  if (location.pathname !== "/" || !location.hash) return false;
  const address = newAddress(location.hash);
  if (address) history.replaceState(null, "", address);
  return Boolean(address);
}
// A product or category always shows its full name in the address.
function tidyAddress() {
  const path = tidyPath();
  if (path && path !== location.pathname)
    history.replaceState(null, "", path + location.search);
}
const lists = ["catalog", "category", "vehicle"];
const searchForm = document.querySelector(".site-search");
const searchField = searchForm.elements.namedItem("q");
const suggestions = document.querySelector("#suggestions");
export function render() {
  const html = drawPage();
  const draft = document.createElement("template");
  draft.innerHTML = html;
  // The server already sent this page. Only draw it again when it differs.
  if (draft.innerHTML !== page.innerHTML) page.innerHTML = html;
  document.title = pageTitle();
  const [current, query] = currentRoute();
  mountFilm();
  updateCartCount();
  updateCarButton();
  if (document.activeElement !== searchField)
    searchField.value = lists.includes(current) ? query.get("q") || "" : "";
  loadAccount();
  checkoutIdentity();
  for (const entry of document.querySelectorAll(
    ".site-header a:not(.car-button)",
  )) {
    if (isShopPage(entry) && entry.pathname === location.pathname)
      entry.setAttribute("aria-current", "page");
    else entry.removeAttribute("aria-current");
  }
  restLine();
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
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Menu");
  document.documentElement.classList.toggle("menu-open", open);
}
// "All parts" opens every department on hover. A click still goes to the page.
const allParts = document.querySelector(".all-parts");
const partsPanel = document.querySelector("#parts-panel");
const pointerHovers = window.matchMedia(
  "(hover: hover) and (min-width: 1024px)",
);
let panelTimer;
function openParts(open, wait = 0) {
  clearTimeout(panelTimer);
  panelTimer = setTimeout(() => {
    if (partsPanel) partsPanel.hidden = !open;
    allParts?.classList.toggle("open", open);
  }, wait);
}
for (const area of [allParts, partsPanel]) {
  area?.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" && pointerHovers.matches)
      openParts(true, partsPanel.hidden ? 110 : 0);
  });
  area?.addEventListener("pointerleave", () => openParts(false, 220));
}
allParts?.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown") return;
  event.preventDefault();
  partsPanel.hidden = false;
  openParts(true);
  partsPanel.querySelector("a").focus();
});
partsPanel?.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !partsPanel.contains(event.relatedTarget))
    openParts(false);
});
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
  } else if (partsPanel && !partsPanel.hidden) {
    if (partsPanel.contains(document.activeElement)) allParts.focus();
    openParts(false);
  }
});
// "/" jumps to the search box from anywhere on the page.
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey)
    return;
  if (carDialog.open || event.target.matches("input, textarea, select")) return;
  event.preventDefault();
  searchField.focus();
});
document.addEventListener("pointerdown", (event) => {
  if (!searchForm.contains(event.target)) hideSuggestions();
  if (!event.target.closest(".site-header")) openMenu(false);
});

// Results while you type: the part, its car and its price.
function hideSuggestions() {
  suggestions.hidden = true;
  suggestions.innerHTML = "";
}
function showSuggestions() {
  const q = searchField.value.trim();
  const terms = searchTerms(q);
  if (!items.length) return hideSuggestions();
  const car = savedCar();
  if (q.length < 2 || !terms.length) {
    suggestions.innerHTML = `${car ? `<a class="suggest-kind" href="${carHref(car)}"><strong>${escapeHtml(carName(car))}</strong><small>Your car</small></a>` : ""}
      <div class="suggest-start"><strong>Popular</strong>${stockedFirst()
        .filter(countIn)
        .slice(0, 6)
        .map(
          (name) =>
            `<a href="${categoryHref(name)}">${escapeHtml(departmentName(name))}</a>`,
        )
        .join("")}</div>`;
    suggestions.hidden = false;
    return;
  }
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
    fly(button.closest(".card, .cart-line")?.querySelector(".tile img"));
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
  clearSearch() {
    searchField.value = "";
    searchField.focus();
    showSuggestions();
  },
  chooseCar() {
    openMenu(false);
    openParts(false);
    openCarDialog();
  },
  chooseMake(button) {
    openParts(false);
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
  const button = event.target.closest?.(
    "button, a[data-choose-car], a[data-choose-make]",
  );
  if (!button || !open) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const action = Object.keys(clickActions).find((name) =>
    Object.hasOwn(button.dataset, name),
  );
  if (!action) return;
  event.preventDefault();
  clickActions[action](button);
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
  fly(page.querySelector(".stage img"));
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
  if (!open && form.dataset.filter !== "contact-query") return;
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
export function navigate(address, from) {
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
  if (!open || !anchor || event.defaultPrevented || event.button) return;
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
  openParts(false);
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
    if (!returning) arrive(page);
  }
  lastRoute = current;
}

// The catalog comes with the page. Without it, every link loads from the server.
const sent = document.querySelector("#shop-data");
const open = Boolean(sent);
if (open) {
  applyShopData(JSON.parse(sent.textContent));
  followOldLink();
  tidyAddress();
  const { make, model } = page.querySelector("[data-finder]")?.elements ?? {};
  const early = make?.value && [make.value, model.value];
  render();
  // Keep a car that was picked before this script was ready.
  if (early) {
    const finder = page.querySelector("[data-finder]");
    finder.elements.make.value = early[0];
    finder.elements.make.dispatchEvent(new Event("change", { bubbles: true }));
    finder.elements.model.value = early[1];
  }
  arrive(page, true);
} else if (accountRoutes.includes(currentRoute()[0])) loadAccount();
lastRoute = currentRoute()[0];
