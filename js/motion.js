/* آکادمی فونیکس — Beta 5 Signature Motion */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function splitHeadlines(scope) {
    (scope || document).querySelectorAll(".hero h1").forEach(function (h) {
      if (h.dataset.paSplit === "1") return;
      var text = h.textContent.trim();
      if (!text) return;
      h.dataset.paSplit = "1";
      h.setAttribute("aria-label", text);
      h.innerHTML = text.split(/\s+/).map(function (w, i) {
        return '<span class="w" aria-hidden="true" style="--i:' + i + '"><span>' + w + "</span></span>";
      }).join(" ");
    });
  }

  function tagReveals(scope) {
    var els = (scope || document).querySelectorAll(".card, .steps-card, .crest-band, .hero-media, .hero-text > :not(h1), .section > .container > h2");
    els.forEach(function (el) {
      if (el.classList.contains("rv")) return;
      el.classList.add("rv");
      var sibs = el.parentElement ? Array.from(el.parentElement.children) : [];
      var i = Math.max(0, sibs.indexOf(el));
      el.style.setProperty("--d", (el.closest(".hero-text") ? 220 + i * 90 : Math.min(i, 5) * 70) + "ms");
      el.addEventListener("transitionend", function (e) {
        if (e.propertyName === "transform") el.classList.add("done");
      });
    });
  }

  function observeReveals(scope) {
    var all = Array.from((scope || document).querySelectorAll(".rv"));
    if (reduce || !("IntersectionObserver" in window)) {
      all.forEach(function (e) { e.classList.add("in", "done"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -3% 0px" });
    all.forEach(function (e) { io.observe(e); });
  }

  // Expose helper for SPA page switches in Canvas preview
  window.PA_BETA3_ENTER = function (scope) {
    splitHeadlines(scope);
    tagReveals(scope);
    root.classList.add("ready");
    var els = (scope || document).querySelectorAll(".rv");
    els.forEach(function (el) { el.classList.remove("in", "done"); });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        observeReveals(scope);
      });
    });
    updatePillToActive();
  };

  // Header scroll state
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 24); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Sliding pill on desktop nav
  var list = document.querySelector(".site-header .nav-list");
  var pill = null;
  function getActiveLink() {
    if (!list) return null;
    return list.querySelector(".nav-link.active") || list.querySelector(".nav-link");
  }
  function movePill(a) {
    if (!pill || !a || window.innerWidth < 768) {
      if (pill) pill.style.opacity = "0";
      return;
    }
    pill.style.opacity = "1";
    pill.style.width = a.offsetWidth + "px";
    pill.style.height = a.offsetHeight + "px";
    pill.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
  }
  function updatePillToActive() {
    movePill(getActiveLink());
  }
  if (list) {
    pill = document.createElement("span");
    pill.className = "nav-pill";
    list.appendChild(pill);
    list.querySelectorAll(".nav-link").forEach(function (a) {
      a.addEventListener("mouseenter", function () { movePill(a); });
      a.addEventListener("focus", function () { movePill(a); });
    });
    list.addEventListener("mouseleave", updatePillToActive);
    window.addEventListener("resize", updatePillToActive);
    window.addEventListener("load", updatePillToActive);
    setTimeout(updatePillToActive, 80);
  }

  // Mobile side navigation drawer
  if (header && list && !header.querySelector(".menu-btn")) {
    var nav = header.querySelector("nav");
    var headerInner = header.querySelector(".header-inner");
    list.id = list.id || "navList";
    list.querySelectorAll("li").forEach(function (li, i) { li.style.setProperty("--n", i); });
    var btn = document.createElement("button");
    btn.className = "menu-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", "باز کردن منو");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", list.id);
    btn.innerHTML = "<span></span><span></span>";
    var backdrop = document.createElement("button");
    backdrop.className = "nav-backdrop";
    backdrop.type = "button";
    backdrop.setAttribute("aria-label", "بستن منو");
    if (headerInner && nav) {
      headerInner.insertBefore(btn, nav);
      headerInner.insertBefore(backdrop, nav);
    }
    function setMenu(open) {
      root.classList.toggle("nav-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
      document.body.style.overflow = open ? "hidden" : "";
    }
    btn.addEventListener("click", function () { setMenu(!root.classList.contains("nav-open")); });
    backdrop.addEventListener("click", function () { setMenu(false); });
    list.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    matchMedia("(min-width: 768px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });
  }

  // Initial setup
  function init() {
    splitHeadlines(document);
    tagReveals(document);
    setTimeout(function () {
      root.classList.add("ready");
      observeReveals(document);
      updatePillToActive();
    }, 120);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  if (reduce) return;

  // Click ripple on buttons
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".btn");
    if (!b) return;
    var r = b.getBoundingClientRect();
    var d = Math.max(r.width, r.height) * 2;
    var s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 900);
  });

  // Magnetic primary buttons + 3D perspective card tilt on mouse
  if (fine) {
    document.addEventListener("pointermove", function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      var b = t.closest(".btn-primary");
      if (b) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) / r.width) * 10 + "px," + ((e.clientY - r.top - r.height / 2) / r.height) * 8 + "px)";
      }
      var c = t.closest(".grid > .card.done");
      if (c) {
        var cr = c.getBoundingClientRect();
        var x = (e.clientX - cr.left) / cr.width - 0.5;
        var y = (e.clientY - cr.top) / cr.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (-y * 5) + "deg) rotateY(" + (x * 5) + "deg)";
      }
    });
    document.addEventListener("pointerout", function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      var b = t.closest(".btn-primary");
      if (b && !b.contains(e.relatedTarget)) b.style.transform = "";
      var c = t.closest(".grid > .card");
      if (c && !c.contains(e.relatedTarget)) c.style.transform = "";
    });
  }
})();
