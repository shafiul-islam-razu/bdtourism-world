/*
  BD Tourism . World: home page hero photo slider
  Photos, captions and alt text are in index.html (.hs-slide figures).
  Controls (thumbnails, arrows, progress bar, pause button) are built here,
  so with JavaScript off the first photo simply shows as a still image.
*/
(function () {
  "use strict";

  var HS_INTERVAL = 6500;   // ms each photo stays (keep equal to --hs-interval in hero-slider.css)
  var HS_FADE = 1400;       // ms cross-fade (keep equal to --hs-fade)

  var hero = document.querySelector(".hero");
  var wrap = document.getElementById("hsSlides");
  var ui = document.getElementById("hsUi");
  if (!hero || !wrap || !ui) return;

  var slides = Array.prototype.slice.call(wrap.querySelectorAll(".hs-slide"));
  var n = slides.length;
  if (n < 2) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = 0, timer = null, remaining = HS_INTERVAL, startedAt = 0, reqId = 0;
  var userPaused = reduce;      // visitors who ask for less motion get a still photo until they press play
  var hoverPause = false, focusPause = false, inView = true;
  var loaded = [];

  function pad(i) { return (i < 10 ? "0" : "") + i; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  /* ---------- build controls ---------- */
  var ICON_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  var ICON_PAUSE = '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>';
  var ICON_PLAY = '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>';

  var rail = el("div", "hs-rail");
  rail.setAttribute("role", "group");
  rail.setAttribute("aria-label", "Choose a photo");
  var bar = el("div", "hs-bar");
  var thumbs = [], segs = [];

  slides.forEach(function (s, i) {
    var cap = s.getAttribute("data-caption") || ("Photo " + (i + 1));
    s.setAttribute("role", "group");
    s.setAttribute("aria-roledescription", "slide");
    s.setAttribute("aria-label", (i + 1) + " of " + n + ": " + cap);

    var t = el("button", "hs-thumb");
    t.type = "button";
    t.setAttribute("aria-label", "Show photo " + (i + 1) + ": " + cap);
    var ti = new Image();
    ti.alt = ""; ti.decoding = "async"; ti.loading = "lazy";
    ti.width = 192; ti.height = 128;
    ti.src = s.getAttribute("data-thumb") || "";
    t.appendChild(ti);
    t.addEventListener("click", function () { goTo(i, true); });
    rail.appendChild(t); thumbs.push(t);

    var g = el("button", "hs-seg", '<span class="hs-fill"></span>');
    g.type = "button";
    g.setAttribute("aria-label", "Go to photo " + (i + 1));
    g.addEventListener("click", function () { goTo(i, true); });
    bar.appendChild(g); segs.push(g);
  });

  var meta = el("div", "hs-meta");
  var capBox = el("div", "hs-cap", '<span class="hs-cap-t"></span><span class="hs-cap-c">Photo &middot; Shafiul Islam Razu</span>');
  var capT = capBox.querySelector(".hs-cap-t");
  var count = el("div", "hs-count");
  var countB = el("b"); var countTail = el("span");
  count.appendChild(countB); count.appendChild(countTail);
  countTail.textContent = "/ " + pad(n);
  var btns = el("div", "hs-btns");
  var bToggle = el("button", "hs-btn hs-toggle", ICON_PAUSE + ICON_PLAY);
  bToggle.type = "button";
  var bPrev = el("button", "hs-btn hs-prev", ICON_PREV); bPrev.type = "button"; bPrev.setAttribute("aria-label", "Previous photo");
  var bNext = el("button", "hs-btn hs-next", ICON_NEXT); bNext.type = "button"; bNext.setAttribute("aria-label", "Next photo");
  btns.appendChild(bToggle); btns.appendChild(bPrev); btns.appendChild(bNext);
  meta.appendChild(capBox); meta.appendChild(count); meta.appendChild(btns);

  ui.appendChild(rail); ui.appendChild(bar); ui.appendChild(meta);

  /* ---------- image loading (first photo is in the HTML, the rest load after the page) ---------- */
  function ensureLoaded(i) {
    if (loaded[i]) return loaded[i];
    var img = slides[i].querySelector("img");
    loaded[i] = new Promise(function (resolve) {
      if (!img) return resolve();
      var done = false;
      function fin() { if (!done) { done = true; resolve(); } }
      if (img.getAttribute("data-srcset")) { img.srcset = img.getAttribute("data-srcset"); img.removeAttribute("data-srcset"); }
      if (img.getAttribute("data-src")) { img.src = img.getAttribute("data-src"); img.removeAttribute("data-src"); }
      if (img.complete && img.naturalWidth) return fin();
      img.addEventListener("load", fin, { once: true });
      img.addEventListener("error", fin, { once: true });
      setTimeout(fin, 5000);
    });
    return loaded[i];
  }
  function preloadRest() {
    var i = 1;
    (function step() {
      if (i >= n) return;
      ensureLoaded(i++).then(function () { setTimeout(step, 250); });
    })();
  }
  loaded[0] = Promise.resolve();
  function afterLoad() { (window.requestIdleCallback || function (f) { setTimeout(f, 400); })(preloadRest); }
  if (document.readyState === "complete") afterLoad(); else window.addEventListener("load", afterLoad, { once: true });

  /* ---------- timing ---------- */
  function playing() { return !userPaused && !hoverPause && !focusPause && inView && !document.hidden; }
  function stopTimer() {
    if (timer) {
      clearTimeout(timer); timer = null;
      remaining = Math.max(400, remaining - (Date.now() - startedAt));
    }
  }
  function startTimer() {
    if (timer) return;
    startedAt = Date.now();
    timer = setTimeout(function () { timer = null; remaining = HS_INTERVAL; goTo((cur + 1) % n, false); }, remaining);
  }
  function sync() {
    var p = playing();
    if (p) startTimer(); else stopTimer();
    hero.classList.toggle("is-paused", !p);
    hero.classList.toggle("hs-static", userPaused);
    bToggle.setAttribute("aria-pressed", userPaused ? "true" : "false");
    bToggle.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
  }

  /* ---------- changing slides ---------- */
  function paint(next) {
    var prev = slides[cur];
    if (prev !== slides[next]) {
      prev.classList.remove("is-active");
      prev.classList.add("is-leaving");
      prev.setAttribute("aria-hidden", "true");
      clearTimeout(prev._hsT);
      prev._hsT = setTimeout(function () { prev.classList.remove("is-leaving"); }, HS_FADE + 150);
    }
    var s = slides[next];
    clearTimeout(s._hsT);
    s.classList.remove("is-leaving");
    s.classList.add("is-active");
    s.removeAttribute("aria-hidden");
    cur = next;

    thumbs.forEach(function (t, i) {
      t.classList.toggle("is-active", i === cur);
      if (i === cur) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
    });
    segs.forEach(function (g, i) {
      g.classList.remove("is-active");
      g.classList.toggle("is-done", i < cur);
      if (i === cur) g.removeAttribute("aria-current");
    });
    void bar.offsetWidth;                       // restart the progress animation
    segs[cur].classList.add("is-active");
    segs[cur].setAttribute("aria-current", "true");

    countB.textContent = pad(cur + 1);
    capT.textContent = s.getAttribute("data-caption") || "";
    capBox.classList.remove("is-in"); void capBox.offsetWidth; capBox.classList.add("is-in");
  }

  function goTo(next, byUser) {
    next = ((next % n) + n) % n;
    if (next === cur) return;
    var id = ++reqId;
    stopTimer();
    remaining = HS_INTERVAL;
    ensureLoaded(next).then(function () {
      if (id !== reqId) return;
      paint(next);
      sync();
    });
  }
  function go(d, byUser) { goTo(cur + d, byUser); }

  bPrev.addEventListener("click", function () { go(-1, true); });
  bNext.addEventListener("click", function () { go(1, true); });
  bToggle.addEventListener("click", function () { userPaused = !userPaused; sync(); });

  /* pause while the pointer or keyboard focus is on the controls */
  [rail, bar, meta].forEach(function (g) {
    g.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hoverPause = true; sync(); } });
    g.addEventListener("pointerleave", function () { hoverPause = false; sync(); });
  });
  ui.addEventListener("focusin", function () { focusPause = true; sync(); });
  ui.addEventListener("focusout", function () { focusPause = false; sync(); });
  ui.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { go(-1, true); e.preventDefault(); }
    else if (e.key === "ArrowRight") { go(1, true); e.preventDefault(); }
    else if (e.key === "Home") { goTo(0, true); e.preventDefault(); }
    else if (e.key === "End") { goTo(n - 1, true); e.preventDefault(); }
  });

  /* only run while the hero is on screen and the tab is visible */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); }, { threshold: 0.2 }).observe(hero);
  }
  document.addEventListener("visibilitychange", sync);

  /* swipe on touch screens (ignores touches that start on the form, links or buttons) */
  var sx = 0, sy = 0, tracking = false;
  hero.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    if (e.target.closest("a, button, select, input, textarea, label")) return;
    tracking = true; sx = e.clientX; sy = e.clientY;
  });
  hero.addEventListener("pointerup", function (e) {
    if (!tracking) return; tracking = false;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1, true);
  });
  hero.addEventListener("pointercancel", function () { tracking = false; });

  /* gentle mouse parallax (desktop pointers only, off when the visitor prefers less motion) */
  if (!reduce && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var raf = 0, tx = 0, ty = 0;
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        wrap.style.setProperty("--px", tx.toFixed(3));
        wrap.style.setProperty("--py", ty.toFixed(3));
      });
    });
    hero.addEventListener("pointerleave", function () { wrap.style.setProperty("--px", 0); wrap.style.setProperty("--py", 0); });
  }

  /* start */
  slides.forEach(function (s, i) { if (i !== 0) s.setAttribute("aria-hidden", "true"); });
  paint(0);
  sync();

  window.BDTHero = { goTo: function (i) { goTo(i, true); }, next: function () { go(1, true); }, prev: function () { go(-1, true); }, current: function () { return cur; } };
})();
