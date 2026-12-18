/* MediaVerse Studio live website theme switcher: mirrors the 22 dual-tone themes inside the apps
   so visitors can test live customization directly on mediaverse.studio (zero tracking, localStorage only). */
(() => {
  const THEMES = [
    { name: "Zune Pulse", a1: "#ff1e8e", a2: "#ff7a00" },
    { name: "Jellyfin Prism", a1: "#00b8f0", a2: "#aa5cc3" },
    { name: "Industrial Steel", a1: "#9aa6b8", a2: "#f59e0b" },
    { name: "Brushed Silver", a1: "#eef2f7", a2: "#8a96a8" },
    { name: "Solar Flare", a1: "#ff5e00", a2: "#ff007a" },
    { name: "Cyber Gold", a1: "#ffd000", a2: "#ff5500" },
    { name: "Acid Lime", a1: "#b8ff00", a2: "#00e5a0" },
    { name: "Hyper Green", a1: "#00e676", a2: "#00d2ff" },
    { name: "Deep Teal", a1: "#00e5cc", a2: "#7c4dff" },
    { name: "Electric Cyan", a1: "#00e5ff", a2: "#2979ff" },
    { name: "Indigo Neon", a1: "#8c6eff", a2: "#00d4ff" },
    { name: "Plasma Violet", a1: "#d54cff", a2: "#ff2e93" },
    { name: "Hot Magenta", a1: "#ff2bd6", a2: "#5b6cff" },
    { name: "Coral Pulse", a1: "#ff4d6d", a2: "#ff9e00" },
  ];

  const STORE_KEY = "mediaverse.site.theme";

  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
  }

  function inkFor(hex) {
    const l = luminance(hex);
    return (l + 0.05) / 0.05 >= 1.05 / (l + 0.05) ? "#06070b" : "#f4f7fb";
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
    root.style.setProperty("--accent", t.a1);
    root.style.setProperty("--accent-2", t.a2);
    root.style.setProperty("--accent-ink", inkFor(t.a1));
    root.style.setProperty("--zune-grad", `linear-gradient(135deg, ${t.a1} 0%, ${t.a2} 100%)`);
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

  function mount() {
    document.querySelectorAll("[data-theme-dots]").forEach((el) => {
      const compact = el.dataset.themeDots === "compact";
      const list = compact ? [0, 1, 2, 3, 7, 10, 12] : THEMES.map((_, i) => i);
      buildDots(el, list);
    });
    applyTheme(currentIndex, false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
