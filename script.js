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

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Hero: split into words so they can arrive one after another
const heroLine = document.querySelector(".hero-line");
if (heroLine) {
  let i = 0;
  const wrap = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.append(" ");
            return;
          }
          const span = document.createElement("span");
          span.className = "word";
          span.style.setProperty("--delay", `${180 + i++ * 40}ms`);
          span.textContent = part;
          frag.append(span);
        });
        child.replaceWith(frag);
      } else {
        wrap(child);
      }
    });
  };
  wrap(heroLine);
  heroLine.setAttribute("aria-label", heroLine.textContent.replace(/\s+/g, " ").trim());
}

// Reveal on enter
{
  const words = [...document.querySelectorAll(".word")];
  const items = [...document.querySelectorAll(".reveal")];
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    [...words, ...items].forEach((el) => el.classList.add("is-revealed"));
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => words.forEach((el) => el.classList.add("is-revealed")));
    });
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

// Membrane: the bar's bottom edge is a resting cell membrane. Entering a
// section (or hovering a label or link) fires an action potential that
// propagates across the page; the readout probes the voltage under it.
const membrane = (() => {
  const canvas = document.querySelector(".membrane");
  const readout = document.querySelector(".bar-readout");
  const vm = document.getElementById("vm");
  if (!canvas || !canvas.getContext) return { fire() {} };

  const ctx = canvas.getContext("2d");
  const BASE = 28; // baseline y inside the canvas (sits on the bar's bottom edge)
  const AMP = 15; // spike height in px
  const TAIL = 120; // px from spike front to full recovery
  const SPEED = 1.15; // px per ms
  const spikes = [];
  let width = 0;
  let height = 0;
  let lastFire = 0;
  let peak = { mv: -70, until: 0 };

  const colors = {
    text: "rgba(242, 237, 228, 0.5)",
    faint: "#2a2725",
    accent: "#de271a",
  };

  const smooth = (t) => t * t * (3 - 2 * t);

  // Action potential shape, u = distance behind the spike front in px.
  function shape(u) {
    if (u < 0 || u > TAIL) return 0;
    if (u < 6) return smooth(u / 6);
    if (u < 26) return 1 - 1.3 * smooth((u - 6) / 20);
    return -0.3 * (1 - smooth((u - 26) / (TAIL - 26)));
  }

  function displacement(x, now) {
    let d = 0;
    for (const s of spikes) d += shape(s.x0 + (now - s.t0) * SPEED - x);
    return d;
  }

  function noise(x, now) {
    if (prefersReducedMotion) return 0;
    return 0.35 * Math.sin(x * 0.02 + now * 0.0013) + 0.25 * Math.sin(x * 0.051 - now * 0.0021);
  }

  function y(x, now) {
    return BASE - AMP * displacement(x, now) - noise(x, now);
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function strokeRange(from, to, color, now, lineWidth = 1) {
    from = Math.max(0, from);
    to = Math.min(width, to);
    if (to <= from) return;
    ctx.beginPath();
    for (let x = from; x <= to; x += 2) {
      if (x === from) ctx.moveTo(x, y(x, now));
      else ctx.lineTo(x, y(x, now));
    }
    ctx.lineTo(to, y(to, now));
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function draw(now) {
    for (let i = spikes.length - 1; i >= 0; i--) {
      if (spikes[i].x0 + (now - spikes[i].t0) * SPEED - TAIL > width) spikes.splice(i, 1);
    }

    ctx.clearRect(0, 0, width, height);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    const split = progress * width;

    strokeRange(0, split, colors.text, now);
    strokeRange(split, width, colors.faint, now);
    for (const s of spikes) {
      const front = s.x0 + (now - s.t0) * SPEED;
      strokeRange(front - TAIL * 0.4, front + 2, colors.accent, now, 1.25);
    }

    if (readout && vm) {
      const rect = readout.getBoundingClientRect();
      const d = displacement(rect.left + rect.width / 2, now);
      let mv = Math.round(d >= 0 ? -70 + d * 110 : -70 + d * 33);
      // The spike crosses the probe in ~20ms; hold the peak so it can be read.
      if (mv > peak.mv || now > peak.until) peak = { mv, until: mv > -40 ? now + 260 : 0 };
      if (now < peak.until) mv = peak.mv;
      vm.textContent = (mv < 0 ? "−" : "+") + Math.abs(mv);
      readout.classList.toggle("is-firing", mv > -40);
    }
  }

  function loop(now) {
    draw(now);
    requestAnimationFrame(loop);
  }

  function fire() {
    if (prefersReducedMotion) return;
    const now = performance.now();
    if (now - lastFire < 280 || spikes.length >= 5) return;
    lastFire = now;
    spikes.push({ x0: -4, t0: now });
  }

  resize();
  window.addEventListener("resize", resize);
  if (prefersReducedMotion) {
    const redraw = () => draw(performance.now());
    redraw();
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("resize", redraw);
  } else {
    requestAnimationFrame(loop);
  }

  return { fire };
})();

setTimeout(() => membrane.fire(), 900);
document.querySelector(".bar")?.addEventListener("click", (e) => {
  if (!e.target.closest("a")) membrane.fire();
});
document.querySelectorAll(".entry-label, .entry a").forEach((el) => {
  el.addEventListener("mouseenter", () => membrane.fire());
});

// Current section: label turns red and the membrane fires
if ("IntersectionObserver" in window) {
  const entries = [...document.querySelectorAll(".entry")];
  let current = null;
  const observer = new IntersectionObserver(
    (records) => {
      for (const record of records) {
        if (!record.isIntersecting || record.target === current) continue;
        current?.classList.remove("is-current");
        current = record.target;
        current.classList.add("is-current");
        membrane.fire();
        break;
      }
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );
  entries.forEach((entry) => observer.observe(entry));
}
