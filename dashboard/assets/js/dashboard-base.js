/* =========================================================
   AUREX MOTORS — DASHBOARD BASE JS
   ========================================================= */

(function () {
  'use strict';

  const body = document.body;
  const sidebar = document.getElementById('adminSidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const profileTrigger = document.getElementById('profileTrigger');
  const profileDropdown = document.getElementById('profileDropdown');
  const toast = document.getElementById('adminToast');
  const confirmModal = document.getElementById('confirmModal');
  const confirmOk = document.getElementById('confirmOk');
  const confirmCancel = document.getElementById('confirmCancel');
  const confirmMessage = document.getElementById('confirmModalMessage');

  const isTabletOrBelow = () => window.matchMedia('(max-width: 1024px)').matches;

  // ---------- Toast ----------
  let toastTimer;
  window.showToast = function (msg, ms) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), ms || 3000);
  };

  // ---------- Sidebar ----------
  function openSidebar() {
    body.classList.add('sidebar-open');
    if (sidebarBackdrop) sidebarBackdrop.hidden = false;
    if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeSidebar() {
    body.classList.remove('sidebar-open');
    if (sidebarBackdrop) sidebarBackdrop.hidden = true;
    if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      if (isTabletOrBelow()) {
        body.classList.contains('sidebar-open') ? closeSidebar() : openSidebar();
      }
    });
  }
  if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeSidebar);

  document.querySelectorAll('.sidebar-link').forEach((l) => {
    l.addEventListener('click', () => {
      if (isTabletOrBelow()) closeSidebar();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (body.classList.contains('sidebar-open')) closeSidebar();
      closeDropdown();
      closeModal();
    }
  });

  // ---------- Profile dropdown ----------
  function closeDropdown() {
    if (!profileDropdown || !profileTrigger) return;
    profileDropdown.hidden = true;
    profileTrigger.setAttribute('aria-expanded', 'false');
  }
  if (profileTrigger && profileDropdown) {
    profileTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !profileDropdown.hidden;
      profileDropdown.hidden = open;
      profileTrigger.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
    document.addEventListener('click', (e) => {
      if (!profileTrigger.contains(e.target) && !profileDropdown.contains(e.target)) closeDropdown();
    });
  }

  // ---------- Confirm modal ----------
  let confirmCb = null;
  function closeModal() {
    if (!confirmModal) return;
    confirmModal.hidden = true;
    confirmCb = null;
  }
  window.confirmAction = function (message, onConfirm) {
    if (!confirmModal) return;
    if (confirmMessage) confirmMessage.textContent = message || 'Are you sure?';
    confirmCb = onConfirm;
    confirmModal.hidden = false;
  };
  if (confirmOk) {
    confirmOk.addEventListener('click', () => {
      const cb = confirmCb;
      closeModal();
      if (typeof cb === 'function') cb();
    });
  }
  if (confirmCancel) confirmCancel.addEventListener('click', closeModal);
  if (confirmModal) {
    confirmModal.addEventListener('click', (e) => {
      if (e.target === confirmModal) closeModal();
    });
  }

  // ---------- Active nav state ----------
  const page = body.getAttribute('data-page');
  if (page) {
    document.querySelectorAll('.sidebar-link').forEach((l) => {
      if (l.dataset.nav === page) l.classList.add('active');
    });
  }

  // ---------- Reusable table search ----------
  window.bindTableSearch = function (inputId, tableId, emptyId) {
    const input = document.getElementById(inputId);
    const table = document.getElementById(tableId);
    const empty = emptyId ? document.getElementById(emptyId) : null;
    if (!input || !table) return;
    input.addEventListener('input', () => {
      const term = input.value.toLowerCase().trim();
      const rows = table.querySelectorAll('tbody tr');
      let shown = 0;
      rows.forEach((r) => {
        const txt = r.textContent.toLowerCase();
        const match = !term || txt.includes(term);
        r.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  };

  // ---------- Reusable status filter ----------
  window.bindStatusFilter = function (selectId, tableId, emptyId, attr) {
    const sel = document.getElementById(selectId);
    const table = document.getElementById(tableId);
    const empty = emptyId ? document.getElementById(emptyId) : null;
    if (!sel || !table) return;
    sel.addEventListener('change', () => {
      const val = sel.value;
      const rows = table.querySelectorAll('tbody tr');
      let shown = 0;
      rows.forEach((r) => {
        const st = r.getAttribute(attr || 'data-status');
        const match = val === 'all' || st === val;
        r.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  };

  // ---------- Bind table actions (view/edit/delete/etc) ----------
  window.bindRowActions = function () {
    document.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.confirmAction('Delete this record? This is a frontend demonstration only.', () => {
          window.showToast('Record deleted (demo only — no data was changed).');
        });
      });
    });
  };

})();