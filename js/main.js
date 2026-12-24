/* آکادمی فونیکس - Beta 1 */


(function initIntake() {
  "use strict";
  const form = document.getElementById("intakeForm");
  if (!form) return;

  const $ = (id) => document.getElementById(id);
  const steps = Array.from(form.querySelectorAll(".intake-step"));
  const pills = Array.from(document.querySelectorAll(".step-pill"));
  const prevBtn = $("prevStepBtn");
  const nextBtn = $("nextStepBtn");
  const submitBtn = $("submitIntakeBtn");
  const copyBtn = $("copySummaryBtn");
  const summaryBox = $("intakeSummary");
  const status = $("formStatus");
  let current = 0;

  // مخفی‌سازی اولیه HTML با style انجام شده؛ از اینجا به بعد با hidden
  [...steps, prevBtn, nextBtn, submitBtn, copyBtn, summaryBox].forEach((el) => {
    el.style.display = "";
  });
  copyBtn.hidden = summaryBox.hidden = true;

  function showStep(index, moveFocus) {
    current = Math.max(0, Math.min(steps.length - 1, index));
    steps.forEach((step, i) => (step.hidden = i !== current));
    pills.forEach((pill, i) => {
      pill.classList.toggle("active", i === current);
      if (i === current) pill.setAttribute("aria-current", "step");
      else pill.removeAttribute("aria-current");
    });
    const last = current === steps.length - 1;
    prevBtn.hidden = current === 0;
    nextBtn.hidden = last;
    submitBtn.hidden = !last;
    if (moveFocus) {
      const heading = steps[current].querySelector("h2");
      heading.tabIndex = -1;
      heading.focus();
    }
  }

  function setError(field, message) {
    const group = field.closest(".form-group");
    let note = group.querySelector(".error");
    if (!message) {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
      if (note) note.remove();
      return;
    }
    if (!note) {
      note = document.createElement("span");
      note.className = "error";
      note.id = field.id + "-error";
      group.appendChild(note);
    }
    note.textContent = message;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", note.id);
  }

  // فاصله خالی هم «پرنشده» حساب می‌شود
  function isValid(field) {
    if (!field.required) return true;
    return field.type === "checkbox" ? field.checked : field.value.trim() !== "";
  }

  function validateStep(index) {
    let firstBad = null;
    steps[index].querySelectorAll("input, select, textarea").forEach((field) => {
      const ok = isValid(field);
      setError(field, ok ? "" : "پر کردن این مورد الزامی است.");
      if (!ok && !firstBad) firstBad = field;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function buildSummary() {
    const lines = ["آکادمی فونیکس | خلاصه پرسشنامه ارزیابی اولیه", "------------------------------"];
    form.querySelectorAll("input, select, textarea").forEach((field) => {
      if (field.type === "checkbox") return;
      const label = form.querySelector('label[for="' + field.id + '"]');
      const name = label.textContent.replace("*", "").trim();
      lines.push(name + ": " + (field.value.trim() || "—"));
    });
    return lines.join("\n");
  }

  function legacyCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length); // Safari iOS
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }

  function report(ok) {
    status.textContent = ok ? "خلاصه کپی شد." : "کپی انجام نشد؛ متن را دستی انتخاب و کپی کنید.";
  }

  function goNext() {
    if (validateStep(current)) showStep(current + 1, true);
  }

  prevBtn.addEventListener("click", () => showStep(current - 1, true));
  nextBtn.addEventListener("click", goNext);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (current < steps.length - 1) return goNext(); // کلید Enter
    for (let i = 0; i < steps.length; i++) {
      showStep(i);
      if (!validateStep(i)) return;
    }
    summaryBox.textContent = buildSummary();
    summaryBox.hidden = copyBtn.hidden = false;
    status.textContent = "خلاصه آماده است.";
    summaryBox.focus();
  });

  // پس از هر تغییر، خلاصه قدیمی پنهان می‌شود
  function onEdit(event) {
    if (isValid(event.target)) setError(event.target, "");
    summaryBox.hidden = copyBtn.hidden = true;
    status.textContent = "";
  }
  form.addEventListener("input", onEdit);
  form.addEventListener("change", onEdit);

  copyBtn.addEventListener("click", () => {
    const text = summaryBox.textContent;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => report(true), () => report(legacyCopy(text)));
    } else {
      report(legacyCopy(text));
    }
  });

  showStep(0);
})();

/* ---------- آزمون‌ها (v4): پاسخ بله/خیر، فقط جمع‌آوری و کپی؛ بدون نمره‌گذاری ---------- */
(function initTests() {
  "use strict";
  const area = document.getElementById("testArea");
  if (!area || !window.TESTS) return;

  const intro = area.innerHTML;
  const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  let key, test, idx, answers, who;

  function qNumber(s, q) {
    if (!test.globalNumbers) return q + 1;
    let n = 0;
    for (let i = 0; i < s; i++) n += test.sections[i].qs.length;
    return n + q + 1;
  }

  function render(html) {
    area.innerHTML = html;
    const h = area.querySelector("h2");
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
    area.scrollIntoView({ block: "start" });
  }

  function start(k) {
    key = k; test = window.TESTS[k]; idx = 0; answers = {}; who = "";
    showSection();
  }

  function showSection() {
    const total = test.sections.length;
    const sec = test.sections[idx];
    const qs = sec.qs.map((text, q) => {
      const id = idx + "-" + q;
      const cur = answers[id];
      const opt = (v) => '<label class="yn"><input type="radio" name="q' + id + '" value="' + v + '"' + (cur === v ? " checked" : "") + "><span>" + v + "</span></label>";
      return '<div class="q" role="radiogroup" aria-labelledby="ql' + id + '" data-id="' + id + '"><p class="ql" id="ql' + id + '"><b>' + fa(qNumber(idx, q)) + ".</b> " + text + '</p><div class="yn-row">' + opt("بله") + opt("خیر") + "</div></div>";
    }).join("");
    const nameField = idx === 0
      ? '<div class="form-group"><label for="testWho">نام یا نام مستعار (اختیاری)</label><input id="testWho" type="text" autocomplete="off" value="' + who.replace(/"/g, "&quot;") + '"></div>'
      : "";
    render(
      "<h2>" + test.title + "</h2>" +
      '<p class="muted">' + test.intro + "</p>" +
      '<div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="' + total + '" aria-valuenow="' + (idx + 1) + '"><span style="width:' + ((idx + 1) / total) * 100 + '%"></span></div>' +
      '<p class="status">بخش ' + fa(idx + 1) + " از " + fa(total) + "</p>" +
      '<form id="testForm" novalidate>' + nameField + qs +
      '<p id="testMsg" class="error" role="alert"></p>' +
      '<div class="btn-group">' +
      '<button type="button" class="btn btn-ghost" id="testPrev">' + (idx === 0 ? "بازگشت به فهرست" : "بخش قبل") + "</button>" +
      '<button type="submit" class="btn btn-primary">' + (idx === total - 1 ? "ساخت خلاصه پاسخ‌ها" : "بخش بعد") + "</button>" +
      "</div></form>"
    );
    const form = $("testForm");
    form.addEventListener("change", (e) => {
      if (e.target.type === "radio") {
        answers[e.target.name.slice(1)] = e.target.value;
        e.target.closest(".q").classList.remove("q-missing");
        $("testMsg").textContent = "";
      }
    });
    form.addEventListener("input", (e) => { if (e.target.id === "testWho") who = e.target.value.trim(); });
    form.addEventListener("submit", (e) => { e.preventDefault(); next(); });
    $("testPrev").addEventListener("click", () => {
      if (idx === 0) { area.innerHTML = intro; area.scrollIntoView({ block: "start" }); return; }
      idx--; showSection();
    });
  }

  function $(id) { return document.getElementById(id); }

  function next() {
    const missing = test.sections[idx].qs.map((_, q) => idx + "-" + q).filter((id) => !answers[id]);
    area.querySelectorAll(".q").forEach((f) => f.classList.toggle("q-missing", missing.includes(f.dataset.id)));
    if (missing.length) {
      $("testMsg").textContent = "به " + fa(missing.length) + " سؤال این بخش هنوز پاسخ نداده‌اید.";
      area.querySelector(".q-missing").scrollIntoView({ block: "center" });
      return;
    }
    if (idx < test.sections.length - 1) { idx++; showSection(); return; }
    showSummary();
  }

  function buildSummary() {
    const lines = ["آکادمی فونیکس | " + test.title, "ب = بله ، خ = خیر"];
    if (who) lines.push("نام: " + who);
    lines.push("------------------------------");
    test.sections.forEach((sec, s) => {
      const row = sec.qs.map((_, q) => fa(qNumber(s, q)) + ":" + (answers[s + "-" + q] === "بله" ? "ب" : "خ")).join(" ");
      lines.push(fa(s + 1) + ". " + sec.title, row, "");
    });
    return lines.join("\n").trim();
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => legacy(text));
    }
    return Promise.resolve(legacy(text));
  }
  function legacy(text) {
    const t = document.createElement("textarea");
    t.value = text; t.readOnly = true;
    t.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(t); t.select(); t.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    t.remove();
    return ok;
  }

  function showSummary() {
    const text = buildSummary();
    render(
      "<h2>پاسخ‌ها آماده است</h2>" +
      '<p class="muted">متن زیر را کپی کنید و از <a href="contact.html">واتساپ یا ایمیل</a> برای دکتر نوری بفرستید. پاسخ‌ها جایی ذخیره نمی‌شوند.</p>' +
      '<div id="testSummary" class="summary-box" tabindex="-1"></div>' +
      '<p id="testStatus" class="status" role="status"></p>' +
      '<div class="btn-group">' +
      '<button type="button" class="btn btn-primary" id="testCopy">کپی متن پاسخ‌ها</button>' +
      '<button type="button" class="btn btn-ghost" id="testBack">بازگشت به آخرین بخش</button>' +
      '<button type="button" class="btn btn-ghost" id="testHome">فهرست آزمون‌ها</button></div>'
    );
    $("testSummary").textContent = text;
    $("testCopy").addEventListener("click", () => copyText(text).then((ok) => {
      $("testStatus").textContent = ok ? "متن کپی شد." : "کپی انجام نشد؛ متن را دستی انتخاب و کپی کنید.";
    }));
    $("testBack").addEventListener("click", showSection);
    $("testHome").addEventListener("click", () => { area.innerHTML = intro; area.scrollIntoView({ block: "start" }); });
  }

  document.querySelectorAll("[data-start]").forEach((btn) =>
    btn.addEventListener("click", () => start(btn.dataset.start)));
})();
