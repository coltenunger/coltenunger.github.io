// Helper to load HTML components
async function loadComponent(path, targetId) {
  const response = await fetch(path);
  const html = await response.text();
  document.getElementById(targetId).innerHTML = html;
}

// Helper to load JSON data
async function loadJSON(path) {
  const response = await fetch(path);
  return await response.json();
}

// Helper to set nav toggle state
function setNavToggle(text, href) {
  const toggle = document.getElementById("nav-toggle");
  toggle.textContent = text;
  toggle.href = href;
}
function getSubpaths(d) {
  return d.match(/M[^M]*/g) || [];
}

// SVG SPARKLE EFFECT
// Sakura: each curved subpath is treated as one unit.
function getSakuraUnits(d) {
  return getSubpaths(d);
}

// Flower: group the tiny squares into 2x2 clusters.
function getFlowerUnits(d) {
  const squares = getSubpaths(d);
  const dots = new Map();

  for (const square of squares) {
    const [, x, y] = square.match(/M([\d.]+)[ ,]([\d.]+)/);
    const key = `${Math.floor(x / 2)},${Math.floor(y / 2)}`;

    dots.set(key, (dots.get(key) || "") + square);
  }

  return [...dots.values()];
}

function initSparkle() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const svgs = [
    { selector: ".sakura-svg", getUnits: getSakuraUnits },
    { selector: ".flower-svg", getUnits: getFlowerUnits },
  ];

  const GROUPS = 100;
  const SPARKLE = 0.4;

  for (const { selector, getUnits } of svgs) {
    const svg = document.querySelector(selector);
    if (!svg) continue;

    const base = svg.querySelector("path");
    if (!base || base.dataset.sparkleInitialized) continue;

    base.dataset.sparkleInitialized = "true";

    const units = getUnits(base.getAttribute("d"));
    const stat = [];
    const groups = Array.from({ length: GROUPS }, () => []);

    for (const unit of units) {
      if (Math.random() > SPARKLE) {
        stat.push(unit);
      } else {
        groups[Math.floor(Math.random() * GROUPS)].push(unit);
      }
    }

    base.setAttribute("d", stat.join(""));

    for (const group of groups) {
      if (!group.length) continue;

      const p = base.cloneNode();
      p.setAttribute("d", group.join(""));
      p.classList.add("sparkle");

      p.style.setProperty("--dur", `${1.5 + Math.random() * 2.5}s`);
      p.style.setProperty("--delay", `${-Math.random() * 4}s`);

      base.parentNode.appendChild(p);
    }
  }
}

initSparkle();
