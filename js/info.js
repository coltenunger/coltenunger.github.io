function initSparkle() {
  const svg = document.querySelector(".flower-svg");
  if (!svg) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const base = svg.querySelector("path");
  const squares = base.getAttribute("d").match(/M[^M]+/g);

  // each dot is a 2x2 cluster of tiny squares, so group them first
  const dots = new Map();
  for (const s of squares) {
    const [, x, y] = s.match(/M([\d.]+)[ ,]([\d.]+)/);
    const key = Math.floor(x / 2) + "," + Math.floor(y / 2);
    dots.set(key, (dots.get(key) || "") + s);
  }

  const GROUPS = 100; // more groups = more random-looking
  const SPARKLE = 0.4; // fraction of dots that twinkle
  const stat = [];
  const groups = Array.from({ length: GROUPS }, () => []);

  for (const d of dots.values()) {
    if (Math.random() > SPARKLE) stat.push(d);
    else groups[Math.floor(Math.random() * GROUPS)].push(d);
  }

  base.setAttribute("d", stat.join(""));
  for (const g of groups) {
    const p = base.cloneNode(); // keeps your fill/class
    p.setAttribute("d", g.join(""));
    p.classList.add("sparkle");
    p.style.setProperty("--dur", 1.5 + Math.random() * 2.5 + "s"); // was 3 + random * 4
    p.style.setProperty("--delay", -Math.random() * 4 + "s");
    base.parentNode.appendChild(p);
  }
}

async function init() {
  await loadComponent("/components/nav-header.html", "nav-header");
  setNavToggle("INDEX", "/");

  function updateClock() {
    const now = new Date();
    const formatted = now.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    });

    document.getElementById("clock").textContent = formatted.replace(
      /(\d{1,2}), /,
      "$1 ",
    );
  }

  updateClock();
  setInterval(updateClock, 1000);

  document.getElementById("copyright").textContent =
    `[Copyright] ${new Date().getFullYear()} Colten Wade`;

  initSparkle();
}

document.addEventListener("DOMContentLoaded", init);
