import "../core/shell.js";
import { load, byId, fmtCoord, random } from "../core/data.js";
import { hydrate } from "../core/images.js";
import { card, initSaves, esc } from "../components/cards.js";
import { initCompass } from "../components/compass.js";
import { initReveal, counter, magnetic } from "../core/reveal.js";
import { store } from "../core/store.js";
const $ = (s, r = document) => r.querySelector(s);
const db = await load(), D = db.destinations;

$("[data-hero-coord]").textContent = `Salar de Uyuni  ${fmtCoord(byId(db, "salar-de-uyuni").coordinates)}`;
$("[data-socotra-coord]").textContent = fmtCoord(byId(db, "socotra").coordinates);
initCompass($("#compass"));

// stats
const stats = { places: D.length, countries: new Set(D.map((d) => d.country)).size, continents: new Set(D.map((d) => d.continent)).size };
document.querySelectorAll("[data-count]").forEach((el) => counter(el, stats[el.dataset.count]));

// featured: asymmetric composition
const layout = [["socotra", "5/6", 1280], ["derinkuyu", "3/4", 1024], ["son-doong", "16/10", 1280]];
$("#feat").innerHTML = layout.map(([id, ar, w]) => card(byId(db, id), { ar, w })).join("");

// categories with image peek
const cats = {}; D.forEach((d) => d.categories.forEach((c) => (cats[c] ||= []).push(d)));
const names = Object.keys(cats).sort();
$("#cats").innerHTML = names.map((c) => `<li><a href="destinations.html?cat=${encodeURIComponent(c)}" data-cat="${esc(c)}" data-title="${esc(c)}"><span>${esc(c)}</span><span class="mono">${cats[c].length}</span></a></li>`).join("");
$("#peek").innerHTML = names.map((c) => `<div class="img" data-id="${cats[c][0].id}" data-w="640" data-cat="${esc(c)}" data-coord="${esc(c)}"><img alt=""></div>`).join("");
const peeks = [...document.querySelectorAll("#peek .img")];
const show = (c) => peeks.forEach((p) => p.classList.toggle("is-on", p.dataset.cat === c));
$("#cats").addEventListener("pointerover", (e) => { const a = e.target.closest("a"); a && show(a.dataset.cat); });
$("#cats").addEventListener("focusin", (e) => show(e.target.dataset.cat));
show(names[0]);

// preview map
const sel = $("#sel");
const pick = (d) => (sel.innerHTML = `<p class="sel__n">${esc(d.name)}</p><p class="mono">${esc(d.country)}</p><p class="coord">${fmtCoord(d.coordinates)}</p><a class="mono ulink" href="destination.html?id=${d.id}" data-title="${esc(d.name)}">Read the file</a>`);
pick(D[0]);
if (window.L) {
  const map = L.map("pmap", { center: [20, 30], zoom: 2, minZoom: 2, scrollWheelZoom: false, worldCopyJump: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  D.forEach((d) => L.marker([d.coordinates.lat, d.coordinates.lng], { title: d.name, icon: L.divIcon({ className: "", html: '<span class="pin"></span>', iconSize: [14, 14] }) }).addTo(map).on("click", () => { pick(d); map.flyTo([d.coordinates.lat, d.coordinates.lng], 4, { duration: 1.2 }); }));
} else $("#pmap").innerHTML = '<p class="mono muted" style="padding:2rem">Map could not load. Check your connection.</p>';

// random discovery
const rnd = $("#rnd"), out = $("#rout"); let busy = false, last;
rnd.addEventListener("click", () => {
  if (busy) return; busy = true; const n = out.querySelector(".rnd__name"), m = out.querySelector(".mono"); let i = 0;
  const end = random(db, last); last = end.id;
  const t = setInterval(() => { n.textContent = D[i++ % D.length].name; m.textContent = ""; if (i > 12) { clearInterval(t); n.innerHTML = `<a href="destination.html?id=${end.id}" data-title="${esc(end.name)}">${esc(end.name)}</a>`; m.textContent = `${end.country}  ${fmtCoord(end.coordinates)}`; busy = false; } }, 70);
});

// newsletter (Netlify Forms)
const f = $("#news"), msg = $("#nmsg"), em = $("#email");
f.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) { em.setAttribute("aria-invalid", "true"); msg.textContent = "Enter an email address like name@example.com."; return em.focus(); }
  em.removeAttribute("aria-invalid"); msg.textContent = "Sending…";
  try { const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(f)).toString() }); if (!r.ok) throw 0; msg.textContent = "You're subscribed."; f.reset(); }
  catch { msg.textContent = "Couldn't subscribe. Try again in a moment."; }
});

initSaves(); await hydrate(db); initReveal(); magnetic();

// horizontal story
if (window.gsap && window.ScrollTrigger) {
  const track = $("#track"), sec = $("#story");
  gsap.matchMedia().add("(min-width:900px) and (prefers-reduced-motion:no-preference)", () => {
    sec.classList.add("is-pinned");
    gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: "none", scrollTrigger: { trigger: sec, pin: true, scrub: 1, end: () => "+=" + (track.scrollWidth - innerWidth), invalidateOnRefresh: true } });
    return () => sec.classList.remove("is-pinned");
  });
}
