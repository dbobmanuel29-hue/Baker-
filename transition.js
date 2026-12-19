/* ==========================================================================
   BAKER SKATEBOARDS — transition.js
   Buttery page transitions (branded wipe overlay), link prefetching for
   faster page switching, and smooth image fade-in. Loaded on every page.
   ========================================================================== */
(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* The curtain is in the HTML so it covers the page before the first paint. */
  let overlay = document.getElementById('pageTransition');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'pageTransition';
    overlay.className = 'page-transition is-covering';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="page-transition__inner">' +
        '<span class="page-transition__word">BAKER</span>' +
        '<span class="page-transition__bar"><i></i></span>' +
      '</div>';
    document.body.prepend(overlay);
  }

  function revealPage() {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      overlay.classList.remove('is-covering');
    }));
  }
  if (reduce) overlay.classList.remove('is-covering');
  else revealPage();
  // Safety net — don't wait for slow offscreen images or third-party assets.
  setTimeout(() => overlay.classList.remove('is-covering'), 1400);
  window.addEventListener('pageshow', event => {
    if (event.persisted) overlay.classList.remove('is-covering', 'is-below');
  });

  /* ---------- Internal page detection ---------- */
  function internalPage(a) {
    if (!a || a.target === '_blank') return null;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return null;
    try {
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !u.pathname.endsWith('.html')) return null;
      if (u.pathname === location.pathname && u.search === location.search) return null;
      return a.href;
    } catch (err) { return null; }
  }

  /* ---------- Prefetch pages on hover / focus (faster switching) ---------- */
  const prefetched = new Set();
  function prefetch(href) {
    if (prefetched.has(href)) return;
    prefetched.add(href);
    const l = document.createElement('link');
    l.rel = 'prefetch';
    l.href = href;
    l.as = 'document';
    document.head.appendChild(l);
  }
  document.addEventListener('pointerenter', e => {
    const a = e.target.closest && e.target.closest('a');
    const href = a && internalPage(a);
    if (href) prefetch(href);
  }, true);
  document.addEventListener('focusin', e => {
    const a = e.target.closest && e.target.closest('a');
    const href = a && internalPage(a);
    if (href) prefetch(href);
  });

  /* ---------- Wipe transition on navigation ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a');
    const href = a && internalPage(a);
    if (!href || reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    overlay.classList.add('is-below');
    void overlay.offsetWidth; // reflow so the jump below the screen is instant
    overlay.classList.remove('is-below');
    overlay.classList.add('is-covering');
    setTimeout(() => { location.href = href; }, 670);
  });

  /* ---------- Smooth image fade-in ---------- */
  function markLoaded(img) { img.classList.add('is-loaded'); }
  document.addEventListener('load', e => {
    if (e.target && e.target.tagName === 'IMG') markLoaded(e.target);
  }, true);
  $$('img').forEach(img => { if (img.complete && img.naturalWidth > 0) markLoaded(img); });
  setTimeout(() => $$('img').forEach(markLoaded), 3200);
})();