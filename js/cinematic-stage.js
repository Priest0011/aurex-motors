/* AUREX MOTORS — pinned cinematic stage (GSAP + ScrollTrigger, vanilla JS).
   One master timeline is scrubbed by scroll, so scrolling up reverses everything.
   If GSAP is unavailable or the visitor prefers reduced motion, nothing here runs
   and the scenes simply stack as normal full-screen blocks (see video-hero.css). */
(function () {
  "use strict";

  var stage = document.getElementById("vhStage");
  if (!stage) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  var root = document.documentElement;
  var scenes = Array.prototype.slice.call(stage.querySelectorAll("[data-scene]"));
  var COUNT = scenes.length;            // 5
  if (COUNT < 2) return;
  var TOTAL = COUNT;                    // timeline length in "scene units"
  var FADE = 0.3;                       // half-width of each crossfade
  var LAST = COUNT - 1;

  root.classList.add("vh-pinned");

  /* ---- Missing scene images: fall back to the dark charcoal scene background ---- */
  stage.querySelectorAll(".vh-scene__img").forEach(function (img) {
    function miss() { img.classList.add("is-missing"); }
    if (img.complete && img.naturalWidth === 0) miss();
    img.addEventListener("error", miss);
  });

  var video = stage.querySelector(".vh-hero__video");
  var heroParts = stage.querySelectorAll(".vh-hero__inner, .vh-hero__cinematic, .vh-hero__scroll");

  /* ---- Progress indicator ---- */
  var nav = document.createElement("nav");
  nav.className = "vh-progress";
  nav.setAttribute("aria-label", "Scenes");
  var dots = scenes.map(function (sc, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "vh-progress__dot";
    b.setAttribute("aria-label", "Go to scene " + (i + 1) + ": " + (sc.getAttribute("aria-label") || ""));
    b.addEventListener("click", function () { goToScene(i); });
    nav.appendChild(b);
    return b;
  });
  document.body.appendChild(nav);

  /* ---- Master timeline ---- */
  var activeIndex = -1;
  var videoCovered = false;

  function updateUI() {
    var t = tl.time();

    var idx = Math.min(LAST, Math.floor(t + 0.0001));
    if (idx !== activeIndex) {
      activeIndex = idx;
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === idx);
        if (i === idx) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
      });
    }

    // Pause the hero video while a later scene fully covers it.
    if (video) {
      var covered = t > 1 + FADE + 0.05;
      if (covered !== videoCovered) {
        videoCovered = covered;
        video.dataset.covered = covered ? "true" : "false";
        if (covered) video.pause();
        else video.play().catch(function () {});
      }
    }
  }

  var tl = gsap.timeline({
    defaults: { ease: "none" },
    onUpdate: updateUI,
    scrollTrigger: {
      trigger: stage,
      start: "top top",
      end: function () { return "+=" + Math.round(window.innerHeight * TOTAL); },
      pin: true,
      pinSpacing: true,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true
    }
  });

  // Scene 1 (existing video hero): text leaves, video drifts slowly.
  if (video) tl.fromTo(video, { scale: 1 }, { scale: 1.06, duration: 1 + FADE }, 0);
  tl.fromTo(heroParts,
    { autoAlpha: 1, y: 0 },
    { autoAlpha: 0, y: -36, duration: FADE, ease: "power1.in", immediateRender: false },
    1 - FADE);

  // Scenes 2..5
  for (var k = 1; k < COUNT; k++) {
    (function (k) {
      var scene = scenes[k];
      var img = scene.querySelector(".vh-scene__img");
      var items = scene.querySelectorAll(".vh-scene__eyebrow, .vh-scene__title, .vh-scene__text, .vh-scene__actions");
      var enter = k - FADE;
      var end = k < LAST ? k + 1 + FADE : TOTAL;

      // Next scene fades in over the previous one (no dip to black).
      tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE * 2 }, enter);

      // Subtle image motion for as long as the scene is visible.
      if (img) {
        tl.fromTo(img,
          { scale: 1.16, xPercent: 2 },
          { scale: 1, xPercent: -1, duration: end - enter },
          enter);
      }

      // Text staggers in once the scene is mostly visible.
      tl.fromTo(items,
        { autoAlpha: 0, y: 48 },
        { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.07, ease: "power2.out" },
        k - 0.05);

      // Text leaves before the next scene arrives (not for the last scene).
      if (k < LAST) {
        tl.fromTo(items,
          { autoAlpha: 1, y: 0 },
          { autoAlpha: 0, y: -36, duration: FADE, ease: "power1.in", immediateRender: false },
          k + 1 - FADE);
      }
    })(k);
  }

  // Final dwell so the closing scene holds before the page ends.
  var dwellStart = LAST - FADE + FADE * 2;
  tl.to({}, { duration: TOTAL - dwellStart }, dwellStart);

  /* ---- Navigation helpers ---- */
  function goToScene(i) {
    var st = tl.scrollTrigger;
    if (!st) return;
    var t = i === 0 ? 0 : (i === LAST ? LAST + 0.7 : i + 0.5);
    var y = st.start + (t / TOTAL) * (st.end - st.start);
    window.scrollTo({ top: y, behavior: "smooth" });
  }

  document.querySelectorAll("[data-scene-link]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var i = parseInt(a.getAttribute("data-scene-link"), 10);
      if (isNaN(i)) return;
      e.preventDefault();
      goToScene(i);
    });
  });

  /* ---- Re-measure once the loader is gone and everything has loaded ---- */
  document.addEventListener("vh:ready", function () { ScrollTrigger.refresh(); });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });

  updateUI();
})();