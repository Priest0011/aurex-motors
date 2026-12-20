/* AUREX MOTORS — enquiry experience (vanilla JS, no dependencies).
   Handles: modal open/close, focus trapping, form validation,
   placeholder submit handling, WhatsApp fallback.

   IMPORTANT: This is frontend-only. The submit handler below does NOT
   send the enquiry to a server. To make it functional, POST the payload
   to your backend endpoint (see integration notes in README/chat).
*/
(function () {
  "use strict";

  var modal   = document.getElementById("vhEnquiry");
  var form    = document.getElementById("vhEnquiryForm");
  var note    = document.getElementById("vhEnquiryNote");
  var submit  = document.getElementById("vhEnquirySubmit");
  var lastFocus = null;

  if (!modal) return;

  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openEnquiry() {
    lastFocus = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("vh-menu-open"); // lock scroll
    // Focus the first field after the transition starts
    setTimeout(function () {
      var first = modal.querySelector("input, textarea, button");
      if (first) first.focus();
    }, 60);
  }

  function closeEnquiry() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    // Only unlock scroll if mobile menu isn't also open
    var nav = document.getElementById("vhNav");
    if (!nav || !nav.classList.contains("is-open")) {
      document.body.classList.remove("vh-menu-open");
    }
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  // Open via event from nav button
  document.addEventListener("aurex:open-enquiry", openEnquiry);

  // Close via backdrop / buttons
  modal.querySelectorAll("[data-enquiry-close]").forEach(function (el) {
    el.addEventListener("click", closeEnquiry);
  });

  // Esc to close + focus trap
  document.addEventListener("keydown", function (e) {
    if (!modal.classList.contains("is-open")) return;
    if (e.key === "Escape") { closeEnquiry(); return; }
    if (e.key !== "Tab") return;

    var nodes = modal.querySelectorAll(FOCUSABLE);
    if (!nodes.length) return;
    var first = nodes[0];
    var last = nodes[nodes.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });

  // Form validation helpers
  function setNote(text, kind) {
    if (!note) return;
    note.textContent = text;
    note.classList.remove("is-success", "is-error");
    if (kind) note.classList.add(kind);
  }

  function validate(data) {
    if (!data.name || data.name.trim().length < 2) return "Please enter your full name.";
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return "Please enter a valid email address.";
    if (!data.phone || data.phone.replace(/[^\d]/g, "").length < 6) return "Please enter a valid phone number.";
    return null;
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!submit) return;

      var data = {
        name:    (form.elements.name    && form.elements.name.value    || "").trim(),
        email:   (form.elements.email   && form.elements.email.value   || "").trim(),
        phone:   (form.elements.phone   && form.elements.phone.value   || "").trim(),
        vehicle: (form.elements.vehicle && form.elements.vehicle.value || "").trim(),
        message: (form.elements.message && form.elements.message.value || "").trim()
      };

      var err = validate(data);
      if (err) {
        setNote(err, "is-error");
        return;
      }

      submit.disabled = true;
      var originalLabel = submit.querySelector("span") ? submit.querySelector("span").textContent : submit.textContent;

      // -----------------------------------------------------------------
      // BACKEND INTEGRATION POINT
      // Replace this simulated block with a real fetch():
      //
      //   fetch("/api/enquiry", {
      //     method: "POST",
      //     headers: { "Content-Type": "application/json" },
      //     body: JSON.stringify(data)
      //   })
      //     .then(function (r) { if (!r.ok) throw new Error("Network"); return r.json(); })
      //     .then(function () { setNote("Thank you — your enquiry has been received.", "is-success"); form.reset(); })
      //     .catch(function () { setNote("Something went wrong. Please try WhatsApp or call us.", "is-error"); })
      //     .finally(function () { submit.disabled = false; });
      //
      // Until that endpoint exists, we show a clear message so the user
      // is never misled into thinking an enquiry was sent.
      // -----------------------------------------------------------------
      setNote("Sending is not yet enabled on this demo build. Please use the WhatsApp link below or contact us directly.", "is-error");

      // Reset the disabled state after a short moment so users can retry.
      setTimeout(function () { submit.disabled = false; }, 1200);

      // Keep the original label unchanged; this block exists so the code
      // is ready to swap in a real fetch() call above.
      void originalLabel;
    });
  }
})();