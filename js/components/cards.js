import { store } from "../core/store.js";
import { fmtCoord } from "../core/data.js";
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const card = (d, { cls = "", ar = "4/5", w = 1024 } = {}) => `
<article class="dest ${cls}" data-id="${d.id}" style="--ar:${ar}">
 <a class="dest__link" href="destination.html?id=${d.id}" data-title="${esc(d.name)}">
  <div class="img" data-id="${d.id}" data-w="${w}" data-coord="${fmtCoord(d.coordinates)}"><img alt="${esc(d.name)}, ${esc(d.country)}"></div>
  <div class="dest__meta"><h3>${esc(d.name)}</h3><p class="mono">${esc(d.country)} · ${esc(d.continent)}</p><p class="mono coordline">${fmtCoord(d.coordinates)}</p><p class="tag">${esc(d.tagline)}</p></div>
 </a>
 <button class="save" data-id="${d.id}" aria-pressed="false" aria-label="Save ${esc(d.name)} to My Expeditions"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>
</article>`;
export function syncSaves(root = document) {
  const s = store.get().saved;
  root.querySelectorAll(".save").forEach((b) => { const on = s.includes(b.dataset.id); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `${on ? "Remove" : "Save"} ${b.getAttribute("aria-label").replace(/^(Save|Remove) | (to|from) My Expeditions$/g, "")} ${on ? "from" : "to"} My Expeditions`); });
}
export function initSaves() {
  document.addEventListener("click", (e) => { const b = e.target.closest(".save"); if (b) { e.preventDefault(); store.toggleSaved(b.dataset.id); } });
  store.subscribe(() => syncSaves()); syncSaves();
}
