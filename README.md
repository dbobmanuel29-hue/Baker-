# 🛹 BAKER SKATEBOARDS — Premium Multi-Page Skateboard E‑Commerce

A complete, art-directed skateboard lifestyle brand website built with **HTML5 + CSS3 + vanilla JavaScript** and an interactive **Three.js** 3D skateboard customizer. No frameworks, no build step, no backend — fast, deploy-anywhere static files.

---

## 📁 Project structure

```
baker-skateboards/
│
├── index.html          → Homepage (cinematic hero, story, collections, trending
│                         products, 3D customizer, custom-design CTA, lifestyle,
│                         blog carousel, reviews, newsletter, Instagram, footer)
├── shop.html           → Full catalogue: category deep-links (?cat=Deck),
│                         filtering, sorting, Quick View, cart & wishlist
├── collections.html    → All 7 collections as editorial feature rows
├── blog.html           → The Baker Journal: category filters + full article reader
├── about.html          → Brand story, animated stats, timeline, values, team
├── contact.html        → Contact form + validation, info tiles, map, FAQ accordion
│
├── style.css           → Design system (tokens, all homepage + shared components)
├── pages.css           → Styles for the secondary pages
├── script.js           → Data, canvas deck-art engine, cart/wishlist + localStorage,
│                         filters/search/Quick View, carousels, forms, scroll FX,
│                         Three.js 3D configurator
├── chrome.js           → Shared header / mobile menu / cart & wish drawers /
│                         search / modals / toast / footer injected into subpages
├── pages.js            → Subpage logic (blog engine + reader, contact validation +
│                         FAQ, animated counters, ?cat= deep linking)
│
├── README.md
└── assets/             → Optional local assets (images / products / blog / models)
    ├── images/         → Photography is currently served from Pexels CDN; drop
    ├── products/         local exports here and swap the URLs in script.js
    ├── blog/
    ├── icons/
    └── models/
```

> **Shared chrome:** every inner page mounts `<div id="chrome-top">` and
> `<div id="chrome-bottom">`; `chrome.js` fills them with the exact same
> navigation, drawers, overlays and footer as the homepage, so the cart count,
> search and wishlist stay consistent across the whole site.

---

## ✨ Highlights

### Pages & navigation
- Sticky nav that starts transparent over the homepage hero and turns to frosted cream on scroll; animated underlines, live cart + wishlist badges.
- Elegant full-screen mobile menu with staggered links.
- Five fully designed secondary pages with breadcrumbs, cinematic page heroes and scroll reveals.
- Footer deep-links into filtered shop views (`shop.html?cat=Wheels`).

### Real product photography + generative deck art
- The **New Arrivals** row uses real skateboard photography (Pexels CDN, resized + lazy-loaded).
- Eight signature deck graphics (Red Wolf, Green Octopus, Mixed Paints, Cartoon Dog, Street Rebel, Skull Rider, Urban Chaos, Classic Baker) plus a `Minimal / Solid Clean` motif are **drawn procedurally on `<canvas>`** — used for cart thumbnails and as the 3D deck texture, so nothing ever renders as a broken image.

### 🎨 Interactive 3D skateboard customizer (`index.html#showcase`)
- Real-time **colour changing**: 9 curated deck colours + any custom hex picker.
- Graphic selector, 7 wheel colours + custom wheel picker + “Match Hubs”.
- 4 truck finishes and 5 griptape options (including Clear Maple).
- Parametric curved popsicle deck with concave + kicktails, 7-ply maple edge, gritty top grip, rounded lathe wheels, hubs, bushings and bolts.
- Drag to rotate, inertia, double-click / button kickflip, camera presets (3/4 · Graphic · Grip · Side), scroll-linked rotation, studio lighting + shadows, mobile performance scaling and a 2D-canvas fallback if WebGL/Three.js is unavailable.
- **Add Custom Setup ($219)** saves the exact configuration (with a rendered thumbnail) into the cart and `localStorage`.

### E-commerce frontend
- Add / remove / quantity steppers, live subtotal, shipping threshold and total.
- Wishlist drawer + heart toggles.
- Quick View modal with sizes and deck-colour swatches.
- Full-screen search with live results and popular tags.
- Category chips + selects + sorting across 14 products.
- `localStorage` keys: `baker_cart_v2`, `baker_wish_v2`.
- Checkout is intentionally a demo notice — hook `#checkoutBtn` up to Stripe / Shopify / your API for production.

### Motion & polish
- IntersectionObserver reveals (up / left / right / scale) with staggered delays.
- rAF-throttled scroll progress bar, nav state, parallax layers and image `--py` transforms.
- Magnetic buttons, 3D product-card tilt, hero mouse parallax (auto-disabled on touch).
- Blog & review carousels with arrows, swipe and responsive per-view counts.
- `prefers-reduced-motion` respected; semantic HTML, ARIA labels, Esc-to-close overlays.

---

## 🚀 Run locally

Any static server works:

```bash
npx serve .
# or
python3 -m http.server 5173
```

Open `http://localhost:5173`.

## ☁️ Deploy

- **Vercel / Netlify:** import the repo — framework preset *Other*, no build command, output directory `/`.
- **GitHub Pages:** push to `main` and enable Pages on the repository root.

## 🔌 Going to production

1. Replace the demo checkout handler in `script.js` with Stripe Checkout / Shopify / your backend.
2. Swap Pexels URLs for licensed/local photography in the `PRODUCTS`, `BLOG`, `REVIEWS` and `INSTA` arrays.
3. Connect the newsletter and custom-design forms to your email/CRM endpoint (validation already exists).