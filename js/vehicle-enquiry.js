/* AUREX MOTORS — Vehicle Enquiry page.

   Reads the vehicle from URL parameters. Never stores vehicles in JS.
   Django parity: replace this hydration block with server-side template
   bindings ({{ vehicle.brand }}, {{ vehicle.model }}, …). The rest of the
   file (validation, submission, seller block) works either way. */
(function () {
  "use strict";

  /* ================================================================== */
  /* 1. HYDRATE VEHICLE FROM URL PARAMS                                 */
  /* ================================================================== */
  var params = new URLSearchParams(window.location.search);

  function getParam(keys) {
    for (var i = 0; i < keys.length; i++) {
      var v = params.get(keys[i]);
      if (v !== null && v !== "") return v;
    }
    return "";
  }

  var vehicle = {
    id:           getParam(["id", "vehicle_id", "ref"]),
    name:         getParam(["name", "vehicle_name", "model"]),
    brand:        getParam(["brand", "make"]),
    year:         getParam(["year"]),
    price:        getParam(["price"]),
    mileage:      getParam(["mileage"]),
    transmission: getParam(["transmission"]),
    fuel:         getParam(["fuel"]),
    condition:    getParam(["condition"]),
    image:        getParam(["image", "img", "photo"]),
    status:       getParam(["status", "availability"])
  };

  // Determine whether we have enough identity to proceed.
  // `name` alone is enough; `id` alone is enough; both is ideal.
  var hasVehicle = !!(vehicle.id || vehicle.name);

  var els = {
    kicker:        document.getElementById("venqVehicleKicker"),
    name:          document.getElementById("venqVehicleName"),
    price:         document.getElementById("venqVehiclePrice"),
    year:          document.getElementById("venqVehicleYear"),
    mileage:       document.getElementById("venqVehicleMileage"),
    transmission:  document.getElementById("venqVehicleTransmission"),
    fuel:          document.getElementById("venqVehicleFuel"),
    condition:     document.getElementById("venqVehicleCondition"),
    refId:         document.getElementById("venqVehicleId"),
    status:        document.getElementById("venqVehicleStatus"),
    image:         document.getElementById("venqVehicleImage"),
    backToVehicle: document.getElementById("venqBackToVehicle"),
    crumbVehicle:  document.getElementById("venqCrumbVehicle"),
    empty:         document.getElementById("venqVehicleEmpty"),
    form:          document.getElementById("venqForm")
  };

  // Pretty-printer helpers
  function humanise(val) {
    if (!val) return "—";
    return val
      .toString()
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function formatPrice(val) {
    if (!val) return "";
    var n = parseInt(String(val).replace(/[^\d]/g, ""), 10);
    if (!isFinite(n) || n <= 0) return val;
    return "$" + n.toLocaleString("en-US");
  }
  function formatMileage(val) {
    if (!val) return "—";
    var n = parseInt(String(val).replace(/[^\d]/g, ""), 10);
    if (!isFinite(n) || n <= 0) return val;
    return n.toLocaleString("en-US") + " km";
  }

  function applyVehicle() {
    if (!hasVehicle) {
      // No vehicle selected — hide summary specifics, show empty state,
      // disable the form so nobody submits a meaningless enquiry.
      if (els.kicker) els.kicker.textContent = "AUREX MOTORS";
      if (els.name) els.name.textContent = "No vehicle selected";
      if (els.price) els.price.hidden = true;
      if (els.year) els.year.textContent = "—";
      if (els.mileage) els.mileage.textContent = "—";
      if (els.transmission) els.transmission.textContent = "—";
      if (els.fuel) els.fuel.textContent = "—";
      if (els.condition) els.condition.textContent = "—";
      if (els.refId) els.refId.textContent = "—";
      if (els.status) els.status.textContent = "Not selected";
      if (els.image) {
        els.image.removeAttribute("src");
        els.image.alt = "";
        els.image.parentNode.style.background = "#14130f";
      }
      if (els.backToVehicle) {
        els.backToVehicle.href = "inventory.html";
        els.backToVehicle.textContent = "← Browse inventory";
      }
      if (els.crumbVehicle) {
        els.crumbVehicle.href = "inventory.html";
        els.crumbVehicle.textContent = "Choose a vehicle";
      }
      if (els.empty) els.empty.hidden = false;
      if (els.form) {
        els.form.classList.add("is-disabled");
        els.form.setAttribute("aria-disabled", "true");
      }
      return;
    }

    // Kicker: prefer brand, otherwise a neutral label.
    if (els.kicker) {
      els.kicker.textContent = vehicle.brand
        ? humanise(vehicle.brand) + " · AUREX MOTORS"
        : "AUREX MOTORS · VEHICLE";
    }

    // Title: name (already includes model).
    if (els.name) {
      var title = vehicle.name || (vehicle.brand || "Vehicle");
      els.name.textContent = title;
    }

    // Year + price + status
    if (els.year) els.year.textContent = vehicle.year || "—";
    if (els.price) {
      var p = formatPrice(vehicle.price);
      els.price.textContent = p;
      els.price.hidden = !p;
    }
    if (els.status) {
      els.status.textContent = vehicle.status
        ? humanise(vehicle.status)
        : "Available";
    }

    // Specs
    if (els.mileage) els.mileage.textContent = formatMileage(vehicle.mileage);
    if (els.transmission) els.transmission.textContent = humanise(vehicle.transmission);
    if (els.fuel) els.fuel.textContent = humanise(vehicle.fuel);
    if (els.condition) els.condition.textContent = humanise(vehicle.condition);
    if (els.refId) els.refId.textContent = vehicle.id || "—";

    // Image
    if (els.image) {
      if (vehicle.image) {
        els.image.src = vehicle.image;
        els.image.alt = (vehicle.name || "Vehicle") + " photograph";
      } else {
        // Fallback — a neutral dark box, never a broken icon.
        els.image.removeAttribute("src");
        els.image.alt = "";
      }
    }

    // Back links
    var detailsHref = "vehicle-details.html";
    if (vehicle.id) detailsHref += "?id=" + encodeURIComponent(vehicle.id);
    else if (vehicle.name) detailsHref += "?name=" + encodeURIComponent(vehicle.name);

    if (els.backToVehicle) {
      els.backToVehicle.href = detailsHref;
      els.backToVehicle.textContent = "← Return to vehicle";
    }
    if (els.crumbVehicle) {
      els.crumbVehicle.href = detailsHref;
      els.crumbVehicle.textContent = vehicle.name || "Vehicle";
    }

    // Empty state stays hidden.
    if (els.empty) els.empty.hidden = true;

    // Enable the form.
    if (els.form) {
      els.form.classList.remove("is-disabled");
      els.form.removeAttribute("aria-disabled");
    }

    // Prefill the "vehicle of interest" style field if the form ever
    // gains one (kept neutral for now — no hidden inputs; the vehicle
    // identity is submitted via JS as part of the payload).
  }

  applyVehicle();

  /* ================================================================== */
  /* 2. SELLER BLOCK                                                    */
  /* ================================================================== */
  // Seller details come from data-* attributes on the contacts container.
  // Until real values are supplied, each contact shows "Not yet configured"
  // and links are inert (aria-disabled=true).
  function initSeller() {
    var contacts = document.querySelector(".venq-seller__contacts");
    if (!contacts) return;

    var name     = contacts.getAttribute("data-seller-name")     || "";
    var wa       = contacts.getAttribute("data-seller-whatsapp") || "";
    var phone    = contacts.getAttribute("data-seller-phone")    || "";
    var email    = contacts.getAttribute("data-seller-email")    || "";

    var nameEl = document.getElementById("venqSellerName");
    if (nameEl) {
      nameEl.textContent = name || "AUREX MOTORS";
    }

    function wire(role, url, display) {
      var el = contacts.querySelector('[data-seller-contact="' + role + '"]');
      if (!el) return;
      var valueEl = el.querySelector("[data-seller-value]");
      if (!url) {
        if (valueEl) valueEl.textContent = "Not yet configured";
        el.setAttribute("aria-disabled", "true");
        el.href = "#";
        return;
      }
      el.href = url;
      el.setAttribute("aria-disabled", "false");
      if (role === "whatsapp") {
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      }
      if (valueEl) valueEl.textContent = display || url;
    }

    // Build WhatsApp link with a prefilled message naming the vehicle.
    var waUrl = "";
    if (wa) {
      var waNumber = wa.replace(/[^\d]/g, "");
      var vehicleLabel = vehicle.name || "a vehicle";
      var msg = "Hello AUREX MOTORS, I would like to enquire about " + vehicleLabel + ".";
      waUrl = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(msg);
    }

    wire("whatsapp", waUrl, wa ? wa : "");
    wire("phone",    phone ? "tel:" + phone.replace(/[^\d+]/g, "") : "", phone);
    wire("email",    email ? "mailto:" + email : "", email);
  }

  initSeller();

  /* ================================================================== */
  /* 3. FORM VALIDATION + SUBMISSION                                    */
  /* ================================================================== */
  var form = document.getElementById("venqForm");
  if (!form) return;

  var fields = {
    name:           document.getElementById("venq-name"),
    email:          document.getElementById("venq-email"),
    phone:          document.getElementById("venq-phone"),
    country:        document.getElementById("venq-country"),
    city:           document.getElementById("venq-city"),
    contactMethod:  document.getElementById("venq-contact-method"),
    enquiryType:    document.getElementById("venq-enquiry-type"),
    message:        document.getElementById("venq-message"),
    inspectionDate: document.getElementById("venq-inspection"),
    additional:     document.getElementById("venq-extra")
  };

  var errorNodes = {
    name:          document.getElementById("venq-name-error"),
    email:         document.getElementById("venq-email-error"),
    phone:         document.getElementById("venq-phone-error"),
    country:       document.getElementById("venq-country-error"),
    city:          document.getElementById("venq-city-error"),
    contactMethod: document.getElementById("venq-contact-method-error"),
    enquiryType:   document.getElementById("venq-enquiry-type-error"),
    message:       document.getElementById("venq-message-error")
  };

  var submitBtn = document.getElementById("venqSubmit");
  var statusEl  = document.getElementById("venqStatus");
  var toastEl   = document.getElementById("venqToast");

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
    Object.keys(errorNodes).forEach(function (k) { setError(k, ""); });
    setStatus("", "");
  }

  function setStatus(msg, kind) {
    if (!statusEl) return;
    statusEl.textContent = msg || "";
    statusEl.className = "venq-status" +
      (msg ? " is-visible" : "") +
      (kind ? " is-" + kind : "");
  }

  var toastTimer = null;
  function showToast(msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    void toastEl.offsetWidth;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
      setTimeout(function () { toastEl.hidden = true; }, 400);
    }, ms || 4500);
  }

  function isEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }

  function read() {
    return {
      name:            fields.name ? fields.name.value.trim() : "",
      email:           fields.email ? fields.email.value.trim() : "",
      phone:           fields.phone ? fields.phone.value.trim() : "",
      country:         fields.country ? fields.country.value.trim() : "",
      city:            fields.city ? fields.city.value.trim() : "",
      contact_method:  fields.contactMethod ? fields.contactMethod.value : "",
      enquiry_type:    fields.enquiryType ? fields.enquiryType.value : "",
      message:         fields.message ? fields.message.value.trim() : "",
      inspection_date: fields.inspectionDate ? fields.inspectionDate.value : "",
      additional:      fields.additional ? fields.additional.value.trim() : "",
      // Vehicle identity — always sent so the seller knows what the
      // enquiry is about. In Django, the view can look up the vehicle
      // from vehicle_id on the server side.
      vehicle_id:      vehicle.id || "",
      vehicle_name:    vehicle.name || ""
    };
  }

  function validate() {
    var data = read();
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
    if (data.country.length < 2) {
      setError("country", "Please enter your country.");
      ok = false;
    }
    if (data.city.length < 2) {
      setError("city", "Please enter your city.");
      ok = false;
    }
    if (!data.contact_method) {
      setError("contactMethod", "Please choose how you'd like to be contacted.");
      ok = false;
    }
    if (!data.enquiry_type) {
      setError("enquiryType", "Please select an enquiry type.");
      ok = false;
    }
    if (data.message.length < 4) {
      setError("message", "Please include a short message to the seller.");
      ok = false;
    }
    return { ok: ok, data: data };
  }

  var submitting = false;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submitting) return;

    if (!hasVehicle) {
      setStatus("Please choose a vehicle from the inventory before sending an enquiry.", "error");
      return;
    }

    var result = validate();
    if (!result.ok) {
      var first = form.querySelector(".is-invalid");
      if (first && first.focus) first.focus();
      setStatus("Please correct the highlighted fields and try again.", "error");
      return;
    }

    submitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add("is-loading");
    }
    setStatus("Sending your enquiry…", "info");

    // =============================================================
    // INTEGRATION POINT (Django)
    // -------------------------------------------------------------
    // Replace the setTimeout block below with a real fetch():
    //
    //   fetch("/vehicles/" + encodeURIComponent(result.data.vehicle_id) + "/enquire/", {
    //     method: "POST",
    //     headers: {
    //       "Content-Type": "application/json",
    //       "X-CSRFToken": getCookie("csrftoken")
    //     },
    //     body: JSON.stringify(result.data)
    //   })
    //     .then(function (r) {
    //       if (!r.ok) throw new Error("Server returned " + r.status);
    //       return r.json();
    //     })
    //     .then(function () {
    //       setStatus("Your enquiry has been sent. The seller will be in touch using your preferred contact method.", "success");
    //       showToast("Enquiry sent successfully.");
    //       form.reset();
    //     })
    //     .catch(function () {
    //       setStatus("We couldn't send your enquiry. Your details are still on the page — please try again, or reach the seller directly.", "error");
    //       showToast("Something went wrong. Please try again.", 5000);
    //     })
    //     .finally(function () {
    //       submitting = false;
    //       if (submitBtn) { submitBtn.disabled = false; submitBtn.classList.remove("is-loading"); }
    //     });
    //
    // The payload keys match Django form field names (name, email,
    // phone, country, city, contact_method, enquiry_type, message,
    // inspection_date, additional, vehicle_id, vehicle_name) so the
    // server-side handler can consume it directly.
    // =============================================================
    window.setTimeout(function () {
      submitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove("is-loading");
      }

      // Honest frontend-only message. Never claim the enquiry was sent.
      setStatus(
        "This form is not yet connected to a backend. Your details are still " +
        "on the page so you don't lose them — to complete this enquiry today, " +
        "please contact the seller directly using WhatsApp, phone or email.",
        "info"
      );
      showToast(
        "Form is not yet connected. Please use a direct contact option to complete your enquiry.",
        6000
      );
    }, 700);
  });

  /* ================================================================== */
  /* 4. LIVE ERROR CLEARING                                             */
  /* ================================================================== */
  Object.keys(fields).forEach(function (key) {
    var input = fields[key];
    if (!input) return;
    var evt = input.tagName === "SELECT" ? "change" : "input";
    input.addEventListener(evt, function () {
      if (input.classList.contains("is-invalid")) setError(key, "");
    });
    input.addEventListener("blur", function () {
      if (key === "email" && input.value.trim() && !isEmail(input.value.trim())) {
        setError("email", "Please enter a valid email address.");
      }
    });
  });
})();