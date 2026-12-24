/* آکادمی فونیکس — Beta 4.2 (Awwwards Kinetic Preloader + Continuous Scroll & Ambient Motion) */
(function () {
  "use strict";

  var INTRO_MS = 4000;
  var EXIT_HOLD_MS = 900;

  // Ensure continuous ambient aurora backdrop + top scroll progress rail exist once
  function ensureContinuousLayers() {
    if (!document.querySelector(".pa-ambient-bg")) {
      var bg = document.createElement("div");
      bg.className = "pa-ambient-bg";
      bg.setAttribute("aria-hidden", "true");
      document.body.insertBefore(bg, document.body.firstChild);
    }
    if (!document.querySelector(".pa-scroll-rail")) {
      var rail = document.createElement("div");
      rail.className = "pa-scroll-rail";
      rail.setAttribute("aria-hidden", "true");
      rail.innerHTML = '<i id="paScrollFill"></i>';
      document.body.insertBefore(rail, document.body.firstChild);

      var fill = document.getElementById("paScrollFill");
      var rafPending = false;
      function updateScroll() {
        rafPending = false;
        var h = document.documentElement.scrollHeight - window.innerHeight;
        var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
        if (fill) fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
      }
      window.addEventListener("scroll", function () {
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateScroll);
        }
      }, { passive: true });
      window.addEventListener("resize", updateScroll, { passive: true });
      updateScroll();
    }
  }

  if (document.body) ensureContinuousLayers();
  else document.addEventListener("DOMContentLoaded", ensureContinuousLayers);

  // Kinetic Awwwards-style preloader (SVG self-drawing phoenix/neural emblem + counter 000->100 + curtain wipe)
  var pre = document.getElementById("preloader");
  var seen = false;
  try { seen = sessionStorage.getItem("pa-pre-v42") === "1"; } catch (e) {}

  if (pre && !seen) {
    pre.className = "pa-kinetic-loader";
    pre.removeAttribute("aria-hidden");
    pre.innerHTML = [
      '<div class="pa-kl-curtain" aria-hidden="true"></div>',
      '<div class="pa-kl-inner">',
      '  <div class="pa-kl-emblem" aria-hidden="true">',
      '    <div class="pa-kl-glow"></div>',
      '    <svg class="pa-kl-svg" viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">',
      '      <defs>',
      '        <linearGradient id="paGradMain" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">',
      '          <stop offset="0%" stop-color="#35a482"/>',
      '          <stop offset="40%" stop-color="#7ec8d4"/>',
      '          <stop offset="72%" stop-color="#d89d54"/>',
      '          <stop offset="100%" stop-color="#cf9ab0"/>',
      '        </linearGradient>',
      '        <linearGradient id="paGradWarm" x1="20" y1="220" x2="220" y2="20" gradientUnits="userSpaceOnUse">',
      '          <stop offset="0%" stop-color="#c86440"/>',
      '          <stop offset="55%" stop-color="#f3d2a4"/>',
      '          <stop offset="100%" stop-color="#35a482"/>',
      '        </linearGradient>',
      '      </defs>',
      '      <g class="pa-orbit-cw">',
      '        <circle cx="120" cy="120" r="102" stroke="url(#paGradMain)" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="4 8"/>',
      '        <circle cx="120" cy="18" r="2.6" fill="#f3d2a4"/>',
      '      </g>',
      '      <g class="pa-orbit-ccw">',
      '        <circle cx="120" cy="120" r="82" stroke="url(#paGradWarm)" stroke-opacity="0.4" stroke-width="1.1" stroke-dasharray="28 14"/>',
      '        <circle cx="202" cy="120" r="2.4" fill="#7ec8d4"/>',
      '        <circle cx="38" cy="120" r="2.4" fill="#cf9ab0"/>',
      '      </g>',
      '      <!-- Symmetrical Phoenix Wings / Neural Crest Paths -->',
      '      <path class="pa-draw-path" d="M120 176 C120 132, 92 104, 48 92 C66 116, 86 128, 114 140" stroke="url(#paGradMain)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      '      <path class="pa-draw-path delay-1" d="M120 176 C120 132, 148 104, 192 92 C174 116, 154 128, 126 140" stroke="url(#paGradMain)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      '      <path class="pa-draw-path delay-2" d="M120 156 C100 120, 82 90, 70 64 C92 78, 108 98, 120 116 C132 98, 148 78, 170 64 C158 90, 140 120, 120 156 Z" stroke="url(#paGradWarm)" stroke-width="1.75" stroke-linejoin="round"/>',
      '      <path class="pa-draw-path delay-3" d="M120 116 L120 52 M104 72 L120 52 L136 72" stroke="#f6efe3" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      '      <!-- Neural Anchor Nodes -->',
      '      <circle class="pa-node d1" cx="120" cy="52" r="3.4" fill="#f3d2a4"/>',
      '      <circle class="pa-node d2" cx="70" cy="64" r="2.6" fill="#7ec8d4"/>',
      '      <circle class="pa-node d2" cx="170" cy="64" r="2.6" fill="#cf9ab0"/>',
      '      <circle class="pa-node d3" cx="48" cy="92" r="2.4" fill="#35a482"/>',
      '      <circle class="pa-node d3" cx="192" cy="92" r="2.4" fill="#e89573"/>',
      '      <circle class="pa-node d4" cx="120" cy="120" r="4" fill="#f6efe3"/>',
      '    </svg>',
      '  </div>',
      '  <div class="pa-kl-mask"><p class="pa-kl-title">آکادمی فونیکس</p></div>',
      '  <div class="pa-kl-mask"><p class="pa-kl-sub">روان‌درمانی، طرحواره‌درمانی و شناخت ناخودآگاه</p></div>',
      '  <div class="pa-kl-meter">',
      '    <span class="pa-kl-counter" id="paKlCount">000</span>',
      '    <div class="pa-kl-track"><i id="paKlBar"></i></div>',
      '  </div>',
      '  <p class="pa-kl-phase" id="paKlPhase">آماده‌سازی فضا...</p>',
      '</div>'
    ].join("");

    var bar = document.getElementById("paKlBar");
    var countEl = document.getElementById("paKlCount");
    var phaseEl = document.getElementById("paKlPhase");
    var start = performance.now();
    var phaseStep = 0;
    var exiting = false;

    function easeOutCubic(x) {
      return 1 - Math.pow(1 - x, 3);
    }

    function finish() {
      if (exiting) return;
      exiting = true;
      try { sessionStorage.setItem("pa-pre-v42", "1"); } catch (e) {}
      pre.classList.add("is-exit");
      setTimeout(function () {
        pre.classList.add("is-done");
        if (pre.parentNode) pre.parentNode.removeChild(pre);
      }, EXIT_HOLD_MS);
    }

    function tick(now) {
      if (exiting) return;
      var raw = Math.min(1, (now - start) / INTRO_MS);
      var eased = easeOutCubic(raw);
      var pct = Math.round(eased * 100);
      if (bar) bar.style.transform = "scaleX(" + eased.toFixed(4) + ")";
      if (countEl) countEl.textContent = String(pct).padStart(3, "0");

      if (phaseStep === 0 && raw >= 0.34) {
        phaseStep = 1;
        if (phaseEl) phaseEl.textContent = "ترسیم الگوهای ذهن و شناخت...";
      } else if (phaseStep === 1 && raw >= 0.72) {
        phaseStep = 2;
        if (phaseEl) phaseEl.textContent = "ورود به فضای امن جلسات";
      }

      if (raw >= 1) {
        if (countEl) countEl.textContent = "100";
        setTimeout(finish, 180);
        return;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  } else if (pre) {
    pre.remove();
  }

  // Clean interruptible fade on internal .html navigation
  var navTimer = null;
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || a.hasAttribute("data-page-link")) return;
    var href = a.getAttribute("href");
    if (!href || href.indexOf("#") === 0 || href.indexOf("http") === 0 || href.indexOf("mailto:") === 0 || a.target === "_blank") return;
    if (/\.html($|[?#])/.test(href)) {
      e.preventDefault();
      if (navTimer) clearTimeout(navTimer);
      document.body.classList.add("pa-leaving");
      navTimer = setTimeout(function () { window.location.href = href; }, 290);
    }
  });

  // Short non-blocking staggered reveal (40ms step)
  function initReveals() {
    var items = document.querySelectorAll("main .card, main .hero-card, main .steps-card");
    items.forEach(function (el, i) {
      el.classList.add("pa-reveal");
      el.style.transitionDelay = Math.min((i % 5) * 40, 160) + "ms";
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05 });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  window.PA_REVEAL_NOW = function (scope) {
    (scope || document).querySelectorAll(".pa-reveal").forEach(function (el, i) {
      el.style.transitionDelay = Math.min((i % 5) * 40, 160) + "ms";
      el.classList.add("is-in");
    });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initReveals);
  else initReveals();
})();
