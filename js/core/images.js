/* Resolves each destination's lead photo from its Wikipedia article (stable, credited, CORS-enabled). */
import { byId } from "./data.js";
const mem = {};
function meta(d) {
  const k = "atlas:img:" + d.id;
  if (mem[k]) return mem[k];
  try { const c = sessionStorage.getItem(k); if (c) return (mem[k] = Promise.resolve(JSON.parse(c))); } catch {}
  return (mem[k] = fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(d.wiki)}`)
    .then((r) => r.json())
    .then((j) => { const v = { t: j.thumbnail?.source, o: j.originalimage?.source, page: j.content_urls?.desktop?.page }; try { v.t && sessionStorage.setItem(k, JSON.stringify(v)); } catch {} return v; })
    .catch(() => ({})));
}
export async function hydrate(db, root = document) {
  await Promise.all([...root.querySelectorAll(".img[data-id]")].map(async (el) => {
    const d = byId(db, el.dataset.id), img = el.querySelector("img"); if (!d || !img || img.src) return;
    const m = await meta(d), w = +el.dataset.w || 1024;
    if (!m.t) return el.classList.add("is-fallback");
    const tries = [m.t.replace(/\/\d+px-/, `/${w}px-`), m.t, m.o].filter(Boolean);
    const next = () => { const s = tries.shift(); s ? (img.src = s) : el.classList.add("is-fallback"); };
    img.addEventListener("error", next); img.loading = "lazy"; next();
  }));
}
export const leadMeta = (db, id) => meta(byId(db, id));
/* Extra photos from the same Wikipedia article, each with its Commons file page for credit. */
export async function gallery(d, max = 8) {
  try {
    const j = await (await fetch(`https://en.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(d.wiki)}`)).json(), seen = new Set();
    return (j.items || []).filter((i) => i.type === "image" && i.showInGallery !== false && i.srcset?.length && !/\.(svg|gif)$/i.test(i.title) && !/flag|icon|logo|map|locator|symbol|ambox|question|commons/i.test(i.title) && !seen.has(i.title) && seen.add(i.title))
      .slice(0, max).map((i) => { const s = "https:" + i.srcset[i.srcset.length - 1].src; return { small: s, big: s.replace(/\/\d+px-/, "/1280px-"), page: "https://commons.wikimedia.org/wiki/" + i.title, name: decodeURIComponent(i.title.replace(/^File:/, "").replace(/\.[a-z]+$/i, "").replace(/_/g, " ")) }; });
  } catch { return []; }
}
