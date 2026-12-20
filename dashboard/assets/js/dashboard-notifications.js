/* =========================================================
   AUREX MOTORS — NOTIFICATIONS JS
   ========================================================= */

(function () {
  'use strict';

  const notifList = document.getElementById('notifList');
  const notifEmpty = document.getElementById('notifEmpty');
  const notifItems = Array.from(document.querySelectorAll('.notif-item'));
  const filterTabs = Array.from(document.querySelectorAll('.notif-tabs .tab'));
  const markAllReadBtn = document.getElementById('markAllReadBtn');
  const headerNotifDot = document.getElementById('headerNotifDot');
  const sidebarNotifBadge = document.getElementById('sidebarNotifBadge');
  const unreadNotifCount = document.getElementById('unreadNotifCount');

  let activeFilter = 'all';

  // ---------- Counters ----------
  function updateCounters() {
    const unread = notifItems.filter((item) => !item.classList.contains('unread')).length;
    const unreadCount = notifItems.filter((item) => item.classList.contains('unread')).length;

    if (unreadNotifCount) unreadNotifCount.textContent = unreadCount;
    if (sidebarNotifBadge) {
      sidebarNotifBadge.textContent = unreadCount;
      sidebarNotifBadge.style.display = unreadCount > 0 ? '' : 'none';
    }
    if (headerNotifDot) {
      headerNotifDot.style.display = unreadCount > 0 ? '' : 'none';
    }
  }

  // ---------- Filter logic ----------
  function applyFilter() {
    let visible = 0;
    notifItems.forEach((item) => {
      const category = item.getAttribute('data-category') || '';
      const isUnread = item.classList.contains('unread');

      let show = true;
      if (activeFilter === 'unread') show = isUnread;
      else if (activeFilter !== 'all') show = category === activeFilter;

      item.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (notifEmpty) notifEmpty.hidden = visible > 0;
    if (notifList) notifList.style.display = visible > 0 ? '' : 'none';
  }

  // ---------- Tab switching ----------
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeFilter = tab.dataset.notifFilter || 'all';
      applyFilter();
    });

    // Keyboard arrow navigation
    tab.addEventListener('keydown', (e) => {
      const idx = filterTabs.indexOf(tab);
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % filterTabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + filterTabs.length) % filterTabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = filterTabs.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        filterTabs[nextIdx].focus();
        filterTabs[nextIdx].click();
      }
    });
  });

  // ---------- Toggle individual read state ----------
  document.querySelectorAll('[data-action="toggle-read"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const item = btn.closest('.notif-item');
      if (!item) return;

      const wasUnread = item.classList.contains('unread');
      item.classList.toggle('unread');
      item.setAttribute('data-read', wasUnread ? 'true' : 'false');

      // Update button label & icon
      const icon = btn.querySelector('i');
      if (icon) {
        icon.style.color = wasUnread ? '#c7ccd4' : '';
      }
      btn.setAttribute('aria-label', wasUnread ? 'Mark as unread' : 'Mark as read');

      updateCounters();
      applyFilter();

      window.showToast(wasUnread
        ? 'Notification marked as read (demo only).'
        : 'Notification marked as unread (demo only).');
    });
  });

  // ---------- Mark all as read ----------
  if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', () => {
      const unreadItems = notifItems.filter((item) => item.classList.contains('unread'));
      if (unreadItems.length === 0) {
        window.showToast('All notifications are already read.');
        return;
      }
      window.confirmAction('Mark all ' + unreadItems.length + ' unread notifications as read?', () => {
        unreadItems.forEach((item) => {
          item.classList.remove('unread');
          item.setAttribute('data-read', 'true');
        });
        updateCounters();
        applyFilter();
        window.showToast('All notifications marked as read (demo only).');
      });
    });
  }

  // ---------- Initialize ----------
  updateCounters();
  applyFilter();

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