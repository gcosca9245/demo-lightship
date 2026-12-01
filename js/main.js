/* Lichtung — scroll, menu, forms.
   Works on older Chromium (Tesla car browser included):
   no optional chaining, no Lenis/WebGL requirement, GSAP is optional. */
(function () {
  var ua = navigator.userAgent || "";
  var chromeVer = 0;
  var chromeMatch = ua.match(/Chrome\/(\d+)/);
  if (chromeMatch) chromeVer = parseInt(chromeMatch[1], 10);
  var isTesla = /Tesla|QtCarBrowser|TeslaBrowser/i.test(ua);
  var reduced = false;
  try {
    reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}
  var coarse = false;
  try {
    coarse = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      (navigator.maxTouchPoints > 0 && window.matchMedia && window.matchMedia("(hover: none)").matches);
  } catch (e2) {
    coarse = navigator.maxTouchPoints > 0;
  }
  var isIOS = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isTouch = !!(coarse || isIOS);
  var limited = isTesla || reduced || (chromeVer > 0 && chromeVer < 88);
  if (limited && document.documentElement) {
    document.documentElement.className += (document.documentElement.className ? " " : "") + "is-limited";
  }

  /* Lock visual viewport height so the iOS address bar doesn't jump pins. */
  function setAppVh() {
    var h = window.innerHeight || 0;
    if (h && document.documentElement && document.documentElement.style) {
      document.documentElement.style.setProperty("--app-vh", h + "px");
    }
  }
  setAppVh();
  var lastInnerW = window.innerWidth || 0;
  window.addEventListener("orientationchange", function () {
    setTimeout(function () {
      setAppVh();
      measureHero();
    }, 250);
  });
  window.addEventListener("resize", function () {
    var w = window.innerWidth || 0;
    if (isTouch || isIOS) {
      if (w !== lastInnerW) {
        lastInnerW = w;
        setAppVh();
      }
      return;
    }
    setAppVh();
  });

  var header = document.getElementById("header");
  var hero = document.querySelector("[data-hero]");
  var loader = document.getElementById("loader");

  var articles = {
    "1": {
      date: "08.03.2026",
      title: "Warum der Generator im Museum steht",
      body: "<p>Wer nachts noch einen Kasten anwerfen muss, damit der Kühlschrank weiterläuft, ist nicht unterwegs. Der ist beschäftigt. Die Ferne trägt ihren Strom mit. Morgens reicht die Sonne, abends reicht der Akku, und der einzige Lärm kommt vom Wind in den Eichen.</p><p>Ein Generator ist ein Kompromiss, den man so lange mitgeschleppt hat, bis er zur Ausstattung wurde. Wir haben ihn weggelassen.</p>"
    },
    "2": {
      date: "01.02.2026",
      title: "Was ein Anhänger mit eigenem Akku ändert",
      body: "<p>Wer ein Elektroauto an einen stumpfen Kasten hängt, schenkt der Autobahn die Hälfte seiner Reichweite. Ein Anhänger mit eigenem Strom ändert die Rechnung: Das Auto zieht, die Ferne lebt von ihrem Akku. Ankommen und Stehenbleiben sind zwei verschiedene Dinge, und beide sollen ohne Steckdose gehen.</p>"
    },
    "3": {
      date: "30.11.2025",
      title: "Eine Woche ohne Steckdose, mit Kaffeemaschine",
      body: "<p>Sieben Tage, ein See, kein Kasten am Wegesrand. Kaffee morgens, Licht abends, einmal die Bettwäsche wechseln. Wer behauptet, Verzicht sei der Preis für Ruhe, hat die Maschinen noch nicht richtig gebaut.</p>"
    },
    "4": {
      date: "26.10.2025",
      title: "Die erste Fahrt nach Usedom",
      body: "<p>Wir sind nicht an die Ostsee gefahren, um etwas zu beweisen. Wir sind gefahren, weil das Wetter mitspielte und die Ferne zum ersten Mal vollständig beladen war. Unterwegs blieb das Auto bei seiner Reichweite. Angekommen blieb es still. Mehr muss ein erster Tag nicht tun.</p>"
    }
  };

  var loaderBar = document.getElementById("loader-bar");
  var loaderCount = document.getElementById("loader-count");
  var loaderWipe = document.getElementById("loader-wipe");
  var loaderStarted = false;

  function pad3(n) {
    var s = String(Math.max(0, Math.min(100, Math.round(n))));
    while (s.length < 3) s = "0" + s;
    return s;
  }

  var lastDigits = [-1, -1, -1];
  var reels = loader ? loader.querySelectorAll("[data-reel]") : [];

  function setReels(n) {
    var v = Math.max(0, Math.min(100, Math.round(n)));
    var d = [Math.floor(v / 100), Math.floor((v % 100) / 10), v % 10];
    for (var i = 0; i < 3; i++) {
      if (d[i] === lastDigits[i]) continue;
      lastDigits[i] = d[i];
      var reel = reels[i];
      if (!reel) continue;
      var unit = 0.86; /* em, matches CSS line */
      reel.style.transform = "translate3d(0, " + (-d[i] * unit) + "em, 0)";
    }
  }

  function setLoaderProgress(p) {
    var v = Math.max(0, Math.min(1, p));
    if (loaderBar) loaderBar.style.transform = "scaleX(" + v + ")";
    setReels(v * 100);
    if (loader && v > 0.7 && loader.className.indexOf("is-wiping") === -1) {
      loader.className += " is-wiping";
    }
    if (loaderWipe) {
      var wipe = 0;
      if (v > 0.7) wipe = (v - 0.7) / 0.3;
      if (wipe < 0) wipe = 0;
      if (wipe > 1) wipe = 1;
      var w = wipe * wipe * (3 - 2 * wipe);
      loaderWipe.style.height = (w * 100) + "%";
    }
  }

  function unlockPage() {
    var root = document.documentElement;
    root.className = (root.className || "").replace(/\bis-loading\b/g, "").replace(/\s+/g, " ");
  }

  function hideLoader() {
    if (!loader) {
      unlockPage();
      return;
    }
    if (loader.className.indexOf("is-done") !== -1) {
      unlockPage();
      return;
    }
    if (loader.className.indexOf("is-exiting") === -1) loader.className += " is-exiting";
    setLoaderProgress(1);
    setTimeout(function () {
      if (loader.className.indexOf("is-done") === -1) loader.className += " is-done";
      loader.setAttribute("aria-hidden", "true");
      unlockPage();
      updateHeader();
    }, (reduced || limited) ? 0 : 480);
  }

  function runLoader() {
    if (loaderStarted) return;
    loaderStarted = true;
    if (!loader || reduced || limited) {
      setLoaderProgress(1);
      hideLoader();
      return;
    }
    if (loader.className.indexOf("is-type") === -1) loader.className += " is-type";
    var start = Date.now();
    var minMs = 1700;
    var maxMs = 2100;
    var assetsDone = 0;
    var assetTotal = 1;
    var heroImg = new Image();
    heroImg.onload = function () { assetsDone += 1; };
    heroImg.onerror = function () { assetsDone += 1; };
    heroImg.src = "assets/img/hero-road-1080.webp";
    var display = 0;
    var finished = false;

    function tick() {
      if (finished) return;
      var elapsed = Date.now() - start;
      var asset = Math.min(1, assetsDone / assetTotal);
      var timeTarget = Math.min(0.9, elapsed / minMs);
      var target = Math.min(0.94, timeTarget * 0.78 + asset * 0.22);
      if (elapsed >= minMs && asset >= 1) target = 1;
      if (elapsed >= maxMs) target = 1;
      display += (target - display) * (target >= 1 ? 0.32 : 0.1);
      if (target >= 1 && display > 0.995) display = 1;
      setLoaderProgress(display);
      if (display >= 1) {
        finished = true;
        hideLoader();
        return;
      }
      if (window.requestAnimationFrame) requestAnimationFrame(tick);
      else setTimeout(tick, 16);
    }
    if (window.requestAnimationFrame) requestAnimationFrame(tick);
    else setTimeout(tick, 16);
  }
  runLoader();

  var heroH = 0;
  function measureHero() {
    heroH = hero ? (hero.offsetHeight || 0) : 0;
  }
  measureHero();
  function updateHeader() {
    if (!header) return;
    if (!hero || document.body.className.indexOf("show-product") !== -1) {
      if (header.className.indexOf("is-light") === -1) header.className += " is-light";
      return;
    }
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var light = y > (heroH - 140);
    var has = header.className.indexOf("is-light") !== -1;
    if (light && !has) header.className += " is-light";
    if (!light && has) header.className = header.className.replace(/\bis-light\b/g, "").replace(/\s+/g, " ");
    var v = document.getElementById("hero-video");
    var d = document.getElementById("film");
    if (v && !v.paused && d && !d.open && (d.className || "").indexOf("is-open") === -1) {
      try { v.pause(); } catch (eV) {}
    }
  }
  var headerTick = false;
  function onScrollHeader() {
    if (headerTick) return;
    headerTick = true;
    var raf = window.requestAnimationFrame || function (fn) { setTimeout(fn, 16); };
    raf(function () {
      headerTick = false;
      updateHeader();
    });
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  updateHeader();

  function hasShowModal(el) {
    return el && typeof el.showModal === "function";
  }

  function pinOverlay(d) {
    if (!d) return;
    if (d.className.indexOf("is-open") === -1) d.className += " is-open";
    d.style.position = "fixed";
    d.style.top = "0";
    d.style.right = "0";
    d.style.bottom = "0";
    d.style.left = "0";
    d.style.width = "100%";
    d.style.height = "100%";
    d.style.maxWidth = "none";
    d.style.maxHeight = "none";
    d.style.margin = "0";
    d.style.zIndex = "10000";
    d.style.display = "flex";
    d.style.alignItems = "center";
    d.style.justifyContent = "center";
    d.style.background = "rgba(10, 10, 10, 0.55)";
    var frame = d.querySelector(".video-frame");
    if (frame) {
      var vw = window.innerWidth || 1440;
      var vh = window.innerHeight || 900;
      var w = Math.min(1100, Math.round(vw * 0.94));
      var h = Math.round(w * 9 / 16);
      if (h > vh * 0.86) {
        h = Math.round(vh * 0.86);
        w = Math.round(h * 16 / 9);
      }
      frame.style.flex = "0 0 auto";
      frame.style.boxSizing = "border-box";
      frame.style.width = w + "px";
      frame.style.maxWidth = w + "px";
      frame.style.height = h + "px";
      frame.style.minHeight = h + "px";
      frame.style.paddingBottom = "0";
      frame.style.position = "relative";
    }
  }

  function unpinOverlay(d) {
    if (!d) return;
    d.style.position = "";
    d.style.top = "";
    d.style.right = "";
    d.style.bottom = "";
    d.style.left = "";
    d.style.width = "";
    d.style.height = "";
    d.style.maxWidth = "";
    d.style.maxHeight = "";
    d.style.margin = "";
    d.style.zIndex = "";
    d.style.display = "";
    d.style.alignItems = "";
    d.style.justifyContent = "";
    d.style.background = "";
  }

  function openDialog(id) {
    var d = document.getElementById(id);
    if (!d) return;
    if (hasShowModal(d)) {
      try {
        d.showModal();
      } catch (err) {
        openFallback(d);
      }
    } else {
      openFallback(d);
    }
    pinOverlay(d);
    if (id === "film") {
      playFilm();
    } else {
      var focusable = d.querySelector("button, a, input, [href]");
      if (focusable && focusable.focus) focusable.focus();
    }
  }

  function prepareFilm(v) {
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.playsInline = true;
    if (!v.getAttribute("src") && !(v.currentSrc)) {
      v.src = "assets/video/ferne-loop.mp4";
    }
  }

  function playFilm() {
    var v = document.getElementById("hero-video");
    if (!v) return;
    prepareFilm(v);
    try { if (v.readyState < 2) v.load(); } catch (e) {}
    var go = function () {
      var p = v.play();
      if (p && p.catch) {
        p.catch(function () {
          v.muted = true;
          var p2 = v.play();
          if (p2 && p2.catch) p2.catch(function () {});
        });
      }
    };
    if (v.readyState >= 2) go();
    else {
      var onReady = function () {
        v.removeEventListener("canplay", onReady);
        go();
      };
      v.addEventListener("canplay", onReady);
      go(); /* still try inside the user gesture */
    }
    if (v.focus) {
      try { v.focus(); } catch (e2) {}
    }
  }

  /* Start loading the file on press so play() has data (iOS / preload=none). */
  document.addEventListener("pointerdown", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var opener = t.closest("[data-open]");
    if (opener && opener.getAttribute("data-open") === "film") {
      var v = document.getElementById("hero-video");
      prepareFilm(v);
      try { if (v && v.readyState < 2) v.load(); } catch (err) {}
    }
  }, true);

  function openFallback(d) {
    d.setAttribute("open", "");
    if (d.className.indexOf("is-open") === -1) d.className += " is-open";
    var root = document.documentElement;
    if (root.className.indexOf("dialog-open") === -1) root.className += " dialog-open";
  }

  function closeDialog(d) {
    if (!d) return;
    var v = d.querySelector("video");
    if (v && v.pause) v.pause();
    if (typeof d.close === "function" && d.open) {
      try { d.close(); } catch (err) {}
    }
    unpinOverlay(d);
    d.removeAttribute("open");
    d.className = (d.className || "").replace(/\bis-open\b/g, "").replace(/\s+/g, " ");
    var openOnes = document.querySelectorAll("dialog[open], dialog.is-open");
    if (!openOnes || openOnes.length === 0) {
      document.documentElement.className = document.documentElement.className
        .replace(/\bdialog-open\b/g, "")
        .replace(/\s+/g, " ");
    }
  }

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var opener = target.closest("[data-open]");
    if (opener) {
      e.preventDefault();
      var already = opener.closest("dialog");
      if (already) closeDialog(already);
      openDialog(opener.getAttribute("data-open"));
      return;
    }
    var closer = target.closest("[data-close]");
    if (closer) {
      var d = closer.closest("dialog");
      if (d) closeDialog(d);
    }
    if (target.tagName === "DIALOG") closeDialog(target);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.keyCode === 27) {
      var list = document.querySelectorAll("dialog[open], dialog.is-open");
      for (var i = 0; i < list.length; i++) closeDialog(list[i]);
    }
  });

  function showHome() {
    document.body.className = document.body.className.replace(/\bshow-product\b/g, "").replace(/\s+/g, " ");
    updateHeader();
    if (window.scrollTo) window.scrollTo(0, 0);
  }
  function showProduct() {
    var list = document.querySelectorAll("dialog[open], dialog.is-open");
    for (var i = 0; i < list.length; i++) closeDialog(list[i]);
    if (document.body.className.indexOf("show-product") === -1) {
      document.body.className += " show-product";
    }
    if (header && header.className.indexOf("is-light") === -1) header.className += " is-light";
    if (window.scrollTo) window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var view = target.closest("[data-view]");
    if (view) {
      e.preventDefault();
      if (view.getAttribute("data-view") === "ferne") showProduct();
    }
    if (target.closest("[data-home]")) {
      e.preventDefault();
      showHome();
    }
  });

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var a = target.closest("[data-open-article]");
    if (!a) return;
    e.preventDefault();
    var item = articles[a.getAttribute("data-open-article")];
    if (!item) return;
    var dateEl = document.getElementById("article-date");
    var titleEl = document.getElementById("article-title");
    var bodyEl = document.getElementById("article-body");
    if (dateEl) dateEl.textContent = item.date;
    if (titleEl) titleEl.textContent = item.title;
    if (bodyEl) bodyEl.innerHTML = item.body;
    openDialog("article");
  });

  function bindDemoForm(form) {
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status");
      var elements = form.elements;
      var firstInvalid = null;
      for (var i = 0; i < elements.length; i++) {
        var el = elements[i];
        if (el.willValidate && !el.checkValidity()) {
          firstInvalid = el;
          break;
        }
      }
      if (firstInvalid) {
        if (firstInvalid.focus) firstInvalid.focus();
        if (status) status.textContent = "Bitte die markierten Felder prüfen.";
        if (form.reportValidity) form.reportValidity();
        return;
      }
      if (status) status.textContent = "Notiert. Allerdings nur hier im Browser – es geht nichts raus.";
      form.reset();
    });
  }
  bindDemoForm(document.getElementById("reserve-form"));
  bindDemoForm(document.getElementById("news"));

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var btn = target.closest("[data-scroll]");
    if (!btn) return;
    var t = document.querySelector(btn.getAttribute("data-scroll"));
    if (t && t.scrollIntoView) {
      try {
        t.scrollIntoView({ behavior: reduced || limited ? "auto" : "smooth" });
      } catch (err) {
        t.scrollIntoView(true);
      }
    }
  });

  var motionReady = false;
  function setupMotion() {
    if (motionReady) return;
    if (limited) return;
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    motionReady = true;
    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch (err) {
      return;
    }

    try {
      ScrollTrigger.config({
        ignoreMobileResize: true,
        autoRefreshEvents: "visibilitychange,DOMContentLoaded,load"
      });
      if (ScrollTrigger.normalizeScroll) ScrollTrigger.normalizeScroll(false);
    } catch (errCfg) {}

    var useLenis = false;
    /* Desktop / trackpad only. No Lenis on iOS or any coarse pointer —
       native momentum scroll, no syncTouch. */
    if (!reduced && !isTouch && !isIOS && typeof Lenis !== "undefined") {
      try {
        var lenis = new Lenis({
          lerp: 0.1,
          smoothWheel: true,
          syncTouch: false,
          wheelMultiplier: 1,
          autoRaf: false,
          autoResize: true
        });
        lenis.on("scroll", function () {
          ScrollTrigger.update();
        });
        gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
        useLenis = true;
      } catch (err2) {
        useLenis = false;
      }
    }
    var scrubVal = isTouch ? true : 0.65;

    if (reduced) {
      var caps = document.querySelectorAll("[data-cap]");
      for (var c = 0; c < caps.length; c++) caps[c].style.opacity = "1";
      return;
    }

    function setOn(el, on) {
      var has = el.className.indexOf("is-on") !== -1;
      if (on && !has) el.className += " is-on";
      if (!on && has) el.className = el.className.replace(/\bis-on\b/g, "").replace(/\s+/g, " ");
    }

    var frame = document.querySelector("[data-mark-frame]");
    var markImgs = document.querySelectorAll("[data-mark-img]");
    if (frame) {
      gsap.fromTo(frame, { scale: 0.42 }, {
        scale: 6.2,
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: ".mark-scene",
          start: "top top",
          end: "bottom bottom",
          scrub: scrubVal,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });
      if (markImgs.length) {
        var lastMark = -1;
        ScrollTrigger.create({
          trigger: ".mark-scene",
          start: "top top",
          end: "bottom bottom",
          scrub: scrubVal,
          onUpdate: function (self) {
            var i = Math.min(markImgs.length - 1, Math.floor(self.progress * markImgs.length * 0.999));
            if (i === lastMark) return;
            lastMark = i;
            for (var n = 0; n < markImgs.length; n++) setOn(markImgs[n], n === i);
          }
        });
      }
    }

    var filmFrames = document.querySelectorAll("[data-film]");
    if (filmFrames.length) {
      var steps = filmFrames.length;
      var lastFilm = -1;
      var caps = [];
      var capVis = [];
      for (var n = 0; n < filmFrames.length; n++) {
        caps[n] = filmFrames[n].querySelector("[data-cap]");
        capVis[n] = null;
      }
      function setNear(el, on) {
        var has = el.className.indexOf("is-near") !== -1;
        if (on && !has) el.className += " is-near";
        if (!on && has) el.className = el.className.replace(/\bis-near\b/g, "").replace(/\s+/g, " ");
      }
      ScrollTrigger.create({
        trigger: ".film",
        start: "top top",
        end: "bottom bottom",
        scrub: scrubVal,
        onUpdate: function (self) {
          var i = Math.min(steps - 1, Math.floor(self.progress * steps * 0.999));
          if (i !== lastFilm) {
            lastFilm = i;
            for (var n = 0; n < filmFrames.length; n++) {
              setOn(filmFrames[n], n === i);
              setNear(filmFrames[n], n === i || n === i - 1 || n === i + 1);
            }
          }
          var seg = 1 / steps;
          for (var c = 0; c < caps.length; c++) {
            if (!caps[c]) continue;
            var local = (self.progress - c * seg) / seg;
            var vis = local > 0.18 && local < 0.82;
            if (capVis[c] !== vis) {
              capVis[c] = vis;
              caps[c].style.opacity = vis ? "1" : "0";
            }
          }
        }
      });
      /* Scale an inner stage, never the sticky node (sticky + transform stutters). */
      var filmStage = document.querySelector(".film-stage") || document.querySelector(".film-sticky");
      if (filmStage && filmStage.className.indexOf("film-sticky") === -1) {
        gsap.fromTo(filmStage, { scale: 1.03 }, {
          scale: 1,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: ".film",
            start: "top top",
            end: "bottom bottom",
            scrub: scrubVal,
            anticipatePin: 1
          }
        });
      }
    }

    var heroMedia = document.querySelector(".hero-media");
    if (heroMedia) {
      gsap.fromTo(heroMedia, { scale: 1.06 }, {
        scale: 1,
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: scrubVal
        }
      });
    }

    function reveal(selector, extra) {
      var nodes = document.querySelectorAll(selector);
      for (var i = 0; i < nodes.length; i++) {
        var vars = {
          autoAlpha: 0,
          y: 28,
          duration: 0.95,
          ease: "power3.out",
          force3D: true,
          scrollTrigger: { trigger: nodes[i], start: "top 88%", once: true }
        };
        if (extra) {
          for (var k in extra) vars[k] = extra[k];
        }
        gsap.from(nodes[i], vars);
      }
    }
    reveal(".manifest p");
    reveal(".intro h2");
    reveal(".cta-card", { y: 28, duration: 0.9, stagger: 0 });
    reveal(".company-copy");
    reveal(".company-photo");
    reveal(".journal-head");
    reveal(".article-card", { y: 24, duration: 0.8 });
    reveal(".giant");
    reveal(".site-footer .footer-card, .site-footer .footer-grid", { y: 20, duration: 0.8 });
  }

  function loadScript(src, cb) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = function () { if (cb) cb(true); };
    s.onerror = function () { if (cb) cb(false); };
    document.head.appendChild(s);
  }

  function decodeImg(img) {
    if (!img) return;
    try {
      if (img.getAttribute("data-warmed") === "1") return;
      img.setAttribute("data-warmed", "1");
      if (img.loading === "lazy") img.loading = "eager";
      if (typeof img.decode === "function") {
        var dp = img.decode();
        if (dp && dp.catch) dp.catch(function () {});
      }
    } catch (eDec) {}
  }

  function warmSelector(sel) {
    var root = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!root) return;
    var imgs = root.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) decodeImg(imgs[i]);
  }

  function scheduleWarm() {
    warmSelector(".mark-scene");
    warmSelector(".film");
    var later = function () {
      warmSelector(".cta-pair");
      warmSelector(".company");
      warmSelector(".journal");
    };
    if (window.requestIdleCallback) requestIdleCallback(later, { timeout: 2000 });
    else setTimeout(later, 800);
  }

  function whenReady() {
    scheduleWarm();
    if (limited) return;
    function afterGsap() {
      if (isTouch || isIOS) {
        setupMotion();
        return;
      }
      loadScript("js/vendor/lenis.min.js", function () {
        setupMotion();
      });
    }
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      afterGsap();
      return;
    }
    loadScript("js/vendor/gsap.min.js", function (ok) {
      if (!ok) return;
      loadScript("js/vendor/ScrollTrigger.min.js", function (ok2) {
        if (!ok2) return;
        afterGsap();
      });
    });
  }
  if (document.readyState === "complete") whenReady();
  else if (document.readyState === "interactive") whenReady();
  else document.addEventListener("DOMContentLoaded", whenReady);
})();
