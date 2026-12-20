/* AUREX MOTORS — video hero controller (vanilla JS, no dependencies).
   Handles: loader, video playback, navigation, scroll reveals, active link states. */
(function () {
  "use strict";

  var root = document.documentElement;
  var hero = document.getElementById("video-hero");
  var video = hero ? hero.querySelector(".vh-hero__video") : null;
  var loader = document.getElementById("vhLoader");
  var bar = document.getElementById("vhLoaderBar");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;

  /* ------------------------------------------------------------------ */
  /* Loader                                                              */
  /* ------------------------------------------------------------------ */
  var MIN_SHOW = reduceMotion ? 300 : 1400;
  var MAX_WAIT = 7000;
  var startTime = performance.now();
  var progress = 0;
  var videoReady = false;
  var finished = false;

  function bufferedRatio() {
    if (!video || !video.duration || !isFinite(video.duration) || !video.buffered.length) return 0;
    return Math.min(1, video.buffered.end(video.buffered.length - 1) / video.duration);
  }

  function finishLoader() {
    if (finished) return;
    finished = true;
    root.classList.add("vh-ready");
    document.dispatchEvent(new Event("vh:ready"));
    document.body.classList.remove("vh-loading");
    if (!loader) return;
    loader.classList.add("is-hidden");
    setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 1100);
  }

  function markVideoReady() {
    videoReady = true;
    if (hero) hero.classList.add("is-loaded");
  }

  function loaderTick() {
    if (finished) return;
    var elapsed = performance.now() - startTime;
    var target;
    if (videoReady || elapsed >= MAX_WAIT) {
      target = 1;
    } else {
      target = Math.max(bufferedRatio() * 0.9, Math.min(0.7, (elapsed / 3000) * 0.7));
    }
    progress += (target - progress) * 0.08;
    if (bar) bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";

    if (target === 1 && progress > 0.99 && elapsed >= MIN_SHOW) {
      if (bar) bar.style.transform = "scaleX(1)";
      finishLoader();
      return;
    }
    requestAnimationFrame(loaderTick);
  }

  if (!loader) { root.classList.add("vh-ready"); document.body.classList.remove("vh-loading"); }
  else requestAnimationFrame(loaderTick);

  /* ------------------------------------------------------------------ */
  /* Video                                                               */
  /* ------------------------------------------------------------------ */
  function showFallback() {
    if (hero) {
      hero.classList.add("is-fallback");
      hero.classList.remove("is-loaded");
    }
    videoReady = true;
  }

  function initVideo() {
    if (!hero) return;
    if (!video) return showFallback();

    if (saveData) { video.removeAttribute("autoplay"); return showFallback(); }

    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("playsinline", "");
    video.removeAttribute("controls");

    video.addEventListener("loadeddata", markVideoReady);
    video.addEventListener("canplay", markVideoReady);
    video.addEventListener("error", showFallback);
    var src = video.querySelector("source");
    if (src) src.addEventListener("error", showFallback);

    if (video.readyState >= 2) markVideoReady();

    var p = video.play();
    if (p && typeof p.catch === "function") {
      p.catch(function () { markVideoReady(); });
    }

    if (reduceMotion) {
      video.addEventListener("loadeddata", function () { video.pause(); });
    }

    if ("IntersectionObserver" in window && !reduceMotion) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!videoReady || video.dataset.covered === "true") return;
          if (e.isIntersecting) { video.play().catch(function () {}); }
          else { video.pause(); }
        });
      }, { threshold: 0.05 }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) video.pause();
      else if (!reduceMotion && videoReady && video.dataset.covered !== "true") video.play().catch(function () {});
    });
  }

  /* ------------------------------------------------------------------ */
  /* Navigation: scrolled state, mobile menu, active link                */
  /* ------------------------------------------------------------------ */
  function initNav() {
    var nav = document.getElementById("vhNav");
    var toggle = document.getElementById("vhNavToggle");
    if (!nav) return;

    function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 40); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Active link state (works across the pinned cinematic stage where
    // sections are absolutely positioned — we base "active" on route first).
    function setActiveByName(name) {
      nav.querySelectorAll(".vh-nav__link").forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("data-nav") === name);
      });
    }

    // Determine initial active link.
    var path = window.location.pathname.split("/").pop() || "index.html";
    if (path === "" || path === "index.html" || path === "home.html") {
      setActiveByName(window.location.hash === "#about" ? "about" : "home");
    } else if (/inventory/i.test(path)) {
      setActiveByName("inventory");
    } else if (/contact/i.test(path)) {
      setActiveByName("contact");
    } else if (/about/i.test(path)) {
      setActiveByName("about");
    } else {
      setActiveByName("home");
    }

    // Update hash-based active state within index.html
    if (path === "" || path === "index.html" || path === "home.html") {
      var hash = window.location.hash.replace("#", "");
      if (hash === "about") setActiveByName("about");
      if (hash === "home" || hash === "") setActiveByName("home");
    }

    // On nav link click, ensure link works + update active state.
    nav.querySelectorAll(".vh-nav__link").forEach(function (a) {
      a.addEventListener("click", function () {
        var name = a.getAttribute("data-nav");
        if (name) setActiveByName(name);
        // Close mobile menu
        setOpen(false);
      });
    });

    // Enquire button (delegates to enquiry.js via custom event)
    var eqBtn = document.getElementById("vhEnquireBtn");
    if (eqBtn) {
      eqBtn.addEventListener("click", function () {
        document.dispatchEvent(new CustomEvent("aurex:open-enquiry"));
      });
    }

    if (!toggle) return;
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("vh-menu-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 900) setOpen(false); });
  }

  /* ------------------------------------------------------------------ */
  /* Scroll reveals                                                      */
  /* ------------------------------------------------------------------ */
  function initReveals() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  initNav();
  initVideo();
  initReveals();
})();