/* آکادمی فونیکس — Beta 5 (Cinematic Preloader + Continuous Scroll & Ambient Motion) */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var INTRO_MS = reducedMotion ? 500 : 3200;
  var EXIT_HOLD_MS = reducedMotion ? 40 : 760;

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

  // Cinematic preloader: photoreal phoenix, illuminated logo, and fade reveal
  var pre = document.getElementById("preloader");
  var seen = false;
  try { seen = sessionStorage.getItem("pa-pre-v5") === "1"; } catch (e) {}

  if (pre && !seen) {
    pre.className = "pa-kinetic-loader";
    pre.removeAttribute("aria-hidden");
    pre.setAttribute("role", "status");
    pre.setAttribute("aria-label", "در حال آماده‌سازی صفحه");
    pre.innerHTML = [
      '<div class="pa-kl-curtain" aria-hidden="true"></div>',
      '<div class="pa-kl-flash" aria-hidden="true"></div>',
      '<div class="pa-kl-inner">',
      '  <div class="pa-kl-emblem" aria-hidden="true">',
      '    <img class="pa-kl-photo" src="assets/images/preloader-phoenix.jpg" alt="" width="1344" height="756" fetchpriority="high" decoding="async">',
      '  </div>',
      '  <div class="pa-kl-brand-mark" aria-hidden="true"><span></span><img src="assets/images/logo-96.webp" alt="" width="82" height="86"></div>',
      '  <div class="pa-kl-mask"><p class="pa-kl-title">آکادمی فونیکس</p></div>',
      '  <div class="pa-kl-mask"><p class="pa-kl-sub">روان‌درمانی، طرحواره‌درمانی و شناخت ناخودآگاه</p></div>',
      '  <p class="pa-kl-phase" id="paKlPhase" aria-live="polite">آماده‌سازی فضا...</p>',
      '</div>'
    ].join("");

    var phaseEl = document.getElementById("paKlPhase");
    var start = performance.now();
    var phaseStep = 0;
    var exiting = false;

    function finish() {
      if (exiting) return;
      exiting = true;
      try { sessionStorage.setItem("pa-pre-v5", "1"); } catch (e) {}
      pre.classList.add("is-exit");
      setTimeout(function () {
        pre.classList.add("is-done");
        if (pre.parentNode) pre.parentNode.removeChild(pre);
      }, EXIT_HOLD_MS);
    }

    function tick(now) {
      if (exiting) return;
      var raw = Math.min(1, (now - start) / INTRO_MS);

      if (phaseStep === 0 && raw >= 0.36) {
        phaseStep = 1;
        if (phaseEl) phaseEl.textContent = "روشن‌شدن مسیر شناخت...";
      } else if (phaseStep === 1 && raw >= 0.72) {
        phaseStep = 2;
        if (phaseEl) phaseEl.textContent = "ورود به فضای امن جلسات";
      }

      if (raw >= 1) {
        finish();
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
