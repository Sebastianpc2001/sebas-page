// Footer clock
function updateClock() {
  const el = document.getElementById("local-time");
  if (!el) return;
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  el.textContent = `${hh}:${mm}`;
}
updateClock();
setInterval(updateClock, 30000);

// Motion preference
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// In-page links
{
  const links = document.querySelectorAll(".nav-links a[href^='#']");
  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const id = href;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
      history.pushState(null, "", id);
    });
  });
}

// Dropdown
{
  const trigger = document.getElementById("work-menu-trigger");
  const panel = document.getElementById("work-menu");

  if (trigger && panel) {
    const open = () => {
      trigger.setAttribute("aria-expanded", "true");
      panel.classList.add("is-open");
    };

    const close = () => {
      trigger.setAttribute("aria-expanded", "false");
      panel.classList.remove("is-open");
    };

    const isOpen = () => panel.classList.contains("is-open");

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isOpen()) close();
      else open();
    });

    panel.addEventListener("click", (e) => {
      const item = e.target.closest(".nav-dropdown-item");
      if (!item) return;
      setTimeout(() => {
        close();
      }, 0);
    });

    document.addEventListener("click", (e) => {
      if (!isOpen()) return;
      if (panel.contains(e.target) || trigger.contains(e.target)) return;
      close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !isOpen()) return;
      close();
      if (panel.contains(document.activeElement)) {
        trigger.focus();
      }
    });
  }
}

// Reveal on enter
{
  const items = [...document.querySelectorAll("[data-reveal]")];
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach((el) => observer.observe(el));
  }
}

// Current-section nav highlight
{
  if ("IntersectionObserver" in window) {
    const map = new Map();
    map.set("now", document.querySelector('.nav-link[href="#now"]'));
    map.set("research", document.querySelector('.nav-link[href="#research"]'));
    const workTrigger = document.getElementById("work-menu-trigger");
    map.set("scientific-background", workTrigger);
    map.set("publications", workTrigger);
    map.set("recognition", workTrigger);

    const sections = [...document.querySelectorAll(".section[data-section]")];
    const mappedNavs = [...new Set([...map.values()].filter(Boolean))];
    let currentSectionId = "";

    const setCurrent = (sectionId) => {
      if (currentSectionId === sectionId) return;
      currentSectionId = sectionId;
      mappedNavs.forEach((el) => el.classList.remove("is-current"));
      const navEl = map.get(sectionId);
      if (navEl) navEl.classList.add("is-current");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute("data-section") || entry.target.id;
          setCurrent(id);
          break;
        }
      },
      { rootMargin: "-35% 0px -60% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

// Scroll-linked updates
{
  const nav = document.querySelector(".nav");
  const rail = document.querySelector(".scroll-rail");
  const content = document.querySelector(".content");
  let ticking = false;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const update = () => {
    ticking = false;

    if (nav) {
      nav.classList.toggle("is-scrolled", window.scrollY > 8);
    }

    if (rail && content) {
      const rect = content.getBoundingClientRect();
      const focusY = window.innerHeight * 0.4;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const progress = atBottom ? 1 : clamp((focusY - rect.top) / rect.height, 0, 1);
      rail.style.setProperty("--rail-progress", progress.toFixed(4));
      rail.style.setProperty("--rail-y", `${(progress * rect.height).toFixed(1)}px`);
    }
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  update();
}
