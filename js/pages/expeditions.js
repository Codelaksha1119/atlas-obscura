import "../core/shell.js";
import { load, byId, fmtCoord } from "../core/data.js";
import { hydrate } from "../core/images.js";
import { esc } from "../components/cards.js";
import { initCompass } from "../components/compass.js";
import { initReveal, counter, magnetic } from "../core/reveal.js";
import { store } from "../core/store.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const db = await load(), D = db.destinations, reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const GRAT = '<svg class="grat" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".6"><circle cx="100" cy="100" r="90"/><ellipse cx="100" cy="100" rx="90" ry="30"/><ellipse cx="100" cy="100" rx="30" ry="90"/><ellipse cx="100" cy="100" rx="60" ry="90"/><path d="M10 100h180M100 10v180M18 60h164M18 140h164"/></svg>';
const fmtDate = (v) => (v ? new Date(v + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Date to be decided");
const say = (t) => ($("#live").textContent = t);
const links = (empty) => `<div class="empty__a">${empty}</div>`;

/* dialogs */
const openDlg = (d) => { d.classList.remove("is-closing"); d.showModal ? d.showModal() : d.setAttribute("open", ""); };
const closeDlg = (d) => { if (reduce) return d.close(); d.classList.add("is-closing"); setTimeout(() => { d.close(); d.classList.remove("is-closing"); }, 220); };
$$("dialog").forEach((d) => {
  d.addEventListener("click", (e) => (e.target === d || e.target.closest("[data-close]")) && closeDlg(d));
  d.addEventListener("cancel", (e) => { e.preventDefault(); closeDlg(d); });
});
const twoStep = (btn, label, fn) => { if (btn.dataset.armed) return fn(); btn.dataset.armed = 1; const t = btn.textContent; btn.textContent = label; setTimeout(() => { delete btn.dataset.armed; btn.textContent = t; }, 3500); };

/* render */
let first = true;
function render() {
  const s = store.get(), saved = s.saved.map((id) => byId(db, id)).filter(Boolean);
  const cols = s.collections, exps = [...s.expeditions].sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
  const stat = { saved: saved.length, expeditions: exps.length, collections: cols.length };
  $$("[data-stat]").forEach((el) => (first ? counter(el, stat[el.dataset.stat]) : (el.textContent = stat[el.dataset.stat])));
  const last = saved[saved.length - 1];
  $("#xcoord").textContent = last ? `Latest: ${last.name}  ${fmtCoord(last.coordinates)}` : "No coordinates charted yet";

  $("#saved-grid").innerHTML = saved.length ? `<div class="sgrid">${saved.map((d) => `<article class="sv" data-id="${d.id}">
    <a href="destination.html?id=${d.id}" data-title="${esc(d.name)}"><div class="img" data-id="${d.id}" data-w="1024" data-coord="${fmtCoord(d.coordinates)}"><img alt="${esc(d.name)}, ${esc(d.country)}"></div></a>
    <h3>${esc(d.name)}</h3><p class="mono">${esc(d.country)} · ${fmtCoord(d.coordinates)}</p><p class="tag">${esc(d.tagline)}</p>
    <div class="sv__act"><a class="btn" href="destination.html?id=${d.id}" data-title="${esc(d.name)}">View destination</a><button class="btn" type="button" data-remove="${d.id}" aria-label="Remove ${esc(d.name)} from saved">Remove</button>
    ${cols.length ? `<select data-add="${d.id}" aria-label="Add ${esc(d.name)} to a collection"><option value="">Add to collection</option>${cols.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select>` : ""}</div></article>`).join("")}</div>`
    : `<div class="empty">${GRAT}<p class="big">No discoveries yet.</p><p class="muted">Save a destination and it lands here with its coordinates.</p>${links('<a class="btn" href="explore.html" data-title="Explore">Explore the map</a><a class="btn" href="destinations.html" data-title="Destinations">Browse destinations</a><a class="btn" href="collections.html" data-title="Collections">See collections</a>')}</div>`;

  $("#col-grid").innerHTML = cols.length ? `<div class="cgrid">${cols.map((c) => { const it = c.items.map((id) => byId(db, id)).filter(Boolean), cov = it.slice(0, 3);
    return `<article class="cc" data-id="${c.id}"><div class="cc__cover n${cov.length}">${cov.length ? cov.map((d) => `<div class="img" data-id="${d.id}" data-w="640" data-coord="${esc(d.name)}"><img alt=""></div>`).join("") : `${GRAT}<span aria-hidden="true">${esc(c.name.trim()[0] || "A").toUpperCase()}</span>`}</div>
    <h3>${esc(c.name)}</h3>${c.description ? `<p class="desc">${esc(c.description)}</p>` : ""}<p class="mono">${it.length} ${it.length === 1 ? "destination" : "destinations"}</p>
    <div class="cc__act"><a class="btn" href="collections.html#my-${c.id}" data-title="${esc(c.name)}">View collection</a><button class="btn" type="button" data-edit-col="${c.id}">Edit</button></div></article>`; }).join("")}</div>`
    : `<div class="empty">${GRAT}<p class="big">Nothing collected.</p><p class="muted">Group saved places into collections with names and notes of your own.</p>${links('<button class="btn" type="button" data-new-col>Create a collection</button><a class="btn" href="collections.html" data-title="Collections">Curated collections</a>')}</div>`;

  $("#exp-list").innerHTML = exps.length ? `<ol class="tl">${exps.map((x) => { const st = (x.stops || []).map((id) => byId(db, id)).filter(Boolean);
    return `<li class="xp" data-id="${x.id}"><time class="xp__date mono" ${x.date ? `datetime="${x.date}"` : ""}>${fmtDate(x.date)}</time><details><summary><span class="xp__t">${esc(x.title)}</span><span class="mono muted">${st.length} ${st.length === 1 ? "stop" : "stops"}</span></summary>
    <div class="xp__body">${x.notes ? `<p class="notes">${esc(x.notes)}</p>` : ""}<ol class="route">${st.map((d) => `<li><a href="destination.html?id=${d.id}" data-title="${esc(d.name)}">${esc(d.name)}</a><span class="mono">${esc(d.country)} · ${fmtCoord(d.coordinates)}</span></li>`).join("")}</ol>
    <div class="xp__act"><button class="btn" type="button" data-edit-exp="${x.id}">Edit</button><button class="btn" type="button" data-rm-exp="${x.id}">Remove</button></div></div></details></li>`; }).join("")}</ol>`
    : `<div class="empty">${GRAT}<p class="big">The world is waiting to be explored.</p><p class="muted">Pick a date, choose a few places and keep your notes together. Nothing is booked, only planned.</p>${links('<button class="btn" type="button" data-new-exp>Plan an expedition</button><a class="btn" href="explore.html" data-title="Explore">Explore the map</a>')}</div>`;
  hydrate(db, document.querySelector("main"));
  if (first) { initReveal(); magnetic(); first = false; }
}

/* saved + list actions (delegated, so they survive re-renders) */
document.addEventListener("click", (e) => {
  const rm = e.target.closest("[data-remove]");
  if (rm) { const el = rm.closest(".sv"), id = rm.dataset.remove, n = byId(db, id).name; const go = () => { store.toggleSaved(id); say(`${n} removed from saved.`); };
    return !reduce && window.gsap ? gsap.to(el, { opacity: 0, y: 12, duration: .3, onComplete: go }) : go(); }
  const ec = e.target.closest("[data-edit-col]"); if (ec) return openCol(store.get().collections.find((c) => c.id === ec.dataset.editCol));
  if (e.target.closest("[data-new-col]")) return openCol();
  if (e.target.closest("[data-new-exp]")) return openExp();
  const ee = e.target.closest("[data-edit-exp]"); if (ee) return openExp(store.get().expeditions.find((x) => x.id === ee.dataset.editExp));
  const re = e.target.closest("[data-rm-exp]"); if (re) twoStep(re, "Confirm remove", () => { store.removeExpedition(re.dataset.rmExp); say("Expedition removed."); });
});
document.addEventListener("change", (e) => { const s = e.target.closest("[data-add]"); if (!s || !s.value) return; const c = store.get().collections.find((x) => x.id === s.value); store.addToCollection(s.value, s.dataset.add); say(`${byId(db, s.dataset.add).name} added to ${c.name}.`); });
$("#new-col").addEventListener("click", () => openCol()); $("#new-exp").addEventListener("click", () => openExp());

/* collection dialog */
let editC = null;
function openCol(c) {
  editC = c || null; $("#dc-t").textContent = c ? "Edit collection" : "New collection";
  $("#c-name").value = c?.name || ""; $("#c-desc").value = c?.description || ""; $("#c-err").textContent = "";
  const del = $("#c-del"); del.hidden = !c; del.textContent = "Delete collection"; delete del.dataset.armed;
  const sv = store.get().saved.map((id) => byId(db, id)).filter(Boolean);
  $("#c-items").innerHTML = sv.length ? sv.map((d) => `<label class="chk"><input type="checkbox" value="${d.id}" ${c?.items.includes(d.id) ? "checked" : ""}><span>${esc(d.name)}</span><span class="mono muted">${esc(d.country)}</span></label>`).join("") : '<p class="muted" style="padding:.6rem 0">Nothing saved yet. <a href="explore.html">Explore the map</a> or <a href="destinations.html">browse destinations</a>, save a few, then collect them here.</p>';
  openDlg($("#dlg-col")); $("#c-name").focus();
}
$("#f-col").addEventListener("submit", (e) => {
  e.preventDefault(); const name = $("#c-name").value.trim(), description = $("#c-desc").value.trim(), items = $$("#c-items input:checked").map((i) => i.value);
  if (!name) { $("#c-err").textContent = "Give the collection a name."; return $("#c-name").focus(); }
  editC ? store.updateCollection(editC.id, { name, description, items }) : store.addCollection(name, description, items);
  say(`Collection ${name} saved.`); closeDlg($("#dlg-col"));
});
$("#c-del").addEventListener("click", (e) => twoStep(e.currentTarget, "Confirm delete", () => { store.removeCollection(editC.id); say("Collection deleted."); closeDlg($("#dlg-col")); }));

/* expedition dialog */
let editE = null, stops = [];
const pick = () => { const q = $("#e-find").value.trim().toLowerCase(); $("#e-pick").innerHTML = D.filter((d) => !q || (d.name + d.country).toLowerCase().includes(q)).map((d) => `<label class="chk"><input type="checkbox" value="${d.id}" ${stops.includes(d.id) ? "checked" : ""}><span>${esc(d.name)}</span><span class="mono muted">${esc(d.country)}</span></label>`).join("") || '<p class="muted" style="padding:.6rem 0">No destination matches.</p>'; };
const order = () => ($("#e-order").innerHTML = stops.length ? stops.map((id, i) => `<li data-id="${id}"><span>${esc(byId(db, id).name)}</span><button type="button" data-m="-1" aria-label="Move ${esc(byId(db, id).name)} earlier" ${i ? "" : "disabled"}>Up</button><button type="button" data-m="1" aria-label="Move ${esc(byId(db, id).name)} later" ${i < stops.length - 1 ? "" : "disabled"}>Down</button><button type="button" data-x aria-label="Remove ${esc(byId(db, id).name)}">Remove</button></li>`).join("") : '<li class="muted">Select destinations above. They appear here in travel order.</li>');
function openExp(x) {
  editE = x || null; stops = [...(x?.stops || [])]; $("#de-t").textContent = x ? "Edit expedition" : "Plan an expedition";
  $("#e-title").value = x?.title || ""; $("#e-date").value = x?.date || ""; $("#e-notes").value = x?.notes || ""; $("#e-find").value = ""; $("#e-err").textContent = "";
  pick(); order(); openDlg($("#dlg-exp")); $("#e-title").focus();
}
$("#e-find").addEventListener("input", pick);
$("#e-pick").addEventListener("change", (e) => { const v = e.target.value; stops = e.target.checked ? [...stops, v] : stops.filter((x) => x !== v); order(); });
$("#e-order").addEventListener("click", (e) => {
  const li = e.target.closest("li[data-id]"), b = e.target.closest("button"); if (!li || !b) return; const i = stops.indexOf(li.dataset.id);
  if (b.dataset.x !== undefined) stops.splice(i, 1); else { const j = i + +b.dataset.m; [stops[i], stops[j]] = [stops[j], stops[i]]; }
  order(); pick();
});
$("#f-exp").addEventListener("submit", (e) => {
  e.preventDefault(); const title = $("#e-title").value.trim(), data = { title, date: $("#e-date").value, notes: $("#e-notes").value.trim(), stops: [...stops] };
  if (!title) { $("#e-err").textContent = "Give the expedition a title."; return $("#e-title").focus(); }
  if (!stops.length) return ($("#e-err").textContent = "Add at least one destination.");
  editE ? store.updateExpedition(editE.id, data) : store.addExpedition(data);
  say(`Expedition ${title} saved.`); closeDlg($("#dlg-exp"));
});

store.subscribe(render); render(); initCompass($("#compass"));
if (location.hash) setTimeout(() => $(location.hash)?.scrollIntoView(), 50);
