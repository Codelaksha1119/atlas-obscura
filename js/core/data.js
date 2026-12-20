let cache;
export async function load() {
  cache ||= fetch("data/destinations.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  return cache;
}
export const byId = (db, id) => db.destinations.find((d) => d.id === id);
export const fmtCoord = ({ lat, lng }) => `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? "N" : "S"}  ${Math.abs(lng).toFixed(4)}°${lng >= 0 ? "E" : "W"}`;
export const random = (db, not) => { const p = db.destinations.filter((d) => d.id !== not); return p[Math.floor(Math.random() * p.length)]; };
/* Image helper: hides broken images and shows a coordinate tile instead */
export function guardImages(root = document) {
  root.querySelectorAll(".img img").forEach((img) => {
    const fail = () => img.parentElement.classList.add("is-fallback");
    img.addEventListener("error", fail, { once: true });
    if (img.complete && !img.naturalWidth) fail();
  });
}
