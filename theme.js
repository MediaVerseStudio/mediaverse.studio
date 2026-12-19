/* MediaVerse Studio interactive enhancements:
   1. Live 22-theme dual-tone switcher (mirrors accent-choices.ts inside the apps; localStorage only)
   2. Zero-dependency <dialog> full-size screenshot lightbox with keyboard & prev/next navigation
   3. One-click copy buttons for SHA-256 checksums and install commands
   4. Keeps active mobile nav item scrolled into view */
(() => {
  const THEMES = [
    { name: "Zune Pulse", a1: "#ff1e8e", a2: "#ff7a00" },
    { name: "Jellyfin Prism", a1: "#00b8f0", a2: "#aa5cc3" },
    { name: "Industrial Steel", a1: "#9aa6b8", a2: "#f59e0b" },
    { name: "Brushed Silver", a1: "#eef2f7", a2: "#8a96a8" },
    { name: "Solar Flare", a1: "#ff5e00", a2: "#ff007a" },
    { name: "Mango Sunset", a1: "#ff9500", a2: "#ff2d55" },
    { name: "Cyber Gold", a1: "#ffd000", a2: "#ff5500" },
    { name: "Acid Lime", a1: "#b8ff00", a2: "#00e5a0" },
    { name: "Hyper Green", a1: "#00e676", a2: "#00d2ff" },
    { name: "Aurora Mint", a1: "#2bf0b5", a2: "#3b82f6" },
    { name: "Deep Teal", a1: "#00e5cc", a2: "#7c4dff" },
    { name: "Electric Cyan", a1: "#00e5ff", a2: "#2979ff" },
    { name: "Metro Azure", a1: "#29b6f6", a2: "#9c4dff" },
    { name: "Cobalt Wave", a1: "#3d8bff", a2: "#00e5ff" },
    { name: "Indigo Neon", a1: "#8c6eff", a2: "#00d4ff" },
    { name: "Jellyfin Orchid", a1: "#b26bff", a2: "#00b8f0" },
    { name: "Plasma Violet", a1: "#d54cff", a2: "#ff2e93" },
    { name: "Hot Magenta", a1: "#ff2bd6", a2: "#5b6cff" },
    { name: "Neon Berry", a1: "#ff3898", a2: "#8b5cf6" },
    { name: "Coral Pulse", a1: "#ff4d6d", a2: "#ff9e00" },
    { name: "Crimson Laser", a1: "#ff3b5c", a2: "#ff7b00" },
    { name: "Titanium Slate", a1: "#cbd5e1", a2: "#64748b" },
  ];

  const STORE_KEY = "mediaverse.site.theme";
  const PAPER_LUMINANCE = 0.916; // #f4f6fa

  function parseHex(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function toHex(r, g, b) {
    return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  }

  function luminanceRgb(r, g, b) {
    const ch = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
  }

  function contrastRatio(l1, l2) {
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  // Choose dark or light ink with the best worst-case contrast across a dual-tone gradient.
  function inkFor(a1, a2) {
    const [r1, g1, b1] = parseHex(a1);
    const [r2, g2, b2] = parseHex(a2 || a1);
    const l1 = luminanceRgb(r1, g1, b1);
    const l2 = luminanceRgb(r2, g2, b2);
    const lMid = luminanceRgb((r1 + r2) / 2, (g1 + g2) / 2, (b1 + b2) / 2);
    const darkL = 0.0028; // #06070b
    const lightL = 0.93;  // #f4f7fb
    const darkMin = Math.min(contrastRatio(l1, darkL), contrastRatio(l2, darkL), contrastRatio(lMid, darkL));
    const lightMin = Math.min(contrastRatio(l1, lightL), contrastRatio(l2, lightL), contrastRatio(lMid, lightL));
    return darkMin >= lightMin ? "#06070b" : "#f4f7fb";
  }

  // Compute an accessible darkened shade of the primary accent for light .band-paper sections (>= 5.2:1).
  function paperAccentFor(hex) {
    const [r, g, b] = parseHex(hex);
    for (let factor = 0.92; factor >= 0.22; factor -= 0.04) {
      const nr = r * factor;
      const ng = g * factor;
      const nb = b * factor;
      if (contrastRatio(PAPER_LUMINANCE, luminanceRgb(nr, ng, nb)) >= 5.2) {
        return toHex(nr, ng, nb);
      }
    }
    return "#334155";
  }

  let currentIndex = 0;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    const found = THEMES.findIndex((t) => t.a1 === saved);
    if (found >= 0) currentIndex = found;
  } catch {
    // storage unavailable
  }

  function applyTheme(index, persist) {
    currentIndex = index >= 0 && index < THEMES.length ? index : 0;
    const t = THEMES[currentIndex];
    const root = document.documentElement;
    const grad = `linear-gradient(135deg, ${t.a1} 0%, ${t.a2} 100%)`;
    root.style.setProperty("--accent", t.a1);
    root.style.setProperty("--accent-2", t.a2);
    root.style.setProperty("--accent-ink", inkFor(t.a1, t.a2));
    root.style.setProperty("--paper-accent", paperAccentFor(t.a1));
    root.style.setProperty("--zune-grad", grad);
    root.style.setProperty("--accent-grad", grad);
    if (persist) {
      try { localStorage.setItem(STORE_KEY, t.a1); } catch {}
    }
    document.querySelectorAll("[data-theme-label]").forEach((el) => {
      el.textContent = t.name;
    });
    document.querySelectorAll(".theme-dot").forEach((btn) => {
      const active = Number(btn.dataset.themeIndex) === currentIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function buildDots(container, indices) {
    container.innerHTML = "";
    for (const idx of indices) {
      const t = THEMES[idx];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theme-dot";
      btn.dataset.themeIndex = String(idx);
      btn.title = `${t.name} (${t.a1} → ${t.a2})`;
      btn.setAttribute("aria-label", `Switch site theme to ${t.name}`);
      btn.style.background = `linear-gradient(135deg, ${t.a1} 0%, ${t.a2} 100%)`;
      btn.addEventListener("click", () => applyTheme(idx, true));
      container.appendChild(btn);
    }
  }

  /* ---- Zero-dependency full-size screenshot lightbox ---- */
  function initLightbox() {
    const figures = Array.from(document.querySelectorAll("figure.shot")).filter((fig) => {
      const img = fig.querySelector("img");
      return Boolean(img && img.getAttribute("src"));
    });
    if (!figures.length || typeof HTMLDialogElement === "undefined") return;

    const items = figures.map((fig) => {
      const img = fig.querySelector("img");
      const cap = fig.querySelector("figcaption");
      const capTitle = cap && cap.querySelector("b") ? cap.querySelector("b").textContent.trim() : "";
      let capBody = "";
      if (cap) {
        const clone = cap.cloneNode(true);
        const b = clone.querySelector("b");
        if (b) b.remove();
        capBody = clone.textContent.trim();
      }
      return {
        fig,
        img,
        src: img.currentSrc || img.src,
        alt: img.alt || capTitle || "MediaVerse Studio screenshot",
        title: capTitle,
        body: capBody || img.alt || "",
      };
    });

    const dialog = document.createElement("dialog");
    dialog.className = "mv-lightbox";
    dialog.setAttribute("aria-label", "Full-size screenshot preview");
    dialog.innerHTML = [
      '<div class="mv-lb-shell">',
      '  <div class="mv-lb-top">',
      '    <span class="mv-lb-count" aria-live="polite"></span>',
      '    <div class="mv-lb-actions">',
      '      <button type="button" class="mv-lb-btn" data-lb-prev aria-label="Previous screenshot">&#8592; Prev</button>',
      '      <button type="button" class="mv-lb-btn" data-lb-next aria-label="Next screenshot">Next &#8594;</button>',
      '      <button type="button" class="mv-lb-btn mv-lb-close" data-lb-close aria-label="Close preview">&#10005;</button>',
      '    </div>',
      '  </div>',
      '  <div class="mv-lb-stage"><img class="mv-lb-img" alt=""></div>',
      '  <div class="mv-lb-caption"><b class="mv-lb-title"></b><span class="mv-lb-text"></span></div>',
      '</div>',
    ].join("");
    document.body.appendChild(dialog);

    const lbImg = dialog.querySelector(".mv-lb-img");
    const lbTitle = dialog.querySelector(".mv-lb-title");
    const lbText = dialog.querySelector(".mv-lb-text");
    const lbCount = dialog.querySelector(".mv-lb-count");
    const prevBtn = dialog.querySelector("[data-lb-prev]");
    const nextBtn = dialog.querySelector("[data-lb-next]");
    const closeBtn = dialog.querySelector("[data-lb-close]");

    let activeIdx = 0;
    let triggerEl = null;

    function render(idx) {
      activeIdx = (idx + items.length) % items.length;
      const item = items[activeIdx];
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      lbTitle.textContent = item.title;
      lbTitle.hidden = !item.title;
      lbText.textContent = item.body;
      lbCount.textContent = `${activeIdx + 1} / ${items.length}`;
      const multi = items.length > 1;
      prevBtn.hidden = !multi;
      nextBtn.hidden = !multi;
    }

    function openAt(idx, el) {
      triggerEl = el || null;
      render(idx);
      if (!dialog.open) dialog.showModal();
      closeBtn.focus();
    }

    function close() {
      if (dialog.open) dialog.close();
    }

    prevBtn.addEventListener("click", () => render(activeIdx - 1));
    nextBtn.addEventListener("click", () => render(activeIdx + 1));
    closeBtn.addEventListener("click", close);

    dialog.addEventListener("click", (ev) => {
      if (ev.target === dialog) close();
    });

    dialog.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowLeft" && items.length > 1) {
        ev.preventDefault();
        render(activeIdx - 1);
      } else if (ev.key === "ArrowRight" && items.length > 1) {
        ev.preventDefault();
        render(activeIdx + 1);
      }
    });

    dialog.addEventListener("close", () => {
      if (triggerEl && typeof triggerEl.focus === "function") {
        triggerEl.focus();
      }
    });

    items.forEach((item, idx) => {
      item.fig.classList.add("is-zoomable");
      item.img.setAttribute("tabindex", "0");
      item.img.setAttribute("role", "button");
      item.img.setAttribute("aria-label", `Inspect full-size screenshot: ${item.alt}`);
      item.img.title = "Click to inspect full-size";
      const badge = document.createElement("span");
      badge.className = "shot-zoom-cue";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = "Inspect ⤢";
      item.fig.appendChild(badge);

      item.img.addEventListener("click", () => openAt(idx, item.img));
      item.img.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openAt(idx, item.img);
        }
      });
    });
  }

  /* ---- One-click copy buttons (SHA-256 hashes & install commands) ---- */
  function initCopyButtons() {
    const buttons = document.querySelectorAll("[data-copy]");
    if (!buttons.length) return;

    function fallbackCopy(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }

    buttons.forEach((btn) => {
      const defaultLabel = btn.textContent.trim();
      let timer = null;
      btn.addEventListener("click", async () => {
        const value = btn.getAttribute("data-copy") || "";
        if (!value) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value);
          } else {
            fallbackCopy(value);
          }
        } catch {
          fallbackCopy(value);
        }
        btn.classList.add("is-copied");
        btn.textContent = "Copied!";
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          btn.classList.remove("is-copied");
          btn.textContent = defaultLabel;
        }, 1800);
      });
    });
  }

  /* ---- Keep active nav link visible on narrow screens ---- */
  function centerActiveNav() {
    const nav = document.querySelector(".top nav");
    const active = nav && nav.querySelector('a[aria-current="page"]');
    if (!nav || !active) return;
    if (nav.scrollWidth > nav.clientWidth + 4) {
      const target = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
      nav.scrollLeft = Math.max(0, target);
    }
  }

  function mount() {
    document.querySelectorAll("[data-theme-dots]").forEach((el) => {
      const compact = el.dataset.themeDots === "compact";
      const list = compact ? [0, 1, 2, 3, 8, 11, 16] : THEMES.map((_, i) => i);
      buildDots(el, list);
    });
    applyTheme(currentIndex, false);
    initLightbox();
    initCopyButtons();
    centerActiveNav();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
