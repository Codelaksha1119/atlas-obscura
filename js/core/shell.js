import { store } from "./store.js";
const PAGES = [["index.html","Home"],["explore.html","Explore"],["destinations.html","Destinations"],["collections.html","Collections"],["expeditions.html","My Expeditions"],["about.html","About"]];
const here = location.pathname.split("/").pop() || "index.html";
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);

function inject() {
  document.body.insertAdjacentHTML("afterbegin", `
  <a class="skip" href="#main">Skip to content</a>
  <header class="nav">
    <a class="wordmark" href="index.html" aria-label="Atlas Obscura, home">ATLAS OBSCURA</a>
    <div class="nav__right">
      <a class="nav__saved" href="expeditions.html" aria-label="Saved destinations">Saved <span data-saved>0</span></a>
      <button class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button>
    </div>
  </header>
  <nav class="menu" id="menu" aria-label="Main">
    <ol>${PAGES.map(([h, n], i) => `<li><a href="${h}" ${h === here ? 'aria-current="page"' : ""}><span>${String(i + 1).padStart(2, "0")}</span>${n}</a></li>`).join("")}</ol>
    <div class="menu__side mono"><span class="muted">An atlas of the unordinary.</span><span class="readout" data-readout>00.0000°N  000.0000°E</span></div>
  </nav>
  <div class="curtain" aria-hidden="true"><span data-curtain-label></span></div>
  <div class="cursor" aria-hidden="true"></div>`);
  const main = $("main") || $("#main"); if (main && !main.id) main.id = "main";
  if (!$(".footer")) document.body.insertAdjacentHTML("beforeend", `
  <footer class="footer">
    <div><h2>The world is <em>stranger</em> than you think.</h2></div>
    <ul>${PAGES.slice(1).map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join("")}</ul>
    <ul class="mono muted"><li>Map data © OpenStreetMap contributors</li><li>Photography via Wikimedia Commons</li></ul>
    <div class="footer__base mono"><span>ATLAS OBSCURA</span><span>An atlas of the unordinary.</span></div>
  </footer>`);
}

function menu() {
  const btn = $(".menu-btn"), m = $("#menu");
  const set = (o) => { m.classList.toggle("is-open", o); btn.setAttribute("aria-expanded", o); btn.textContent = o ? "Close" : "Menu"; document.body.style.overflow = o ? "hidden" : ""; };
  btn.addEventListener("click", () => set(!m.classList.contains("is-open")));
  addEventListener("keydown", (e) => e.key === "Escape" && set(false));
  // live coordinate readout follows the pointer: x -> longitude, y -> latitude
  addEventListener("pointermove", (e) => {
    const lng = (e.clientX / innerWidth) * 360 - 180, lat = 90 - (e.clientY / innerHeight) * 180;
    $("[data-readout]").textContent = `${Math.abs(lat).toFixed(4).padStart(7, "0")}°${lat >= 0 ? "N" : "S"}  ${Math.abs(lng).toFixed(4).padStart(8, "0")}°${lng >= 0 ? "E" : "W"}`;
  });
}

function savedCount() {
  const el = $("[data-saved]"), up = (s) => (el.textContent = s.saved.length);
  up(store.get()); store.subscribe(up);
}

function cursor() {
  const c = $(".cursor"); if (!c || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  addEventListener("pointermove", (e) => (c.style.transform = `translate(${e.clientX - c.offsetWidth / 2}px,${e.clientY - c.offsetHeight / 2}px)`));
  document.addEventListener("pointerover", (e) => c.classList.toggle("is-hover", !!e.target.closest("a,button,[data-cursor]")));
}

function transitions() {
  const cur = $(".curtain"), label = $("[data-curtain-label]");
  const name = (a) => a.dataset.title || a.textContent.trim().replace(/^\d+/, "") || "Atlas";
  if (reduce || !window.gsap) return;
  const park = () => gsap.set(cur, { x: 0, y: 0, yPercent: 100 }); // explicit y:0 stops GSAP absorbing the CSS translate as pixels
  park();
  // entrance after an internal navigation: curtain starts covering, then lifts away
  if (sessionStorage.getItem("atlas:nav")) {
    sessionStorage.removeItem("atlas:nav");
    gsap.set(cur, { x: 0, y: 0, yPercent: 0 });
    gsap.to(cur, { yPercent: -100, duration: .9, ease: "power4.inOut", delay: .1, onComplete: park });
    setTimeout(park, 2500); // failsafe: never leave the curtain covering the page
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); label.textContent = name(a);
    sessionStorage.setItem("atlas:nav", "1");
    gsap.fromTo(cur, { x: 0, y: 0, yPercent: 100 }, { yPercent: 0, duration: .7, ease: "power4.inOut", onComplete: () => (location.href = u.href) });
  });
  addEventListener("pageshow", (e) => e.persisted && park()); // back/forward cache
}

export function initShell() { inject(); menu(); savedCount(); cursor(); transitions(); }
initShell();
