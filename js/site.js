/* 3suns website: downloads, the Mac menu, the theme switch, the kinds of chart, the feature tour,
   the report fan, the reveals and the picture viewer. Used by every page; every part checks that its
   elements are on the page. */
(function () {
  "use strict";
  var CFG = window.THREESUNS || { version: "", downloads: {}, sizes: {} };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var preload = function (src) { var i = new Image(); i.src = src; };

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    requestAnimationFrame(function () { t.classList.add("on"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); setTimeout(function () { t.hidden = true; }, 300); }, 4200);
  }

  /* ---------- version, sizes, contact ---------- */
  $$("[data-version]").forEach(function (e) { if (CFG.version) e.textContent = CFG.version; });
  $$("[data-size]").forEach(function (e) { var v = CFG.sizes && CFG.sizes[e.getAttribute("data-size")]; if (v) e.textContent = v; });
  if (CFG.contactEmail) {
    $$("[data-contact]").forEach(function (a) {
      var subject = a.getAttribute("data-subject"); // the trial-key links fill in the subject line
      a.textContent = CFG.contactEmail;
      a.href = "mailto:" + CFG.contactEmail + (subject ? "?subject=" + encodeURIComponent(subject) : "");
    });
    $$(".needs-contact").forEach(function (e) { e.hidden = false; });
  }

  /* ---------- which computer is this? ---------- */
  var ua = navigator.userAgent || "";
  var platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  var isIPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isMobile = /iPhone|Android/.test(ua) || isIPad;
  var os = isMobile ? "other" : /Mac/i.test(platform) || /Macintosh/.test(ua) ? "mac" : /Win/i.test(platform) || /Windows/.test(ua) ? "windows" : "other";

  function wireDownloads() {
    $$("[data-dl]").forEach(function (a) {
      var key = a.getAttribute("data-dl");
      var url = CFG.downloads ? CFG.downloads[key] : "";
      if (url) {
        a.href = url;
        a.removeAttribute("target");
        a.setAttribute("rel", "noopener");
      } else {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          toast("This download is not online yet. Please check back shortly.");
        });
      }
    });
  }

  function systemButtons() {
    // A website cannot tell which chip a Mac has, so nothing is guessed: the Mac button downloads the Apple Silicon
    // build and its arrow lists both builds. Only Windows (which the browser does report) moves the filled button.
    var win = os === "windows", inst = $("#install"), mac = $("#inst-mac"), wbtn = $('#install > .inst[data-dl="windows"]');
    if (inst) inst.classList.toggle("win-first", win);
    if (mac) mac.classList.toggle("is-you", !win);
    if (wbtn) wbtn.classList.toggle("is-you", win);
    // the pair of buttons in the closing band: the visitor's system first and in gold
    if (win) $$(".dl-pair").forEach(function (p) {
      var m = $(".dl-mac", p), w = $(".dl-win", p);
      if (!m || !w) return;
      m.classList.remove("btn-gold"); m.classList.add("btn-ghost");
      w.classList.remove("btn-ghost"); w.classList.add("btn-gold");
      p.insertBefore(w, m);
    });
    var card = $('.dl-card[data-os="' + os + '"]');
    if (card) card.classList.add("is-you");
  }
  systemButtons();
  wireDownloads();

  /* ---------- Windows: what to click after the download starts ----------
     The installer is not code-signed yet, so Edge or Chrome may hold the file back ("isn't commonly downloaded")
     and Windows SmartScreen may stop the first start. A click on a Windows link starts the download as before and
     opens this short guide beside it, so nobody is left thinking the download failed. */
  var winHelp = null, winHelpBack = null;
  function closeWinHelp() {
    if (!winHelp || winHelp.hidden) return;
    winHelp.classList.toggle("on", false);
    document.documentElement.classList.toggle("dlh-open", false);
    setTimeout(function () { if (winHelp) winHelp.hidden = true; }, 200);
    if (winHelpBack && winHelpBack.focus) winHelpBack.focus();
  }
  function openWinHelp(from) {
    var url = CFG.downloads && CFG.downloads.windows;
    if (!url) return;
    if (!winHelp) {
      winHelp = document.createElement("div");
      winHelp.className = "dlh";
      winHelp.hidden = true;
      winHelp.innerHTML =
        '<div class="dlh-box" role="dialog" aria-modal="true" aria-labelledby="dlh-t">' +
          '<button type="button" class="dlh-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
          '<p class="eyebrow"><span class="dot sun-gold" aria-hidden="true"></span>Windows</p>' +
          '<h2 id="dlh-t">Your download is starting</h2>' +
          '<p class="dlh-lead">The Windows installer is not code-signed yet, so your browser and Windows may ask you to confirm it. This is what to click.</p>' +
          '<ol class="dlh-steps">' +
            '<li><b>If the browser holds the file back</b><span>In Edge, open Downloads (Ctrl+J), click <b>&middot;&middot;&middot;</b> next to 3suns and choose <b>Keep</b>, then <b>Show more</b> and <b>Keep anyway</b>. In Chrome, open Downloads (Ctrl+J) and choose <b>Keep</b> or <b>Download suspicious file</b>.</span></li>' +
            '<li><b>Open the installer</b><span>If Windows says it protected your PC, click <b>More info</b>, then <b>Run anyway</b>.</span></li>' +
            '<li><b>Start 3suns</b><span>It asks for your licence key the first time.</span></li>' +
          '</ol>' +
          '<p class="dlh-again">Download did not start? <a class="dlh-link" rel="noopener"></a></p>' +
        '</div>';
      document.body.appendChild(winHelp);
      winHelp.addEventListener("click", function (e) { if (e.target === winHelp) closeWinHelp(); });
      $(".dlh-x", winHelp).addEventListener("click", closeWinHelp);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeWinHelp(); });
    }
    var again = $(".dlh-link", winHelp);
    again.href = url;
    again.textContent = "Download the installer again" + (CFG.sizes && CFG.sizes.windows ? " (" + CFG.sizes.windows + ")" : "");
    winHelpBack = from;
    winHelp.hidden = false;
    document.documentElement.classList.toggle("dlh-open", true);
    requestAnimationFrame(function () { winHelp.classList.toggle("on", true); $(".dlh-x", winHelp).focus(); });
  }
  $$('a[data-dl="windows"]').forEach(function (a) {
    // the download itself goes on as the link says; the guide only opens next to it
    a.addEventListener("click", function () { if (CFG.downloads && CFG.downloads.windows) openWinHelp(a); });
  });

  /* ---------- the arrow on the Mac button: a small menu with both Mac builds ---------- */
  var macSplit = $("#inst-mac"), macMore = $("#inst-more"), macList = $("#inst-menu");
  function macMenu(on, focusFirst) {
    if (!macSplit || !macMore || !macList || macList.hidden === !on) return;
    macList.hidden = !on;
    macMore.setAttribute("aria-expanded", on ? "true" : "false");
    macSplit.classList.toggle("open", on);
    if (on && focusFirst) { var f = $("a", macList); if (f) f.focus(); }
  }
  if (macSplit && macMore && macList) {
    macMore.addEventListener("click", function (e) { macMenu(macList.hidden, e.detail === 0); });
    document.addEventListener("click", function (e) { if (!macSplit.contains(e.target)) macMenu(false); });
    macSplit.addEventListener("keydown", function (e) {
      var items = $$("a", macList), i = items.indexOf(document.activeElement);
      if (e.key === "Escape" && !macList.hidden) { macMenu(false); macMore.focus(); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (e.target !== macMore && i < 0) return;
        e.preventDefault();
        macMenu(true);
        var n = i < 0 ? (e.key === "ArrowDown" ? 0 : items.length - 1) : (i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
        items[n].focus();
      }
    });
    $$("a", macList).forEach(function (a) { a.addEventListener("click", function () { macMenu(false); }); });
    macSplit.addEventListener("focusout", function (e) { if (e.relatedTarget && !macSplit.contains(e.relatedTarget)) macMenu(false); });
  }

  /* ---------- glyphs in the speculum table ---------- */
  $$(".gl[data-glyph]").forEach(function (e) { if (window.inlineGlyph) e.innerHTML = window.inlineGlyph(e.getAttribute("data-glyph"), e.classList.contains("s") ? 12 : 14); });

  /* ---------- the bar gets a paper background once the page has moved ---------- */
  var nav = $("#nav"), ticking = false;
  function onScrollNav() { if (nav) nav.classList.toggle("scrolled", (window.scrollY || 0) > 8); }
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScrollNav(); if ((window.scrollY || 0) > 200) macMenu(false); ticking = false; });
  }, { passive: true });
  onScrollNav();

  /* ---------- reveals: content starts visible; what is below the fold rises in once ---------- */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        t.classList.add("in");
        io.unobserve(t);
        setTimeout(function () { t.classList.remove("pre", "in"); }, 900);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    var vh0 = window.innerHeight;
    $$(".reveal").forEach(function (e) {
      if (e.getBoundingClientRect().top < vh0 * 0.92) return; // already on screen: leave it as is
      e.classList.add("pre");
      io.observe(e);
    });
  }

  /* ---------- workspace: the same window in the Night or the Paper theme ---------- */
  var shot = $("#shot"), shotName = $("#shot-theme");
  $$("[data-theme-shot]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-theme-shot");
      $$("[data-theme-shot]").forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      if (!shot || shot.getAttribute("data-shot") === t) return;
      var win = shot.parentNode;
      win.classList.add("swap");
      setTimeout(function () {
        shot.setAttribute("data-shot", t);
        shot.src = "img/screens/app-" + (t === "paper" ? "paper" : "night") + ".webp";
        if (shotName) shotName.textContent = t === "paper" ? "Paper" : "Night";
        win.classList.remove("swap");
      }, reduce ? 0 : 200);
    });
  });
  if (shot) setTimeout(function () { preload("img/screens/app-" + (shot.getAttribute("data-shot") === "paper" ? "night" : "paper") + ".webp"); }, 5000);

  /* ---------- kinds of chart: one wheel, switched by the buttons beside it ---------- */
  var kindFig = $("#kind-fig");
  if (kindFig) {
    var kindImg = $("img", kindFig), kindBtns = $$(".kind-btn");
    var warm = function () { kindBtns.forEach(function (b) { preload("img/" + b.getAttribute("data-img") + ".webp"); }); warm = function () {}; };
    kindBtns.forEach(function (b) {
      b.addEventListener("pointerenter", function () { warm(); });
      b.addEventListener("focus", function () { warm(); });
      b.addEventListener("click", function () {
        if (b.getAttribute("aria-pressed") === "true") return;
        kindBtns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        kindFig.classList.add("swap");
        setTimeout(function () {
          kindImg.src = "img/" + b.getAttribute("data-img") + ".webp";
          kindImg.alt = b.getAttribute("data-alt");
          $(".kind-tag", kindFig).textContent = b.getAttribute("data-tag");
          $(".kind-name", kindFig).textContent = b.textContent;
          $(".kind-desc", kindFig).textContent = b.getAttribute("data-desc");
          kindFig.classList.remove("swap");
        }, reduce ? 0 : 200);
      });
    });
  }

  /* ---------- feature tour ---------- */
  var rail = $("#tour-rail");
  if (rail) {
    var tabs = $$("[role=tab]", rail), idx = 0;
    var panelOf = function (t) { return document.getElementById(t.getAttribute("aria-controls")); };
    var select = function (i, focus) {
      idx = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, j) {
        var on = j === idx, panel = panelOf(t);
        t.classList.toggle("is-on", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (panel) { panel.hidden = !on; panel.classList.toggle("is-on", on); }
      });
      if (focus) tabs[idx].focus();
      if (next) { back.disabled = idx === 0; next.disabled = idx === tabs.length - 1; $("b", next).textContent = idx < tabs.length - 1 ? nameOf(tabs[idx + 1]) : ""; }
    };
    // on a phone the window is under the whole list: bring it into view, and step on from there
    var stage = $(".tour-stage"), back = $("#tour-back"), next = $("#tour-next");
    var nameOf = function (t) { return $("span", t).textContent; };
    var show = function (always) {
      var top = stage.getBoundingClientRect().top;
      if (always || top > window.innerHeight * 0.6) stage.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    };
    if (next) {
      back.addEventListener("click", function () { select(idx - 1); show(true); });
      next.addEventListener("click", function () { select(idx + 1); show(true); });
    }
    // a link such as #tour-rectify opens that part of the tour
    var fromHash = function () {
      var t = /^#tour-[a-z]+$/.test(location.hash) && document.getElementById("tab-" + location.hash.slice(6));
      if (t) { select(tabs.indexOf(t)); requestAnimationFrame(function () { show(true); }); }
    };
    window.addEventListener("hashchange", fromHash);
    $$('a[href^="#tour-"]').forEach(function (a) { a.addEventListener("click", function () { if (a.getAttribute("href") === location.hash) fromHash(); }); });
    window.addEventListener("load", fromHash);
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); show(false); });
      // fetch a feature's window as soon as the pointer is over its name
      t.addEventListener("pointerenter", function () { var p = panelOf(t); $$("img", p).forEach(function (im) { preload(im.getAttribute("src")); }); });
      t.addEventListener("keydown", function (e) {
        var k = e.key;
        if (k === "ArrowDown" || k === "ArrowRight") { e.preventDefault(); select(idx + 1, true); }
        else if (k === "ArrowUp" || k === "ArrowLeft") { e.preventDefault(); select(idx - 1, true); }
        else if (k === "Home") { e.preventDefault(); select(0, true); }
        else if (k === "End") { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });
  }

  /* ---------- report fan ---------- */
  var fan = $("#fan");
  var REPORTS = {
    natal: { pages: ["reports/natal-3", "reports/natal-18", "reports/natal-1"], alt: "Cover of a natal report for a fictional client, branded with an astrologer's name" },
    year_ahead: { pages: ["reports/year-ahead-7", "reports/year-ahead-16", "reports/year-ahead-1"], alt: "Cover of a Year Ahead report for a fictional client" },
    relationship: { pages: ["reports/relationship-3", "reports/relationship-13", "reports/relationship-1"], alt: "Cover of a Relationship report for two fictional partners" }
  };
  if (fan) {
    var warmReports = function () { Object.keys(REPORTS).forEach(function (k) { REPORTS[k].pages.forEach(function (p) { preload("img/" + p + ".webp"); }); }); warmReports = function () {}; };
    $$(".rt").forEach(function (b) {
      b.addEventListener("pointerenter", function () { warmReports(); });
      b.addEventListener("focus", function () { warmReports(); });
      b.addEventListener("click", function () {
        var key = b.getAttribute("data-report");
        $$(".rt").forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
        if (fan.getAttribute("data-report") === key) return;
        var imgs = [$(".p1", fan), $(".p3", fan), $(".p2", fan)];
        var swap = function () {
          REPORTS[key].pages.forEach(function (p, i) { imgs[i].src = "img/" + p + ".webp"; });
          imgs[2].alt = REPORTS[key].alt;
          fan.setAttribute("data-report", key);
          fan.classList.remove("closing");
        };
        if (reduce) swap();
        else { fan.classList.add("closing"); setTimeout(swap, 380); }
      });
    });
    // the pages fan out the first time they come into view
    if ("IntersectionObserver" in window && !reduce) {
      fan.classList.add("folded");
      new IntersectionObserver(function (en, obs) {
        if (en[0].isIntersecting) { fan.classList.remove("folded"); obs.disconnect(); }
      }, { threshold: 0.3 }).observe(fan);
    }
  }

  /* ---------- picture viewer ----------
     A click (or Enter) on an app screen or a report page opens it over the page as large as the screen allows, with
     its caption. When the screen is still smaller than the picture, a click on it (or the magnifier) shows it larger
     to drag or scroll around; Esc, the cross or a click beside the picture closes the viewer. */
  var lb = null, lbImg, lbCap, lbStage, lbZoom, lbBack = null, lbDrag = null;
  var ICON_IN = '<svg class="in" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20M10.5 7.5v6M7.5 10.5h6"/></svg>';
  var ICON_OUT = '<svg class="out" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20M7.5 10.5h6"/></svg>';
  function lbCaption(img) {
    // the figure's caption without its buttons; a detail picture, or a caption that is only a label, gives way to the alt text
    var fig = img.closest && img.closest("figure"), cap = fig && $("figcaption", fig), alt = img.getAttribute("alt") || "", text = "";
    if (cap) {
      cap = cap.cloneNode(true);
      $$("button, [role=group]", cap).forEach(function (x) { x.parentNode.removeChild(x); });
      text = cap.textContent.replace(/\s+/g, " ").trim();
    }
    if (alt && (img.classList.contains("float") || text.length < 40)) return alt;
    return text || alt;
  }
  function lbZoomed() { return lb.classList.contains("zoomed"); }
  function lbFull() {
    // full size; on a phone held upright a wide screen shot fills the height instead, to slide sideways
    var nw = lbImg.naturalWidth, nh = lbImg.naturalHeight, sw = lb.clientWidth, sh = lb.clientHeight;
    return sh > sw && nw > nh ? Math.min(nw, Math.round(sh * nw / nh)) : nw;
  }
  function lbCheck() {
    // the larger view is offered only when it shows the picture clearly larger than it is shown now
    if (!lb || lb.hidden || lbZoomed()) return;
    var can = lbImg.naturalWidth > 0 && lbFull() > lbImg.clientWidth * 1.15;
    lb.classList.toggle("can-zoom", can);
    lbZoom.hidden = !can;
  }
  function lbSetZoom(on, e) {
    var r = lbImg.getBoundingClientRect(), s = lbStage.getBoundingClientRect();
    // the point to keep in place: the one clicked, or the middle
    var px = e && e.clientX != null ? e.clientX : r.left + r.width / 2, py = e && e.clientY != null ? e.clientY : r.top + r.height / 2;
    var fx = Math.min(1, Math.max(0, (px - r.left) / (r.width || 1))), fy = Math.min(1, Math.max(0, (py - r.top) / (r.height || 1)));
    lb.classList.toggle("zoomed", on);
    lbZoom.setAttribute("aria-pressed", on ? "true" : "false");
    lbZoom.setAttribute("aria-label", on ? "Fit to the screen" : "Zoom in");
    if (on) {
      lbImg.style.width = lbFull() + "px";
      lbStage.scrollLeft = fx * lbImg.offsetWidth + lbImg.offsetLeft - (px - s.left);
      lbStage.scrollTop = fy * lbImg.offsetHeight + lbImg.offsetTop - (py - s.top);
    } else {
      lbImg.style.width = "";
      lbStage.scrollLeft = 0;
      lbStage.scrollTop = 0;
      lbCheck();
    }
  }
  function closeLb() {
    if (!lb || lb.hidden) return;
    lb.classList.remove("on");
    document.documentElement.classList.remove("lb-open");
    setTimeout(function () {
      if (lb.classList.contains("on")) return;
      lb.hidden = true;
      lbSetZoom(false);
      lbImg.removeAttribute("src");
    }, reduce ? 0 : 180);
    if (lbBack && lbBack.focus) lbBack.focus({ preventScroll: true });
  }
  function buildLb() {
    lb = document.createElement("div");
    lb.className = "lb";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML =
      '<div class="lb-stage"><img class="lb-img" alt=""></div>' +
      '<p class="lb-cap" id="lb-cap"></p>' +
      '<div class="lb-bar">' +
        '<button type="button" class="lb-btn lb-zoom" aria-pressed="false" aria-label="Zoom in">' + ICON_IN + ICON_OUT + '</button>' +
        '<button type="button" class="lb-btn lb-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '</div>';
    document.body.appendChild(lb);
    lbStage = $(".lb-stage", lb); lbImg = $(".lb-img", lb); lbCap = $(".lb-cap", lb); lbZoom = $(".lb-zoom", lb);
    lbImg.addEventListener("load", lbCheck);
    window.addEventListener("resize", lbCheck);
    $(".lb-x", lb).addEventListener("click", closeLb);
    lbZoom.addEventListener("click", function () { lbSetZoom(!lbZoomed()); });
    lb.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".lb-bar")) return;
      if (lbDrag && lbDrag.moved) return;           // the end of a drag is not a click
      if (lbZoomed()) { lbSetZoom(false, e); return; }
      if (e.target === lbImg && lb.classList.contains("can-zoom")) { lbSetZoom(true, e); return; }
      closeLb();
    });
    // with a mouse, the full-size picture is dragged around; touch screens scroll it natively
    lbStage.addEventListener("pointerdown", function (e) {
      if (!lbZoomed() || e.pointerType !== "mouse" || e.button !== 0) { lbDrag = null; return; }
      lbDrag = { x: e.clientX, y: e.clientY, l: lbStage.scrollLeft, t: lbStage.scrollTop, moved: false };
      e.preventDefault();
    });
    window.addEventListener("pointermove", function (e) {
      if (!lbDrag || !lbZoomed() || e.pointerType !== "mouse") return;
      var dx = e.clientX - lbDrag.x, dy = e.clientY - lbDrag.y;
      if (!lbDrag.moved && Math.abs(dx) + Math.abs(dy) > 4) { lbDrag.moved = true; lb.classList.add("drag"); }
      if (lbDrag.moved) { lbStage.scrollLeft = lbDrag.l - dx; lbStage.scrollTop = lbDrag.t - dy; }
    });
    window.addEventListener("pointerup", function () {
      if (!lbDrag) return;
      lb.classList.remove("drag");
      var d = lbDrag;
      setTimeout(function () { if (lbDrag === d) lbDrag = null; }, 0);
    });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closeLb(); }
      else if (e.key === "Tab") {            // keep the keyboard inside the viewer
        var btns = $$(".lb-btn", lb).filter(function (b) { return !b.hidden; });
        var i = btns.indexOf(document.activeElement);
        e.preventDefault();
        btns[(i + (e.shiftKey ? btns.length - 1 : 1)) % btns.length].focus();
      }
    });
  }
  function openLb(img) {
    if (!lb) buildLb();
    var cap = lbCaption(img);
    lbBack = img;
    lb.classList.remove("zoomed", "can-zoom");
    lbZoom.hidden = true;
    lbImg.style.width = "";
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.getAttribute("alt") || "";
    lbCap.textContent = cap;
    if (cap) { lb.setAttribute("aria-labelledby", "lb-cap"); lb.removeAttribute("aria-label"); }
    else { lb.setAttribute("aria-label", "Enlarged picture"); lb.removeAttribute("aria-labelledby"); }
    lb.hidden = false;
    document.documentElement.classList.add("lb-open");
    lbCheck();
    requestAnimationFrame(function () { lb.classList.add("on"); $(".lb-x", lb).focus({ preventScroll: true }); lbCheck(); });
  }
  $$(".win > img, .fan > img.page").forEach(function (img) {
    img.classList.add("zoomable");
    if (img.parentNode.classList.contains("win")) img.parentNode.classList.add("can-zoom");
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-haspopup", "dialog");
    var alt = img.getAttribute("alt");
    img.setAttribute("aria-label", alt ? "Enlarge: " + alt : "Enlarge this picture");
    img.addEventListener("click", function () { openLb(img); });
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(img); }
    });
  });
})();
