import "../core/shell.js";
import { load } from "../core/data.js";
import { hydrate } from "../core/images.js";
import { card, initSaves, esc } from "../components/cards.js";
import { initReveal } from "../core/reveal.js";
const $ = (s) => document.querySelector(s);
const db = await load(), all = db.destinations;
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const cats = [...new Set(all.flatMap((d) => d.categories))].sort();
const P = new URLSearchParams(location.search);
const state = { cat: cats.includes(P.get("cat")) ? P.get("cat") : "All", q: P.get("q") || "", sort: "az" };
const ARS = ["4/3", "3/4", "4/5", "4/5", "4/5"];
const grid = $("#gal"), chips = $("#chips");
chips.innerHTML = ["All", ...cats].map((c) => `<button class="chip" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("");
grid.innerHTML = all.map((d) => card(d, { w: 1024 })).join("");
const els = new Map([...grid.children].map((el) => [el.dataset.id, el]));
const cmp = { az: (a, b) => a.name.localeCompare(b.name), country: (a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name), continent: (a, b) => a.continent.localeCompare(b.continent) || a.name.localeCompare(b.name) };
$("#q").value = state.q;

function apply(animate = true) {
  const n = state.q.trim().toLowerCase();
  const list = all.filter((d) => (state.cat === "All" || d.categories.includes(state.cat)) && (!n || [d.name, d.country, d.continent, d.tagline, ...d.categories].join(" ").toLowerCase().includes(n))).sort(cmp[state.sort]);
  const flip = animate && window.Flip && window.gsap && !reduce ? (gsap.registerPlugin(Flip), Flip.getState([...els.values()])) : null;
  els.forEach((el) => (el.hidden = true));
  list.forEach((d, i) => { const el = els.get(d.id); el.hidden = false; el.className = `dest s${i % 5}`; el.style.setProperty("--ar", ARS[i % 5]); grid.append(el); });
  chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.cat === state.cat));
  $("#count").textContent = `${list.length} of ${all.length} places`;
  $("#empty").hidden = list.length > 0;
  const u = new URLSearchParams(); state.cat !== "All" && u.set("cat", state.cat); state.q && u.set("q", state.q);
  history.replaceState(null, "", u.toString() ? `?${u}` : location.pathname);
  if (flip) Flip.from(flip, { duration: .7, ease: "power3.inOut", absolute: true, onEnter: (e) => gsap.fromTo(e, { opacity: 0, scale: .92 }, { opacity: 1, scale: 1, duration: .5 }), onLeave: (e) => gsap.to(e, { opacity: 0, duration: .3 }), onComplete: () => window.ScrollTrigger?.refresh() });
}
chips.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c) { state.cat = c.dataset.cat; apply(); } });
let t; $("#q").addEventListener("input", (e) => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value; apply(); }, 180); });
$("#sort").addEventListener("change", (e) => { state.sort = e.target.value; apply(); });
$("#reset").addEventListener("click", () => { state.cat = "All"; state.q = ""; $("#q").value = ""; apply(); $("#q").focus(); });
apply(false); initSaves(); hydrate(db, grid); initReveal();
