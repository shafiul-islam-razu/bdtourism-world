/* BD Tourism . World: site behaviour (no dependencies) */
(function () {
  "use strict";
  var C = window.BDT_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- contact details from config.js ---------- */
  function digits(s) { return String(s || "").replace(/[^\d]/g, ""); }
  function waHref(msg) { return "https://wa.me/" + digits(C.whatsapp) + (msg ? "?text=" + encodeURIComponent(msg) : ""); }
  $$("[data-c]").forEach(function (el) {
    var k = el.getAttribute("data-c");
    if (k === "phone-link") { el.textContent = "Call " + (C.phone || ""); if (el.tagName === "A") el.href = "tel:" + String(C.phone || "").replace(/[^+\d]/g, ""); }
    else if (k === "email-link") { el.textContent = C.email || "Email us"; el.href = "mailto:" + (C.email || ""); }
    else if (k === "wa-text") { el.textContent = "WhatsApp " + (C.phone || ""); }
    else if (k === "address" && C.address) { el.textContent = C.address; }
    else if (k === "hours" && C.hours) { el.textContent = C.hours; }
  });
  $$("[data-wa]").forEach(function (el) { el.href = waHref(el.getAttribute("data-wa")); el.target = "_blank"; el.rel = "noopener"; });
  $$("[data-social]").forEach(function (el) {
    var u = C[el.getAttribute("data-social")];
    if (u) { el.href = u; el.target = "_blank"; el.rel = "noopener"; el.hidden = false; }
  });

  /* ---------- header, drawer ---------- */
  var header = $("#siteHeader");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 30); }
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  var burger = $("#burger"), drawer = $("#drawer");
  function setDrawer(open) {
    if (!drawer) return;
    drawer.hidden = !open; burger.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("lock", open);
  }
  if (burger) {
    burger.addEventListener("click", function () { setDrawer(drawer.hidden); });
    drawer.addEventListener("click", function (e) { if (e.target === drawer || e.target.tagName === "A") setDrawer(false); });
  }

  /* ---------- search ---------- */
  var overlay = $("#searchOverlay"), input = $("#searchInput"), results = $("#searchResults");
  function openSearch() { overlay.hidden = false; document.body.classList.add("lock"); input.value = ""; render(""); setTimeout(function () { input.focus(); }, 30); }
  function closeSearch() { overlay.hidden = true; document.body.classList.remove("lock"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function render(q) {
    var idx = window.BDT_INDEX || [], words = q.toLowerCase().split(/\s+/).filter(Boolean), out;
    if (!words.length) {
      out = idx.filter(function (i) { return i.k === "Tour"; }).slice(0, 6);
    } else {
      out = idx.map(function (i) {
        var t = i.t.toLowerCase(), d = (i.d || "").toLowerCase(), s = 0;
        words.forEach(function (w) { if (t.indexOf(w) > -1) s += 3; if (d.indexOf(w) > -1) s += 1; });
        return { i: i, s: s };
      }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 8).map(function (x) { return x.i; });
    }
    results.innerHTML = out.length ? out.map(function (i) {
      return '<a href="' + i.u + '"><small>' + esc(i.k) + "</small><b>" + esc(i.t) + "</b><span>" + esc(i.d || "") + "</span></a>";
    }).join("") : '<p class="muted">No matches. Try "beach", "tea", "Sundarbans" or "Dhaka".</p>';
  }
  var so = $("#openSearch"), sc = $("#closeSearch");
  if (so && overlay) {
    so.addEventListener("click", openSearch); sc.addEventListener("click", closeSearch);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSearch(); });
    input.addEventListener("input", function () { render(input.value); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeSearch(); setDrawer(false); } });
  }

  /* ---------- home: month tabs ---------- */
  var mt = $("#monthTabs");
  if (mt) {
    var btns = $$("button", mt), panels = $$(".month-panel");
    var pick = function (m) {
      btns.forEach(function (b) { var on = b.getAttribute("data-m") === String(m); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-month") !== String(m); });
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { pick(b.getAttribute("data-m")); }); });
    pick(new Date().getMonth() + 1);
  }

  /* ---------- tours page: filters ---------- */
  var grid = $("#tourGrid");
  if (grid) {
    var cards = $$(".tour-card", grid);
    var st = { interest: "", month: "", len: "", region: "", budget: "", sort: "rec" };
    var qs = new URLSearchParams(location.search);
    ["interest", "month", "len", "region", "budget", "sort"].forEach(function (k) { if (qs.get(k)) st[k] = qs.get(k); });
    var sel = { month: $("#fMonth"), len: $("#fLen"), region: $("#fRegion"), budget: $("#fBudget"), sort: $("#fSort") };
    var chips = $$("#chips .chip");
    var lenOf = function (d) { return d <= 4 ? "short" : d <= 7 ? "mid" : "long"; };
    var budOf = function (p) { return p < 15000 ? "low" : p < 30000 ? "mid" : "high"; };
    function apply(push) {
      var shown = 0;
      cards.forEach(function (c) {
        var ok = true, tags = c.dataset.tags.split(" "), months = c.dataset.months.split(",");
        if (st.interest && tags.indexOf(st.interest) < 0) ok = false;
        if (st.month && months.indexOf(st.month) < 0) ok = false;
        if (st.len && lenOf(+c.dataset.days) !== st.len) ok = false;
        if (st.region && c.dataset.regions.split("|").indexOf(st.region) < 0) ok = false;
        if (st.budget && budOf(+c.dataset.price) !== st.budget) ok = false;
        c.hidden = !ok; if (ok) shown++;
      });
      var sorted = cards.slice().sort(function (a, b) {
        if (st.sort === "pa") return a.dataset.price - b.dataset.price;
        if (st.sort === "da") return a.dataset.days - b.dataset.days;
        if (st.sort === "dd") return b.dataset.days - a.dataset.days;
        return a.dataset.order - b.dataset.order;
      });
      sorted.forEach(function (c) { grid.appendChild(c); });
      $("#count").textContent = shown === cards.length ? "Showing all " + cards.length + " tours" : "Showing " + shown + " of " + cards.length + " tours";
      $("#emptyMsg").hidden = shown !== 0;
      chips.forEach(function (ch) { ch.classList.toggle("on", ch.getAttribute("data-interest") === st.interest); });
      if (push && history.replaceState) {
        var p = new URLSearchParams(); Object.keys(st).forEach(function (k) { if (st[k] && !(k === "sort" && st[k] === "rec")) p.set(k, st[k]); });
        history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
      }
    }
    Object.keys(sel).forEach(function (k) { if (sel[k]) { sel[k].value = st[k]; sel[k].addEventListener("change", function () { st[k] = sel[k].value; apply(true); }); } });
    chips.forEach(function (ch) { ch.addEventListener("click", function () { st.interest = ch.getAttribute("data-interest"); apply(true); }); });
    apply(false);
  }

  /* ---------- tour page: sub-nav highlight and sticky bar ---------- */
  var subnav = $("#subnav");
  if (subnav && "IntersectionObserver" in window) {
    var links = $$("nav a", subnav), map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (l) { l.classList.remove("on"); }); if (map[e.target.id]) map[e.target.id].classList.add("on"); } });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
  var sticky = $("#stickyCta"), enq = $("#enquire"), facts = $(".facts");
  if (sticky && facts) {
    var chk = function () {
      var pastHero = facts.getBoundingClientRect().bottom < 0;
      var atForm = enq && enq.getBoundingClientRect().top < window.innerHeight * 0.7;
      sticky.classList.toggle("show", pastHero && !atForm);
    };
    chk(); window.addEventListener("scroll", chk, { passive: true });
  }

  /* ---------- reviews (only shown when real reviews are added in reviews.js) ---------- */
  var rv = window.BDT_REVIEWS || [], rs = $("#reviewsSection"), rl = $("#reviewsList");
  if (rs && rl && rv.length) {
    rl.innerHTML = rv.map(function (r) {
      return '<figure class="review"><h3>' + esc(r.title || "") + "</h3><blockquote>" + esc(r.text || "") + "</blockquote><figcaption><b>" + esc(r.name || "") + "</b> " + esc(r.trip || "") + "</figcaption></figure>";
    }).join("");
    rs.hidden = false;
  }

  /* ---------- video gallery (YouTube links come from videos.js) ---------- */
  var YT_ID = /^[\w-]{11}$/;
  function ytId(u) {
    u = String(u || "").trim();
    if (YT_ID.test(u)) return u;
    var a;
    try { a = new URL(/^https?:\/\//i.test(u) ? u : "https://" + u); } catch (e) { return ""; }
    var h = a.hostname.replace(/^(www|m|music)\./i, "").toLowerCase(), p = a.pathname.split("/").filter(Boolean), id = "";
    if (h === "youtu.be") id = p[0];
    else if (h === "youtube.com" || h === "youtube-nocookie.com") {
      if (p[0] === "watch") id = a.searchParams.get("v");
      else if (["embed", "shorts", "live", "v"].indexOf(p[0]) > -1) id = p[1];
    }
    return YT_ID.test(id || "") ? id : "";
  }
  function ytThumb(img, id, big) {
    var order = big ? ["maxresdefault", "hqdefault"] : ["hqdefault"], i = 0;
    function next() { if (i < order.length) img.src = "https://i.ytimg.com/vi/" + id + "/" + order[i++] + ".jpg"; }
    img.addEventListener("error", next);
    img.addEventListener("load", function () { if (img.naturalWidth <= 120) next(); });
    next();
  }
  $$("[data-video-gallery]").forEach(function (g) {
    var seen = {}, list = (window.BDT_VIDEOS || []).map(function (v) {
      if (typeof v === "string") v = { url: v };
      var id = v ? ytId(v.url || v.id) : "";
      if (!id || seen[id]) return null;
      seen[id] = 1;
      return { id: id, title: String(v.title || "").trim(), desc: String(v.desc || "").trim() };
    }).filter(Boolean);
    var lim = parseInt(g.getAttribute("data-limit"), 10);
    if (lim > 0) list = list.slice(0, lim);
    if (!list.length) return; // keep the friendly empty box from the page
    var bg = g.getAttribute("data-bg"), cur = 0;
    var name = function (i) { return list[i].title || "Video " + (i + 1); };
    g.innerHTML = '<div class="vplayer"' + (bg ? ' style="background-image:url(' + esc(bg) + ')"' : "") + '><div class="vp-frame"></div></div>' +
      '<div class="vp-cap"><h3></h3><p></p></div>' +
      (list.length > 1 ? '<ul class="vthumbs">' + list.map(function (v, i) {
        return '<li><button type="button" class="vthumb" data-i="' + i + '" aria-label="Show video: ' + esc(name(i)) + '"><span class="vt-img"><img alt="" loading="lazy"><span class="vt-play"></span></span><span class="vt-title">' + esc(name(i)) + "</span></button></li>";
      }).join("") + "</ul>" : "");
    var player = $(".vplayer", g), frame = $(".vp-frame", g), h3 = $(".vp-cap h3", g), pp = $(".vp-cap p", g), thumbs = $$(".vthumb", g);
    $$(".vt-img img", g).forEach(function (im, i) { ytThumb(im, list[i].id, false); });
    function show(i, play) {
      cur = i; var v = list[i];
      frame.innerHTML = "";
      if (play) {
        var f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + v.id + "?autoplay=1&rel=0&playsinline=1";
        f.title = name(i);
        f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        f.allowFullscreen = true;
        f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        frame.appendChild(f);
      } else {
        var b = document.createElement("button");
        b.type = "button"; b.className = "vp-btn"; b.setAttribute("aria-label", "Play video: " + name(i));
        b.innerHTML = '<img class="vp-img" alt=""><span class="vp-play"></span>';
        ytThumb($(".vp-img", b), v.id, true);
        b.addEventListener("click", function () { show(cur, true); });
        frame.appendChild(b);
      }
      h3.textContent = name(i); pp.textContent = v.desc; pp.hidden = !v.desc;
      thumbs.forEach(function (t, k) { t.classList.toggle("on", k === i); if (k === i) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
    }
    thumbs.forEach(function (t) {
      t.addEventListener("click", function () {
        show(+t.getAttribute("data-i"), true);
        var r = player.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) player.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    show(0, false);
  });

  /* ---------- team and licence rows (edited in admin/, data lives in site-data.js) ---------- */
  var teamSec = $("#team"), licSec = $("#licences");
  if (teamSec || licSec) {
    var okImg = function (p) { return /^assets\/uploads\/[\w.-]+$/.test(p || "") ? p : ""; };
    var okUrl = function (u) { return /^https?:\/\/[^\s"'<>]+$/i.test(u || "") ? u : ""; };
    var okMail = function (m) { return /^[^@\s"'<>]+@[^@\s"'<>]+\.[^@\s"'<>]+$/.test(m || "") ? m : ""; };
    var initials = function (n) { return String(n || "").split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase(); };
    var drawData = function () {
      var D = window.BDT_DATA || {}, team = D.team || [], lic = D.licenses || [];
      if (teamSec && team.length) {
        var tl = $("#teamList", teamSec);
        tl.setAttribute("data-n", team.length > 1 ? "many" : "1");
        tl.innerHTML = team.map(function (m) {
          var ph = okImg(m.photo), mail = okMail(m.email), tel = String(m.phone || "").replace(/[^+\d]/g, "");
          var links = (tel ? '<a href="tel:' + esc(tel) + '">' + esc(m.phone) + "</a>" : "") + (mail ? '<a href="mailto:' + esc(mail) + '">' + esc(mail) + "</a>" : "");
          return '<li class="person"><div class="pp-photo">' + (ph ? '<img loading="lazy" src="' + esc(ph) + '" alt="' + esc(m.name) + '">' : '<span class="pp-init" aria-hidden="true">' + esc(initials(m.name)) + "</span>") + "</div>" +
            "<h3>" + esc(m.name) + "</h3>" + (m.role ? '<p class="pp-role">' + esc(m.role) + "</p>" : "") +
            (m.bio ? '<p class="pp-bio">' + esc(m.bio) + "</p>" : "") + (links ? '<p class="pp-links">' + links + "</p>" : "") + "</li>";
        }).join("");
        teamSec.hidden = false;
      }
      if (licSec && lic.length) {
        $("#licList", licSec).innerHTML = lic.map(function (l) {
          var lg = okImg(l.logo), u = okUrl(l.url);
          var inner = '<span class="lic-logo">' + (lg ? '<img loading="lazy" src="' + esc(lg) + '" alt="' + esc(l.name) + '">' : '<span class="lic-text">' + esc(l.name) + "</span>") + "</span>" +
            (lg ? '<span class="lic-name">' + esc(l.name) + "</span>" : "") + (l.note ? '<span class="lic-note">' + esc(l.note) + "</span>" : "");
          return "<li>" + (u ? '<a class="lic" href="' + esc(u) + '" target="_blank" rel="noopener">' + inner + "</a>" : '<div class="lic">' + inner + "</div>") + "</li>";
        }).join("");
        licSec.hidden = false;
      }
    };
    var dsc = document.createElement("script");
    dsc.src = "assets/js/site-data.js?v=" + Math.floor(Date.now() / 300000); // fresh within 5 minutes after an admin change
    dsc.onload = drawData;
    document.head.appendChild(dsc);
  }

  /* ---------- enquiry forms ---------- */
  $$("form[data-enquiry]").forEach(function (f) {
    var ok = $(".form-ok", f), err = $(".form-err", f);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.hidden = true; ok.hidden = true;
      var d = new FormData(f);
      if (d.get("website")) return; // honeypot
      var name = String(d.get("name") || "").trim(), email = String(d.get("email") || "").trim();
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        err.textContent = "Please add your name and a valid email address so we can reply."; err.hidden = false;
        var bad = !name ? f.elements.name : f.elements.email; bad.focus(); return;
      }
      var labels = { tour: "Tour", interest: "Interest", dates: "Dates", travellers: "Travellers", budget: "Budget", hotel_category: "Hotel category", length: "Trip length", country: "Country", phone: "Phone", reply: "Reply by", besttime: "Best time", notes: "Notes" };
      var lines = ["Name: " + name, "Email: " + email];
      Object.keys(labels).forEach(function (k) { var v = String(d.get(k) || "").trim(); if (v) lines.push(labels[k] + ": " + v); });
      var subject = "Trip enquiry: " + (d.get("tour") || d.get("interest") || "Bangladesh") + " (" + name + ")";
      var done = function () { ok.hidden = false; f.reset(); ok.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
      if (C.formEndpoint) {
        var payload = new FormData(); payload.append("_subject", subject); lines.forEach(function (l) { var i = l.indexOf(": "); payload.append(l.slice(0, i), l.slice(i + 2)); });
        fetch(C.formEndpoint, { method: "POST", body: payload, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error("bad"); done(); })
          .catch(function () { err.textContent = "Sorry, that did not send. Please email us or message us on WhatsApp."; err.hidden = false; });
      } else {
        window.location.href = "mailto:" + (C.email || "") + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
        ok.textContent = "Thank you. Your email app should open with your details ready to send. If it does not, message us on WhatsApp and we will reply within 24 hours.";
        done();
      }
    });
  });
})();
