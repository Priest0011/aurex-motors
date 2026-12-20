/* =========================================================
   AUREX MOTORS — VEHICLE DETAILS JS
   ========================================================= */

(function () {
  'use strict';

  // ---------- Gallery ----------
  const mainImageEl = document.getElementById('mainImageEl');
  const vehicleMainImage = document.getElementById('vehicleMainImage');
  const thumbs = document.querySelectorAll('.vg-thumb');

  function setMainImage(src) {
    if (mainImageEl) mainImageEl.src = src;
  }

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      if (thumb.dataset.video) {
        window.showToast('Video preview would play here (demo only).');
        return;
      }
      thumbs.forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
      const src = thumb.dataset.src;
      if (src) setMainImage(src);
    });
  });

  // ---------- Lightbox ----------
  const lightbox = document.getElementById('vehicleLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  if (vehicleMainImage) {
    vehicleMainImage.addEventListener('click', () => {
      if (mainImageEl && mainImageEl.src) openLightbox(mainImageEl.src);
    });
  }
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  });

  // ---------- Availability toggle (demo) ----------
  const availabilityPill = document.getElementById('vehicleAvailabilityPill');
  const toggleAvailabilityBtn = document.getElementById('toggleAvailabilityBtn');
  const availabilityCycle = [
    { key: 'available', label: 'Available' },
    { key: 'reserved', label: 'Reserved' },
    { key: 'sold', label: 'Sold' }
  ];
  let availabilityIndex = 0;

  if (toggleAvailabilityBtn) {
    toggleAvailabilityBtn.addEventListener('click', () => {
      availabilityIndex = (availabilityIndex + 1) % availabilityCycle.length;
      const next = availabilityCycle[availabilityIndex];
      if (availabilityPill) {
        availabilityPill.className = 'status-pill status-' + next.key;
        availabilityPill.textContent = next.label;
      }
      window.showToast('Availability changed to "' + next.label + '" (demo only).');
    });
  }

  // ---------- Featured toggle (demo) ----------
  const toggleFeaturedBtn = document.getElementById('toggleFeaturedBtn');
  let isFeatured = true;
  if (toggleFeaturedBtn) {
    toggleFeaturedBtn.addEventListener('click', () => {
      isFeatured = !isFeatured;
      toggleFeaturedBtn.innerHTML = isFeatured
        ? '<i class="fas fa-star"></i> Mark as Unfeatured'
        : '<i class="fas fa-star"></i> Mark as Featured';
      window.showToast('Vehicle ' + (isFeatured ? 'featured' : 'unfeatured') + ' (demo only).');
    });
  }

  // ---------- Preview public listing (demo) ----------
  const previewListingBtn = document.getElementById('previewListingBtn');
  if (previewListingBtn) {
    previewListingBtn.addEventListener('click', () => {
      window.showToast('Opening public listing preview (demo only).');
    });
  }

  // ---------- Delete vehicle (confirm + demo) ----------
  const deleteVehicleBtn = document.getElementById('deleteVehicleBtn');
  if (deleteVehicleBtn) {
    deleteVehicleBtn.addEventListener('click', () => {
      window.confirmAction('Delete this vehicle from inventory? This action cannot be undone.', () => {
        window.showToast('Vehicle deleted (demo only — no data was changed).');
      });
    });
  }

  // ---------- Logout demo ----------
  document.querySelectorAll('[data-action="logout"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      window.confirmAction('Log out of the administration dashboard?', () => {
        window.showToast('Logged out (demo only).');
      });
    });
  });

})();