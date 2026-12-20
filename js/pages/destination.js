import "../core/shell.js";
import { load, byId, fmtCoord, random } from "../core/data.js";
import { hydrate, gallery, leadMeta } from "../core/images.js";
import { card, esc, initSaves } from "../components/cards.js";
import { initReveal, magnetic } from "../core/reveal.js";
const $ = (s, r = document) => r.querySelector(s);
const main = $("#main"), db = await load(), id = new URLSearchParams(location.search).get("id") || "", d = byId(db, id);
const km = (a, b) => { const r = Math.PI / 180, x = (b.lat - a.lat) * r, y = (b.lng - a.lng) * r, h = Math.sin(x / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(y / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h))); };
const saveBtn = (d) => `<button class="btn save save--text" type="button" data-id="${d.id}" aria-pressed="false" aria-label="Save ${esc(d.name)} to My Expeditions"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span class="save__t"></span></button>`;

if (!d) {
  document.title = "Uncharted territory | Atlas Obscura";
  const r = random(db);
  main.innerHTML = `<section class="lost wrap"><div class="gridlines"></div><p class="coord">Coordinates unknown</p><h1>Uncharted <em>territory.</em></h1>
  <p class="muted">${id ? `No destination matches “${esc(id)}”.` : "No destination was selected."} Try one of these instead.</p>
  <div class="lost__a"><a class="btn" href="destinations.html" data-title="Destinations">Browse destinations</a><a class="btn" href="explore.html" data-title="Explore">Open the map</a><a class="btn" href="destination.html?id=${r.id}" data-title="${esc(r.name)}">Take me to ${esc(r.name)}</a></div></section>`;
  initReveal(); initSaves();
} else {
  document.title = `${d.name}, ${d.country} | Atlas Obscura`;
  document.querySelector('meta[name=description]').content = d.tagline + " " + d.intro.slice(0, 120);
  const col = db.collections.find((c) => c.id === d.collection);
  const rel = db.destinations.filter((x) => x.id !== d.id).map((x) => ({ x, km: km(d.coordinates, x.coordinates) })).sort((a, b) => a.km - b.km).slice(0, 3);
  main.innerHTML = `
  <section class="dhero" aria-label="${esc(d.name)}"><div class="img" data-id="${d.id}" data-w="1920" data-parallax data-coord="${fmtCoord(d.coordinates)}"><img alt="${esc(d.name)}, ${esc(d.country)}"></div><div class="dhero__scrim"></div><div class="gridlines"></div>
   <div class="wrap dhero__in"><p class="coord">${fmtCoord(d.coordinates)}</p><h1 data-split>${esc(d.name)}</h1><p class="mono">${esc(d.country)} · ${esc(d.continent)}</p>
   <p class="tag big">${esc(d.tagline)}</p><div class="dhero__act">${saveBtn(d)}<a class="btn" href="explore.html?id=${d.id}" data-title="Explore">View on the map</a></div></div></section>
  <section class="wrap dbody grid12">
   <aside class="rail" aria-label="Essential facts"><dl class="mono">
    <div><dt>Coordinates</dt><dd>${fmtCoord(d.coordinates)}</dd></div><div><dt>Country</dt><dd>${esc(d.country)}</dd></div><div><dt>Continent</dt><dd>${esc(d.continent)}</dd></div>
    <div><dt>Categories</dt><dd>${d.categories.map((c) => `<a href="destinations.html?cat=${encodeURIComponent(c)}" data-title="${esc(c)}">${esc(c)}</a>`).join(", ")}</dd></div>
    ${col ? `<div><dt>Collection</dt><dd><a href="collections.html#${col.id}" data-title="Collections">${esc(col.name)}</a></dd></div>` : ""}</dl></aside>
   <article class="prose"><p class="lead">${esc(d.intro)}</p><h2>History</h2><p>${esc(d.history)}</p><h2>Facts</h2><ul class="facts">${d.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></article></section>
  <section class="wrap dsec" id="gal" hidden><h2>Gallery</h2><div class="strip" id="strip"></div><p class="credit mono" id="credit"></p></section>
  <section class="wrap dsec" aria-labelledby="loc-h"><h2 id="loc-h">Location</h2><div id="dmap" class="atlas-map" role="region" aria-label="Map of ${esc(d.name)}"></div></section>
  <section class="wrap dsec" aria-labelledby="rel-h"><h2 id="rel-h">Related discoveries</h2><div class="rel">${rel.map(({ x, km: k }) => `<div>${card(x, { ar: "4/5" })}<p class="mono muted">About ${k.toLocaleString("en")} km away</p></div>`).join("")}</div></section>`;

  const L = window.L;
  if (L) {
    const map = L.map("dmap", { center: [d.coordinates.lat, d.coordinates.lng], zoom: 5, minZoom: 2, scrollWheelZoom: false, zoomControl: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.marker([d.coordinates.lat, d.coordinates.lng], { title: d.name, alt: d.name, icon: L.divIcon({ className: "", html: '<span class="xpin is-sel"></span>', iconSize: [18, 18] }) }).addTo(map).bindTooltip(d.name, { permanent: true, direction: "top", offset: [0, -14], className: "xtip" });
    map.on("click focus", () => map.scrollWheelZoom.enable()); map.on("mouseout", () => map.scrollWheelZoom.disable());
  } else $("#dmap").innerHTML = '<p class="mono muted" style="padding:2rem">The map could not load. Check your connection.</p>';

  initSaves(); hydrate(db); initReveal(); magnetic();
  // gallery + lightbox (images come from the same Wikipedia article)
  gallery(d).then(async (items) => {
    const lead = await leadMeta(db, d.id); if (!items.length) return;
    $("#gal").hidden = false;
    $("#strip").innerHTML = items.map((g, i) => `<button type="button" data-i="${i}" aria-label="Open photo: ${esc(g.name)}"><img src="${g.small}" alt="${esc(g.name)}" loading="lazy"></button>`).join("");
    $("#credit").innerHTML = `Photos via <a href="${items[0].page.split("/wiki/")[0]}" rel="noopener">Wikimedia Commons</a>${lead.page ? `, from the <a href="${lead.page}" rel="noopener">Wikipedia article</a>` : ""}. Open a photo for its file page.`;
    const lb = $("#lb"), im = $("img", lb), cap = $("figcaption", lb); let i = 0;
    const show = (n) => { i = (n + items.length) % items.length; const g = items[i]; im.src = g.big; im.onerror = () => { im.onerror = null; im.src = g.small; }; im.alt = g.name; cap.innerHTML = `${esc(g.name)} · <a href="${g.page}" rel="noopener" style="border-bottom:1px solid">File page</a> · ${i + 1} / ${items.length}`; };
    $("#strip").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { show(+b.dataset.i); lb.showModal?.(); } });
    lb.addEventListener("click", (e) => { const a = e.target.closest("[data-a]")?.dataset.a; a === "x" || e.target === lb ? lb.close() : a === "n" ? show(i + 1) : a === "p" && show(i - 1); });
    lb.addEventListener("keydown", (e) => e.key === "ArrowRight" ? show(i + 1) : e.key === "ArrowLeft" && show(i - 1));
  });
}
