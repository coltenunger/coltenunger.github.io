async function renderProjects() {
  const projects = await loadJSON("json/details.json");
  const footer = document.querySelector(".project-footer");
  const previewContainer = document.getElementById("preview-container");

  projects.forEach((project) => {
    // ----------------------------------------
    // COMING SOON PROJECT
    // ----------------------------------------
    if (!project.photoCount) {
      const div = document.createElement("div");

      div.classList.add("project-link", "coming-soon");
      div.dataset.slug = project.slug;

      div.innerHTML = `
        <span class="project-name">${project.name}</span>
        <span class="project-category">Coming Soon</span>
        <span class="project-year">${project.year}</span>
      `;

      footer.appendChild(div);

      // No preview is created for coming-soon projects.
      return;
    }

    // ----------------------------------------
    // PROJECT FOOTER LINK
    // ----------------------------------------
    const link = document.createElement("a");

    link.href = project.url;
    link.classList.add("project-link", "plain-link");
    link.dataset.slug = project.slug;

    link.innerHTML = `
      <span class="project-name">${project.name}</span>
      <span class="project-category">${project.category}</span>
      <span class="project-year">${project.year}</span>
    `;

    footer.appendChild(link);

    // ----------------------------------------
    // PROJECT PREVIEW
    // ----------------------------------------
    const preview = document.createElement("div");

    preview.classList.add("project-preview");
    preview.dataset.slug = project.slug;

    const previewLink = document.createElement("a");

    previewLink.href = project.url;
    previewLink.classList.add("plain-link");

    const img = document.createElement("img");

    img.id = `preview-${project.slug}`;
    img.src = project.preview;
    img.alt = project.name;

    previewLink.appendChild(img);
    preview.appendChild(previewLink);
    previewContainer.appendChild(preview);
  });
}

function initMobilePreviewScroll() {
  const previewContainer = document.getElementById("preview-container");

  if (!previewContainer) return;

  const isMobileOrTablet = window.matchMedia("(max-width: 1024px)").matches;

  if (!isMobileOrTablet) return;

  previewContainer.scrollTop = 0;
}

function setActiveProject(slug) {
  const links = document.querySelectorAll(".project-link");

  links.forEach((link) => {
    const isActive = link.dataset.slug === slug;

    if (isActive) {
      link.classList.remove("dimmed");
      link.classList.add("active");
    } else {
      link.classList.remove("active");
      link.classList.add("dimmed");
    }
  });
}

function initMobileProjectSelection() {
  const previewContainer = document.getElementById("preview-container");

  if (!previewContainer) return;

  const isMobileOrTablet = window.matchMedia("(max-width: 1024px)").matches;

  if (!isMobileOrTablet) return;

  const previews = previewContainer.querySelectorAll(".project-preview");

  if (!previews.length) return;

  // Track intersection ratios for every preview so we can pick a single
  // "winner" per callback, instead of reacting to each crossing separately.
  // Calling setActiveProject multiple times in the same paint window is
  // what was causing the outgoing link's fade-out to get skipped.
  const ratios = new Map();
  let currentSlug = null;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        ratios.set(entry.target.dataset.slug, entry.intersectionRatio);
      });

      let bestSlug = null;
      let bestRatio = 0;

      ratios.forEach((ratio, slug) => {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestSlug = slug;
        }
      });

      // Only touch the DOM when the active project actually changes.
      if (bestSlug && bestSlug !== currentSlug) {
        currentSlug = bestSlug;
        setActiveProject(bestSlug);
      }
    },
    {
      root: previewContainer,
      threshold: [0, 0.25, 0.5, 0.75, 0.9, 1],
    },
  );

  previews.forEach((preview) => {
    observer.observe(preview);
  });

  // Start with the first project selected.
  currentSlug = previews[0].dataset.slug;
  setActiveProject(currentSlug);
}

async function init() {
  await Promise.all([
    loadComponent("components/nav-header.html", "nav-header"),
    renderProjects(),
  ]);

  setNavToggle("INFO", "/info.html");

  const links = document.querySelectorAll(".project-link");
  const sakura = document.getElementById("sakura-container");
  let activeImg = null;
  let hoverCount = 0;

  links.forEach((link) => {
    // Desktop hover behavior only.
    if (window.matchMedia("(max-width: 1024px)").matches) return;

    link.addEventListener("mouseenter", () => {
      hoverCount++;
      if (hoverCount === 1) sakura.classList.remove("visible");

      // hide any active preview image
      if (activeImg) activeImg.classList.remove("visible");
      activeImg = null;

      // only show a preview if one exists for this slug
      const img = document.getElementById(`preview-${link.dataset.slug}`);
      if (img) {
        img.classList.add("visible");
        activeImg = img;
      }
      // if no img found (coming-soon) — screen stays blank, sakura already hidden
    });

    link.addEventListener("mouseleave", () => {
      hoverCount--;
      if (hoverCount === 0) {
        if (activeImg) activeImg.classList.remove("visible");
        activeImg = null;
        sakura.classList.add("visible");
      }
    });
  });

  // dimming
  const footer = document.querySelector(".project-footer");
  footer.addEventListener("mouseover", (e) => {
    if (window.matchMedia("(max-width: 1024px)").matches) return;

    const link = e.target.closest(".project-link");
    if (!link) return;
    links.forEach((l) => l.classList.add("dimmed"));
    link.classList.remove("dimmed");
  });

  footer.addEventListener("mouseout", (e) => {
    if (window.matchMedia("(max-width: 1024px)").matches) return;

    const leavingLink = e.target.closest(".project-link");
    const enteringLink = e.relatedTarget?.closest(".project-link");

    if (leavingLink && !enteringLink) {
      links.forEach((l) => l.classList.remove("dimmed"));
    }
  });

  sakura.classList.add("visible");

  initMobilePreviewScroll();
  initMobileProjectSelection();
}

document.addEventListener("DOMContentLoaded", init);
