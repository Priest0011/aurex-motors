/* =========================================================
   AUREX MOTORS — FAQ PAGE SCRIPT (vanilla JS)
   ========================================================= */

(function () {
  'use strict';

  // ---------- DOM references ----------
  const faqList = document.getElementById('faqList');
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  const categoryButtons = Array.from(document.querySelectorAll('.faq-cat-btn'));
  const searchInput = document.getElementById('faqSearch');
  const searchClear = document.getElementById('faqSearchClear');
  const emptyState = document.getElementById('faqEmpty');
  const resultsInfo = document.getElementById('faqResultsInfo');

  // ---------- State ----------
  let activeCategory = 'all';
  let searchTerm = '';

  // ---------- Helpers ----------
  function normalize(str) {
    return (str || '').toLowerCase().trim();
  }

  function getQuestionText(item) {
    const q = item.querySelector('.faq-question-text');
    return q ? q.textContent : '';
  }

  function getAnswerText(item) {
    const a = item.querySelector('.faq-answer-inner');
    return a ? a.textContent : '';
  }

  function getCategory(item) {
    return item.dataset.category || '';
  }

  // ---------- Accordion ----------
  function setAccordion(item, expanded) {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;

    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');

    if (expanded) {
      answer.style.maxHeight = answer.scrollHeight + 'px';
    } else {
      answer.style.maxHeight = '0px';
    }
  }

  function toggleAccordion(item) {
    const btn = item.querySelector('.faq-question');
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    setAccordion(item, !isOpen);
  }

  // Ensure open answers re-measure on resize
  function refreshOpenAnswers() {
    faqItems.forEach(function (item) {
      const btn = item.querySelector('.faq-question');
      if (btn && btn.getAttribute('aria-expanded') === 'true') {
        const answer = item.querySelector('.faq-answer');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  }
  window.addEventListener('resize', debounce(refreshOpenAnswers, 150));

  function debounce(fn, delay) {
    let t;
    return function () {
      clearTimeout(t);
      t = setTimeout(fn, delay);
    };
  }

  // Attach accordion click / keyboard handlers
  faqItems.forEach(function (item) {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;

    btn.addEventListener('click', function () {
      toggleAccordion(item);
    });

    // Keyboard support (Enter / Space handled natively by <button>,
    // but we add explicit handling for clarity & older browsers)
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        toggleAccordion(item);
      }
    });
  });

  // ---------- Filtering (category + search) ----------
  function applyFilters() {
    let visibleCount = 0;
    const term = normalize(searchTerm);

    faqItems.forEach(function (item) {
      const categoryMatch =
        activeCategory === 'all' || getCategory(item) === activeCategory;

      let searchMatch = true;
      if (term !== '') {
        const q = normalize(getQuestionText(item));
        const a = normalize(getAnswerText(item));
        searchMatch = q.indexOf(term) !== -1 || a.indexOf(term) !== -1;
      }

      const show = categoryMatch && searchMatch;
      if (show) {
        item.hidden = false;
        visibleCount++;
      } else {
        item.hidden = true;
        // Collapse hidden items so they don't take up space
        setAccordion(item, false);
      }
    });

    // Empty state
    if (visibleCount === 0) {
      emptyState.hidden = false;
      faqList.style.display = 'none';
    } else {
      emptyState.hidden = true;
      faqList.style.display = '';
    }

    // Results info
    if (term !== '') {
      resultsInfo.textContent = visibleCount + ' result' + (visibleCount === 1 ? '' : 's') + ' found';
    } else if (activeCategory !== 'all') {
      resultsInfo.textContent = visibleCount + ' question' + (visibleCount === 1 ? '' : 's') + ' in this category';
    } else {
      resultsInfo.textContent = '';
    }
  }

  // ---------- Category buttons ----------
  categoryButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      categoryButtons.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      activeCategory = btn.dataset.category || 'all';
      applyFilters();
    });
  });

  // ---------- Search ----------
  function onSearchInput() {
    searchTerm = searchInput.value;

    // Show / hide clear button
    if (searchTerm.trim().length > 0) {
      searchClear.hidden = false;
    } else {
      searchClear.hidden = true;
    }

    applyFilters();
  }

  searchInput.addEventListener('input', debounce(onSearchInput, 120));

  searchClear.addEventListener('click', function () {
    searchInput.value = '';
    searchTerm = '';
    searchClear.hidden = true;
    searchInput.focus();
    applyFilters();
  });

  // ---------- Category keyboard navigation (optional) ----------
  categoryButtons.forEach(function (btn, idx) {
    btn.addEventListener('keydown', function (e) {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % categoryButtons.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + categoryButtons.length) % categoryButtons.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = categoryButtons.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        categoryButtons[nextIdx].focus();
        categoryButtons[nextIdx].click();
      }
    });
  });

  // ---------- Initial state ----------
  applyFilters();

  // ---------- Django / URL support ----------
  // Support ?category=inspection&q=test+drive for deep-linking
  (function initFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    const q = params.get('q');

    if (cat) {
      const match = categoryButtons.find(function (b) {
        return b.dataset.category === cat;
      });
      if (match) {
        match.click();
      }
    }

    if (q) {
      searchInput.value = q;
      searchTerm = q;
      searchClear.hidden = false;
      applyFilters();
    }
  })();

})();