// Footer clock
function updateClock() {
  const el = document.getElementById("local-time");
  if (!el) return;
  const now = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/Guayaquil" })
  );
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  el.textContent = `${hh}:${mm}`;
}
updateClock();
setInterval(updateClock, 30000);

// In-page nav links (top nav + dropdown): handle scrolling ourselves so
// behavior doesn't depend on native anchor-click timing.
document.querySelectorAll(".nav-links a[href^='#']").forEach((link) => {
  link.addEventListener("click", (e) => {
    const id = link.getAttribute("href");
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.pushState(null, "", id);
  });
});

// Nav dropdown
const dropdownTrigger = document.getElementById("work-menu-trigger");
const dropdownPanel = document.getElementById("work-menu");

function closeDropdown() {
  dropdownTrigger.setAttribute("aria-expanded", "false");
  dropdownPanel.hidden = true;
}

function toggleDropdown() {
  const isOpen = dropdownTrigger.getAttribute("aria-expanded") === "true";
  dropdownTrigger.setAttribute("aria-expanded", String(!isOpen));
  dropdownPanel.hidden = isOpen;
}

if (dropdownTrigger && dropdownPanel) {
  dropdownTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  dropdownPanel.querySelectorAll(".nav-dropdown-item").forEach((item) => {
    item.addEventListener("click", () => {
      setTimeout(closeDropdown, 0);
    });
  });

  document.addEventListener("click", (e) => {
    if (!dropdownPanel.contains(e.target) && e.target !== dropdownTrigger) {
      closeDropdown();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDropdown();
  });
}

// Scroll spotlight
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (!prefersReducedMotion) {
  const content = document.querySelector(".content");
  const sections = Array.from(document.querySelectorAll(".section[data-section]"));
  const railFill = document.querySelector(".scroll-rail-fill");
  const railDot = document.querySelector(".scroll-rail-dot");

  let ticking = false;

  function updateSpotlight() {
    ticking = false;
    const focusY = window.innerHeight * 0.42;
    const contentTop = content.getBoundingClientRect().top;
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;

    let activeIndex = -1;
    if (atBottom) {
      activeIndex = sections.length - 1;
    } else {
      let bestDistance = Infinity;
      sections.forEach((section, i) => {
        const rect = section.getBoundingClientRect();
        const inside = focusY >= rect.top && focusY <= rect.bottom;
        const distance = inside
          ? 0
          : Math.min(Math.abs(rect.top - focusY), Math.abs(rect.bottom - focusY));
        if (distance < bestDistance) {
          bestDistance = distance;
          activeIndex = i;
        }
      });
    }

    sections.forEach((section, i) => {
      section.classList.remove("is-active", "is-near", "is-far");
      if (i === activeIndex) {
        section.classList.add("is-active");
      } else if (Math.abs(i - activeIndex) === 1) {
        section.classList.add("is-near");
      } else {
        section.classList.add("is-far");
      }
    });

    if (!railFill || !railDot) return;

    if (atBottom) {
      const fullHeight = content.getBoundingClientRect().height;
      railFill.style.height = `${fullHeight}px`;
      railDot.style.top = `${fullHeight}px`;
      return;
    }

    const activeSection = sections[activeIndex];
    if (!activeSection) return;
    const top = activeSection.getBoundingClientRect().top - contentTop;
    railFill.style.height = `${Math.max(0, top)}px`;
    railDot.style.top = `${Math.max(0, top)}px`;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(updateSpotlight);
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  if (location.hash) {
    const target = document.querySelector(location.hash);
    if (target) target.scrollIntoView();
  }
  updateSpotlight();
}
