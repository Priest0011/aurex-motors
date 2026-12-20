/* =========================================================
   AUREX MOTORS — SETTINGS JS
   ========================================================= */

(function () {
  'use strict';

  // ---------- Tab switching ----------
  const navButtons = Array.from(document.querySelectorAll('.settings-nav-btn'));
  const panels = Array.from(document.querySelectorAll('.settings-panel'));

  function activateTab(tabKey) {
    navButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.settingsTab === tabKey);
    });
    panels.forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.settingsPanel === tabKey);
    });

    // Update URL hash without jumping
    if (history.replaceState) {
      history.replaceState(null, '', '#' + tabKey);
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateTab(btn.dataset.settingsTab);
    });
  });

  // Restore tab from URL hash on load
  (function restoreTabFromHash() {
    const hash = (window.location.hash || '').replace('#', '');
    if (hash && navButtons.some((b) => b.dataset.settingsTab === hash)) {
      activateTab(hash);
    }
  })();

  // ---------- Toast helpers ----------
  const toast = (msg, ms) => {
    if (typeof window.showToast === 'function') window.showToast(msg, ms);
  };

  // ---------- Validation helpers ----------
  function setFieldError(input, msg) {
    const field = input.closest('.form-field');
    if (!field) return;
    const err = field.querySelector('.form-error');
    if (err) err.textContent = msg;
  }
  function clearFieldError(input) {
    const field = input.closest('.form-field');
    if (!field) return;
    const err = field.querySelector('.form-error');
    if (err) err.textContent = '';
  }
  function clearFormErrors(form) {
    form.querySelectorAll('.form-error').forEach((el) => (el.textContent = ''));
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }
  function isPhone(value) {
    const cleaned = value.replace(/[\s\-()]/g, '');
    return /^\+?\d{7,15}$/.test(cleaned);
  }

  // ---------- Account form ----------
  const accountForm = document.getElementById('accountForm');
  if (accountForm) {
    accountForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(accountForm);

      const name = document.getElementById('adminName');
      const email = document.getElementById('adminEmail');
      let valid = true;

      if (!name.value.trim()) {
        setFieldError(name, 'Please enter a name.');
        valid = false;
      }
      if (!isEmail(email.value.trim())) {
        setFieldError(email, 'Please enter a valid email address.');
        valid = false;
      }
      if (!valid) {
        toast('Please correct the highlighted fields.');
        return;
      }
      toast('Account settings saved (demo only — not persisted).');
    });

    const resetBtn = document.getElementById('accountResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        accountForm.reset();
        clearFormErrors(accountForm);
        toast('Account form reset.');
      });
    }
  }

  // ---------- Profile image preview ----------
  const profileImageInput = document.getElementById('profileImageInput');
  const accountAvatarPreview = document.getElementById('accountAvatarPreview');
  const removeAvatarBtn = document.getElementById('removeAvatarBtn');
  let avatarObjectUrl = null;

  if (profileImageInput && accountAvatarPreview) {
    profileImageInput.addEventListener('change', () => {
      const file = profileImageInput.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        toast('Please select an image file.');
        return;
      }
      if (avatarObjectUrl) URL.revokeObjectURL(avatarObjectUrl);
      avatarObjectUrl = URL.createObjectURL(file);
      accountAvatarPreview.innerHTML = '<img src="' + avatarObjectUrl + '" alt="Profile preview">';
      toast('Profile image preview updated (demo only).');
    });
  }
  if (removeAvatarBtn) {
    removeAvatarBtn.addEventListener('click', () => {
      if (avatarObjectUrl) URL.revokeObjectURL(avatarObjectUrl);
      avatarObjectUrl = null;
      if (accountAvatarPreview) accountAvatarPreview.textContent = 'AD';
      if (profileImageInput) profileImageInput.value = '';
      toast('Profile image removed (demo only).');
    });
  }

  // ---------- Business form ----------
  const businessForm = document.getElementById('businessForm');
  if (businessForm) {
    businessForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(businessForm);

      const name = document.getElementById('businessName');
      const email = document.getElementById('businessEmail');
      const phone = document.getElementById('businessPhone');
      let valid = true;

      if (!name.value.trim()) {
        setFieldError(name, 'Dealership name is required.');
        valid = false;
      }
      if (email.value.trim() && !isEmail(email.value.trim())) {
        setFieldError(email, 'Please enter a valid email address.');
        valid = false;
      }
      if (phone.value.trim() && !isPhone(phone.value.trim())) {
        setFieldError(phone, 'Please enter a valid phone number.');
        valid = false;
      }
      if (!valid) {
        toast('Please correct the highlighted fields.');
        return;
      }
      toast('Business information saved (demo only — not persisted).');
    });

    const resetBtn = document.getElementById('businessResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        businessForm.reset();
        clearFormErrors(businessForm);
        toast('Business form reset.');
      });
    }
  }

  // ---------- Website form ----------
  const websiteForm = document.getElementById('websiteForm');
  const logoInput = document.getElementById('logoInput');
  const settingsLogoPreview = document.querySelector('.settings-logo-preview');
  let logoObjectUrl = null;

  if (logoInput && settingsLogoPreview) {
    logoInput.addEventListener('change', () => {
      const file = logoInput.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        toast('Please select an image file.');
        return;
      }
      if (logoObjectUrl) URL.revokeObjectURL(logoObjectUrl);
      logoObjectUrl = URL.createObjectURL(file);
      settingsLogoPreview.innerHTML = '<img src="' + logoObjectUrl + '" alt="Logo preview">';
      toast('Logo preview updated (demo only).');
    });
  }

  if (websiteForm) {
    websiteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(websiteForm);

      // Validate social URLs if present
      let valid = true;
      ['socialFacebook', 'socialInstagram', 'socialTwitter', 'socialLinkedin'].forEach((id) => {
        const input = document.getElementById(id);
        if (input && input.value.trim() && !/^https?:\/\//i.test(input.value.trim())) {
          setFieldError(input, 'URL must start with http:// or https://');
          valid = false;
        }
      });
      if (!valid) {
        toast('Please correct the highlighted fields.');
        return;
      }
      toast('Website settings saved (demo only — not persisted).');
    });

    const resetBtn = document.getElementById('websiteResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        websiteForm.reset();
        clearFormErrors(websiteForm);
        toast('Website form reset.');
      });
    }
  }

  // ---------- Password strength ----------
  const newPassword = document.getElementById('newPassword');
  const strengthBar = document.getElementById('passwordStrengthBar');
  const strengthLabel = document.getElementById('passwordStrengthLabel');

  function scorePassword(pw) {
    if (!pw) return { score: 0, label: 'Enter a password', cls: '' };
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { score: 1, label: 'Weak', cls: 'weak' };
    if (score === 2) return { score: 2, label: 'Fair', cls: 'fair' };
    if (score === 3) return { score: 3, label: 'Good', cls: 'good' };
    return { score: 4, label: 'Strong', cls: 'strong' };
  }

  if (newPassword && strengthBar && strengthLabel) {
    newPassword.addEventListener('input', () => {
      const { score, label, cls } = scorePassword(newPassword.value);
      strengthBar.className = cls;
      strengthBar.style.width = (score / 4) * 100 + '%';
      strengthLabel.textContent = label;
    });
  }

  // ---------- Password form ----------
  const passwordForm = document.getElementById('passwordForm');
  if (passwordForm) {
    passwordForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(passwordForm);

      const current = document.getElementById('currentPassword');
      const next = document.getElementById('newPassword');
      const confirm = document.getElementById('confirmPassword');
      let valid = true;

      if (!current.value) {
        setFieldError(current, 'Please enter your current password.');
        valid = false;
      }
      if (!next.value || next.value.length < 8) {
        setFieldError(next, 'New password must be at least 8 characters.');
        valid = false;
      }
      if (next.value !== confirm.value) {
        setFieldError(confirm, 'Passwords do not match.');
        valid = false;
      }
      if (!valid) {
        toast('Please correct the highlighted fields.');
        return;
      }
      // Demo-only: never actually change passwords in frontend
      passwordForm.reset();
      if (strengthBar) { strengthBar.style.width = '0'; strengthBar.className = ''; }
      if (strengthLabel) strengthLabel.textContent = 'Enter a password';
      toast('Password updated (demo only — not persisted).');
    });
  }

  // ---------- Logout demo ----------
  document.querySelectorAll('[data-action="logout"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      window.confirmAction('Log out of the administration dashboard?', () => {
        toast('Logged out (demo only).');
      });
    });
  });

})();