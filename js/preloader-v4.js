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

  // Cinematic preloader: animated firebird, illuminated logo, and center reveal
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
      '<div class="pa-kl-white-reveal" aria-hidden="true">',
      '  <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">',
      '    <defs><mask id="paWhiteRevealMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">',
      '      <rect width="1000" height="1000" fill="white"/>',
      '      <circle class="pa-kl-reveal-hole" cx="500" cy="500" r="500" fill="black"/>',
      '    </mask></defs>',
      '    <rect width="1000" height="1000" fill="white" mask="url(#paWhiteRevealMask)"/>',
      '  </svg>',
      '</div>',
      '<div class="pa-kl-inner">',
      '  <div class="pa-kl-emblem" aria-hidden="true">',
      '    <svg class="pa-kl-svg" viewBox="0 0 480 380" role="presentation" xmlns="http://www.w3.org/2000/svg">',
      '      <defs>',
      '        <linearGradient id="paWingBase" x1="28" y1="34" x2="232" y2="223" gradientUnits="userSpaceOnUse">',
      '          <stop stop-color="#ffb337"/><stop offset=".42" stop-color="#ff5c24"/><stop offset="1" stop-color="#aa1531"/>',
      '        </linearGradient>',
      '        <linearGradient id="paWingFeather" x1="44" y1="35" x2="224" y2="197" gradientUnits="userSpaceOnUse">',
      '          <stop stop-color="#ffd06a"/><stop offset=".46" stop-color="#ff7129"/><stop offset="1" stop-color="#d5262f"/>',
      '        </linearGradient>',
      '        <linearGradient id="paWingDeep" x1="20" y1="145" x2="220" y2="190" gradientUnits="userSpaceOnUse">',
      '          <stop stop-color="#f13b28"/><stop offset=".7" stop-color="#c91e32"/><stop offset="1" stop-color="#7d1730"/>',
      '        </linearGradient>',
      '        <linearGradient id="paBodyFire" x1="224" y1="105" x2="261" y2="265" gradientUnits="userSpaceOnUse">',
      '          <stop stop-color="#ffe18a"/><stop offset=".35" stop-color="#ff8a2e"/><stop offset=".72" stop-color="#ee3c28"/><stop offset="1" stop-color="#991631"/>',
      '        </linearGradient>',
      '        <linearGradient id="paTailFire" x1="205" y1="224" x2="270" y2="345" gradientUnits="userSpaceOnUse">',
      '          <stop stop-color="#ffbd45"/><stop offset=".42" stop-color="#ff6127"/><stop offset="1" stop-color="#c31532"/>',
      '        </linearGradient>',
      '        <radialGradient id="paCoreFire" cx="0" cy="0" r="1" gradientTransform="matrix(0 57 -35 0 242 199)" gradientUnits="userSpaceOnUse">',
      '          <stop stop-color="#fff1af"/><stop offset=".28" stop-color="#ffb33c"/><stop offset="1" stop-color="#e3332c"/>',
      '        </radialGradient>',
      '        <g id="paWingShape">',
      '          <path d="M238 177C214 163 197 144 180 120 149 77 103 43 44 29c11 21 30 38 54 53-30-12-57-10-79 5 27 11 50 29 72 47-29-7-52 0-71 16 32 8 59 24 83 41-26-3-50 6-66 21 41-2 72 11 104 21 36 11 70-7 96-31z" fill="url(#paWingBase)" stroke="#ffb348" stroke-width="2" stroke-linejoin="round"/>',
      '          <path d="M230 182C183 128 122 64 44 29c36 56 101 113 186 158z" fill="url(#paWingFeather)" opacity=".96"/>',
      '          <path d="M224 190C177 145 101 96 19 87c50 44 124 83 205 110z" fill="url(#paWingDeep)" opacity=".92"/>',
      '          <path d="M215 199c-55-27-130-54-195-49 61 28 131 52 191 62z" fill="url(#paWingFeather)" opacity=".88"/>',
      '          <path d="M205 210c-52-6-113-19-168 2 59 1 120 20 165 19z" fill="url(#paWingDeep)" opacity=".86"/>',
      '          <g fill="none" stroke="#ffd477" stroke-linecap="round" stroke-width="1.4" opacity=".82">',
      '            <path d="M232 180C175 121 112 58 44 29"/><path d="M227 187C164 137 87 91 19 87"/>',
      '            <path d="M220 195C158 166 82 139 20 150"/><path d="M210 207c-54-13-111-20-173 5"/>',
      '            <path d="M225 184c-42-30-89-61-134-102"/><path d="M218 194c-45-22-95-44-148-61"/>',
      '          </g>',
      '        </g>',
      '      </defs>',
      '      <g class="pa-kl-wing pa-kl-wing-left"><use href="#paWingShape"/></g>',
      '      <g transform="translate(480 0) scale(-1 1)"><g class="pa-kl-wing pa-kl-wing-right"><use href="#paWingShape"/></g></g>',
      '      <g class="pa-kl-tail">',
      '        <path d="M236 220c-15 31-35 49-38 90 22-14 34-31 41-52 4 31 19 58 39 78 4-30-9-63-29-99z" fill="url(#paTailFire)"/>',
      '        <path d="M233 236c-22 29-53 47-70 87 29-10 53-30 69-57-5 32-2 52 13 82 12-33 11-68 0-98z" fill="url(#paWingDeep)"/>',
      '        <path d="M242 244c12 25 27 44 48 65-2-25-11-48-27-71" fill="none" stroke="#ffcf63" stroke-linecap="round" stroke-width="4"/>',
      '      </g>',
      '      <path d="M239 164c-18 17-24 36-19 55 4 17 15 31 20 45 7-15 18-29 22-46 4-19-2-38-19-54z" fill="url(#paCoreFire)" stroke="#ffb84c" stroke-width="1.5"/>',
      '      <path d="M240 183c-2-26 5-45 20-62 10-11 13-21 6-32 16 4 26 15 23 27-2 12-11 21-21 19-3 20-1 36-10 53" fill="url(#paBodyFire)" stroke="#ffc35a" stroke-width="1.5" stroke-linejoin="round"/>',
      '      <path d="M280 112l24 7-21 9z" fill="#ffb13b" stroke="#ffdf83" stroke-width="1"/>',
      '      <circle cx="278" cy="108" r="2.5" fill="#fff2bf"/><circle cx="279" cy="108" r="1" fill="#5b1522"/>',
      '      <path d="M267 94c-13-9-14-23-7-36 5 14 13 18 20 22-2-15 4-26 17-36-6 18 0 30 8 39-15 0-27 4-38 11z" fill="url(#paTailFire)" stroke="#ffc45b" stroke-width="1.2" stroke-linejoin="round"/>',
      '      <path d="M258 103c-11-8-17-17-16-29 8 9 15 12 22 14" fill="none" stroke="#ff8b31" stroke-linecap="round" stroke-width="5"/>',
      '      <g class="pa-kl-embers" fill="#ffd67a">',
      '        <circle cx="93" cy="68" r="3"/><circle cx="69" cy="122" r="2.5"/><circle cx="386" cy="81" r="3"/>',
      '        <circle cx="408" cy="142" r="2"/><circle cx="158" cy="282" r="2.5"/><circle cx="327" cy="274" r="2"/>',
      '      </g>',
      '    </svg>',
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
