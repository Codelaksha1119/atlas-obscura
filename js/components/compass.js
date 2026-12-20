export function initCompass(svg) {
  const n = svg?.querySelector(".needle"); if (!n) return;
  addEventListener("pointermove", (e) => {
    const r = svg.getBoundingClientRect(), a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90;
    n.style.transformOrigin = "50px 50px"; n.style.transform = `rotate(${a}deg)`;
  });
}
