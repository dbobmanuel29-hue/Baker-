/* ==========================================================================
   BAKER SKATEBOARDS — pages.js
   Behaviour specific to the secondary pages. Runs after script.js so the
   shared cart / overlay / toast helpers are available.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const page = document.body.dataset.page || 'home';

  /* ======================================================================
     SHOP — deep-link category filtering (?cat=Deck)
     ====================================================================== */
  if (page === 'shop' && $('#productGrid')) {
    const cat = new URLSearchParams(location.search).get('cat');
    const valid = ['Complete', 'Deck', 'Wheels', 'Trucks', 'Bearings', 'Accessories', 'Apparel'];
    if (cat && valid.includes(cat)) {
      // activeCat / syncChips / renderProducts come from script.js (global scope)
      activeCat = cat;
      if (typeof syncChips === 'function') syncChips();
      if (typeof renderProducts === 'function') renderProducts();
      const heading = $('#shopCatTitle');
      if (heading) heading.textContent = cat === 'Apparel' ? 'Clothing & Apparel' : cat;
      const crumb = $('#shopCrumb');
      if (crumb) crumb.textContent = cat;
    }
  }

  /* ======================================================================
     BLOG — full article grid, filters and reading modal
     ====================================================================== */
  const EXTRA_ARTICLES = [
    {
      t: 'How to Land Your First Kickflip', d: '02.05.2026', cat: 'Guide', read: '6 min read',
      img: 'https://images.pexels.com/photos/10427488/pexels-photo-10427488.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=620',
      e: 'Foot position, timing and the common mistakes that keep your board from flipping.',
      body: [
        'The kickflip is the gateway trick — and the one that breaks the most decks while learning. Set up with your front foot just behind the front bolts, angled around 30 degrees, and your back foot squarely on the tail.',
        'Pop the tail hard, then slide your front foot up the grip toward the nose. The flick happens at the very end of the slide: off the corner of the nose, not down through the board. Keep your shoulders parallel and your eyes on the bolts.',
        'Commit to the jump. Most failed kickflips are not flick problems — they are hesitation problems. Catch the board with your back foot first, level it out, and ride away clean. Thirty minutes a day for two weeks gets most riders rolling away.'
      ]
    },
    {
      t: 'The Art of the Deck: Baker Graphics Through the Years', d: '19.05.2026', cat: 'Culture', read: '9 min read',
      img: 'https://images.pexels.com/photos/12612339/pexels-photo-12612339.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=620',
      e: 'From garage-drawn logos to commissioned gallery art — the stories behind our most iconic graphics.',
      body: [
        'Every Baker graphic starts as a place, a phrase or a joke from a session. The Red Wolf was drawn on a napkin in a East London pub. The Classic Baker wordmark is still the original 2008 file, cleaned and re-vectored every season.',
        'We work with 24 independent artists across nine countries and never use stock artwork. A graphic typically passes through four rounds of colour separation before it hits the screen-print press in Lisbon.',
        'The rule is simple: if our team would not hang it on their wall, it does not go on a deck.'
      ]
    },
    {
      t: 'Skatepark Etiquette: A Local’s Guide', d: '08.06.2026', cat: 'Culture', read: '5 min read',
      img: 'https://images.pexels.com/photos/13326342/pexels-photo-13326342.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=620',
      e: 'Drop-in order, snake rules and how to be the skater everyone is happy to share the park with.',
      body: [
        'Wait your turn, call your line, and never drop in while someone is still riding the transition. If you are unsure who goes next, make eye contact and ask — skaters respect that far more than guessing.',
        'If you fall on a line, clear the landing immediately. Pick up your board and walk it to the edge. The park runs on trust, and trust is built by looking out for the person behind you.',
        'And if a kid is waiting at the top of the ramp? Give them the next run. We all remember our first drop-in.'
      ]
    }
  ];

  if (page === 'blog' && $('#blogGridFull')) {
    const allArticles = (typeof BLOG !== 'undefined' ? BLOG : []).map((a, i) => ({
      ...a,
      read: `${4 + (i % 5)} min read`,
      body: [
        a.e,
        'Our team spends hundreds of hours testing every product, spot and technique we write about. This guide brings together the notes, debates and hard-learned lessons from sessions across London, Lisbon and Los Angeles.',
        'Start with the fundamentals, film yourself, and compare your clips to the pros. Progress in skateboarding is rarely linear — but every session counts, even the ones where nothing lands.',
        `Want to go deeper? The Baker Journal publishes new guides every fortnight, and our riders answer questions every Friday over on Instagram @bakerskateboards.`
      ]
    })).concat(EXTRA_ARTICLES);

    const grid = $('#blogGridFull');
    const filters = $('#blogFilters');
    let activeCat = 'All';

    function render() {
      const list = allArticles.filter(a => activeCat === 'All' || a.cat === activeCat);
      grid.innerHTML = list.map((a) => {
        const idx = allArticles.indexOf(a);
        return `
        <article class="article-card" data-reveal="up">
          <div class="article-card__media">
            <span class="article-card__cat">${a.cat}</span>
            <img src="${a.img}" alt="${a.t}" loading="lazy">
          </div>
          <div class="article-card__body">
            <div class="article-card__meta"><span>${a.d}</span><span>${a.read}</span></div>
            <h3>${a.t}</h3>
            <p>${a.e}</p>
            <div class="article-card__foot">
              <button class="link-btn" data-article="${idx}">Read More
                <svg viewBox="0 0 24 24"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>
              </button>
            </div>
          </div>
        </article>`;
      }).join('');
      if (window.observeReveals) observeReveals(grid);
    }

    if (filters) {
      filters.addEventListener('click', e => {
        const chip = e.target.closest('[data-blog-cat]');
        if (!chip) return;
        activeCat = chip.dataset.blogCat;
        $$('[data-blog-cat]', filters).forEach(c => c.classList.toggle('is-active', c === chip));
        render();
      });
    }

    /* Article reader modal (created once) */
    const reader = document.createElement('div');
    reader.className = 'overlay overlay--modal';
    reader.setAttribute('aria-hidden', 'true');
    reader.innerHTML = `<div class="modal article-modal" role="dialog" aria-modal="true">
      <button class="icon-btn modal__close" data-close aria-label="Close article">
        <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
      <div id="articleContent"></div>
    </div>`;
    document.body.appendChild(reader);

    function openArticle(i) {
      const a = allArticles[i];
      if (!a) return;
      $('#articleContent', reader).innerHTML = `
        <div class="article-modal__hero"><img src="${a.img}" alt="${a.t}"></div>
        <div class="article-modal__meta"><span class="chip chip--sm">${a.cat}</span><span>${a.d}</span><span>${a.read}</span></div>
        <h2>${a.t}</h2>
        <div class="article-prose">
          ${a.body.map((p, k) => k === 1 ? `<blockquote>${a.e}</blockquote><p>${p}</p>` : `<p>${p}</p>`).join('')}
        </div>
        <div class="article-modal__tags">
          <span class="chip chip--sm">Baker Journal</span>
          <span class="chip chip--sm">${a.cat}</span>
          <span class="chip chip--sm">Skateboarding 2026</span>
        </div>`;
      if (window.openOverlay) openOverlay(reader);
      reader.querySelector('.modal').scrollTop = 0;
    }

    grid.addEventListener('click', e => {
      const b = e.target.closest('[data-article]');
      if (b) openArticle(+b.dataset.article);
    });
    reader.addEventListener('click', e => {
      if (e.target === reader || e.target.closest('[data-close]')) {
        if (window.closeOverlay) closeOverlay(reader);
      }
    });

    render();
  }

  /* ======================================================================
     ABOUT — animated stat counters
     ====================================================================== */
  if (page === 'about') {
    const counters = $$('[data-count]');
    if (counters.length && 'IntersectionObserver' in window) {
      const animate = el => {
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const dur = 1600;
        const start = performance.now();
        const tick = now => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = target * eased;
          el.innerHTML = (target % 1 === 0 ? Math.round(val) : val.toFixed(1)) + `<i>${suffix}</i>`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };
      const obs = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) { animate(en.target); obs.unobserve(en.target); }
        });
      }, { threshold: .5 });
      counters.forEach(c => obs.observe(c));
    }
  }

  /* ======================================================================
     CONTACT — form validation + FAQ accordion
     ====================================================================== */
  if (page === 'contact') {
    const form = $('#contactForm');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const name = $('#cName'), email = $('#cEmail'), topic = $('#cTopic'), msg = $('#cMessage');
        const emailRe = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
        let ok = true;
        if (window.setErr) {
          ok = setErr(name, name.value.trim().length < 2 ? 'Please enter your name.' : '') && ok;
          ok = setErr(email, !emailRe.test(email.value.trim()) ? 'Please enter a valid email address.' : '') && ok;
          ok = setErr(topic, !topic.value ? 'Please choose a topic.' : '') && ok;
          ok = setErr(msg, msg.value.trim().length < 10 ? 'Message must be at least 10 characters.' : '') && ok;
        }
        if (!ok) return;
        const note = $('#contactSuccess');
        if (note) note.hidden = false;
        if (window.toast) toast('Message sent — the Baker crew will reply within 1 working day ✦');
        form.reset();
        setTimeout(() => { if (note) note.hidden = true; }, 6000);
      });
    }

    $$('.faq-item').forEach(item => {
      const q = $('.faq-q', item), a = $('.faq-a', item);
      q.addEventListener('click', () => {
        const open = item.classList.contains('is-open');
        $$('.faq-item.is-open').forEach(other => {
          other.classList.remove('is-open');
          $('.faq-a', other).style.maxHeight = '0px';
        });
        if (!open) {
          item.classList.add('is-open');
          a.style.maxHeight = a.scrollHeight + 'px';
        }
      });
    });
  }

  /* ======================================================================
     SHOP — bestsellers strip
     ====================================================================== */
  if (page === 'shop' && $('#bestStrip') && typeof PRODUCTS !== 'undefined') {
    const best = [...PRODUCTS]
      .sort((a, b) => (b.rating * 10 + b.reviews / 100) - (a.rating * 10 + a.reviews / 100))
      .slice(0, 6);
    $('#bestStrip').innerHTML = best.map((p, i) => cardHTML(p, i)).join('');
    if (window.paintCanvasesIn) paintCanvasesIn($('#bestStrip'));
    if (window.observeReveals) observeReveals($('#bestStrip'));
  }

  /* ======================================================================
     COLLECTIONS — complete-the-setup cross-sell
     ====================================================================== */
  if (page === 'collections' && $('#setupGrid') && typeof PRODUCTS !== 'undefined') {
    const ids = ['pro-wheels', 'hollow-trucks', 'abec-bearings'];
    const picks = ids.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
    $('#setupGrid').innerHTML = picks.map((p, i) => cardHTML(p, i)).join('');
    if (window.paintCanvasesIn) paintCanvasesIn($('#setupGrid'));
    if (window.observeReveals) observeReveals($('#setupGrid'));
  }

  /* ======================================================================
     BLOG — featured article hero (mirrors the first grid card)
     ====================================================================== */
  if (page === 'blog' && $('#featuredArticle')) {
    const grid = $('#blogGridFull');
    const firstBtn = grid && grid.querySelector('[data-article="0"]');
    const card = firstBtn && firstBtn.closest('.article-card');
    if (card) {
      const img = card.querySelector('img').src;
      const title = card.querySelector('h3').textContent;
      const excerpt = card.querySelector('p').textContent;
      const meta = card.querySelector('.article-card__meta').textContent;
      const cat = card.querySelector('.article-card__cat').textContent;
      $('#featuredArticle').innerHTML = `
        <article class="featured-article">
          <div class="featured-article__media"><img src="${img}" alt="${title}"><span class="article-card__cat">${cat}</span></div>
          <div class="featured-article__body">
            <p class="eyebrow eyebrow--light">Featured Story</p>
            <h2>${title}</h2>
            <p>${excerpt}</p>
            <div class="featured-article__meta">${meta}</div>
            <button class="btn btn--primary magnetic" data-magnetic data-featured-read>Read The Story
              <svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>
            </button>
          </div>
        </article>`;
      $('#featuredArticle').querySelector('[data-featured-read]').addEventListener('click', () => firstBtn.click());
    }
  }

  /* ======================================================================
     NEWSLETTER mini-forms (shop / collections / blog bands)
     ====================================================================== */
  $$('[data-newsletter]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const emailRe = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
      if (window.setErr) {
        if (!emailRe.test(input.value.trim())) { setErr(input, 'Please enter a valid email address.'); return; }
        setErr(input, '');
      }
      const ok = form.querySelector('[data-newsletter-success]');
      if (ok) ok.hidden = false;
      input.value = '';
      if (window.toast) toast('Subscribed — welcome to the crew ✦');
    });
  });

  /* ======================================================================
     Generic demo anchors (placeholders that should not jump to top)
     ====================================================================== */
  document.addEventListener('click', e => {
    const demo = e.target.closest('[data-demo-toast]');
    if (demo) {
      e.preventDefault();
      if (window.toast) toast(demo.dataset.demoToast || 'This page is a frontend demo — content arrives with the CMS.');
    }
  });
})();