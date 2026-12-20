
/* ================================================================
   AUREX MOTORS — VEHICLE DETAILS
   Main Gallery, Lightbox, Video Playback & Enquiry Integration

   - HTML remains the source of vehicle/media data.
   - No hardcoded vehicle records.
   - Supports variable numbers of images and videos.
   - Prepared for future Django template loops.
   ================================================================ */

(function () {
  "use strict";

  /* ================================================================
     1. ELEMENTS
     ================================================================ */

  var stage = document.getElementById("vdStage");
  var stageOpen = document.getElementById("vdStageOpen");
  var stageImg = document.getElementById("vdStageMain");
  var strip = document.getElementById("vdStrip");

  var lightbox = document.getElementById("vdLightbox");
  var lbStage = document.getElementById("vdLightboxStage");
  var lbCaption = document.getElementById("vdLightboxCaption");
  var lbPrev = document.getElementById("vdLightboxPrev");
  var lbNext = document.getElementById("vdLightboxNext");

  if (!stage || !stageImg || !strip) return;


  /* ================================================================
     2. READ MEDIA FROM HTML
     ================================================================ */

  function readMedia() {
    return Array.prototype.map.call(
      strip.querySelectorAll(".vd-media"),
      function (el, index) {

        var thumbnail = el.querySelector("img");

        var type = (
          el.getAttribute("data-media-type") || "image"
        ).toLowerCase();

        var src = el.getAttribute("data-src") || "";

        var poster = el.getAttribute("data-poster") || "";

        var thumbnailSrc = thumbnail
          ? thumbnail.getAttribute("src") || ""
          : "";

        var alt = thumbnail
          ? thumbnail.alt || "Vehicle media"
          : "Vehicle media";

        if (type === "image" && !src) {
          src = thumbnailSrc;
        }

        if (type === "video" && !poster) {
          poster = thumbnailSrc;
        }

        return {
          index: index,
          el: el,
          type: type,
          src: src,
          poster: poster,
          thumbnailSrc: thumbnailSrc,
          alt: alt,
          loadedSrc: ""
        };
      }
    );
  }

  var media = readMedia();
  var activeIndex = 0;
  var lastFocus = null;
  var stageRequest = 0;

  if (!media.length) {
    console.warn("[AUREX] No media found inside #vdStrip.");
  }


  /* ================================================================
     3. ACTIVE THUMBNAIL
     ================================================================ */

  function updateActiveThumbnail(index) {
    media.forEach(function (item, i) {
      item.el.classList.toggle("is-active", i === index);
    });
  }


  /* ================================================================
     4. GET MAIN STAGE IMAGE
     ================================================================ */

  function getStageSource(item) {
    return item.type === "video"
      ? item.poster
      : item.src;
  }


  /* ================================================================
     5. UPDATE MAIN STAGE
     Thumbnails change the main image without opening the lightbox.
     ================================================================ */

  function setStage(index) {

    if (index < 0 || index >= media.length) return;

    var item = media[index];
    var src = getStageSource(item);

    if (!src) {
      console.warn("[AUREX] Missing media source:", item);
      return;
    }

    var request = ++stageRequest;

    var preloader = new Image();

    preloader.onload = function () {

      // Ignore older image requests if another thumbnail was selected.
      if (request !== stageRequest) return;

      stageImg.src = src;

      stageImg.alt = item.type === "video"
        ? "Video preview: " + item.alt
        : item.alt;

      stageImg.style.opacity = "1";

      item.loadedSrc = src;
      activeIndex = index;

      updateActiveThumbnail(index);
    };

    preloader.onerror = function () {

      if (request !== stageRequest) return;

      // If the full image fails, try its thumbnail image.
      if (
        item.type === "image" &&
        item.thumbnailSrc &&
        item.thumbnailSrc !== src
      ) {

        var fallback = new Image();

        fallback.onload = function () {

          if (request !== stageRequest) return;

          stageImg.src = item.thumbnailSrc;
          stageImg.alt = item.alt;
          stageImg.style.opacity = "1";

          item.loadedSrc = item.thumbnailSrc;
          activeIndex = index;

          updateActiveThumbnail(index);
        };

        fallback.onerror = function () {
          if (request !== stageRequest) return;

          stageImg.style.opacity = "1";

          console.error(
            "[AUREX] Both image paths failed:",
            src,
            item.thumbnailSrc
          );
        };

        fallback.src = item.thumbnailSrc;

        return;
      }

      stageImg.style.opacity = "1";

      console.error(
        "[AUREX] Could not load media:",
        src
      );
    };

    // Keep the currently visible image until the new one loads.
    preloader.src = src;
  }


  /* ================================================================
     6. LIGHTBOX MEDIA BUILDER
     ================================================================ */

  function buildMediaElement(item) {

    if (!lbStage) return;

    lbStage.innerHTML = "";

    var node;

    if (item.type === "video") {

      node = document.createElement("video");

      node.src = item.src;

      if (item.poster) {
        node.poster = item.poster;
      }

      node.controls = true;
      node.playsInline = true;
      node.preload = "metadata";
      node.autoplay = false;

    } else {

      node = document.createElement("img");

      node.src = item.loadedSrc || item.src || item.thumbnailSrc;
      node.alt = item.alt || "Vehicle photograph";
      node.decoding = "async";
    }

    node.addEventListener("error", function () {
      console.error(
        "[AUREX] Lightbox media failed to load:",
        item.src
      );
    });

    lbStage.appendChild(node);
  }


  /* ================================================================
     7. OPEN LIGHTBOX
     ================================================================ */

  function openLightbox(index) {

    if (!lightbox || index < 0 || index >= media.length) {
      return;
    }

    lastFocus = document.activeElement;

    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.classList.add("vh-menu-open");

    showLightboxItem(index);

    if (lbPrev) {
      setTimeout(function () {
        lbPrev.focus();
      }, 60);
    }
  }


  /* ================================================================
     8. CLOSE LIGHTBOX
     ================================================================ */

  function closeLightbox() {

    if (!lightbox) return;

    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");

    var video = lbStage
      ? lbStage.querySelector("video")
      : null;

    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }

    setTimeout(function () {

      if (
        lbStage &&
        !lightbox.classList.contains("is-open")
      ) {
        lbStage.innerHTML = "";
      }

    }, 200);

    var nav = document.getElementById("vhNav");
    var enquiry = document.getElementById("vhEnquiry");

    var navOpen = nav && nav.classList.contains("is-open");

    var enquiryOpen = enquiry &&
      enquiry.classList.contains("is-open");

    if (!navOpen && !enquiryOpen) {
      document.body.classList.remove("vh-menu-open");
    }

    if (lastFocus && lastFocus.focus) {
      lastFocus.focus();
    }
  }


  /* ================================================================
     9. DISPLAY LIGHTBOX ITEM
     ================================================================ */

  function showLightboxItem(index) {

    if (index < 0 || index >= media.length) return;

    var item = media[index];

    activeIndex = index;

    buildMediaElement(item);

    if (lbCaption) {

      var label = item.type === "video"
        ? "Video"
        : "Photograph";

      lbCaption.textContent =
        label + " " + (index + 1) + " / " + media.length;
    }

    updateActiveThumbnail(index);

    // Keep the main stage synchronized.
    var stageSrc = getStageSource(item);

    if (stageSrc) {

      var preloader = new Image();

      preloader.onload = function () {
        stageImg.src = stageSrc;

        stageImg.alt = item.type === "video"
          ? "Video preview: " + item.alt
          : item.alt;

        stageImg.style.opacity = "1";

        item.loadedSrc = stageSrc;
      };

      preloader.onerror = function () {
        console.error(
          "[AUREX] Could not update main stage:",
          stageSrc
        );
      };

      preloader.src = stageSrc;
    }
  }


  /* ================================================================
     10. PREVIOUS / NEXT
     ================================================================ */

  function nextLightbox() {

    if (!media.length) return;

    showLightboxItem(
      (activeIndex + 1) % media.length
    );
  }

  function prevLightbox() {

    if (!media.length) return;

    showLightboxItem(
      (activeIndex - 1 + media.length) % media.length
    );
  }


  /* ================================================================
     11. THUMBNAIL CLICK
     Update the main image ONLY.
     Do not open the lightbox here.
     ================================================================ */

  strip.addEventListener("click", function (event) {

    var btn = event.target.closest(".vd-media");

    if (!btn || !strip.contains(btn)) return;

    var index = media.findIndex(function (item) {
      return item.el === btn;
    });

    if (index === -1) return;

    setStage(index);
  });


  /* ================================================================
     12. MAIN IMAGE CLICK
     Only the main stage opens the lightbox.
     ================================================================ */

  if (stageOpen) {

    stageOpen.addEventListener("click", function () {

      if (!media.length) return;

      openLightbox(activeIndex);
    });
  }


  /* ================================================================
     13. LIGHTBOX CONTROLS
     ================================================================ */

  if (lightbox) {

    lightbox.querySelectorAll("[data-lightbox-close]")
      .forEach(function (element) {

        element.addEventListener("click", closeLightbox);
      });
  }

  if (lbNext) {
    lbNext.addEventListener("click", nextLightbox);
  }

  if (lbPrev) {
    lbPrev.addEventListener("click", prevLightbox);
  }


  /* ================================================================
     14. KEYBOARD CONTROLS
     ================================================================ */

  document.addEventListener("keydown", function (event) {

    if (!lightbox || !lightbox.classList.contains("is-open")) {
      return;
    }

    if (event.key === "Escape") {
      closeLightbox();
      return;
    }

    if (event.key === "ArrowRight") {
      nextLightbox();
      return;
    }

    if (event.key === "ArrowLeft") {
      prevLightbox();
      return;
    }
  });


  /* ================================================================
     15. ENQUIRY INTEGRATION
     ================================================================ */

  var vehicleLabel = document.querySelector("[data-vd-model]");

  var vehicleTitle = vehicleLabel
    ? vehicleLabel.textContent.trim()
    : "";

  function openEnquiryWithVehicle(label) {

    var modal = document.getElementById("vhEnquiry");

    var input = modal
      ? modal.querySelector("#eq-vehicle")
      : null;

    if (input && label) {
      input.value = label;
    }

    document.dispatchEvent(
      new CustomEvent("aurex:open-enquiry")
    );
  }

  var ctaBtn = document.getElementById("vdOpenEnquiry");

  if (ctaBtn) {

    ctaBtn.addEventListener("click", function () {

      var label =
        ctaBtn.getAttribute("data-enquire-vehicle") ||
        vehicleTitle;

      openEnquiryWithVehicle(label);
    });
  }

  document.querySelectorAll("[data-enquire-vehicle]")
    .forEach(function (button) {

      if (button === ctaBtn) return;

      button.addEventListener("click", function () {

        var label =
          button.getAttribute("data-enquire-vehicle") ||
          vehicleTitle;

        openEnquiryWithVehicle(label);
      });
    });


  /* ================================================================
     16. DJANGO URL ID AWARENESS
     ================================================================ */

  var params = new URLSearchParams(window.location.search);

  var vehicleId = params.get("id");

  if (vehicleId) {
    console.info(
      "[AUREX] Vehicle ID:",
      vehicleId,
      "— ready for Django database integration."
    );
  }


  /* ================================================================
     17. INITIALIZATION
     Preserve the original HTML main image on page load.
     ================================================================ */

  if (media.length) {

    activeIndex = 0;

    updateActiveThumbnail(0);

  } else {

    stageImg.style.opacity = "1";
  }

})();
