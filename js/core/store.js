const KEY = "atlas:v1";
const empty = () => ({ saved: [], collections: [], expeditions: [] });
const subs = new Set();
const read = () => { try { return { ...empty(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return empty(); } };
const write = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} subs.forEach((f) => f(s)); };
const id = () => Math.random().toString(36).slice(2, 9);

export const store = {
  get: read,
  subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  isSaved: (d) => read().saved.includes(d),
  toggleSaved(d) { const s = read(); const had = s.saved.includes(d); s.saved = had ? s.saved.filter((x) => x !== d) : [...s.saved, d]; if (had) s.collections.forEach((c) => (c.items = c.items.filter((x) => x !== d))); write(s); return !had; },
  addCollection(name, description = "", items = []) { const s = read(); const c = { id: id(), name, description, items: [...items] }; s.collections.push(c); write(s); return c; },
  updateCollection(cid, patch) { const s = read(); const c = s.collections.find((x) => x.id === cid); if (c) Object.assign(c, patch); write(s); },
  removeFromCollection(cid, d) { const s = read(); const c = s.collections.find((x) => x.id === cid); if (c) c.items = c.items.filter((x) => x !== d); write(s); },
  addToCollection(cid, d) { const s = read(); const c = s.collections.find((x) => x.id === cid); if (c && !c.items.includes(d)) c.items.push(d); write(s); },
  removeCollection(cid) { const s = read(); s.collections = s.collections.filter((x) => x.id !== cid); write(s); },
  addExpedition(e) { const s = read(); const x = { id: id(), stops: [], ...e }; s.expeditions.push(x); write(s); return x; },
  updateExpedition(eid, patch) { const s = read(); const x = s.expeditions.find((e) => e.id === eid); if (x) Object.assign(x, patch); write(s); },
  removeExpedition(eid) { const s = read(); s.expeditions = s.expeditions.filter((x) => x.id !== eid); write(s); },
};
window.addEventListener("storage", (e) => e.key === KEY && subs.forEach((f) => f(read())));
