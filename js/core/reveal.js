const ok = () => window.gsap && window.ScrollTrigger && !matchMedia("(prefers-reduced-motion:reduce)").matches;
function split(el) {
  const walk = (n) => [...n.childNodes].forEach((c) => {
    if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((t) => { if (!t.trim()) return f.append(t || ""); const w = document.createElement("span"); w.className = "w"; w.innerHTML = `<span></span>`; w.firstChild.textContent = t; f.append(w); }); c.replaceWith(f); }
    else walk(c);
  }); walk(el);
}
export function initReveal(root = document) {
  if (!ok()) return; gsap.registerPlugin(ScrollTrigger);
  root.querySelectorAll("[data-split]:not([data-done])").forEach((el) => {
    el.dataset.done = 1; split(el);
    gsap.from(el.querySelectorAll(".w>span"), { yPercent: 110, duration: 1, ease: "power4.out", stagger: .035, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  root.querySelectorAll(".img[data-reveal]").forEach((el) => gsap.from(el, { clipPath: "inset(0 0 100% 0)", duration: 1.3, ease: "power4.inOut", scrollTrigger: { trigger: el, start: "top 85%", once: true } }));
  root.querySelectorAll(".img[data-parallax] img").forEach((img) => gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
}
export function counter(el, to) {
  if (!ok()) return (el.textContent = to);
  const o = { v: 0 }; gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)), scrollTrigger: { trigger: el, start: "top 90%", once: true } });
}
export function magnetic(root = document) {
  if (!ok() || !matchMedia("(hover:hover)").matches) return;
  root.querySelectorAll("[data-magnetic]").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4 }); });
    b.addEventListener("pointerleave", () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: "elastic.out(1,.4)" }));
  });
}
