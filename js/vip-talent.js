/* موتور اجرای آزمون‌های سه‌مرحله‌ای و پرسشنامه جامع ۴۰ مرحله‌ای VIP — آکادمی فونیکس */
(function () {
  "use strict";

  var data = window.PA_VIP_DATA;
  var runnerEl = document.getElementById("vipRunner");
  if (!data || !runnerEl) return;

  var STORAGE_PREFIX = "pa_vip_v1_";
  var allTests = {};
  data.stages.forEach(function (stage) {
    stage.tests.forEach(function (t) {
      allTests[t.id] = { stageTitle: stage.badge + " — " + stage.title, test: t };
    });
  });

  function loadState(key) {
    try {
      var raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveState(key, obj) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(obj));
    } catch (e) {
      // مرورگر اجازه ذخیره ندارد
    }
  }

  function clearState(key) {
    try {
      localStorage.removeItem(STORAGE_PREFIX + key);
    } catch (e) {
      // نادیده بگیر
    }
  }

  function copyText(text, statusEl) {
    function done(ok) {
      if (!statusEl) return;
      statusEl.textContent = ok
        ? "متن خلاصه کپی شد. می‌توانید آن را در واتساپ یا ایمیل ارسال کنید."
        : "کپی خودکار انجام نشد؛ متن داخل کادر را انتخاب و دستی کپی کنید.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done(true);
      }, function () {
        fallback();
      });
    } else {
      fallback();
    }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        done(ok);
      } catch (e) {
        done(false);
      }
    }
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (children) {
      children.forEach(function (ch) {
        if (typeof ch === "string") node.appendChild(document.createTextNode(ch));
        else if (ch) node.appendChild(ch);
      });
    }
    return node;
  }

  function scrollToRunner() {
    runnerEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function updateYesNoProgress(state, total, fillEl, labelLeft, labelRight) {
    var answered = 0;
    var yesCount = 0;
    for (var i = 0; i < total; i++) {
      if (state[i] === "بله" || state[i] === "خیر") {
        answered++;
        if (state[i] === "بله") yesCount++;
      }
    }
    var pct = total ? Math.round((answered / total) * 100) : 0;
    fillEl.style.width = pct + "%";
    labelLeft.textContent = "پاسخ‌داده‌شده: " + answered + " از " + total;
    labelRight.textContent = "تعداد «بله»: " + yesCount;
  }

  function renderYesNoTest(testId) {
    var entry = allTests[testId];
    if (!entry) return;
    var t = entry.test;
    var state = loadState(testId);
    var total = t.questions.length;

    runnerEl.innerHTML = "";

    var head = el("div", { class: "vip-runner-head" }, [
      el("div", null, [
        el("span", { class: "badge", text: entry.stageTitle }),
        el("h2", { text: t.title }),
        el("p", { class: "muted", text: t.goal })
      ]),
      el("button", { type: "button", class: "btn btn-ghost", text: "پاک کردن پاسخ‌ها" })
    ]);

    var fillEl = el("div", { class: "vip-progress-fill" });
    var labelLeft = el("span");
    var labelRight = el("span");
    var progressWrap = el("div", { class: "vip-progress-wrap" }, [
      el("div", { class: "vip-progress-track" }, [fillEl]),
      el("div", { class: "vip-progress-label" }, [labelLeft, labelRight])
    ]);

    var listWrap = el("div");
    var statusEl = el("p", { class: "status", role: "status" });
    var summaryBox = el("div", { class: "summary-box", tabindex: "-1" });
    summaryBox.style.display = "none";

    var copyBtn = el("button", { type: "button", class: "btn btn-secondary", text: "کپی متن خلاصه" });
    copyBtn.style.display = "none";
    var lastSummary = "";

    t.questions.forEach(function (q, idx) {
      var item = el("div", { class: "vip-q-item" + (state[idx] ? " is-answered" : "") });
      var qLabel = el("span", { class: "vip-q-text", text: (idx + 1) + ". " + q });
      var yesBtn = el("button", {
        type: "button",
        class: "vip-yn-btn is-yes",
        "aria-pressed": state[idx] === "بله" ? "true" : "false",
        text: "بله"
      });
      var noBtn = el("button", {
        type: "button",
        class: "vip-yn-btn is-no",
        "aria-pressed": state[idx] === "خیر" ? "true" : "false",
        text: "خیر"
      });

      function pick(val) {
        state[idx] = val;
        saveState(testId, state);
        yesBtn.setAttribute("aria-pressed", val === "بله" ? "true" : "false");
        noBtn.setAttribute("aria-pressed", val === "خیر" ? "true" : "false");
        item.classList.add("is-answered");
        updateYesNoProgress(state, total, fillEl, labelLeft, labelRight);
      }

      yesBtn.addEventListener("click", function () { pick("بله"); });
      noBtn.addEventListener("click", function () { pick("خیر"); });

      item.appendChild(qLabel);
      item.appendChild(el("div", { class: "vip-yn-group" }, [yesBtn, noBtn]));
      listWrap.appendChild(item);
    });

    head.lastChild.addEventListener("click", function () {
      if (!window.confirm("همه پاسخ‌های ذخیره‌شده این آزمون پاک شوند؟")) return;
      clearState(testId);
      renderYesNoTest(testId);
    });

    var buildBtn = el("button", { type: "button", class: "btn btn-primary", text: "ساخت خلاصه پاسخ‌ها" });
    buildBtn.addEventListener("click", function () {
      var missing = [];
      var yesCount = 0;
      var lines = [
        "خلاصه آزمون — آکادمی فونیکس",
        entry.stageTitle,
        t.title,
        "--------------------------------"
      ];
      for (var i = 0; i < total; i++) {
        var ans = state[i];
        if (!ans) {
          missing.push(i + 1);
          lines.push((i + 1) + ". " + t.questions[i] + " => (بی‌پاسخ)");
        } else {
          if (ans === "بله") yesCount++;
          lines.push((i + 1) + ". " + t.questions[i] + " => " + ans);
        }
      }
      lines.push("--------------------------------");
      lines.push("تعداد پاسخ «بله»: " + yesCount + " از " + total);
      if (missing.length) {
        statusEl.textContent = "توجه: سؤال‌های شماره " + missing.slice(0, 8).join("، ") + (missing.length > 8 ? " و..." : "") + " بی‌پاسخ هستند، اما خلاصه ساخته شد.";
      } else {
        statusEl.textContent = "همه سؤال‌ها پاسخ داده شدند. می‌توانید خلاصه را کپی و برای دکتر نوری ارسال کنید.";
      }
      lastSummary = lines.join("\n");
      summaryBox.innerHTML = "";
      summaryBox.appendChild(el("pre", { class: "vip-summary-pre", text: lastSummary }));
      summaryBox.style.display = "block";
      copyBtn.style.display = "inline-flex";
      summaryBox.focus();
    });

    copyBtn.addEventListener("click", function () {
      if (lastSummary) copyText(lastSummary, statusEl);
    });

    var actions = el("div", { class: "vip-actions-bar" }, [
      buildBtn,
      copyBtn,
      el("span", { class: "vip-saved-hint", text: "پاسخ‌ها فقط در مرورگر شما ذخیره می‌شوند." })
    ]);

    runnerEl.appendChild(head);
    runnerEl.appendChild(progressWrap);
    runnerEl.appendChild(listWrap);
    runnerEl.appendChild(actions);
    runnerEl.appendChild(statusEl);
    runnerEl.appendChild(summaryBox);

    updateYesNoProgress(state, total, fillEl, labelLeft, labelRight);
    scrollToRunner();
  }

  function renderVipDeep(startSection) {
    var vip = data.vip;
    var state = loadState(vip.id);
    var currentSection = typeof startSection === "number" ? startSection : 0;
    var totalQuestions = vip.sections.reduce(function (acc, s) { return acc + s.questions.length; }, 0);

    function globalIndex(secIdx, qIdx) {
      var off = 0;
      for (var i = 0; i < secIdx; i++) off += vip.sections[i].questions.length;
      return off + qIdx;
    }

    function countAnswered() {
      var n = 0;
      for (var i = 0; i < totalQuestions; i++) {
        if (state[i] && String(state[i]).trim().length > 0) n++;
      }
      return n;
    }

    runnerEl.innerHTML = "";

    var head = el("div", { class: "vip-runner-head" }, [
      el("div", null, [
        el("span", { class: "vip-badge-gold", text: vip.badge }),
        el("h2", { text: vip.title }),
        el("p", { class: "muted", text: vip.subtitle })
      ]),
      el("button", { type: "button", class: "btn btn-ghost", text: "پاک کردن پاسخ‌ها" })
    ]);

    head.lastChild.addEventListener("click", function () {
      if (!window.confirm("همه پاسخ‌های ذخیره‌شده پرسشنامه ۴۰ مرحله‌ای پاک شوند؟")) return;
      clearState(vip.id);
      renderVipDeep(0);
    });

    var stepper = el("div", { class: "stepper", "aria-label": "بخش‌های پرسشنامه VIP" });
    var sectionTitleEl = el("h3");
    var sectionNoteEl = el("div", { class: "vip-section-note" });
    var fillEl = el("div", { class: "vip-progress-fill" });
    var labelLeft = el("span");
    var labelRight = el("span");
    var progressWrap = el("div", { class: "vip-progress-wrap" }, [
      el("div", { class: "vip-progress-track" }, [fillEl]),
      el("div", { class: "vip-progress-label" }, [labelLeft, labelRight])
    ]);

    var listWrap = el("div");
    var prevBtn = el("button", { type: "button", class: "btn btn-ghost", text: "بخش قبل" });
    var nextBtn = el("button", { type: "button", class: "btn btn-secondary", text: "بخش بعد" });
    var buildBtn = el("button", { type: "button", class: "btn btn-primary", text: "ساخت خلاصه کامل (۴۰ سؤال)" });
    var copyBtn = el("button", { type: "button", class: "btn btn-secondary", text: "کپی متن کامل" });
    copyBtn.style.display = "none";

    var statusEl = el("p", { class: "status", role: "status" });
    var summaryBox = el("div", { class: "summary-box", tabindex: "-1" });
    summaryBox.style.display = "none";
    var lastSummary = "";

    function refreshProgress() {
      var ans = countAnswered();
      var pct = Math.round((ans / totalQuestions) * 100);
      fillEl.style.width = pct + "%";
      labelLeft.textContent = "پاسخ‌داده‌شده: " + ans + " از " + totalQuestions;
      labelRight.textContent = "بخش " + (currentSection + 1) + " از " + vip.sections.length;
    }

    function drawSection() {
      var sec = vip.sections[currentSection];
      stepper.innerHTML = "";
      vip.sections.forEach(function (s, idx) {
        var pill = el("button", {
          type: "button",
          class: "step-pill" + (idx === currentSection ? " active" : ""),
          text: "بخش " + (idx + 1)
        });
        pill.style.cursor = "pointer";
        pill.style.fontFamily = "inherit";
        pill.addEventListener("click", function () {
          currentSection = idx;
          drawSection();
        });
        stepper.appendChild(pill);
      });

      sectionTitleEl.textContent = sec.title;
      sectionNoteEl.textContent = "هدف: " + sec.goal;

      listWrap.innerHTML = "";
      sec.questions.forEach(function (q, qIdx) {
        var gIdx = globalIndex(currentSection, qIdx);
        var val = state[gIdx] || "";
        var item = el("div", { class: "vip-q-item" + (val.trim() ? " is-answered" : "") });
        var label = el("label", { class: "vip-q-text", for: "vip-q-" + gIdx, text: (gIdx + 1) + ". " + q });
        var ta = el("textarea", {
          id: "vip-q-" + gIdx,
          placeholder: "با جزئیات و صادقانه بنویسید..."
        });
        ta.value = val;
        ta.addEventListener("input", function () {
          state[gIdx] = ta.value;
          saveState(vip.id, state);
          if (ta.value.trim()) item.classList.add("is-answered");
          else item.classList.remove("is-answered");
          refreshProgress();
        });
        item.appendChild(label);
        item.appendChild(ta);
        listWrap.appendChild(item);
      });

      prevBtn.style.display = currentSection > 0 ? "inline-flex" : "none";
      nextBtn.style.display = currentSection < vip.sections.length - 1 ? "inline-flex" : "none";
      refreshProgress();
    }

    prevBtn.addEventListener("click", function () {
      if (currentSection > 0) {
        currentSection--;
        drawSection();
        scrollToRunner();
      }
    });

    nextBtn.addEventListener("click", function () {
      if (currentSection < vip.sections.length - 1) {
        currentSection++;
        drawSection();
        scrollToRunner();
      }
    });

    buildBtn.addEventListener("click", function () {
      var lines = [
        "خلاصه پرسشنامه جامع ۴۰ مرحله‌ای VIP — آکادمی فونیکس",
        "«کالبدشکافی هویت و بازسازی مسیر زندگی»",
        "================================"
      ];
      var answered = 0;
      vip.sections.forEach(function (sec, sIdx) {
        lines.push("");
        lines.push("▪ " + sec.title);
        lines.push("--------------------------------");
        sec.questions.forEach(function (q, qIdx) {
          var gIdx = globalIndex(sIdx, qIdx);
          var ans = (state[gIdx] || "").trim();
          if (ans) answered++;
          lines.push((gIdx + 1) + ". " + q);
          lines.push("پاسخ: " + (ans || "(بی‌پاسخ)"));
          lines.push("");
        });
      });
      lines.push("================================");
      lines.push("تعداد سؤالات پاسخ‌داده‌شده: " + answered + " از " + totalQuestions);

      lastSummary = lines.join("\n");
      summaryBox.innerHTML = "";
      summaryBox.appendChild(el("pre", { class: "vip-summary-pre", text: lastSummary }));
      summaryBox.style.display = "block";
      copyBtn.style.display = "inline-flex";
      statusEl.textContent = answered === totalQuestions
        ? "هر ۴۰ سؤال پاسخ داده شدند. می‌توانید متن کامل را کپی و ارسال کنید."
        : answered + " سؤال از " + totalQuestions + " پاسخ داده شده و خلاصه آماده کپی است.";
      summaryBox.focus();
    });

    copyBtn.addEventListener("click", function () {
      if (lastSummary) copyText(lastSummary, statusEl);
    });

    var actions = el("div", { class: "vip-actions-bar" }, [
      prevBtn,
      nextBtn,
      buildBtn,
      copyBtn,
      el("span", { class: "vip-saved-hint", text: "ذخیره خودکار در مرورگر شما فعال است." })
    ]);

    runnerEl.appendChild(head);
    runnerEl.appendChild(progressWrap);
    runnerEl.appendChild(stepper);
    runnerEl.appendChild(sectionTitleEl);
    runnerEl.appendChild(sectionNoteEl);
    runnerEl.appendChild(listWrap);
    runnerEl.appendChild(actions);
    runnerEl.appendChild(statusEl);
    runnerEl.appendChild(summaryBox);

    drawSection();
    scrollToRunner();
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-vip-start]");
    if (!btn) return;
    var id = btn.getAttribute("data-vip-start");
    if (id === "vip_deep_40") {
      renderVipDeep(0);
    } else if (allTests[id]) {
      renderYesNoTest(id);
    }
  });
})();
