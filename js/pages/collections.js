import "../core/shell.js";
import { load, byId } from "../core/data.js";
import { hydrate } from "../core/images.js";
import { card, initSaves, syncSaves, esc } from "../components/cards.js";
import { initReveal } from "../core/reveal.js";
import { store } from "../core/store.js";
const $ = (s) => document.querySelector(s);
const db = await load(), n = db.collections.length, D = db.destinations;
const curated = db.collections.map((c) => ({ ...c, items: D.filter((d) => d.collection === c.id) }));
const mine = () => store.get().collections.map((c) => ({ id: "my-" + c.id, name: c.name, blurb: c.description || "A collection of your own.", items: c.items.map((i) => byId(db, i)).filter(Boolean), mine: true }));
const cover = (c, i) => { const f = c.items[0]; return `<a class="cv ${c.mine ? "cv--mine" : ""}" href="#${c.id}" data-i="${i}" aria-label="View collection: ${esc(c.name)}">
  <div class="img" ${f ? `data-id="${f.id}" data-w="1024" data-coord="${esc(c.name)}"` : `data-coord="${esc(c.name)}"`}><img alt="">${f ? "" : '<span class="cv__empty mono">Empty so far</span>'}</div>
  <div class="cv__m"><p class="mono">${c.mine ? "Yours" : `Collection ${i + 1} of ${n}`}</p><h3>${esc(c.name)}</h3><p class="cv__b">${esc(c.blurb)}</p>
  <p class="mono cv__c">${c.items.length} ${c.items.length === 1 ? "destination" : "destinations"}${c.items.length ? ": " + esc(c.items.slice(0, 3).map((d) => d.name).join(", ")) + (c.items.length > 3 ? "…" : "") : ""}</p><span class="mono ulink">View collection</span></div></a>`; };
const section = (c, i, tot) => `<section class="col" id="${c.id}" data-theme="${c.mine ? "mine" : c.id}" aria-labelledby="h-${c.id}"><div class="gridlines"></div>
  <div class="col__head wrap"><p class="mono">${c.mine ? "Your collection" : `Collection ${i + 1} of ${tot}`}</p><h2 id="h-${c.id}" data-split>${esc(c.name)}</h2><p class="blurb">${esc(c.blurb)}</p></div>
  <div class="col__items">${c.items.length ? c.items.map((d) => card(d, { w: 1024, ar: "var(--car)" })).join("") : '<p class="muted wrap">No destinations in this collection yet. <a class="ulink" href="expeditions.html#collections">Add some from My Expeditions</a>.</p>'}</div></section>`;

$("#cols").innerHTML = curated.map((c, i) => section(c, i, n)).join("") + '<div id="mine"></div>';
function renderMine() {
  const m = mine(), all = [...curated, ...m];
  $("#covers-grid").innerHTML = all.map(cover).join("");
  $("#qnav").innerHTML = all.map((c) => `<a class="chip" href="#${c.id}">${esc(c.name)}</a>`).join("");
  $("#mine").innerHTML = m.length ? m.map((c, i) => section(c, i, m.length)).join("") : `<section class="col" data-theme="mine" id="my-empty"><div class="col__head wrap"><p class="mono">Your collections</p><h2>Make one of your own.</h2><p class="blurb">Collections you create in My Expeditions appear here.</p></div><div class="wrap"><a class="btn" href="expeditions.html#collections" data-title="My Expeditions">Create a collection</a></div></section>`;
  hydrate(db); syncSaves();
}
store.subscribe(renderMine); renderMine(); initSaves(); initReveal();
const go = () => location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
setTimeout(go, 60); addEventListener("hashchange", go);
