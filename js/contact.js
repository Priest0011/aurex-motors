/* AUREX MOTORS — Contact page.

   Responsibilities:
   - Reveal-on-scroll (IntersectionObserver).
   - Client-side form validation with inline errors.
   - Loading state, multiple-submission prevention, value preservation.
   - Success/error status messages (never using alert()).
   - Toast confirmation.
   - URL-parameter prefill for vehicle (?vehicle=…, ?vehicle_id=…).
   - "Contact About a Vehicle" button scrolls to form and focuses vehicle field.

   IMPORTANT: The submit handler does NOT post to a backend yet — it shows
   a clear "not yet connected" message so nobody is misled into thinking
   their enquiry was delivered. See the INTEGRATION POINT block below to
   wire it up when Django is ready. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ */
  /* Reveal-on-scroll                                                   */
  /* ------------------------------------------------------------------ */
  var revealItems = document.querySelectorAll("[data-reveal]");
  if (revealItems.length) {
    if (!("IntersectionObserver" in window) || reduceMotion) {
      revealItems.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var io = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
      revealItems.forEach(function (el) { io.observe(el); });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Elements                                                           */
  /* ------------------------------------------------------------------ */
  var form    = document.getElementById("contactForm");
  var submit  = document.getElementById("cf-submit");
  var status  = document.getElementById("cf-status");
  var toast   = document.getElementById("contactToast");

  if (!form) return;

  var fields = {
    name:        document.getElementById("cf-name"),
    email:       document.getElementById("cf-email"),
    phone:       document.getElementById("cf-phone"),
    enquiryType: document.getElementById("cf-type"),
    vehicle:     document.getElementById("cf-vehicle"),
    message:     document.getElementById("cf-message")
  };

  var errorNodes = {
    name:        document.getElementById("cf-name-error"),
    email:       document.getElementById("cf-email-error"),
    phone:       document.getElementById("cf-phone-error"),
    enquiryType: document.getElementById("cf-type-error"),
    message:     document.getElementById("cf-message-error")
  };

  /* ------------------------------------------------------------------ */
  /* Error helpers                                                      */
  /* ------------------------------------------------------------------ */
  function setError(key, msg) {
    var input = fields[key];
    var err = errorNodes[key];
    if (input) {
      input.classList.toggle("is-invalid", !!msg);
      input.setAttribute("aria-invalid", msg ? "true" : "false");
    }
    if (err) {
      err.hidden = !msg;
      err.textContent = msg || "";
    }
  }

  function clearErrors() {
    Object.keys(errorNodes).forEach(function (key) { setError(key, ""); });
    setStatus("", "");
  }

  function setStatus(msg, kind) {
    if (!status) return;
    status.textContent = msg || "";
    status.className = "contact-form__status" +
      (msg ? " is-visible" : "") +
      (kind ? " is-" + kind : "");
  }

  /* ------------------------------------------------------------------ */
  /* Toast                                                              */
  /* ------------------------------------------------------------------ */
  var toastTimer = null;
  function showToast(msg, ms) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    // Force reflow before adding class so the transition runs
    void toast.offsetWidth;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
      setTimeout(function () { toast.hidden = true; }, 400);
    }, ms || 4200);
  }

  /* ------------------------------------------------------------------ */
  /* Validation                                                         */
  /* ------------------------------------------------------------------ */
  function isEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }

  function readForm() {
    return {
      name:        fields.name ? fields.name.value.trim() : "",
      email:       fields.email ? fields.email.value.trim() : "",
      phone:       fields.phone ? fields.phone.value.trim() : "",
      enquiryType: fields.enquiryType ? fields.enquiryType.value : "",
      vehicle:     fields.vehicle ? fields.vehicle.value.trim() : "",
      message:     fields.message ? fields.message.value.trim() : ""
    };
  }

  function validate() {
    var data = readForm();
    var ok = true;
    clearErrors();

    if (data.name.length < 2) {
      setError("name", "Please enter your full name.");
      ok = false;
    }
    if (!isEmail(data.email)) {
      setError("email", "Please enter a valid email address.");
      ok = false;
    }
    if (data.phone.replace(/[^\d]/g, "").length < 6) {
      setError("phone", "Please enter a valid phone number.");
      ok = false;
    }
    if (!data.enquiryType) {
      setError("enquiryType", "Please select an enquiry type.");
      ok = false;
    }
    if (data.message.length < 4) {
      setError("message", "Please include a short message.");
      ok = false;
    }
    return { ok: ok, data: data };
  }

  /* ------------------------------------------------------------------ */
  /* Submit                                                             */
  /* ------------------------------------------------------------------ */
  var submitting = false;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submitting) return;

    var result = validate();
    if (!result.ok) {
      var firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid && firstInvalid.focus) firstInvalid.focus();
      setStatus("Please correct the highlighted fields and try again.", "error");
      return;
    }

    submitting = true;
    if (submit) {
      submit.disabled = true;
      submit.classList.add("is-loading");
    }
    setStatus("Sending your enquiry…", "info");

    // =============================================================
    // INTEGRATION POINT (Django)
    // -------------------------------------------------------------
    // Replace the setTimeout block below with a real fetch():
    //
    //   fetch("/contact/submit/", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json", "X-CSRFToken": getCookie("csrftoken") },
    //     body: JSON.stringify(result.data)
    //   })
    //     .then(function (r) {
    //       if (!r.ok) throw new Error("Server returned " + r.status);
    //       return r.json();
    //     })
    //     .then(function () {
    //       setStatus("Thank you — your enquiry has been received. We'll be in touch shortly.", "info");
    //       showToast("Enquiry received. Thank you.");
    //       form.reset();
    //     })
    //     .catch(function () {
    //       setStatus("We couldn't send your enquiry right now. Please try again, or reach us by WhatsApp, phone or email.", "error");
    //       showToast("Something went wrong. Please try again or use a direct option.", 5000);
    //     })
    //     .finally(function () {
    //       submitting = false;
    //       if (submit) { submit.disabled = false; submit.classList.remove("is-loading"); }
    //     });
    //
    // The value object in `result.data` uses keys that match the HTML
    // `name` attributes (name, email, phone, enquiry_type, vehicle,
    // message) so the Django view can pass request.POST / request.body
    // directly to a ModelForm.
    // =============================================================
    window.setTimeout(function () {
      submitting = false;
      if (submit) {
        submit.disabled = false;
        submit.classList.remove("is-loading");
      }

      // Honest frontend-only message — do NOT claim the enquiry was sent.
      setStatus(
        "This form is not yet connected to a backend. Your details are still " +
        "on the page so you don't lose them — to complete this enquiry today, " +
        "please use WhatsApp, phone or email below.",
        "info"
      );
      showToast(
        "Form is not yet connected. Please use WhatsApp, phone or email to complete your enquiry.",
        6000
      );
    }, 700);
  });

  /* ------------------------------------------------------------------ */
  /* Live error clearing                                                */
  /* ------------------------------------------------------------------ */
  Object.keys(fields).forEach(function (key) {
    var input = fields[key];
    if (!input) return;
    var evt = input.tagName === "SELECT" ? "change" : "input";
    input.addEventListener(evt, function () {
      if (input.classList.contains("is-invalid")) setError(key, "");
    });
    input.addEventListener("blur", function () {
      // Optional gentle validation on blur — only flags obvious misses
      if (key === "email" && input.value.trim() && !isEmail(input.value.trim())) {
        setError("email", "Please enter a valid email address.");
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* URL-parameter prefill + "Contact About a Vehicle"                  */
  /* ------------------------------------------------------------------ */
  function focusVehicleField() {
    var el = fields.vehicle || form.querySelector("#cf-vehicle");
    if (!el) return;
    var section = form.closest(".contact-form-sec");
    if (section && section.scrollIntoView) {
      section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
    setTimeout(function () { el.focus({ preventScroll: true }); }, reduceMotion ? 0 : 500);
  }

  var params = new URLSearchParams(window.location.search);
  var vehicleParam = params.get("vehicle") || params.get("vehicle_name");
  var vehicleId    = params.get("vehicle_id") || params.get("id");
  var typeParam    = params.get("type");

  if (vehicleParam && fields.vehicle) {
    fields.vehicle.value = vehicleParam;
  } else if (vehicleId && fields.vehicle) {
    // A future Django integration would resolve this to a name; for now,
    // we at least preserve the ID so the user isn't left with a blank field.
    fields.vehicle.value = "Vehicle ID: " + vehicleId;
  }
  if (typeParam && fields.enquiryType) {
    var known = ["general","purchase","availability","viewing","sell","other"];
    if (known.indexOf(typeParam) !== -1) fields.enquiryType.value = typeParam;
  }

  // Primary CTA in the vehicle-highlight section
  document.querySelectorAll("[data-contact-vehicle-cta]").forEach(function (btn) {
    btn.addEventListener("click", focusVehicleField);
  });
})();


  
/* ------------------------------------------------------------------ */
/* Find Us — live interactive Google Map                              */
/* ------------------------------------------------------------------ */

function initMap() {
  var section = document.querySelector(".contact-map");
  if (!section) return;

  var stageEl = section.querySelector("#contactMapStage");
  var addressEl = section.querySelector("#contactMapAddress");
  var descEl = section.querySelector("#contactMapDesc");
  var dirEl = section.querySelector("#contactMapDirections");
  var copyEl = section.querySelector("#contactMapCopy");
  var noteEl = section.querySelector("#contactMapNote");

  if (!stageEl) return;

  /* Temporary demo showroom coordinates */
  var lat = section.getAttribute("data-map-lat") || "6.4281";
  var lng = section.getAttribute("data-map-lng") || "3.4219";

  var address =
    section.getAttribute("data-map-address") ||
    "Victoria Island, Lagos, Nigeria (Temporary Demo Location)";

  var embedUrl =
    "https://maps.google.com/maps?output=embed&q=" +
    encodeURIComponent(lat + "," + lng) +
    "&z=15";

  var dirUrl =
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(lat + "," + lng);

  /* Address information */
  if (addressEl) addressEl.textContent = address;

  if (descEl) {
    descEl.textContent =
      "Explore our temporary showroom location. Directions open in Google Maps.";
  }

  if (noteEl) noteEl.textContent = "";

  /* Directions */
  if (dirEl) {
    dirEl.href = dirUrl;
    dirEl.target = "_blank";
    dirEl.rel = "noopener noreferrer";
    dirEl.setAttribute("aria-disabled", "false");
  }

  /* Copy address */
  if (copyEl) {
    copyEl.hidden = !navigator.clipboard;

    copyEl.onclick = function () {
      navigator.clipboard.writeText(address)
        .then(function () {
          if (noteEl) noteEl.textContent = "Address copied successfully.";
        })
        .catch(function () {
          if (noteEl) noteEl.textContent = "Unable to copy address.";
        });
    };
  }

  /* Render map */
  stageEl.innerHTML = "";

  var iframe = document.createElement("iframe");

  iframe.src = embedUrl;
  iframe.title = "Interactive Google Map — AUREX MOTORS demo location";
  iframe.loading = "eager";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.setAttribute("allowfullscreen", "");
  iframe.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;" +
    "border:0;display:block;pointer-events:auto;";

  iframe.onerror = function () {
    stageEl.innerHTML =
      '<div class="contact-map__placeholder">' +
        '<p class="contact-map__ph-title">Map unavailable</p>' +
        '<p class="contact-map__ph-text">' +
          'Google Maps could not load. Please check your internet connection.' +
        '</p>' +
      '</div>';
  };

  stageEl.appendChild(iframe);
}

/* Initialize */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMap);
} else {
  initMap();
}
