import "../core/shell.js";
import { load, byId, fmtCoord } from "../core/data.js";
import { hydrate } from "../core/images.js";
import { esc } from "../components/cards.js";
import { initReveal, counter, magnetic } from "../core/reveal.js";
const db = await load(), D = db.destinations, $ = (s) => document.querySelector(s);
const NOTE = { "Unreal": "Places that look retouched, and are not.", "Landscapes": "Terrain shaped by water, ice, fire and time.", "Underground": "Caves, tunnels and cities below the surface.", "Human Creations": "Work made by hand at improbable scale.", "Forgotten": "Places left behind and slowly reclaimed.", "Nature's Mysteries": "Phenomena that still prompt questions.", "Isolated": "Remote by distance, climate or design." };
$("[data-coord-line]").textContent = `Deadvlei  ${fmtCoord(byId(db, "deadvlei").coordinates)}`;
const stats = { places: D.length, countries: new Set(D.map((d) => d.country)).size, continents: new Set(D.map((d) => d.continent)).size, collections: db.collections.length };
document.querySelectorAll("[data-count]").forEach((el) => counter(el, stats[el.dataset.count]));
const cats = {}; D.forEach((d) => d.categories.forEach((c) => (cats[c] ||= []).push(d)));
const names = Object.keys(cats).sort((a, b) => cats[b].length - cats[a].length);
$("#acats").innerHTML = names.map((c, i) => { const f = cats[c][0]; return `<a class="ac ac${i % 5}" href="destinations.html?cat=${encodeURIComponent(c)}" data-title="${esc(c)}" aria-label="${esc(c)}: ${cats[c].length} destinations">
  <div class="img" data-id="${f.id}" data-w="1024" data-reveal data-coord="${esc(c)}"><img alt=""></div><div class="ac__m"><h3>${esc(c)}</h3><p class="mono">${cats[c].length} ${cats[c].length === 1 ? "place" : "places"}</p><p>${esc(NOTE[c] || "")}</p></div></a>`; }).join("");
await hydrate(db); initReveal(); magnetic();
