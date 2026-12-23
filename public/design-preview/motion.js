// Everything that moves. The shop works the same without this file: pages are
// complete before it runs, and it stays still for people who ask for less motion.
export const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const header = document.querySelector(".site-header");
const hovers = window.matchMedia("(hover: hover)");

// Sections below the screen rise into place as they come into view.
const risers = [
  ".section-head",
  ".category-tile",
  ".card",
  ".promo",
  ".guide",
  ".guide-list > a",
  ".story > *",
  ".vehicle-card",
  ".visit-grid > div",
  ".list-grid > div",
  ".make-strip a",
  ".ask-bar",
  ".buying-guide",
  ".band h2.narrow",
].join();
const watcher = new IntersectionObserver(
  (entries) => {
    const seen = entries.filter((entry) => entry.isIntersecting);
    seen.sort(
      (a, b) =>
        a.boundingClientRect.top - b.boundingClientRect.top ||
        a.boundingClientRect.left - b.boundingClientRect.left,
    );
    seen.forEach(({ target }, index) => {
      watcher.unobserve(target);
      const wait = Math.min(index, 8) * 55;
      target.style.setProperty("--wait", wait + "ms");
      target.classList.add("risen");
      setTimeout(() => {
        target.classList.remove("rise", "risen");
        target.style.removeProperty("--wait");
      }, wait + 900);
    });
  },
  { rootMargin: "0px 0px -7% 0px" },
);
// The mechanic's list writes itself, right to left, the first time it is seen.
const writer = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return;
    writer.disconnect();
    entry.target.classList.replace("to-write", "writing");
  },
  { threshold: 0.35 },
);
export function arrive(page, first = false) {
  if (calm.matches) return;
  watcher.disconnect();
  const parts = [...page.querySelectorAll(risers)].filter(
    // On the first load, what is already on the screen stays as it is.
    (part) => !first || part.getBoundingClientRect().top > innerHeight,
  );
  for (const part of parts) {
    part.classList.add("rise");
    watcher.observe(part);
  }
  const note = page.querySelector(".note");
  if (note && note.getBoundingClientRect().top > innerHeight) {
    note.classList.add("to-write");
    writer.observe(note);
  }
}

// The part you add travels to the cart.
export function fly(image) {
  const cart = document.querySelector(".cart-link");
  const land = () =>
    cart.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], {
      duration: 380,
      easing: "ease-out",
    });
  if (calm.matches || !image?.animate) return;
  header.classList.remove("tucked");
  const from = image.getBoundingClientRect();
  const to = cart.getBoundingClientRect();
  const size = Math.min(from.width, from.height, 220);
  const copy = document.createElement("div");
  copy.className = "flying";
  copy.append(image.cloneNode());
  copy.style.cssText = `left:${from.left + (from.width - size) / 2}px;top:${from.top + (from.height - size) / 2}px;width:${size}px;height:${size}px`;
  document.body.append(copy);
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = Math.max(to.top, 20) + 20 - (from.top + from.height / 2);
  const trip = copy.animate(
    [
      { transform: "none", opacity: 1 },
      {
        transform: `translate(${x * 0.45}px, ${y * 0.75 - 40}px) scale(0.62)`,
        opacity: 1,
        offset: 0.55,
      },
      { transform: `translate(${x}px, ${y}px) scale(0.1)`, opacity: 0.5 },
    ],
    { duration: 640, easing: "cubic-bezier(0.45, 0.05, 0.3, 1)" },
  );
  trip.finished.then(land, () => {}).finally(() => copy.remove());
}

// The studio light on a steel tile follows the pointer, and the tile leans to it.
let lit = null;
document.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || calm.matches || !hovers.matches) return;
  const tile =
    event.target.closest?.(".tile") ??
    event.target
      .closest?.(".card, .category-tile, .guide, .promo")
      ?.querySelector(".tile");
  if (lit && lit !== tile) dim(lit);
  lit = tile ?? null;
  if (!tile) return;
  const box = tile.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  const y = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
  const lean = tile.matches(".stage") || box.width > 700 ? 0 : 5;
  tile.style.setProperty("--lx", x * 100 + "%");
  tile.style.setProperty("--ly", y * 100 + "%");
  tile.style.setProperty("--ty", (x - 0.5) * lean + "deg");
  tile.style.setProperty("--tx", (0.5 - y) * lean + "deg");
});
function dim(tile) {
  for (const name of ["--lx", "--ly", "--tx", "--ty"])
    tile.style.removeProperty(name);
}
document.documentElement.addEventListener("pointerleave", () => {
  if (lit) dim(lit);
  lit = null;
});

// One red line slides under the link you point at, then rests under the page
// you are on.
const line = header.querySelector(".nav-line");
const bar = line?.parentElement;
function underline(link) {
  line?.classList.toggle("on", Boolean(link?.offsetWidth));
  if (!link?.offsetWidth) return;
  line.style.width = link.offsetWidth - 28 + "px";
  line.style.translate = link.offsetLeft + 14 + "px";
}
export const restLine = () => underline(bar?.querySelector("[aria-current]"));
bar?.addEventListener("pointerover", (event) => {
  const link = event.target.closest("a");
  if (link) underline(link);
});
bar?.addEventListener("pointerleave", restLine);
addEventListener("resize", restLine);
document.fonts?.ready.then(restLine);

// Reading down hides the extra row; the first move up brings it back.
let last = scrollY;
let turn = scrollY;
let down = false;
document.addEventListener(
  "scroll",
  () => {
    const now = Math.max(0, scrollY);
    if (now > last !== down) {
      down = now > last;
      turn = last;
    }
    last = now;
    header.classList.toggle("scrolled", now > 8);
    if (now < 160) header.classList.remove("tucked");
    else if (
      Math.abs(now - turn) > 24 &&
      !header.matches(":focus-within, .menu-open *")
    )
      header.classList.toggle("tucked", down);
  },
  { passive: true },
);
