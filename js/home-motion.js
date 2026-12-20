// js/home-motion.js - injects moving cars and homepage polish (no HTML edits needed)
(function () {
  function car(color) {
    const wheel = (cx) => `<g class="wheel"><circle cx="${cx}" cy="62" r="15" fill="#111"/><circle cx="${cx}" cy="62" r="8" fill="#9ca3af"/><path d="M${cx - 8} 62h16M${cx} 54v16" stroke="#374151" stroke-width="2.5"/></g>`;
    return `<div class="flip"><svg viewBox="0 0 300 80" xmlns="http://www.w3.org/2000/svg">
      <polygon points="212,48 300,28 300,70" fill="rgba(253,230,138,.22)"/>
      <path d="M8 56Q10 42 40 40L72 22Q82 17 102 17H142Q160 19 172 37L202 42Q216 46 214 58L212 64H8Z" fill="${color}"/>
      <path d="M80 27L100 22H140Q152 24 160 37H74Z" fill="#0a0a0a" opacity=".85"/>
      <rect x="206" y="46" width="9" height="5" rx="2" fill="#fde68a"/>
      <rect x="8" y="48" width="6" height="5" rx="2" fill="#fca5a5"/>
      ${wheel(56)}${wheel(165)}</svg></div>`;
  }

  function makeDrive(color, t, d, rev) {
    const el = document.createElement('div');
    el.className = 'drive' + (rev ? ' rev' : '');
    el.style.setProperty('--t', t + 's');
    el.style.setProperty('--d', d + 's');
    el.innerHTML = car(color);
    return el;
  }

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Cars driving along the bottom of the hero
    const hero = document.querySelector('.hero');
    if (hero) {
      const wrap = document.createElement('div');
      wrap.className = 'hero-road';
      wrap.innerHTML = '<div class="road"></div>';
      wrap.append(makeDrive('#dc2626', 8, 0), makeDrive('#e5e5e5', 11, -5), makeDrive('#2563eb', 14, -9));
      hero.appendChild(wrap);
    }

    // 2. Full "speed lanes" section before the experience section
    const anchor = document.querySelector('.experience-section');
    if (anchor) {
      const sec = document.createElement('section');
      sec.className = 'lanes-section';
      sec.innerHTML = `<div class="container">
        <span class="section-eyebrow">Always Moving</span>
        <h2>Your Next Ride Is Already Rolling</h2>
        <p>Instant booking, zero waiting. Pick a car and we'll have it on the road with you.</p>
        <a href="cars.html" class="btn btn-primary btn-large">Hit the Road</a></div>`;
      const lanes = [
        ['#dc2626', 7, 0, false], ['#facc15', 9, -3, true],
        ['#10b981', 6, -2, false], ['#f5f5f5', 10, -6, true]
      ];
      lanes.forEach(([c, t, d, rev]) => {
        const lane = document.createElement('div');
        lane.className = 'lane';
        lane.innerHTML = '<div class="road"></div>';
        lane.appendChild(makeDrive(c, t, d, rev));
        sec.appendChild(lane);
      });
      anchor.before(sec);
    }

    // 3. Scroll progress bar
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
    }, { passive: true });

    // 4. Count-up hero stats
    document.querySelectorAll('.h-stat-value').forEach((el) => {
      const m = el.textContent.trim().match(/^([\d.]+)(.*)$/);
      if (!m) return;
      const end = parseFloat(m[1]), suffix = m[2], dec = m[1].includes('.') ? 1 : 0;
      const start = performance.now();
      (function tick(now) {
        const p = Math.min((now - start - 1200) / 1800, 1);
        if (p < 0) return requestAnimationFrame(tick);
        el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    });

    // 5. 3D tilt on vehicle cards (desktop only)
    if (window.matchMedia('(hover:hover)').matches) {
      document.querySelectorAll('.vehicle-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-8px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
      });
    }
  });
})();   