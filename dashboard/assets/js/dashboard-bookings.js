/* =========================================================
   AUREX MOTORS — BOOKINGS JS
   Handles both the bookings listing and booking-details page.
   ========================================================= */

(function () {
  'use strict';

  // =========================================================
  // 1) BOOKINGS LISTING PAGE
  // =========================================================

  const bookingsTable = document.getElementById('bookingsTable');
  const bookingEmpty = document.getElementById('bookingEmpty');

  // Combined search + status + type + date filtering
  function filterBookings() {
    if (!bookingsTable) return;

    const searchTerm = (document.getElementById('bookingSearch')?.value || '').toLowerCase().trim();
    const statusVal = document.getElementById('bookingStatusFilter')?.value || 'all';
    const typeVal = document.getElementById('bookingTypeFilter')?.value || 'all';
    const dateVal = document.getElementById('bookingDateFilter')?.value || '';

    const rows = bookingsTable.querySelectorAll('tbody tr');
    let visible = 0;

    rows.forEach((row) => {
      const rowStatus = row.getAttribute('data-status') || '';
      const rowType = row.getAttribute('data-type') || '';
      const rowDate = row.getAttribute('data-date') || '';
      const rowText = row.textContent.toLowerCase();

      const matchSearch = !searchTerm || rowText.includes(searchTerm);
      const matchStatus = statusVal === 'all' || rowStatus === statusVal;
      const matchType = typeVal === 'all' || rowType === typeVal;
      const matchDate = !dateVal || rowDate === dateVal;

      const show = matchSearch && matchStatus && matchType && matchDate;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (bookingEmpty) bookingEmpty.hidden = visible > 0;
  }

  if (bookingsTable) {
    ['bookingSearch', 'bookingStatusFilter', 'bookingTypeFilter', 'bookingDateFilter'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', filterBookings);
        el.addEventListener('change', filterBookings);
      }
    });
  }

  // =========================================================
  // 2) BOOKING DETAILS PAGE
  // =========================================================

  const statusPill = document.getElementById('bookingStatusPill');
  const timeline = document.getElementById('bookingTimeline');
  const rescheduleModal = document.getElementById('rescheduleModal');

  function setBookingStatus(status, label) {
    if (statusPill) {
      statusPill.className = 'status-pill status-' + status;
      statusPill.textContent = label;
    }
    // Add a timeline entry (frontend demo only)
    if (timeline) {
      const li = document.createElement('li');
      li.className = 'timeline-item timeline-done';
      const now = new Date();
      li.innerHTML =
        '<span class="timeline-dot"></span>' +
        '<div class="timeline-content">' +
        '<strong>Status changed to ' + label + '</strong>' +
        '<span>' + now.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) +
        ' · ' + now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '</span>' +
        '</div>';
      timeline.appendChild(li);
      li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // Approve
  const approveBtn = document.getElementById('approveBookingBtn');
  if (approveBtn) {
    approveBtn.addEventListener('click', () => {
      window.confirmAction('Approve this booking? The customer will be notified.', () => {
        setBookingStatus('approved', 'Approved');
        window.showToast('Booking approved (demo only — no email was sent).');
      });
    });
  }

  // Reject
  const rejectBtn = document.getElementById('rejectBookingBtn');
  if (rejectBtn) {
    rejectBtn.addEventListener('click', () => {
      window.confirmAction('Reject this booking? The customer will be notified.', () => {
        setBookingStatus('cancelled', 'Rejected');
        window.showToast('Booking rejected (demo only — no email was sent).');
      });
    });
  }

  // Complete
  const completeBtn = document.getElementById('completeBookingBtn');
  if (completeBtn) {
    completeBtn.addEventListener('click', () => {
      window.confirmAction('Mark this booking as completed?', () => {
        setBookingStatus('completed', 'Completed');
        window.showToast('Booking marked as completed (demo only).');
      });
    });
  }

  // Reschedule — open modal
  const rescheduleBtn = document.getElementById('rescheduleBookingBtn');
  const rescheduleCancel = document.getElementById('rescheduleCancel');
  const rescheduleConfirm = document.getElementById('rescheduleConfirm');

  function closeReschedule() {
    if (rescheduleModal) rescheduleModal.hidden = true;
  }
  function openReschedule() {
    if (rescheduleModal) rescheduleModal.hidden = false;
    const newDate = document.getElementById('newDate');
    if (newDate) newDate.focus();
  }

  if (rescheduleBtn) rescheduleBtn.addEventListener('click', openReschedule);
  if (rescheduleCancel) rescheduleCancel.addEventListener('click', closeReschedule);
  if (rescheduleModal) {
    rescheduleModal.addEventListener('click', (e) => {
      if (e.target === rescheduleModal) closeReschedule();
    });
  }
  if (rescheduleConfirm) {
    rescheduleConfirm.addEventListener('click', () => {
      const newDate = document.getElementById('newDate')?.value;
      const newTime = document.getElementById('newTime')?.value;
      if (!newDate) {
        window.showToast('Please choose a new date.');
        return;
      }
      closeReschedule();
      setBookingStatus('rescheduled', 'Rescheduled');
      window.showToast('Booking rescheduled to ' + newDate + ' at ' + newTime + ' (demo only).');
    });
  }

  // Escape key to close reschedule modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && rescheduleModal && !rescheduleModal.hidden) {
      closeReschedule();
    }
  });

  // Save internal note (demo)
  const saveNotesBtn = document.getElementById('saveNotesBtn');
  if (saveNotesBtn) {
    saveNotesBtn.addEventListener('click', () => {
      const notes = document.getElementById('bookingInternalNotes')?.value.trim();
      if (!notes) {
        window.showToast('Please enter a note before saving.');
        return;
      }
      window.showToast('Internal note saved (demo only — not persisted).');
    });
  }

  // Logout demo
  document.querySelectorAll('[data-action="logout"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      window.confirmAction('Log out of the administration dashboard?', () => {
        window.showToast('Logged out (demo only).');
      });
    });
  });

})();