/* ==========================================================================
   BAKER SKATEBOARDS — chrome.js
   Shared site chrome (header, menus, drawers, overlays, footer) injected
   into every subpage so navigation & ecommerce state stay identical.
   Loaded BEFORE script.js (both deferred, execution order preserved).
   ========================================================================== */
(function () {
  'use strict';

  const page = document.body.dataset.page || 'home';

  const NAV = [
    { id: 'home', label: 'Home', href: 'index.html' },
    { id: 'about', label: 'About Us', href: 'about.html' },
    { id: 'shop', label: 'Shop', href: 'shop.html' },
    { id: 'collections', label: 'Collections', href: 'collections.html' },
    { id: 'blog', label: 'Blog', href: 'blog.html' },
    { id: 'contact', label: 'Contact', href: 'contact.html' }
  ];

  const navLinks = NAV.map(n =>
    `<a href="${n.href}" class="nav__link ${page === n.id ? 'is-active' : ''}" ${page === n.id ? 'aria-current="page"' : ''}>${n.label}</a>`
  ).join('');

  const mobileLinks = [
    ['index.html', 'Home', 'home'],
    ['about.html', 'About Us', 'about'],
    ['collections.html', 'Collections', 'collections'],
    ['shop.html', 'Shop', 'shop'],
    ['index.html#showcase', '3D Customizer', ''],
    ['index.html#custom', 'Custom Deck', ''],
    ['blog.html', 'Blog', 'blog'],
    ['contact.html', 'Contact', 'contact']
  ].map(([href, label, id]) =>
    `<a href="${href}" class="m-link">${label}</a>`
  ).join('');

  const iconSearch = `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>`;
  const iconHeart = `<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7 3c0 4.8-7 9.4-7 9.4Z"/></svg>`;
  const iconBag = `<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`;
  const iconClose = `<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>`;

  const top = `
  <div class="progress-bar" id="progressBar" aria-hidden="true"><span></span></div>

  <header class="nav is-scrolled" id="navbar">
    <div class="nav__inner">
      <a href="index.html" class="nav__logo" aria-label="Baker Skateboards home">
        <span class="nav__logo-mark">BAKER</span>
        <span class="nav__logo-sub">Skateboards</span>
      </a>
      <nav class="nav__links" id="navLinks" aria-label="Main navigation">${navLinks}</nav>
      <div class="nav__actions">
        <button class="icon-btn" id="searchOpen" aria-label="Search products">${iconSearch}</button>
        <button class="icon-btn" id="wishlistOpen" aria-label="Open wishlist">
          ${iconHeart}<span class="icon-badge" id="wishlistCount">0</span>
        </button>
        <button class="icon-btn" id="cartOpen" aria-label="Open shopping bag">
          ${iconBag}<span class="icon-badge" id="cartCount">0</span>
        </button>
        <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </header>

  <div class="mobile-menu" id="mobileMenu" aria-hidden="true">
    <div class="mobile-menu__panel">
      <div class="mobile-menu__head">
        <span class="nav__logo-mark">BAKER</span>
        <button class="icon-btn" id="mobileClose" aria-label="Close menu">${iconClose}</button>
      </div>
      <nav class="mobile-menu__links">${mobileLinks}</nav>
      <div class="mobile-menu__foot">
        <p>Free worldwide shipping on orders over $150</p>
        <div class="social-row">
          <a href="https://instagram.com" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg></a>
          <a href="https://youtube.com" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M11 9.5v5l4.5-2.5L11 9.5Z" fill="currentColor" stroke="none"/></svg></a>
          <a href="https://tiktok.com" target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24"><path d="M14 4v9.2a3.4 3.4 0 1 1-3.4-3.4"/><path d="M14 5.5A4.5 4.5 0 0 0 18.6 9"/></svg></a>
        </div>
      </div>
    </div>
  </div>

  <aside class="drawer" id="cartDrawer" aria-hidden="true" aria-label="Shopping bag">
    <div class="drawer__head">
      <h3>Your Bag <span id="cartCountLabel">(0)</span></h3>
      <button class="icon-btn" data-close aria-label="Close bag">${iconClose}</button>
    </div>
    <div class="drawer__body" id="cartItems"></div>
    <div class="drawer__empty" id="cartEmpty">
      <span aria-hidden="true">🛹</span>
      <p>Your bag is empty.</p>
      <a href="shop.html" class="btn btn--outline btn--sm">Browse the shop</a>
    </div>
    <div class="drawer__foot">
      <div class="drawer__row"><span>Subtotal</span><strong id="cartSubtotal">$0.00</strong></div>
      <div class="drawer__row"><span>Shipping</span><strong id="cartShipping">Free</strong></div>
      <div class="drawer__row drawer__row--total"><span>Total</span><strong id="cartTotal">$0.00</strong></div>
      <p class="fineprint">Demo store — checkout connects to a payment gateway in production.</p>
      <button class="btn btn--primary btn--block magnetic" data-magnetic id="checkoutBtn">Proceed To Checkout
        <svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>
      </button>
    </div>
  </aside>

  <aside class="drawer drawer--right" id="wishDrawer" aria-hidden="true" aria-label="Wishlist">
    <div class="drawer__head">
      <h3>Wishlist <span id="wishCountLabel">(0)</span></h3>
      <button class="icon-btn" data-close aria-label="Close wishlist">${iconClose}</button>
    </div>
    <div class="drawer__body" id="wishItems"></div>
    <div class="drawer__empty" id="wishEmpty">
      <span aria-hidden="true">🤍</span>
      <p>No saved products yet.</p>
      <a href="shop.html" class="btn btn--outline btn--sm">Find something you love</a>
    </div>
  </aside>

  <div class="overlay overlay--search" id="searchOverlay" aria-hidden="true">
    <div class="search-panel">
      <div class="search-panel__bar">
        ${iconSearch}
        <input type="search" id="searchInput" placeholder="Search decks, wheels, apparel…" autocomplete="off" />
        <button class="icon-btn" data-close aria-label="Close search">${iconClose}</button>
      </div>
      <div class="search-panel__tags">
        <span>Popular:</span>
        <button class="chip chip--sm" data-search-chip="deck">Decks</button>
        <button class="chip chip--sm" data-search-chip="wolf">Red Wolf</button>
        <button class="chip chip--sm" data-search-chip="wheels">Wheels</button>
        <button class="chip chip--sm" data-search-chip="hoodie">Apparel</button>
      </div>
      <div class="search-panel__results" id="searchResults"></div>
    </div>
  </div>

  <div class="overlay overlay--modal" id="quickView" aria-hidden="true">
    <div class="modal" id="quickViewModal" role="dialog" aria-modal="true" aria-label="Product quick view"></div>
  </div>

  <div class="overlay overlay--modal" id="designModal" aria-hidden="true">
    <div class="modal modal--form" role="dialog" aria-modal="true" aria-label="Custom design request">
      <button class="icon-btn modal__close" data-close aria-label="Close">${iconClose}</button>
      <div class="modal__head">
        <p class="eyebrow">Custom request</p>
        <h3>SEND YOUR DESIGN</h3>
        <p class="body">Tell us what you're dreaming of. Our studio replies within 2 working days with a quote and a digital proof.</p>
      </div>
      <form id="designForm" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="dName">Full name</label>
            <input type="text" id="dName" name="name" placeholder="Alex Turner" />
            <span class="field__error" data-error-for="dName"></span>
          </div>
          <div class="field">
            <label for="dEmail">Email address</label>
            <input type="email" id="dEmail" name="email" placeholder="alex@email.com" />
            <span class="field__error" data-error-for="dEmail"></span>
          </div>
          <div class="field">
            <label for="dType">Preferred skateboard design</label>
            <select id="dType" name="type">
              <option value="">Choose a direction…</option>
              <option>Hand-painted illustration</option>
              <option>Minimal / typographic</option>
              <option>Photo print</option>
              <option>Team / shop run</option>
              <option>Not sure yet — advise me</option>
            </select>
            <span class="field__error" data-error-for="dType"></span>
          </div>
          <div class="field">
            <label for="dSize">Deck size</label>
            <select id="dSize" name="size">
              <option>8.0"</option><option selected>8.25"</option><option>8.5"</option><option>8.75"</option>
            </select>
          </div>
          <div class="field field--full">
            <label for="dDesc">Describe your design</label>
            <textarea id="dDesc" name="description" rows="4" placeholder="Colours, mood, references, text to include…"></textarea>
            <span class="field__error" data-error-for="dDesc"></span>
          </div>
          <div class="field field--full">
            <label for="dFile">Upload artwork (optional)</label>
            <div class="upload" id="uploadBox">
              <input type="file" id="dFile" accept="image/*,.pdf,.ai,.psd" hidden />
              <svg viewBox="0 0 24 24"><path d="M12 16V4m0 0L8 8m4-4 4 4"/><path d="M4 16v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2"/></svg>
              <p><strong>Drop a file</strong> or click to browse</p>
              <span>PNG, JPG, PDF, AI — max 20 MB</span>
            </div>
            <span class="field__error" data-error-for="dFile"></span>
          </div>
        </div>
        <div class="modal__actions">
          <button type="submit" class="btn btn--primary magnetic" data-magnetic>Send Request
            <svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>
          </button>
          <p class="form-success" id="designSuccess" hidden>Request received — we'll email your proof shortly. ✦</p>
        </div>
      </form>
    </div>
  </div>

  <div class="overlay overlay--modal" id="storyModal" aria-hidden="true">
    <div class="modal modal--story" role="dialog" aria-modal="true" aria-label="About Baker Skateboards">
      <button class="icon-btn modal__close" data-close aria-label="Close">${iconClose}</button>
      <div class="modal__head">
        <p class="eyebrow">Our story</p>
        <h3>18 YEARS ON <em>CONCRETE</em></h3>
      </div>
      <div class="modal__body">
        <p>Baker started in a garage in Long Beach in 2008 with one press, one saw and a hand-drawn logo. The first run of 40 decks sold out of a car boot at a local jam.</p>
        <p>Today we press decks in California and Lisbon, commission graphics from independent artists worldwide, and ship to 38 countries — still independently owned, still rider-run.</p>
        <ul class="spec-list spec-list--light">
          <li><span>2008</span><strong>First 40 decks hand-shaped</strong></li>
          <li><span>2013</span><strong>First pro model released</strong></li>
          <li><span>2019</span><strong>Lisbon workshop opens</strong></li>
          <li><span>2026</span><strong>74,000 decks ridden worldwide</strong></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="toast" id="toast" aria-live="polite"></div>

  <button class="to-top" id="toTop" aria-label="Back to top">
    <svg viewBox="0 0 24 24"><path d="M12 20V5m0 0-6 6m6-6 6 6"/></svg>
  </button>`;

  const bottom = `
  <footer class="footer">
    <div class="container footer__grid">
      <div class="footer__col footer__col--brand">
        <a href="index.html" class="footer__logo">BAKER</a>
        <p class="footer__desc">An independent skateboard company building premium decks, hardware and apparel since 2008. Designed by riders, pressed by hand, ridden everywhere.</p>
        <div class="social-row social-row--light">
          <a href="https://instagram.com" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg></a>
          <a href="https://facebook.com" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8h2V5h-2a4 4 0 0 0-4 4v2H8v3h2v7h3v-7h2.2l.5-3H13V9a1 1 0 0 1 1-1Z"/></svg></a>
          <a href="https://youtube.com" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M11 9.5v5l4.5-2.5L11 9.5Z" fill="currentColor" stroke="none"/></svg></a>
          <a href="https://tiktok.com" target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24"><path d="M14 4v9.2a3.4 3.4 0 1 1-3.4-3.4"/><path d="M14 5.5A4.5 4.5 0 0 0 18.6 9"/></svg></a>
        </div>
      </div>
      <div class="footer__col">
        <h4>Help &amp; Information</h4>
        <ul>
          <li><a href="contact.html">Help Centre</a></li>
          <li><a href="contact.html">Track Order</a></li>
          <li><a href="contact.html">Delivery Information</a></li>
          <li><a href="contact.html">Returns &amp; Refunds</a></li>
          <li><a href="contact.html">FAQs</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h4>About Baker</h4>
        <ul>
          <li><a href="about.html">About Us</a></li>
          <li><a href="about.html#story">Our Story</a></li>
          <li><a href="about.html#team">Careers</a></li>
          <li><a href="contact.html">Contact Us</a></li>
          <li><a href="index.html#custom">Custom Decks</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h4>Shop</h4>
        <ul>
          <li><a href="shop.html">Skateboards</a></li>
          <li><a href="shop.html?cat=Deck">Decks</a></li>
          <li><a href="shop.html?cat=Wheels">Wheels</a></li>
          <li><a href="shop.html?cat=Trucks">Trucks</a></li>
          <li><a href="shop.html?cat=Accessories">Accessories</a></li>
        </ul>
      </div>
      <div class="footer__col">
        <h4>Contact</h4>
        <ul class="footer__contact">
          <li><a href="mailto:hello@bakerskateboards.com">hello@bakerskateboards.com</a></li>
          <li><a href="tel:+441234567890">+44 1234 567 890</a></li>
          <li><span>Unit 7, Shoreditch Yards<br />London E2, Great Britain</span></li>
          <li><span>Mon–Fri · 09:00–18:00 GMT</span></li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <div class="container footer__bottom-inner">
        <p>© <span id="year">2026</span> Baker Skateboards. All Rights Reserved.</p>
        <ul class="footer__legal">
          <li><a href="contact.html">Privacy Policy</a></li>
          <li><a href="contact.html">Terms &amp; Conditions</a></li>
          <li><a href="contact.html">Cookie Policy</a></li>
        </ul>
      </div>
    </div>
  </footer>`;

  const mountTop = document.getElementById('chrome-top');
  const mountBottom = document.getElementById('chrome-bottom');
  if (mountTop) mountTop.innerHTML = top;
  if (mountBottom) mountBottom.innerHTML = bottom;

  // Subpage nav starts solid (no hero behind it)
  const nav = document.getElementById('navbar');
  if (nav && page !== 'home') nav.classList.add('is-scrolled');
})();