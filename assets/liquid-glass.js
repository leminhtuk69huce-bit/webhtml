/* macOS Tahoe Liquid Glass Runtime Helper */
(function () {
  const THEME_KEY = "huce_hub_theme";

  function injectSvgFilter() {
    if (document.getElementById("lg-refract-svg")) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "lg-refract-svg";
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.style.pointerEvents = "none";
    svg.innerHTML =
      '<defs><filter id="lg-refract" x="-10%" y="-10%" width="120%" height="120%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise"/>' +
      '<feGaussianBlur in="noise" stdDeviation="2.5" result="softNoise"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="softNoise" scale="4" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>';
    document.body.appendChild(svg);
  }

  function ensureWallpaper() {
    if (document.querySelector(".lg-wallpaper")) return;
    const wp = document.createElement("div");
    wp.className = "lg-wallpaper";
    wp.setAttribute("aria-hidden", "true");
    wp.innerHTML =
      '<div class="lg-orb lg-o1"></div>' +
      '<div class="lg-orb lg-o2"></div>' +
      '<div class="lg-orb lg-o3"></div>' +
      '<div class="lg-orb lg-o4"></div>';
    document.body.prepend(wp);
  }

  // Cursor specular sheen tracker (throttled via rAF)
  let pendingEvent = null;
  let rafId = 0;

  function flushPointer() {
    rafId = 0;
    if (!pendingEvent) return;
    const e = pendingEvent;
    pendingEvent = null;
    const el = e.target && e.target.closest ? e.target.closest(".lg-interactive") : null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--mx", x.toFixed(1) + "%");
    el.style.setProperty("--my", y.toFixed(1) + "%");
  }

  function initPointerSheen() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.addEventListener("pointermove", function (e) {
      pendingEvent = e;
      if (!rafId) rafId = requestAnimationFrame(flushPointer);
    }, { passive: true });
  }

  function syncTheme(overrideTheme) {
    const t = overrideTheme || localStorage.getItem(THEME_KEY) || "light";
    document.documentElement.setAttribute("data-theme", t);
    const btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = t === "dark" ? "☀️ Sáng" : "🌙 Tối";
    return t;
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, cur);
    return syncTheme(cur);
  }

  function moveSegThumb(containerSelector, activeBtn) {
    const box = typeof containerSelector === "string" ? document.querySelector(containerSelector) : containerSelector;
    if (!box) return;
    const thumb = box.querySelector(".lg-seg-thumb");
    const btn = activeBtn || box.querySelector(".seg-btn.active");
    if (!thumb || !btn) return;
    const boxRect = box.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    if (!btnRect.width) return;
    const x = btnRect.left - boxRect.left;
    thumb.style.width = btnRect.width + "px";
    thumb.style.transform = "translateX(" + x + "px)";
  }

  function boot() {
    syncTheme();
    ensureWallpaper();
    injectSvgFilter();
    initPointerSheen();
    window.addEventListener("resize", function () {
      document.querySelectorAll(".lg-segmented").forEach(function (box) {
        moveSegThumb(box);
      });
    }, { passive: true });
  }

  window.LG = {
    syncTheme: syncTheme,
    toggleTheme: toggleTheme,
    moveSegThumb: moveSegThumb
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
