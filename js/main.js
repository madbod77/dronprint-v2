/* ═══════════════════════════════════════════════════════════════
   DRONPRINT v2 — main.js (Veblix Studio)
   Лоадер · sticky-nav · scroll-reveal · слайдер · count-up · i18n · форма→Telegram
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ── КОНФІГ ── (Богдане: підстав реальний Telegram-хендл) */
  var TG_USERNAME = "dronprint";              // t.me/<username>
  var TG_URL = "https://t.me/" + TG_USERNAME;

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ───────── 1 · LOADER (ring %) ───────── */
  (function loader() {
    var el = $("#loader"), bar = $("#loaderBar"), pct = $("#loaderPct");
    if (!el) return;
    var C = 2 * Math.PI * 54;           // 339.292
    var p = 0;
    function set(v) {
      v = Math.min(100, v);
      if (bar) bar.style.strokeDashoffset = C * (1 - v / 100);
      if (pct) pct.textContent = Math.round(v) + "%";
    }
    set(0);
    var tick = setInterval(function () {
      p += Math.random() * 16 + 6;
      if (p >= 100) { p = 100; clearInterval(tick); }
      set(p);
    }, 130);

    function finish() {
      set(100);
      setTimeout(function () { el.classList.add("is-done"); document.body.classList.remove("no-scroll"); }, 280);
    }
    // дочекатись load або таймаут-fallback
    var done = false;
    function once() { if (done) return; done = true; clearInterval(tick); finish(); }
    window.addEventListener("load", function () { setTimeout(once, 350); });
    setTimeout(once, 2600); // fallback, щоб ніколи не зависнути
  })();

  /* ───────── 2 · STICKY NAV ───────── */
  (function nav() {
    var nav = $("#nav");
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle("is-stuck", window.scrollY > 24); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  })();

  /* ───────── 3 · SCROLL REVEAL ───────── */
  (function reveal() {
    var items = $$(".reveal");
    if (!items.length || reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (i) { i.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (i) { io.observe(i); });
  })();

  /* ───────── 4 · COUNT-UP ───────── */
  (function countUp() {
    var nums = $$(".count");
    if (!nums.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nums.forEach(function (n) { n.textContent = n.getAttribute("data-to") + (n.getAttribute("data-suffix") || ""); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target, to = parseInt(n.getAttribute("data-to"), 10), sfx = n.getAttribute("data-suffix") || "";
        var start = null, dur = 1300;
        function step(ts) {
          if (!start) start = ts;
          var k = Math.min(1, (ts - start) / dur);
          var eased = 1 - Math.pow(1 - k, 3);
          n.textContent = Math.round(to * eased) + sfx;
          if (k < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        io.unobserve(n);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  })();

  /* ───────── 5 · SLIDER (каталог) ───────── */
  (function slider() {
    var track = $("#sliderTrack");
    if (!track) return;
    var slides = $$(".slide", track);
    var cur = $("#slideCur"), total = $("#slideTotal"), dotsWrap = $("#slideDots");
    var i = 0, n = slides.length, autoTimer = null;

    if (total) total.textContent = ("0" + n).slice(-2);

    // dots
    var dots = [];
    if (dotsWrap) {
      slides.forEach(function (_, k) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Слайд " + (k + 1));
        if (k === 0) b.classList.add("is-active");
        b.addEventListener("click", function () { go(k, true); });
        dotsWrap.appendChild(b);
        dots.push(b);
      });
    }

    function go(idx, user) {
      i = (idx + n) % n;
      track.style.transform = "translateX(" + (-i * 100) + "%)";
      slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); });
      if (cur) cur.textContent = ("0" + (i + 1)).slice(-2);
      if (user) restart();
    }
    function next() { go(i + 1); }
    function prev() { go(i - 1); }

    function restart() {
      if (reduceMotion) return;
      clearInterval(autoTimer);
      autoTimer = setInterval(next, 6000);
    }

    var nx = $("#slideNext"), pv = $("#slidePrev");
    if (nx) nx.addEventListener("click", function () { next(); restart(); });
    if (pv) pv.addEventListener("click", function () { prev(); restart(); });

    // keyboard
    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { next(); restart(); }
      else if (e.key === "ArrowLeft") { prev(); restart(); }
    });

    // swipe / drag
    var x0 = null;
    var sl = $("#slider");
    function down(x) { x0 = x; }
    function up(x) {
      if (x0 === null) return;
      var dx = x - x0;
      if (Math.abs(dx) > 45) { dx < 0 ? next() : prev(); restart(); }
      x0 = null;
    }
    sl.addEventListener("touchstart", function (e) { down(e.touches[0].clientX); }, { passive: true });
    sl.addEventListener("touchend", function (e) { up(e.changedTouches[0].clientX); }, { passive: true });
    sl.addEventListener("mousedown", function (e) { down(e.clientX); });
    sl.addEventListener("mouseup", function (e) { up(e.clientX); });

    // пауза при наведенні
    sl.addEventListener("mouseenter", function () { clearInterval(autoTimer); });
    sl.addEventListener("mouseleave", restart);

    go(0);
    restart();
  })();

  /* ───────── 6 · i18n UA/EN ───────── */
  (function i18n() {
    var btn = $("#langToggle");
    var KEY = "dronprint_lang";
    function apply(lang) {
      var en = lang === "en";
      document.documentElement.lang = en ? "en" : "uk";
      document.body.classList.toggle("en", en);
      $$("[data-ua]").forEach(function (el) {
        var v = el.getAttribute(en ? "data-en" : "data-ua");
        if (v != null) el.textContent = v;
      });
      $$("[data-ua-ph]").forEach(function (el) {
        var v = el.getAttribute(en ? "data-en-ph" : "data-ua-ph");
        if (v != null) el.setAttribute("placeholder", v);
      });
      try { localStorage.setItem(KEY, lang); } catch (e) {}
    }
    var saved = "ua";
    try { saved = localStorage.getItem(KEY) || "ua"; } catch (e) {}
    apply(saved);
    if (btn) btn.addEventListener("click", function () {
      apply(document.body.classList.contains("en") ? "ua" : "en");
    });
  })();

  /* ───────── 7 · ФОРМА → TELEGRAM ───────── */
  (function orderForm() {
    var form = $("#orderForm"), note = $("#formNote");
    if (!form) return;
    var EN = function () { return document.body.classList.contains("en"); };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#name").value.trim();
      var contact = $("#contact").value.trim();
      var part = $("#part").value;
      var brief = $("#brief").value.trim();

      if (!name || !contact) {
        note.classList.add("is-warn");
        note.textContent = EN() ? "Please fill in name and contact." : "Заповни ім'я та контакт.";
        return;
      }
      note.classList.remove("is-warn");

      var msg =
        "🛩 DRONPRINT — заявка на друк\n" +
        "• Ім'я: " + name + "\n" +
        "• Контакт: " + contact + "\n" +
        "• Деталь: " + part + "\n" +
        (brief ? "• Задача: " + brief + "\n" : "");

      // 1) копіюємо в буфер (щоб вставити в чат)
      var copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () { copied = true; }).catch(function () {});
      }
      // 2) відкриваємо Telegram-чат
      window.open(TG_URL, "_blank", "noopener");

      note.textContent = EN()
        ? "Telegram opened — paste your request (copied to clipboard)."
        : "Telegram відкрито — встав заявку (вже скопійовано в буфер).";
      form.reset();
    });
  })();

  /* ───────── 8 · рік у футері ───────── */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

})();
