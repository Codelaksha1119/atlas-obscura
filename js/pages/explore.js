import "../core/shell.js";
import { load, fmtCoord } from "../core/data.js";
import { hydrate } from "../core/images.js";
import { esc, initSaves, syncSaves } from "../components/cards.js";
const $ = (s, r = document) => r.querySelector(s);
const db = await load(), D = db.destinations, L = window.L;
const conts = [...new Set(D.map((d) => d.continent))].sort(), cats = [...new Set(D.flatMap((d) => d.categories))].sort();
const P = new URLSearchParams(location.search);
const S = { q: P.get("q") || "", cont: conts.includes(P.get("continent")) ? P.get("continent") : "All", cat: cats.includes(P.get("cat")) ? P.get("cat") : "All" };
const side = $("#side"), panel = $("#panel"), HOME = [22, 15];
let sel = null, list = D;
const chip = (g, v) => `<button class="chip" type="button" data-g="${g}" data-v="${esc(v)}" aria-pressed="false">${esc(v)}</button>`;
$("#fc").innerHTML = ["All", ...conts].map((v) => chip("cont", v)).join("");
$("#fg").innerHTML = ["All", ...cats].map((v) => chip("cat", v)).join("");
$("#q").value = S.q;

// map
const markers = new Map();
let map;
if (L) {
  map = L.map("xmap", { center: HOME, zoom: 2, minZoom: 2, maxBounds: [[-85, -190], [85, 190]], maxBoundsViscosity: .9, zoomControl: false, worldCopyJump: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  L.control.zoom({ position: "bottomright" }).addTo(map); L.control.scale({ position: "bottomright", imperial: false }).addTo(map);
  new (L.Control.extend({ options: { position: "topright" }, onAdd() { const b = L.DomUtil.create("button", "xreset"); b.type = "button"; b.textContent = "Reset view"; L.DomEvent.disableClickPropagation(b); b.onclick = () => { select(null); map.flyTo(HOME, 2); }; return b; } }))().addTo(map);
  D.forEach((d) => markers.set(d.id, L.marker([d.coordinates.lat, d.coordinates.lng], { title: d.name, alt: d.name, icon: L.divIcon({ className: "", html: '<span class="xpin"></span>', iconSize: [18, 18] }) })
    .bindTooltip(d.name, { direction: "top", offset: [0, -12], className: "xtip" }).on("click", () => select(d))));
  map.on("mousemove", (e) => { const { lat, lng } = e.latlng; $("#readout").textContent = `${Math.abs(lat).toFixed(4).padStart(7, "0")}°${lat >= 0 ? "N" : "S"}  ${Math.abs(lng % 360).toFixed(4).padStart(8, "0")}°${lng >= 0 ? "E" : "W"}`; });
} else $("#xmap").innerHTML = '<p class="mono muted" style="padding:2rem">The map could not load. The list still works.</p>';

const markSel = () => markers.forEach((m, id) => m.getElement()?.firstChild?.classList.toggle("is-sel", sel?.id === id));

function renderPanel() {
  if (!sel) { panel.innerHTML = `<button class="panel__close mono" type="button" data-close>Close</button><p class="mono muted">Preview</p><p class="big">Select a marker or a place from the list.</p><p class="mono muted">${D.length} places charted</p>`; return; }
  const d = sel;
  panel.innerHTML = `<button class="panel__close mono" type="button" data-close>Close</button>
  <div class="img" data-id="${d.id}" data-w="1024" data-coord="${fmtCoord(d.coordinates)}"><img alt="${esc(d.name)}, ${esc(d.country)}"></div>
  <p class="coord">${fmtCoord(d.coordinates)}</p><h2>${esc(d.name)}</h2><p class="mono muted">${esc(d.country)} · ${esc(d.continent)}</p>
  <p class="tag">${esc(d.tagline)}</p><p>${esc(d.intro)}</p><ul class="pcats">${d.categories.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
  <div class="panel__act"><a class="btn" href="destination.html?id=${d.id}" data-title="${esc(d.name)}">Explore destination</a>
  <button class="btn save save--text" type="button" data-id="${d.id}" aria-pressed="false" aria-label="Save ${esc(d.name)} to My Expeditions"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span class="save__t"></span></button></div>`;
  syncSaves(panel); hydrate(db, panel);
}

function select(d, fly = true) {
  sel = d; markSel(); renderPanel();
  document.querySelectorAll(".res").forEach((r) => r.setAttribute("aria-pressed", r.dataset.id === d?.id));
  panel.classList.toggle("is-open", !!d); side.classList.remove("is-open"); $("#fab").setAttribute("aria-expanded", "false");
  panel.scrollTop = 0;
  history.replaceState(null, "", d ? `?id=${d.id}` : location.pathname);
  if (d && map && fly) map.flyTo([d.coordinates.lat, d.coordinates.lng], Math.max(map.getZoom(), 5), { duration: 1.4 });
}

function filter(fit = true) {
  const n = S.q.trim().toLowerCase();
  list = D.filter((d) => (S.cont === "All" || d.continent === S.cont) && (S.cat === "All" || d.categories.includes(S.cat)) && (!n || [d.name, d.country, d.continent, ...d.categories].join(" ").toLowerCase().includes(n)));
  const ids = new Set(list.map((d) => d.id));
  markers.forEach((m, id) => (ids.has(id) ? m.addTo(map) : m.remove()));
  document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", S[c.dataset.g] === c.dataset.v));
  $("#count").textContent = `${list.length} of ${D.length} places`;
  $("#res").innerHTML = list.length ? list.map((d) => `<button class="res" type="button" data-id="${d.id}" aria-pressed="${sel?.id === d.id}"><span>${esc(d.name)}</span><span class="mono">${esc(d.country)}</span></button>`).join("") : '<p class="res-empty">No place matches. Clear a filter to see more.</p>';
  if (sel && !ids.has(sel.id)) select(null);
  markSel();
  if (fit && map && list.length > 1) map.flyToBounds(L.latLngBounds(list.map((d) => [d.coordinates.lat, d.coordinates.lng])), { padding: [70, 70], maxZoom: 5, duration: 1 });
  else if (fit && list.length === 1) select(list[0]);
}

side.addEventListener("click", (e) => {
  const c = e.target.closest(".chip"), r = e.target.closest(".res");
  if (c) { S[c.dataset.g] = c.dataset.v; filter(); }
  if (r) select(D.find((d) => d.id === r.dataset.id));
});
let t; $("#q").addEventListener("input", (e) => { clearTimeout(t); t = setTimeout(() => { S.q = e.target.value; filter(); }, 180); });
$("#reset").addEventListener("click", () => { Object.assign(S, { q: "", cont: "All", cat: "All" }); $("#q").value = ""; filter(); if (map) map.flyTo(HOME, 2); });
$("#fab").addEventListener("click", () => { const o = side.classList.toggle("is-open"); $("#fab").setAttribute("aria-expanded", o); if (o) panel.classList.remove("is-open"); });
panel.addEventListener("click", (e) => e.target.closest("[data-close]") && select(null));
addEventListener("keydown", (e) => e.key === "Escape" && sel && select(null));

filter(false); renderPanel(); initSaves();
const start = D.find((d) => d.id === P.get("id"));
start ? select(start) : (S.cont !== "All" || S.cat !== "All" || S.q) && filter();
