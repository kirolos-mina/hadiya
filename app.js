/* ============ هدية — app ============ */
(function () {
  "use strict";

  /* ---------- القيم الافتراضية لو content.json ناقص أو مش موجود ---------- */
  var DEFAULTS = {
    codeWord: "1234",
    gateHint: "اكتب الكلمة السرية",
    envelopeScript: "هدية صغيرة",
    envelopeHint: "اضغط على الختم",
    letterTitle: "أغلى حد عندي",
    letterBody: "دي أول سطر في الرسالة.\nغيّر الكلام من ملف content.json.",
    letterButton: "أيامنا سوا",
    since: "2026-01-31T17:39:00+02:00",
    sinceLabel: "من",
    countdownTitle: "بقائنا سوا",
    countdownNote: "وكل ثانية بتعدي بتقرّبنا أكتر",
    timelineTitle: "تواريخ مش هتنساها",
    timeline: [
      { label: "أول مرة قابلتها", date: "2026-01-31" },
      { label: "أول عيد مع بعض", date: "2026-04-12" }
    ],
    treeTitle: "شجرتنا",
    treeNote: "كل صورة هنا وراها حكاية، ولسه في حكايات كتير جاية",
    treeCaption: "حطيت الصور دي عشان ملناش صور مع بعض 😂",
    treePhotos: [
      { src: "photos/tree-1.jpg", caption: "" },
      { src: "photos/tree-2.jpg", caption: "" },
      { src: "photos/tree-3.jpg", caption: "" },
      { src: "photos/tree-4.jpg", caption: "" },
      { src: "photos/tree-5.jpg", caption: "" },
      { src: "photos/tree-6.jpg", caption: "" }
    ],
    music: "music-christmas.mp3",
    ending: "كل سنة وإنت معايا ❤️",
    againLabel: "اقرأها تاني"
  };

  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;

  /* ---------- أدوات ---------- */
  function fmtDate(value, fallback) {
    if (!value) return fallback || "";
    var d = new Date(String(value).length <= 10 ? value + "T00:00:00" : value);
    if (isNaN(d.getTime())) return String(value);
    return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }

  function normCode(s) {
    return String(s == null ? "" : s)
      .trim()
      .toLowerCase()
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/\s+/g, " ");
  }

  function setText(id, value) {
    var el = $(id);
    if (el && value != null && value !== "") el.textContent = value;
  }

  function merge(base, extra) {
    var out = {};
    var k;
    for (k in base) if (Object.prototype.hasOwnProperty.call(base, k)) out[k] = base[k];
    if (extra && typeof extra === "object") {
      for (k in extra) {
        if (!Object.prototype.hasOwnProperty.call(extra, k)) continue;
        var v = extra[k];
        if (v === null || v === undefined || v === "") continue;
        if (Array.isArray(v) && !v.length) continue;
        out[k] = v;
      }
    }
    return out;
  }

  /* ---------- تحميل المحتوى ---------- */
  function loadContent() {
    return fetch("content.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .catch(function () { return {}; })
      .then(function (json) { return merge(DEFAULTS, json); });
  }

  /* ---------- رسم المحتوى ---------- */
  function render(c) {
    document.title = c.pageTitle || document.title;

    setText("gateHint", c.gateHint);
    setText("envScript", c.envelopeScript);
    setText("envHint", c.envelopeHint);
    setText("letterTitle", c.letterTitle);
    setText("letterButton", c.letterButton);
    setText("countdownTitle", c.countdownTitle);
    setText("countdownNote", c.countdownNote);
    setText("timelineTitle", c.timelineTitle);
    setText("treeTitle", c.treeTitle);
    setText("treeCaption", c.treeCaption);
    setText("treeNote", c.treeNote);
    setText("endText", c.ending);
    setText("credit", c.credit || "");

    var againBtn = $("again");
    if (againBtn) againBtn.textContent = c.againLabel || DEFAULTS.againLabel;

    /* الجواب */
    var body = $("letterBody");
    body.innerHTML = "";
    String(c.letterBody || "").split(/\n/).forEach(function (line) {
      var p = document.createElement("p");
      p.textContent = line.trim() === "" ? "\u00A0" : line;
      body.appendChild(p);
    });

    /* since */
    var sinceEl = $("sinceLine");
    sinceEl.textContent = (c.sinceLabel || "من") + " " + fmtDate(c.since, "");

    /* التواريخ */
    var list = $("tlList");
    list.innerHTML = "";
    (Array.isArray(c.timeline) ? c.timeline : DEFAULTS.timeline).forEach(function (item) {
      if (!item) return;
      var li = document.createElement("li");
      var card = document.createElement("div");
      card.className = "tl-card";

      var label = document.createElement("p");
      label.className = "tl-label";
      label.textContent = item.label || "";

      var date = document.createElement("p");
      date.className = "tl-date";
      date.textContent = item.dateLabel || fmtDate(item.date, "");

      card.appendChild(label);
      card.appendChild(date);
      li.appendChild(card);
      list.appendChild(li);
    });
  }

  /* ---------- العداد ---------- */
  function startCountdown(sinceValue) {
    var start = new Date(String(sinceValue).length <= 10 ? sinceValue + "T00:00:00" : sinceValue);
    if (isNaN(start.getTime())) start = new Date();

    var els = { d: $("cdDays"), h: $("cdHours"), m: $("cdMins"), s: $("cdSecs") };

    function pad(n, len) {
      var str = String(n);
      while (str.length < len) str = "0" + str;
      return str;
    }

    function tick() {
      var diff = Date.now() - start.getTime();
      if (diff < 0) diff = 0;
      var total = Math.floor(diff / 1000);
      var days = Math.floor(total / 86400);
      var hours = Math.floor((total % 86400) / 3600);
      var mins = Math.floor((total % 3600) / 60);
      var secs = total % 60;

      els.d.textContent = pad(days, 3);
      els.h.textContent = pad(hours, 2);
      els.m.textContent = pad(mins, 2);
      els.s.textContent = pad(secs, 2);
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ---------- نجوم وتلج ---------- */
  function buildSky() {
    var sky = $("sky");
    if (!sky) return;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var count = reduced ? 14 : 46;
    var frag = document.createDocumentFragment();

    for (var i = 0; i < count; i++) {
      var isStar = Math.random() < 0.32;
      var el = document.createElement("span");
      el.className = "flake" + (isStar ? " star" : "");
      var size = isStar ? 8 + Math.random() * 6 : 1.5 + Math.random() * 3.2;
      el.style.left = (Math.random() * 100).toFixed(2) + "%";
      el.style.width = size + "px";
      el.style.height = size + "px";
      if (isStar) el.textContent = Math.random() < 0.5 ? "✦" : "✧";
      el.style.animationDuration = (7 + Math.random() * 9).toFixed(1) + "s";
      el.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s";
      frag.appendChild(el);
    }

    for (var j = 0; j < (reduced ? 3 : 7); j++) {
      var b = document.createElement("span");
      b.className = "bokeh";
      var bs = 26 + Math.random() * 60;
      b.style.width = bs + "px";
      b.style.height = bs + "px";
      b.style.left = (Math.random() * 92).toFixed(2) + "%";
      b.style.top = (Math.random() * 88).toFixed(2) + "%";
      b.style.opacity = (0.25 + Math.random() * 0.35).toFixed(2);
      b.style.animationDuration = (9 + Math.random() * 8).toFixed(1) + "s";
      frag.appendChild(b);
    }

    sky.appendChild(frag);
  }

  /* ---------- ظهور تدريجي عند التمرير ---------- */
  /* ---------- شجرة الكريسمس ---------- */
  var TREE_SLOTS = [
    { side: "l", top: 3, rot: -6 },
    { side: "r", top: 11, rot: 5 },
    { side: "l", top: 34, rot: 4 },
    { side: "r", top: 42, rot: -5 },
    { side: "l", top: 64, rot: -3 },
    { side: "r", top: 68, rot: 6 }
  ];

  function polaroidCard(item, slot, delay) {
    var card = document.createElement("figure");
    card.className = "polaroid";

    var clip = document.createElement("span");
    clip.className = "clip";
    clip.setAttribute("aria-hidden", "true");
    card.appendChild(clip);

    var img = document.createElement("img");
    img.src = item.src;
    img.alt = item.caption || "صورة على الشجرة";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", function () { card.remove(); });
    card.appendChild(img);

    if (item.caption) {
      var cap = document.createElement("figcaption");
      cap.textContent = item.caption;
      card.appendChild(cap);
    }

    if (slot) {
      card.classList.add(slot.side === "l" ? "slot-l" : "slot-r");
      card.style.top = slot.top + "%";
      card.style.setProperty("--rot", slot.rot + "deg");
      card.style.transitionDelay = (delay * 90) + "ms";
      card.style.zIndex = String(10 + slot.top);
    }
    return card;
  }

  function buildTree(list) {
    var wrap = $("treePhotos");
    var strip = $("treeStrip");
    if (!wrap) return;
    wrap.innerHTML = "";
    if (strip) { strip.innerHTML = ""; strip.classList.remove("has"); }

    var photos = (Array.isArray(list) ? list : DEFAULTS.treePhotos)
      .filter(function (p) { return p && p.src; });

    photos.slice(0, TREE_SLOTS.length).forEach(function (item, i) {
      wrap.appendChild(polaroidCard(item, TREE_SLOTS[i], i));
    });

    var extras = photos.slice(TREE_SLOTS.length);
    if (strip && extras.length) {
      extras.forEach(function (item, i) {
        var card = polaroidCard(item, null, 0);
        card.style.setProperty("--rot", (i % 2 ? 4 : -4) + "deg");
        strip.appendChild(card);
      });
      strip.classList.add("has");
    }
  }

  function observeReveals() {
    var items = document.querySelectorAll(".paper, .tl li, .end-text, .tree-photos");
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  /* ---------- الموسيقى ---------- */
  var audio, musicBtn;

  function setMusicState(playing) {
    if (!musicBtn) return;
    musicBtn.classList.toggle("playing", playing);
    musicBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    musicBtn.setAttribute("aria-label", playing ? "إيقاف الموسيقى" : "تشغيل الموسيقى");
  }

  function playMusic() {
    if (!audio) return;
    var p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(function () { setMusicState(true); }).catch(function () { setMusicState(false); });
    } else {
      setMusicState(true);
    }
  }

  function toggleMusic() {
    if (!audio) return;
    if (audio.paused) playMusic();
    else { audio.pause(); setMusicState(false); }
  }

  function initMusic(src) {
    audio = $("bgm");
    musicBtn = $("musicBtn");
    if (!audio || !src) return;
    audio.src = src;
    audio.volume = 0.65;
    audio.addEventListener("play", function () { setMusicState(true); });
    audio.addEventListener("pause", function () { setMusicState(false); });
    musicBtn.addEventListener("click", toggleMusic);
  }

  /* ---------- قلوب ---------- */
  function initHearts() {
    var btn = $("heartBtn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      for (var i = 0; i < 6; i++) {
        (function (i) {
          setTimeout(function () {
            var h = document.createElement("span");
            h.className = "heart-fly";
            h.textContent = Math.random() < 0.5 ? "❤" : "♡";
            var r = btn.getBoundingClientRect();
            h.style.left = (r.left + 10) + "px";
            h.style.top = (r.top + 8) + "px";
            h.style.setProperty("--dx", (Math.random() * 90 - 45).toFixed(0) + "px");
            h.style.fontSize = (14 + Math.random() * 12).toFixed(0) + "px";
            document.body.appendChild(h);
            setTimeout(function () { h.remove(); }, 1700);
          }, i * 110);
        })(i);
      }
    });
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    buildSky();
    initHearts();
    root.classList.add("locked");

    loadContent().then(function (c) {
      render(c);
      buildTree(c.treePhotos);
      startCountdown(c.since || DEFAULTS.since);
      initMusic(c.music || DEFAULTS.music);
      wireGate(c);
      wireEnvelope();
      wireNav();
      observeReveals();
    });
  }

  /* شاشة الكلمة السرية */
  function wireGate(c) {
    var gate = $("gate");
    var form = $("gateForm");
    var input = $("codeInput");
    var error = $("gateError");
    var wanted = normCode(c.codeWord || DEFAULTS.codeWord);

    setTimeout(function () { input.focus({ preventScroll: true }); }, 400);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (normCode(input.value) === wanted) {
        error.textContent = "";
        error.classList.remove("show");
        gate.classList.add("gone");
        root.classList.remove("locked");
        var envScreen = $("envScreen");
        if (envScreen) envScreen.classList.add("reveal");
        window.scrollTo(0, 0);
      } else {
        error.textContent = c.gateError || "الكلمة مش صح، جرّب تاني";
        error.classList.add("show");
        input.classList.remove("shake");
        void input.offsetWidth;
        input.classList.add("shake");
        input.select();
      }
    });

    input.addEventListener("input", function () {
      if (error.classList.contains("show")) error.classList.remove("show");
    });
  }

  /* الظرف */
  function wireEnvelope() {
    var env = $("env");
    var seal = $("seal");

    function open() {
      if (env.classList.contains("open")) return;
      env.classList.add("open");
      playMusic();
      setTimeout(function () {
        var target = $("letter");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 1650);
    }

    seal.addEventListener("click", function (e) { e.stopPropagation(); open(); });
    env.addEventListener("click", open);
  }

  /* التنقل */
  function wireNav() {
    var controls = $("controls");

    var toCount = $("toCount");
    if (toCount) toCount.addEventListener("click", function () {
      var t = $("count");
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    var again = $("again");
    if (again) again.addEventListener("click", function () {
      var env = $("env");
      env.classList.remove("open");
      var envScreen = $("envScreen");
      if (envScreen) envScreen.classList.remove("reveal");
      var gate = $("gate");
      gate.classList.remove("gone");
      root.classList.add("locked");
      $("codeInput").value = "";
      window.scrollTo(0, 0);
    });

    /* إظهار الأزرار العائمة بعد الدخول */
    var gate = $("gate");
    var mo = new MutationObserver(function () {
      if (gate.classList.contains("gone")) controls.classList.add("show");
      else controls.classList.remove("show");
    });
    mo.observe(gate, { attributes: true, attributeFilter: ["class"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
