/* =========================================================
   AUREX MOTORS — SHARED LEGAL PAGE SCRIPT
   ========================================================= */

(function () {
  'use strict';

  const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
  const sections = tocLinks
    .map(function (link) {
      const id = link.getAttribute('href').slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  const backToTop = document.getElementById('backToTop');
  const tocToggle = document.getElementById('tocToggle');
  const tocList = document.getElementById('tocList');
  const printBtn = document.getElementById('printBtn');

  // ---- Mobile TOC toggle ----
  if (tocToggle && tocList) {
    tocToggle.addEventListener('click', function () {
      const expanded = tocToggle.getAttribute('aria-expanded') === 'true';
      tocToggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      tocList.classList.toggle('open', !expanded);
    });

    // Close TOC when a link is clicked (mobile)
    tocLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 860) {
          tocToggle.setAttribute('aria-expanded', 'false');
          tocList.classList.remove('open');
        }
      });
    });
  }

  // ---- Smooth scroll for TOC links (with header offset) ----
  const headerHeight = function () {
    const h = document.querySelector('.aurex-header');
    return h ? h.offsetHeight : 76;
  };

  tocLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight() - 24;
      window.scrollTo({ top: top, behavior: 'smooth' });

      // Update URL hash without jumping
      if (history.replaceState) {
        history.replaceState(null, '', href);
      }
    });
  });

  // ---- Active section highlighting ----
  let ticking = false;

  function updateActiveSection() {
    const scrollPos = window.pageYOffset + headerHeight() + 80;
    let currentId = sections.length ? sections[0].id : null;

    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      const top = sec.getBoundingClientRect().top + window.pageYOffset;
      if (top <= scrollPos) {
        currentId = sec.id;
      } else {
        break;
      }
    }

    // If near bottom, activate last section
    if (window.innerHeight + window.pageYOffset >= document.body.offsetHeight - 4) {
      currentId = sections.length ? sections[sections.length - 1].id : currentId;
    }

    tocLinks.forEach(function (link) {
      const isActive = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // Back-to-top visibility
    if (backToTop) {
      if (window.pageYOffset > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(updateActiveSection);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateActiveSection);

  // ---- Back to top ----
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---- Print ----
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  // ---- Handle initial hash on load ----
  function scrollToInitialHash() {
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        setTimeout(function () {
          const top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight() - 24;
          window.scrollTo({ top: top, behavior: 'auto' });
        }, 60);
      }
    }
  }

  // ---- Initialize ----
  updateActiveSection();
  scrollToInitialHash();

  // Recalc once fonts load (line heights can shift)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateActiveSection);
  }

  // ---- Optional: ensure header height is read after layout ----
  window.addEventListener('load', function () {
    updateActiveSection();
  });

})();