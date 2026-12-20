/* =========================================================
   AUREX MOTORS — INSPECTION PAGE SCRIPT (vanilla JS)
   ========================================================= */

(function () {
  'use strict';

  // Utility: smooth scroll for CTAs
  document.querySelectorAll('.scroll-to-form').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var form = document.getElementById('booking-form');
      if (form) {
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // DOM references
  const vehicleSelect = document.getElementById('vehicleSelect');
  const vehicleMake = document.getElementById('vehicleMake');
  const vehicleModel = document.getElementById('vehicleModel');
  const vehicleYear = document.getElementById('vehicleYear');
  const stockNumber = document.getElementById('stockNumber');

  const fullName = document.getElementById('fullName');
  const email = document.getElementById('email');
  const phone = document.getElementById('phone');

  const inspectionDate = document.getElementById('inspectionDate');
  const altDate = document.getElementById('altDate');
  const inspectionTime = document.getElementById('inspectionTime');
  const inspectionType = document.getElementById('inspectionType');
  const message = document.getElementById('message');

  const confirmCheck = document.getElementById('confirmCheck');
  const privacyCheck = document.getElementById('privacyCheck');

  const summaryVehicle = document.getElementById('summaryVehicle');
  const summaryCustomer = document.getElementById('summaryCustomer');
  const summaryType = document.getElementById('summaryType');
  const summaryDate = document.getElementById('summaryDate');
  const summaryTime = document.getElementById('summaryTime');
  const summaryContact = document.getElementById('summaryContact');

  const form = document.getElementById('inspectionForm');
  const submitBtn = document.getElementById('submitBtn');
  const toast = document.getElementById('toast');

  // Error containers
  const vehicleError = document.getElementById('vehicleError');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const phoneError = document.getElementById('phoneError');
  const dateError = document.getElementById('dateError');
  const timeError = document.getElementById('timeError');
  const typeError = document.getElementById('typeError');
  const checkError = document.getElementById('checkError');
  const privacyError = document.getElementById('privacyError');

  // --- Helper: format date for summary ---
  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  // --- Helper: format time ---
  function formatTime(timeStr) {
    if (!timeStr) return '—';
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 || 12;
    return h12 + ':' + m + ' ' + ampm;
  }

  // --- Update vehicle auto-fill fields ---
  function updateVehicleDetails() {
    const selected = vehicleSelect.options[vehicleSelect.selectedIndex];
    if (selected && selected.value) {
      vehicleMake.value = selected.dataset.make || '';
      vehicleModel.value = selected.dataset.model || '';
      vehicleYear.value = selected.dataset.year || '';
      stockNumber.value = selected.dataset.stock || '';
    } else {
      vehicleMake.value = '';
      vehicleModel.value = '';
      vehicleYear.value = '';
      stockNumber.value = '';
    }
    updateSummary();
  }

  // --- Update booking summary ---
  function updateSummary() {
    // Vehicle
    const selectedVehicle = vehicleSelect.options[vehicleSelect.selectedIndex];
    if (selectedVehicle && selectedVehicle.value) {
      summaryVehicle.textContent = selectedVehicle.textContent.trim();
    } else {
      summaryVehicle.textContent = '—';
    }

    // Customer
    const nameVal = fullName.value.trim();
    summaryCustomer.textContent = nameVal || '—';

    // Inspection type
    const typeVal = inspectionType.value;
    const typeText = inspectionType.options[inspectionType.selectedIndex]?.textContent || '—';
    summaryType.textContent = typeVal ? typeText : '—';

    // Date
    summaryDate.textContent = formatDate(inspectionDate.value);

    // Time
    summaryTime.textContent = formatTime(inspectionTime.value);

    // Contact
    const contactMethod = document.querySelector('input[name="contact_method"]:checked');
    const method = contactMethod ? contactMethod.value : '';
    const emailVal = email.value.trim();
    const phoneVal = phone.value.trim();
    let contactStr = '';
    if (method === 'email' && emailVal) contactStr = emailVal;
    else if (method === 'phone' && phoneVal) contactStr = phoneVal;
    else if (method === 'whatsapp' && phoneVal) contactStr = 'WhatsApp: ' + phoneVal;
    else contactStr = emailVal || phoneVal || '—';
    summaryContact.textContent = contactStr;
  }

  // --- Event listeners for summary updates ---
  vehicleSelect.addEventListener('change', function () {
    updateVehicleDetails();
    clearError(vehicleError);
  });

  fullName.addEventListener('input', updateSummary);
  email.addEventListener('input', updateSummary);
  phone.addEventListener('input', updateSummary);
  inspectionDate.addEventListener('change', updateSummary);
  inspectionTime.addEventListener('change', updateSummary);
  inspectionType.addEventListener('change', updateSummary);
  document.querySelectorAll('input[name="contact_method"]').forEach(function (radio) {
    radio.addEventListener('change', updateSummary);
  });

  // --- Validation helpers ---
  function showError(el, msg) {
    if (el) el.textContent = msg;
  }
  function clearError(el) {
    if (el) el.textContent = '';
  }

  function validateEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function validatePhone(val) {
    // Allow international format: digits, spaces, +, -, ()
    const cleaned = val.replace(/[\s\-()]/g, '');
    return /^\+?\d{7,15}$/.test(cleaned);
  }

  function validateForm() {
    let valid = true;

    // Vehicle
    clearError(vehicleError);
    if (!vehicleSelect.value) {
      showError(vehicleError, 'Please select a vehicle.');
      valid = false;
    }

    // Name
    clearError(nameError);
    if (fullName.value.trim().length < 2) {
      showError(nameError, 'Please enter your full name.');
      valid = false;
    }

    // Email
    clearError(emailError);
    if (!validateEmail(email.value.trim())) {
      showError(emailError, 'Please enter a valid email address.');
      valid = false;
    }

    // Phone
    clearError(phoneError);
    if (!validatePhone(phone.value.trim())) {
      showError(phoneError, 'Please enter a valid phone number.');
      valid = false;
    }

    // Date
    clearError(dateError);
    if (!inspectionDate.value) {
      showError(dateError, 'Please select a preferred date.');
      valid = false;
    }

    // Time
    clearError(timeError);
    if (!inspectionTime.value) {
      showError(timeError, 'Please select a preferred time.');
      valid = false;
    }

    // Type
    clearError(typeError);
    if (!inspectionType.value) {
      showError(typeError, 'Please select an inspection type.');
      valid = false;
    }

    // Checkboxes
    clearError(checkError);
    if (!confirmCheck.checked) {
      showError(checkError, 'You must confirm you understand this is a request.');
      valid = false;
    }
    clearError(privacyError);
    if (!privacyCheck.checked) {
      showError(privacyError, 'You must agree to the privacy policy.');
      valid = false;
    }

    return valid;
  }

  // --- Toast notification ---
  let toastTimer;
  function showToast(message, duration) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, duration || 5000);
  }

  // --- Submit handler ---
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateForm()) {
      // Scroll to first error
      const firstError = form.querySelector('.error-message:not(:empty)');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Prevent duplicate submissions
    if (submitBtn.disabled) return;

    // Loading state
    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'SUBMITTING...';

    // Simulate network request (frontend-only)
    setTimeout(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;

      // Demonstration message
      showToast('This is a demonstration — no actual booking has been saved. Our team will review your request in the real system.', 6000);

      // Optionally reset form
      // form.reset();
      // updateVehicleDetails();
      // updateSummary();
    }, 1200);
  });

  // --- Pre-population from URL (Django will handle server-side) ---
  // Example: ?vehicle=porsche-911
  // This is a frontend fallback for demonstration.
  (function preSelectFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const vehicleId = params.get('vehicle');
    if (vehicleId) {
      const options = Array.from(vehicleSelect.options);
      const match = options.find(function (opt) {
        return opt.value === vehicleId;
      });
      if (match) {
        vehicleSelect.value = vehicleId;
        updateVehicleDetails();
      }
    }
  })();

  // --- Initialize ---
  updateVehicleDetails();
  updateSummary();

  // --- Reduced motion preference ---
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.scrollBehavior = 'auto';
  }

})();