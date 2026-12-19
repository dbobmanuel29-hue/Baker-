/* ==========================================================================
   BAKER SKATEBOARDS — script.js
   Vanilla JS. Organised into logical modules.
   ========================================================================== */

/* ---------------------------------------------------------------- helpers */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const money = n => '$' + n.toFixed(2).replace(/\.00$/, '');
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* seeded pseudo random so artwork is identical on every load */
function rng(seed) {
  let s = typeof seed === 'number' ? seed : 0;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

/* colour helpers for live skateboard customizer */
function hexToRgb(hex) {
  const clean = (hex || '#c1440e').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  const num = parseInt(full, 16) || 0;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}
function shiftHex(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  const f = v => clamp(Math.round(v + amount), 0, 255).toString(16).padStart(2, '0');
  return `#${f(r)}${f(g)}${f(b)}`;
}
function isLightHex(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (r * 0.299 + g * 0.587 + b * 0.114) > 158;
}
function rgbaStr(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/* ==========================================================================
   1. DECK ART RENDERER — procedurally drawn skateboard graphics
   ========================================================================== */
const DECK_MOTIFS = {
  redwolf:      { label: 'Red Wolf',     deck: ['#b3161f', '#6d0c13'], rim: '#8d1017' },
  greenoctopus: { label: 'Octopus',      deck: ['#0d2f22', '#061a13'], rim: '#0a241b' },
  mixedpaints:  { label: 'Mixed Paints', deck: ['#f3ece1', '#e2d5c2'], rim: '#c9b49a' },
  cartoondog:   { label: 'Cartoon Dog',  deck: ['#f6c53d', '#e0a51f'], rim: '#c98d18' },
  streetrebel:  { label: 'Street Rebel', deck: ['#2b2724', '#171412'], rim: '#3a342f' },
  skullrider:   { label: 'Skull Rider',  deck: ['#151515', '#0a0a0a'], rim: '#262626' },
  urbanchaos:   { label: 'Urban Chaos',  deck: ['#1c2c50', '#101a33'], rim: '#22345c' },
  classicbaker: { label: 'Classic Logo', deck: ['#f1e7d8', '#e6d8c3'], rim: '#c9b08c' },
  minimal:      { label: 'Solid Clean',  deck: ['#c1440e', '#8e2d07'], rim: '#8e2d07' }
};

function boardPath(ctx, cx, top, bottom, nose, waist) {
  const steps = 44;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, y = top + (bottom - top) * t;
    const w = waist + (nose - waist) * Math.pow(Math.abs(Math.cos(Math.PI * t)), 1.15);
    const x = cx + w / 2;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps, y = top + (bottom - top) * t;
    const w = waist + (nose - waist) * Math.pow(Math.abs(Math.cos(Math.PI * t)), 1.15);
    ctx.lineTo(cx - w / 2, y);
  }
  ctx.closePath();
}

/* --- motif artwork (all drawn inside the clipped deck shape) --- */
const MOTIF_ART = {
  redwolf(ctx, r, pal, rnd) {
    const g = ctx.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
    ctx.fillStyle = g; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    // rays
    ctx.save(); ctx.globalAlpha = .16; ctx.fillStyle = '#fff';
    for (let i = 0; i < 16; i++) {
      ctx.beginPath(); ctx.moveTo(r.cx, r.top + (r.bottom - r.top) * .62);
      ctx.lineTo(r.cx - 220, r.top - 40 + i * 26); ctx.lineTo(r.cx - 190, r.top - 10 + i * 26);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    const cy = r.top + (r.bottom - r.top) * .40, s = r.w * 1.05;
    // ears
    ctx.fillStyle = '#f6f1e7';
    ctx.beginPath(); ctx.moveTo(r.cx - s * .40, cy - s * .16); ctx.lineTo(r.cx - s * .26, cy - s * .62); ctx.lineTo(r.cx - s * .08, cy - s * .30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r.cx + s * .40, cy - s * .16); ctx.lineTo(r.cx + s * .26, cy - s * .62); ctx.lineTo(r.cx + s * .08, cy - s * .30); ctx.closePath(); ctx.fill();
    // head (angular mask)
    ctx.beginPath();
    ctx.moveTo(r.cx - s * .44, cy + s * .10);
    ctx.lineTo(r.cx - s * .26, cy - s * .34);
    ctx.lineTo(r.cx, cy - s * .50);
    ctx.lineTo(r.cx + s * .26, cy - s * .34);
    ctx.lineTo(r.cx + s * .44, cy + s * .10);
    ctx.lineTo(r.cx, cy + s * .78);
    ctx.closePath(); ctx.fill();
    // eyes + snout
    ctx.fillStyle = pal[1];
    ctx.beginPath(); ctx.ellipse(r.cx - s * .17, cy - s * .02, s * .10, s * .075, -.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r.cx + s * .17, cy - s * .02, s * .10, s * .075, .2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r.cx - s * .10, cy + s * .26); ctx.lineTo(r.cx + s * .10, cy + s * .26); ctx.lineTo(r.cx, cy + s * .46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6f1e7';
    for (let i = 0; i < 4; i++) ctx.fillRect(r.cx - s * .12 + i * s * .08, cy + s * .5, s * .045, s * .1);
  },
  greenoctopus(ctx, r, pal) {
    ctx.fillStyle = pal[0]; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    ctx.strokeStyle = '#7ee081'; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x0 = r.cx - r.w * .9 + i * r.w * .3, sway = (i % 2 ? 1 : -1) * r.w * .35;
      ctx.lineWidth = r.w * .16; ctx.globalAlpha = .9;
      ctx.beginPath();
      ctx.moveTo(r.cx, r.top + (r.bottom - r.top) * .18);
      ctx.bezierCurveTo(x0, r.top + (r.bottom - r.top) * .34, x0 + sway, r.top + (r.bottom - r.top) * .58, r.cx + sway * .5, r.top + (r.bottom - r.top) * .92);
      ctx.stroke();
      ctx.lineWidth = r.w * .06;
      for (let k = 1; k < 7; k++) {
        const t = k / 7, y = r.top + (r.bottom - r.top) * (.3 + t * .6);
        ctx.beginPath(); ctx.arc(lerp(x0, r.cx + sway * .5, t), y, r.w * .045, 0, 7); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4ede3';
    ctx.beginPath(); ctx.ellipse(r.cx, r.top + (r.bottom - r.top) * .17, r.w * .30, r.w * .24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = pal[1];
    ctx.beginPath(); ctx.arc(r.cx - r.w * .11, r.top + (r.bottom - r.top) * .16, r.w * .05, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(r.cx + r.w * .11, r.top + (r.bottom - r.top) * .16, r.w * .05, 0, 7); ctx.fill();
  },
  mixedpaints(ctx, r, pal, rnd) {
    ctx.fillStyle = pal[0]; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    const cols = ['#c1440e', '#2b3f8f', '#1c8f6a', '#e0a51f', '#1a1a1a', '#d94f7a'];
    for (let i = 0; i < 26; i++) {
      const t = rnd(), y = r.top + (r.bottom - r.top) * t;
      const hw = r.waist(t) * .5, x = r.cx - hw + rnd() * hw * 2;
      ctx.globalAlpha = .55 + rnd() * .45;
      ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
      ctx.beginPath();
      ctx.ellipse(x, y, r.w * (.05 + rnd() * .13), r.w * (.04 + rnd() * .10), rnd() * 3, 0, 7);
      ctx.fill();
      if (rnd() > .55) { ctx.fillRect(x - r.w * .012, y, r.w * .024, r.w * (.1 + rnd() * .25)); }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1a1a1a';
    ctx.font = `600 ${r.w * .3}px 'Bebas Neue', Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('BAKER', r.cx, r.top + (r.bottom - r.top) * .5);
  },
  cartoondog(ctx, r, pal) {
    ctx.fillStyle = pal[0]; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    const cy = r.top + (r.bottom - r.top) * .38, s = r.w * 1.15;
    ctx.fillStyle = '#1a1a1a';
    // ears
    ctx.beginPath(); ctx.ellipse(r.cx - s * .34, cy - s * .28, s * .13, s * .26, -.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r.cx + s * .34, cy - s * .28, s * .13, s * .26, .3, 0, 7); ctx.fill();
    // head
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.ellipse(r.cx, cy, s * .38, s * .40, 0, 0, 7); ctx.fill();
    ctx.lineWidth = s * .035; ctx.strokeStyle = '#1a1a1a'; ctx.stroke();
    // eyes
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(r.cx - s * .14, cy - s * .08, s * .055, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(r.cx + s * .14, cy - s * .08, s * .055, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(r.cx - s * .12, cy - s * .10, s * .02, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(r.cx + s * .16, cy - s * .10, s * .02, 0, 7); ctx.fill();
    // snout
    ctx.fillStyle = '#f3d9b6';
    ctx.beginPath(); ctx.ellipse(r.cx, cy + s * .20, s * .20, s * .16, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = s * .025; ctx.stroke();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.ellipse(r.cx, cy + s * .12, s * .055, s * .04, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(r.cx, cy + s * .22, s * .02, 0, Math.PI); ctx.fill();
    // tongue
    ctx.fillStyle = '#d94f7a';
    ctx.beginPath(); ctx.ellipse(r.cx, cy + s * .34, s * .06, s * .08, 0, 0, 7); ctx.fill();
  },
  streetrebel(ctx, r, pal, rnd) {
    ctx.fillStyle = pal[0]; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
    for (let y = r.top; y < r.bottom; y += r.w * .10) {
      ctx.beginPath(); ctx.moveTo(r.cx - r.w, y); ctx.lineTo(r.cx + r.w, y); ctx.stroke();
      const off = (Math.round(y / (r.w * .10)) % 2) * r.w * .12;
      for (let x = r.cx - r.w + off; x < r.cx + r.w; x += r.w * .24) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + r.w * .10); ctx.stroke();
      }
    }
    ctx.save();
    ctx.translate(r.cx, r.top + (r.bottom - r.top) * .42); ctx.rotate(-.16);
    ctx.font = `${r.w * .42}px 'Anton', Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c1440e'; ctx.fillText('BAKER', 4, 5);
    ctx.fillStyle = '#f4ede3'; ctx.fillText('BAKER', 0, 0);
    ctx.restore();
    ctx.fillStyle = '#e0a51f';
    for (let i = 0; i < 22; i++) {
      ctx.globalAlpha = .3 + rnd() * .7;
      ctx.beginPath(); ctx.arc(r.cx - r.w + rnd() * r.w * 2, r.top + rnd() * (r.bottom - r.top), r.w * (.01 + rnd() * .03), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  skullrider(ctx, r, pal) {
    ctx.fillStyle = pal[0]; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    const cy = r.top + (r.bottom - r.top) * .38, s = r.w * 1.2;
    ctx.strokeStyle = 'rgba(193,68,14,.6)'; ctx.lineWidth = r.w * .03;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(r.cx + Math.cos(a) * s * .5, cy + Math.sin(a) * s * .5);
      ctx.lineTo(r.cx + Math.cos(a) * s * .95, cy + Math.sin(a) * s * .95); ctx.stroke();
    }
    ctx.fillStyle = '#f2ede2';
    ctx.beginPath(); ctx.ellipse(r.cx, cy, s * .40, s * .42, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r.cx, cy + s * .34, s * .26, s * .16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#121212';
    ctx.beginPath(); ctx.ellipse(r.cx - s * .17, cy - s * .04, s * .13, s * .15, .2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r.cx + s * .17, cy - s * .04, s * .13, s * .15, -.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r.cx, cy + s * .16); ctx.lineTo(r.cx - s * .06, cy + s * .26); ctx.lineTo(r.cx + s * .06, cy + s * .26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2ede2';
    for (let i = 0; i < 5; i++) ctx.fillRect(r.cx - s * .20 + i * s * .1, cy + s * .3, s * .06, s * .12);
    ctx.fillStyle = '#121212';
    for (let i = 0; i < 5; i++) ctx.fillRect(r.cx - s * .20 + i * s * .1, cy + s * .3, s * .06, s * .02);
  },
  urbanchaos(ctx, r, pal, rnd) {
    const g = ctx.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
    ctx.fillStyle = g; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    const cols = ['#28d6c1', '#c1440e', '#f4ede3', '#6c5ce7', '#e0a51f'];
    for (let i = 0; i < 20; i++) {
      ctx.save();
      ctx.translate(r.cx - r.w + rnd() * r.w * 2, r.top + rnd() * (r.bottom - r.top));
      ctx.rotate(rnd() * 6);
      ctx.globalAlpha = .5 + rnd() * .5;
      ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
      const s = r.w * (.12 + rnd() * .3);
      if (rnd() > .5) { ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s, s); ctx.lineTo(-s, s); ctx.closePath(); ctx.fill(); }
      else ctx.fillRect(-s, -s * .3, s * 2, s * .6);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4ede3'; ctx.textAlign = 'center';
    ctx.font = `${r.w * .34}px 'Anton', Impact, sans-serif`;
    ctx.fillText('CHAOS', r.cx, r.top + (r.bottom - r.top) * .52);
  },
  classicbaker(ctx, r, pal) {
    ctx.fillStyle = pal[0]; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    const cy = r.top + (r.bottom - r.top) * .46;
    ctx.save(); ctx.globalAlpha = .5;
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = i % 2 ? '#c1440e' : '#e0a51f';
      ctx.beginPath(); ctx.moveTo(r.cx, cy);
      const a = (i / 22) * Math.PI * 2;
      ctx.lineTo(r.cx + Math.cos(a) * r.w * 1.5, cy + Math.sin(a) * r.w * 1.5);
      ctx.lineTo(r.cx + Math.cos(a + .1) * r.w * 1.5, cy + Math.sin(a + .1) * r.w * 1.5);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#16110d'; ctx.textAlign = 'center';
    ctx.font = `${r.w * .36}px 'Anton', Impact, sans-serif`;
    ctx.fillText('BAKER', r.cx + 3, cy + r.w * .12 + 3);
    ctx.fillStyle = '#c1440e';
    ctx.fillText('BAKER', r.cx, cy + r.w * .12);
    ctx.fillStyle = '#16110d';
    ctx.font = `${r.w * .13}px 'Bebas Neue', Impact, sans-serif`;
    ctx.fillText('SKATEBOARDS', r.cx, cy + r.w * .3);
    ctx.fillRect(r.cx - r.w * .3, cy + r.w * .42, r.w * .6, r.w * .035);
  },
  minimal(ctx, r, pal) {
    const g = ctx.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
    ctx.fillStyle = g; ctx.fillRect(r.cx - 300, r.top, 600, r.bottom - r.top);
    const light = isLightHex(pal[0]);
    const fg = light ? 'rgba(22,18,16,.88)' : 'rgba(244,237,227,.92)';
    const sub = light ? 'rgba(22,18,16,.38)' : 'rgba(244,237,227,.42)';
    // subtle wood grain lines
    ctx.save();
    ctx.strokeStyle = light ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.045)';
    ctx.lineWidth = 2;
    for (let x = r.cx - r.w; x < r.cx + r.w; x += 14) {
      ctx.beginPath(); ctx.moveTo(x, r.top); ctx.lineTo(x + Math.sin(x * .04) * 8, r.bottom); ctx.stroke();
    }
    ctx.restore();
    // geometric racing stripe
    ctx.fillStyle = sub;
    ctx.fillRect(r.cx - r.w * .025, r.top, r.w * .05, r.bottom - r.top);
    ctx.fillRect(r.cx - r.w * .55, r.top + (r.bottom - r.top) * .45, r.w * 1.1, r.w * .018);
    ctx.fillRect(r.cx - r.w * .55, r.top + (r.bottom - r.top) * .55, r.w * 1.1, r.w * .018);
    // clean centre stamp
    const cy = r.top + (r.bottom - r.top) * .50;
    ctx.fillStyle = pal[0];
    ctx.fillRect(r.cx - r.w * .42, cy - r.w * .14, r.w * .84, r.w * .28);
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${r.w * .32}px 'Anton', Impact, sans-serif`;
    ctx.fillText('BAKER', r.cx, cy);
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${r.w * .095}px 'Bebas Neue', Impact, sans-serif`;
    ctx.fillStyle = sub;
    ctx.fillText('EST. 2008 · 7-PLY MAPLE', r.cx, r.top + (r.bottom - r.top) * .27);
    ctx.fillText('CUSTOM SERIES · 8.25"', r.cx, r.top + (r.bottom - r.top) * .73);
  }
};

function resolvePalette(motifKey, opts = {}) {
  const base = DECK_MOTIFS[motifKey] || DECK_MOTIFS.classicbaker;
  if (opts.deckColor) {
    const light = isLightHex(opts.deckColor);
    const second = shiftHex(opts.deckColor, light ? -28 : -44);
    const rim = shiftHex(opts.deckColor, -24);
    return { deck: [opts.deckColor, second], rim };
  }
  return base;
}

/* full-bleed artwork used as the Three.js deck texture (no hardware drawn) */
function drawDeckArtOnly(ctx, W, H, motifKey, opts = {}) {
  const pal = resolvePalette(motifKey, opts);
  const r = { cx: W / 2, top: 0, bottom: H, w: W * .84, waist: () => W * .84 };
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, pal.deck[0]); g.addColorStop(1, pal.deck[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save();
  (MOTIF_ART[motifKey] || MOTIF_ART.minimal)(ctx, r, pal.deck, rng(7));
  ctx.restore();
  // subtle maple grain sheen
  const shg = ctx.createLinearGradient(0, 0, W, 0);
  shg.addColorStop(0, 'rgba(255,255,255,.14)'); shg.addColorStop(.42, 'rgba(255,255,255,0)');
  shg.addColorStop(.78, 'rgba(0,0,0,.09)'); shg.addColorStop(1, 'rgba(0,0,0,.18)');
  ctx.fillStyle = shg; ctx.fillRect(0, 0, W, H);
}

/**
 * Draws a complete vertical skateboard (deck graphic + trucks + wheels)
 */
function drawCompleteBoard(cv, motifKey, opts = {}) {
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  const pal = resolvePalette(motifKey, opts);
  const wheelCol = opts.wheelColor || '#f2ead9';
  const hubCol = opts.hubColor || '#c1440e';
  const truckBase = opts.truckColor || '#b8b4ae';
  const artOnly = !!opts.artOnly;
  ctx.clearRect(0, 0, W, H);
  if (artOnly) return drawDeckArtOnly(ctx, W, H, motifKey, opts);

  const top = H * .045, bottom = H * .915;
  const nose = W * .50, waist = W * .40, cx = W / 2;
  const hw = t => (waist + (nose - waist) * Math.pow(Math.abs(Math.cos(Math.PI * t)), 1.15)) / 2;

  // ground shadow
  const sg = ctx.createRadialGradient(cx, bottom + H * .02, 0, cx, bottom + H * .02, W * .45);
  sg.addColorStop(0, 'rgba(22,18,16,.30)'); sg.addColorStop(1, 'rgba(22,18,16,0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.ellipse(cx, bottom + H * .02, W * .42, H * .035, 0, 0, 7); ctx.fill();

  // wheels behind deck
  const wheelR = W * .072;
  [.20, .80].forEach(t => {
    const y = top + (bottom - top) * t, spread = hw(t) + wheelR * .55;
    [[-1], [1]].forEach(([s]) => {
      const x = cx + s * spread;
      ctx.fillStyle = wheelCol;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - wheelR, y - wheelR * .95, wheelR * 2, wheelR * 1.9, wheelR * .45) : ctx.rect(x - wheelR, y - wheelR * .95, wheelR * 2, wheelR * 1.9);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = Math.max(1, W * .005); ctx.stroke();
      ctx.fillStyle = hubCol;
      ctx.beginPath(); ctx.arc(x, y, wheelR * .38, 0, 7); ctx.fill();
    });
  });

  // deck
  boardPath(ctx, cx, top, bottom, nose, waist);
  ctx.save();
  ctx.shadowColor = 'rgba(22,18,16,.18)'; ctx.shadowBlur = W * .06; ctx.shadowOffsetY = W * .03;
  const dg = ctx.createLinearGradient(0, top, 0, bottom);
  dg.addColorStop(0, pal.deck[0]); dg.addColorStop(1, pal.deck[1]);
  ctx.fillStyle = dg; ctx.fill();
  ctx.restore();

  // artwork clipped to deck
  ctx.save();
  boardPath(ctx, cx, top, bottom, nose, waist);
  ctx.clip();
  (MOTIF_ART[motifKey] || MOTIF_ART.minimal)(ctx, { cx, top, bottom, w: waist * 2, waist: hw }, pal.deck, rng(42));
  // subtle sheen
  const shg = ctx.createLinearGradient(cx - W / 2, 0, cx + W / 2, 0);
  shg.addColorStop(0, 'rgba(255,255,255,.14)'); shg.addColorStop(.45, 'rgba(255,255,255,0)');
  shg.addColorStop(.75, 'rgba(0,0,0,.10)'); shg.addColorStop(1, 'rgba(0,0,0,.18)');
  ctx.fillStyle = shg; ctx.fillRect(cx - W, top, W * 2, bottom - top);
  ctx.restore();

  // deck rim (wood edge)
  boardPath(ctx, cx, top, bottom, nose, waist);
  ctx.lineWidth = W * .022; ctx.strokeStyle = pal.rim; ctx.stroke();
  ctx.lineWidth = W * .008; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke();

  // trucks in front
  const truckLight = shiftHex(truckBase, 38);
  const truckDark = shiftHex(truckBase, -52);
  [.20, .80].forEach(t => {
    const y = top + (bottom - top) * t, spread = hw(t);
    const hangerW = spread * 1.5, hangerH = W * .055;
    const g = ctx.createLinearGradient(0, y - hangerH, 0, y + hangerH);
    g.addColorStop(0, truckLight); g.addColorStop(.5, truckBase); g.addColorStop(1, truckDark);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - hangerW / 2, y - hangerH / 2, hangerW, hangerH, hangerH / 2) : ctx.rect(cx - hangerW / 2, y - hangerH / 2, hangerW, hangerH);
    ctx.fill();
    ctx.fillStyle = truckLight;
    ctx.beginPath(); ctx.arc(cx, y, W * .035, 0, 7); ctx.fill();
  });

  // brand mark near tail
  ctx.fillStyle = isLightHex(pal.deck[1]) ? 'rgba(22,18,16,.7)' : 'rgba(255,255,255,.78)';
  ctx.font = `${W * .075}px 'Bebas Neue', Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('BAKER', cx, bottom - W * .10);
}

/* paint every canvas that declares a deck motif */
function paintDeckCanvases(scope = document) {
  $$('canvas[data-deck]', scope).forEach(cv => {
    if (cv.dataset.painted) return;
    drawCompleteBoard(cv, cv.dataset.deck);
    cv.dataset.painted = '1';
  });
}

/* ==========================================================================
   2. DATA
   ========================================================================== */
const P = 'https://images.pexels.com/photos/';
const px = (id, w, h) => `${P}${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

const PRODUCTS = [
  { id: 'red-wolf',    name: 'Red Wolf Design',   price: 199, cat: 'Complete',    rating: 4.9, reviews: 214, tag: 'Bestseller',  motif: 'redwolf',      size: '8.25"', photo: px(4929028, 700, 940) },
  { id: 'green-octo',  name: 'Green Octopus',     price: 199, cat: 'Complete',    rating: 4.8, reviews: 168, tag: 'New Arrival', motif: 'greenoctopus', size: '8.0"',  photo: px(12539533, 700, 940) },
  { id: 'mixed-paints',name: 'Mixed Paints',      price: 199, cat: 'Complete',    rating: 4.7, reviews: 143, tag: 'Bestseller',  motif: 'mixedpaints',  size: '8.5"',  photo: px(5157221, 700, 940) },
  { id: 'cartoon-dog', name: 'Cartoon Dog',       price: 199, cat: 'Complete',    rating: 4.9, reviews: 191, tag: 'New Arrival', motif: 'cartoondog',   size: '8.25"', photo: px(4734823, 700, 940) },
  { id: 'street-rebel',name: 'Street Rebel',      price: 179, cat: 'Deck',        rating: 4.6, reviews: 122, tag: '',            motif: 'streetrebel',  size: '8.0"',  photo: px(6968675, 700, 940) },
  { id: 'skull-rider', name: 'Skull Rider',       price: 189, cat: 'Deck',        rating: 4.8, reviews: 205, tag: 'Bestseller',  motif: 'skullrider',   size: '8.5"',  photo: px(17991170, 700, 940) },
  { id: 'urban-chaos', name: 'Urban Chaos',       price: 209, cat: 'Complete',    rating: 4.9, reviews: 88,  tag: 'New Arrival', motif: 'urbanchaos',   size: '8.25"', photo: px(12612339, 700, 940) },
  { id: 'classic-baker',name: 'Classic Baker',    price: 199, cat: 'Deck',        rating: 5.0, reviews: 342, tag: 'Bestseller',  motif: 'classicbaker', size: '8.25"', photo: px(38560647, 700, 940) },
  { id: 'pro-wheels',  name: 'Baker Pro Wheels 54mm', price: 39, cat: 'Wheels',   rating: 4.7, reviews: 96,  tag: '',            photo: px(7936459, 900, 1200) },
  { id: 'hollow-trucks',name: 'Forged Hollow Trucks', price: 69, cat: 'Trucks',   rating: 4.8, reviews: 74,  tag: 'New Arrival', photo: px(13694031, 900, 1200) },
  { id: 'abec-bearings',name: 'Swiss ABEC 7 Bearings', price: 29, cat: 'Bearings', rating: 4.6, reviews: 61,  tag: '',            photo: px(3371219, 900, 1200) },
  { id: 'crew-hoodie', name: 'Heavyweight Crew Hoodie', price: 89, cat: 'Apparel', rating: 4.9, reviews: 130, tag: 'Bestseller', photo: px(7644910, 900, 1200) },
  { id: 'grip-tool',   name: 'Grip & Tool Kit',   price: 24,  cat: 'Accessories', rating: 4.5, reviews: 48,  tag: '',            photo: px(10197241, 900, 1200) },
  { id: 'sunset-cruiser',name: 'Sunset Cruiser',  price: 249, cat: 'Complete',    rating: 4.8, reviews: 112, tag: 'New Arrival', photo: px(38560647, 900, 1200) }
];

const DESCRIPTIONS = {
  Complete: 'Fully assembled Baker complete: 7-ply Canadian maple deck, forged hollow trucks, 99A urethane wheels and Swiss bearings — gripped, tuned and ready to ride out of the box.',
  Deck: 'Cold-pressed 7-ply Canadian maple with medium 19 mm concave and a hand-pulled artist graphic. Screen printed with water-based inks so the art fades with you, not before you.',
  Wheels: 'Pour-moulded urethane with a hard 99A durometer and a centreset core. Fast, flat-spot resistant and built for ledges, banks and park transitions.',
  Trucks: 'Forged hollow kingpin trucks with precision-ground axles and a 4-way washer bushing seat. Light, responsive, and guaranteed for life against bending.',
  Bearings: 'Swiss steel races, nylon ball retainers and a single-labyrinth shield. Pre-lubed, skatable straight from the packet.',
  Apparel: 'Heavyweight 340 gsm loopback cotton, boxy street fit, embroidered Baker wordmark. Prewashed so the fit stays the fit.',
  Accessories: 'Everything that keeps a setup alive: metric hardware, a T-tool, spare bushings and a sheet of 80g griptape.'
};

const BLOG = [
  { t: 'Best Skateboard Decks of 2026 — Ultimate Gear List', d: '18.01.2026', cat: 'Gear', img: px(12612339, 900, 620), e: 'We pressed, popped and snapped 34 decks so you do not have to. Here is what survived.' },
  { t: "Beginner's Guide to Skateboarding", d: '04.02.2026', cat: 'Guide', img: px(5159247, 900, 620), e: 'Stance, first pushes and how to fall properly. Everything we wish someone told us.' },
  { t: 'Pros and Cons of Different Skateboard Wheels', d: '21.02.2026', cat: 'Hardware', img: px(5232897, 900, 620), e: 'Durometer, diameter, contact patch — the three numbers that change how your board feels.' },
  { t: 'How to Maintain Your Skateboard', d: '09.03.2026', cat: 'Care', img: px(4889167, 900, 620), e: 'Clean bearings, tighten kingpins, rotate wheels. Five minutes that add months of life.' },
  { t: 'Inside the Lisbon Workshop', d: '27.03.2026', cat: 'Studio', img: px(4888922, 900, 620), e: 'From veneer to completed deck in eleven pairs of hands. A photo essay.' },
  { t: 'Why Street Skating Shapes Our Graphics', d: '12.04.2026', cat: 'Culture', img: px(19533239, 900, 620), e: 'Every graphic in the 2026 line started as a photograph of a spot we actually skated.' }
];

const REVIEWS = [
  { n: 'Marcus Oyelaran', c: 'London, UK', r: 5, img: px(6102841, 200, 200), q: 'The Red Wolf deck has taken six months of ledge abuse and still has pop. The graphic has not cracked once. Best board I have owned.' },
  { n: 'Sofia Marchetti', c: 'Milan, IT', r: 5, img: px(6497112, 200, 200), q: 'Ordered the Mixed Paints complete and it arrived ready to ride. The concave is exactly as described and the finish is genuinely beautiful.' },
  { n: 'Nina Duarte', c: 'Lisbon, PT', r: 5, img: px(11701102, 200, 200), q: 'The custom studio turned my sketch into a real deck in three weeks. The digital proof process felt like working with a real design studio.' },
  { n: 'Dev Patel', c: 'Toronto, CA', r: 4, img: px(14950779, 200, 200), q: 'Forged hollow trucks are unbelievably light. Shipping to Canada took four days. Only wish there were more colourways in stock.' },
  { n: 'Ella Brandt', c: 'Berlin, DE', r: 5, img: px(34930167, 200, 200), q: 'Bought the hoodie after the deck and the quality is the same story — heavyweight, honest, no plastic feel. Instant favourite.' },
  { n: 'Jonah Reyes', c: 'Los Angeles, US', r: 5, img: px(4681885, 200, 200), q: 'Skull Rider is my third Baker. They hold up to park sessions far better than boards twice the price. The team riders are legit too.' }
];

const INSTA = [
  px(31008248, 700, 700), px(29410815, 700, 700), px(7644910, 700, 700),
  px(4734806, 700, 700), px(17991170, 700, 700), px(28042700, 700, 700)
];

/* ==========================================================================
   3. STATE — cart & wishlist (localStorage)
   ========================================================================== */
const STORE = {
  cart: JSON.parse(localStorage.getItem('baker_cart_v2') || '[]'),
  wish: JSON.parse(localStorage.getItem('baker_wish_v2') || '[]'),
  save() {
    localStorage.setItem('baker_cart_v2', JSON.stringify(this.cart));
    localStorage.setItem('baker_wish_v2', JSON.stringify(this.wish));
  }
};
const findProduct = id => PRODUCTS.find(p => p.id === id);

/* ==========================================================================
   4. UI TEMPLATES
   ========================================================================== */
function starHTML(rating, withCount) {
  let s = '<span class="stars">';
  for (let i = 1; i <= 5; i++) {
    const on = i <= Math.round(rating);
    s += `<svg viewBox="0 0 24 24" style="${on ? '' : 'opacity:.22'}"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9L12 2.6z"/></svg>`;
  }
  if (withCount) s += `<i>${rating.toFixed(1)} (${withCount})</i>`;
  return s + '</span>';
}

function productVisual(p, cls = '') {
  if (p.photo && !p.customOpts) {
    return `<img class="${cls}" src="${p.photo}" alt="${p.name}" loading="lazy" />`;
  }
  if (p.motif) {
    const optsAttr = p.customOpts ? ` data-opts='${JSON.stringify(p.customOpts)}'` : '';
    return `<canvas class="${cls}" width="300" height="540" data-motif="${p.motif}"${optsAttr} aria-hidden="true"></canvas>`;
  }
  return `<img class="${cls}" src="${p.photo}" alt="${p.name}" loading="lazy" />`;
}

function cardHTML(p, i) {
  const tag = p.tag ? `<span class="product-card__tag ${p.tag === 'Bestseller' ? '' : 'product-card__tag--sale'}">${p.tag}</span>` : '';
  return `
  <article class="product-card" data-id="${p.id}" data-reveal="right" data-delay="${(i % 4) * 90}">
    <div class="product-card__media">
      ${tag}
      <button class="product-card__wish ${STORE.wish.includes(p.id) ? 'is-on' : ''}" data-wish="${p.id}" aria-label="Save ${p.name} to wishlist">
        <svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7 3c0 4.8-7 9.4-7 9.4Z"/></svg>
      </button>
      ${productVisual(p)}
      <button class="product-card__quick" data-quick="${p.id}">Quick View</button>
    </div>
    <div class="product-card__body">
      <span class="product-card__cat">${p.cat}</span>
      <h3 class="product-card__name">${p.name}</h3>
      <div class="product-card__meta">
        <span class="product-card__price">${money(p.price)}</span>
        ${starHTML(p.rating, false)}
      </div>
      <button class="product-card__cta" data-add="${p.id}">Add to Cart</button>
    </div>
  </article>`;
}

/* ==========================================================================
   5. PRODUCT GRID + FILTERS
   ========================================================================== */
const grid = $('#productGrid');
let activeCat = 'all', sortMode = 'featured', showAll = false;

function visibleProducts() {
  let list = PRODUCTS.filter(p => activeCat === 'all' || p.cat === activeCat);
  const sorters = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    new: (a, b) => (b.tag === 'New Arrival') - (a.tag === 'New Arrival'),
    featured: (a, b) => b.rating * 10 + b.reviews / 100 - (a.rating * 10 + a.reviews / 100)
  };
  return list.sort(sorters[sortMode]);
}

function renderProducts() {
  const list = visibleProducts();
  const shown = showAll ? list : list.slice(0, 8);
  grid.innerHTML = shown.map(cardHTML).join('');
  $('#emptyState').hidden = list.length > 0;
  paintProductCanvases();
  bindCardTilt();
  observeReveals(grid);
  const lbl = $('#viewAllLabel'); if (lbl) lbl.textContent = showAll ? 'Show Fewer' : 'View All Products';
}

function paintProductCanvases() {
  $$('canvas[data-motif]', grid).forEach(cv => drawCompleteBoard(cv, cv.dataset.motif));
}

function initShopControls() {
  const va = $('#viewAllBtn');
  if (va) va.addEventListener('click', () => { showAll = !showAll; renderProducts(); });
  const cf = $('#categoryFilter');
  if (cf) cf.addEventListener('change', e => { activeCat = e.target.value; syncChips(); renderProducts(); });
  const ss = $('#sortSelect');
  if (ss) ss.addEventListener('change', e => { sortMode = e.target.value; renderProducts(); });
  $$('#quickChips .chip').forEach(ch => ch.addEventListener('click', () => {
    activeCat = ch.dataset.chip; syncChips(); renderProducts();
  }));
  $$('[data-filter-link]').forEach(a => a.addEventListener('click', () => {
    activeCat = a.dataset.filterLink; syncChips(); renderProducts();
  }));
}
function syncChips() {
  $$('#quickChips .chip').forEach(c => c.classList.toggle('is-active', c.dataset.chip === activeCat));
  const cf = $('#categoryFilter'); if (cf) cf.value = activeCat;
}

/* ==========================================================================
   6. CART
   ========================================================================== */
const cartDrawer = $('#cartDrawer'), wishDrawer = $('#wishDrawer');

function cartQty() { return STORE.cart.reduce((s, i) => s + i.qty, 0); }
function cartSub() { return STORE.cart.reduce((s, i) => s + i.qty * i.price, 0); }

function addToCart(id, qty = 1, size = null) {
  const p = findProduct(id); if (!p) return;
  const key = size || p.size || 'one';
  const line = STORE.cart.find(i => i.id === id && i.size === key && !i.customOpts);
  if (line) line.qty += qty;
  else STORE.cart.push({ id, name: p.name, price: p.price, cat: p.cat, motif: p.motif, photo: p.photo, qty, size: key });
  STORE.save(); renderCart(); toast(`${p.name} added to your bag`);
  bumpBadge($('#cartCount'), cartQty());
}
function addCustomBoardToCart(cfg) {
  const motifInfo = DECK_MOTIFS[cfg.motif] || DECK_MOTIFS.redwolf;
  const id = `custom-${cfg.motif}-${cfg.deckColor}-${cfg.wheelColor}-${cfg.truckId}-${cfg.gripId}`;
  const label = `8.25" · ${cfg.deckName} / ${cfg.wheelName}`;
  const customOpts = {
    deckColor: cfg.deckColor,
    wheelColor: cfg.wheelColor,
    hubColor: cfg.hubColor,
    truckColor: cfg.truckHex,
    gripColor: cfg.gripHex
  };
  const line = STORE.cart.find(i => i.id === id);
  if (line) line.qty += 1;
  else STORE.cart.push({
    id, name: `Custom ${motifInfo.label} Setup`, price: 219, cat: 'Custom Complete',
    motif: cfg.motif, qty: 1, size: label, customOpts
  });
  STORE.save(); renderCart();
  toast(`Custom ${cfg.deckName} board added to your bag ✦`);
  bumpBadge($('#cartCount'), cartQty());
  openOverlay(cartDrawer);
}
function removeFromCart(idx) { STORE.cart.splice(idx, 1); STORE.save(); renderCart(); }
function changeQty(idx, d) {
  STORE.cart[idx].qty += d;
  if (STORE.cart[idx].qty < 1) removeFromCart(idx);
  else { STORE.save(); renderCart(); }
}

function renderCart() {
  const wrap = $('#cartItems');
  wrap.innerHTML = STORE.cart.map((i, idx) => `
    <div class="cart-item">
      <div class="cart-item__thumb">${productVisual(i)}</div>
      <div>
        <div class="cart-item__name">${i.name}</div>
        <div class="cart-item__cat">${i.cat} · ${i.size}</div>
        <div class="cart-item__price">${money(i.price)}</div>
        <div class="qty">
          <button data-qty="${idx}" data-d="-1" aria-label="Decrease">−</button>
          <span>${i.qty}</span>
          <button data-qty="${idx}" data-d="1" aria-label="Increase">+</button>
        </div>
      </div>
      <button class="cart-item__remove" data-remove="${idx}">Remove</button>
    </div>`).join('');
  $$('canvas[data-motif]', wrap).forEach(cv => {
    const opts = cv.dataset.opts ? JSON.parse(cv.dataset.opts) : {};
    drawCompleteBoard(cv, cv.dataset.motif, opts);
  });
  $$('.cart-item__thumb img', wrap).forEach(img => { if (img.dataset.done) return; img.dataset.done = 1; });

  const sub = cartSub(), free = sub >= 150;
  $('#cartSubtotal').textContent = money(sub);
  $('#cartShipping').textContent = sub === 0 ? '—' : (free ? 'Free' : money(12));
  $('#cartTotal').textContent = money(sub === 0 ? 0 : sub + (free ? 0 : 12));
  $('#cartEmpty').classList.toggle('is-on', STORE.cart.length === 0);
  $('#cartCountLabel').textContent = `(${cartQty()})`;
  $('#cartCount').textContent = cartQty();
  $('#cartCount').classList.toggle('is-on', cartQty() > 0);
}
function bumpBadge(el, n) {
  el.textContent = n; el.classList.toggle('is-on', n > 0);
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
}

$('#cartItems').addEventListener('click', e => {
  const q = e.target.closest('[data-qty]'), r = e.target.closest('[data-remove]');
  if (q) changeQty(+q.dataset.qty, +q.dataset.d);
  if (r) removeFromCart(+r.dataset.remove);
});
$('#checkoutBtn').addEventListener('click', () =>
  toast(STORE.cart.length ? 'Demo store — checkout connects to a payment gateway in production.' : 'Your bag is empty.'));

/* wishlist */
function toggleWish(id) {
  const i = STORE.wish.indexOf(id);
  if (i > -1) { STORE.wish.splice(i, 1); toast('Removed from wishlist'); }
  else { STORE.wish.push(id); toast('Saved to wishlist ♥'); }
  STORE.save(); renderWish();
  $$(`[data-wish="${id}"]`).forEach(b => b.classList.toggle('is-on', STORE.wish.includes(id)));
  bumpBadge($('#wishlistCount'), STORE.wish.length);
}
function renderWish() {
  const wrap = $('#wishItems');
  wrap.innerHTML = STORE.wish.map(id => {
    const p = findProduct(id); if (!p) return '';
    return `<div class="cart-item">
      <div class="cart-item__thumb">${productVisual(p)}</div>
      <div><div class="cart-item__name">${p.name}</div>
        <div class="cart-item__cat">${p.cat}</div>
        <div class="cart-item__price">${money(p.price)}</div>
        <button class="btn btn--outline btn--sm" data-add="${p.id}" style="margin-top:8px">Add to cart</button></div>
      <button class="cart-item__remove" data-unwish="${p.id}">Remove</button></div>`;
  }).join('');
  $$('canvas[data-motif]', wrap).forEach(cv => drawCompleteBoard(cv, cv.dataset.motif));
  $('#wishEmpty').classList.toggle('is-on', STORE.wish.length === 0);
  $('#wishCountLabel').textContent = `(${STORE.wish.length})`;
  $('#wishlistCount').textContent = STORE.wish.length;
  $('#wishlistCount').classList.toggle('is-on', STORE.wish.length > 0);
}

/* global click delegation */
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) { addToCart(add.dataset.add); return; }
  const w = e.target.closest('[data-wish]');
  if (w) { toggleWish(w.dataset.wish); return; }
  const uw = e.target.closest('[data-unwish]');
  if (uw) { toggleWish(uw.dataset.unwish); return; }
  const qv = e.target.closest('[data-quick]');
  if (qv) { openQuickView(qv.dataset.quick); return; }
});

/* ==========================================================================
   7. QUICK VIEW
   ========================================================================== */
const quickView = $('#quickView'), quickModal = $('#quickViewModal');
let qvState = { size: null, qty: 1, deckColor: null, deckColorName: null, motif: null };

function openQuickView(id) {
  const p = findProduct(id); if (!p) return;
  const sizes = p.cat === 'Apparel' ? ['S', 'M', 'L', 'XL'] : ['7.75"', '8.0"', '8.25"', '8.5"'];
  const defaultHex = p.motif && DECK_MOTIFS[p.motif] ? DECK_MOTIFS[p.motif].deck[0] : null;
  qvState = { size: p.size && sizes.includes(p.size) ? p.size : sizes[1], qty: 1, deckColor: null, deckColorName: null, motif: p.motif || null };
  const colorPickerHTML = (p.motif && !p.photo) ? `
        <div class="field"><label>Deck Colour — <span id="qvColorName">Original</span></label>
          <div class="qv__swatches">
            <button type="button" class="qv-swatch is-active" data-qv-color="" data-cname="Original" style="background:${defaultHex}" aria-label="Original colour" title="Original"></button>
            ${DECK_COLORS.slice(0, 7).map(c => `<button type="button" class="qv-swatch" data-qv-color="${c.hex}" data-cname="${c.name}" style="background:${c.hex}" aria-label="${c.name}" title="${c.name}"></button>`).join('')}
            <label class="qv-swatch qv-swatch--picker" title="Custom hex colour">
              <input type="color" id="qvCustomColor" value="${defaultHex}" aria-label="Pick custom deck colour" />+
            </label>
          </div>
        </div>` : '';
  quickModal.innerHTML = `
    <button class="icon-btn modal__close" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="qv">
      <div class="qv__media">${productVisual(p)}<span class="product-card__tag ${p.tag === 'Bestseller' ? '' : 'product-card__tag--sale'}" style="top:14px;left:14px">${p.tag || p.cat}</span></div>
      <div class="qv__body">
        <span class="product-card__cat">${p.cat} · ${p.size || 'One size'}</span>
        <h3 class="h3">${p.name}</h3>
        <div class="qv__rating">${starHTML(p.rating, true)}</div>
        <div class="qv__price">${money(p.price)}</div>
        <p class="qv__desc">${DESCRIPTIONS[p.cat] || DESCRIPTIONS.Complete}</p>
        ${colorPickerHTML}
        <div class="field"><label>Size / variation</label>
          <div class="qv__sizes">${sizes.map(s => `<button class="chip ${s === qvState.size ? 'is-active' : ''}" data-size="${s}">${s}</button>`).join('')}</div>
        </div>
        <div class="qv__row">
          <div class="qty" style="margin:0">
            <button data-qvqty="-1" aria-label="Decrease">−</button><span id="qvQty">1</span><button data-qvqty="1" aria-label="Increase">+</button>
          </div>
          <button class="btn btn--primary magnetic" data-magnetic data-qvadd="${p.id}">Add to Cart
            <svg class="arrow" viewBox="0 0 24 24"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg></button>
        </div>
        <p class="qv__note">Free shipping over $150 · 30-day returns · Lifetime delamination warranty</p>
      </div>
    </div>`;
  paintCanvasesIn(quickModal);
  const customCol = $('#qvCustomColor', quickModal);
  if (customCol) {
    customCol.addEventListener('input', e => {
      qvState.deckColor = e.target.value;
      qvState.deckColorName = e.target.value.toUpperCase();
      $('#qvColorName', quickModal).textContent = qvState.deckColorName;
      $$('[data-qv-color]', quickModal).forEach(b => b.classList.remove('is-active'));
      const cv = $('canvas[data-motif]', quickModal);
      if (cv) drawCompleteBoard(cv, cv.dataset.motif, { deckColor: qvState.deckColor });
    });
  }
  bindMagnetics(quickModal);
  openOverlay(quickView);
}
quickModal.addEventListener('click', e => {
  const sw = e.target.closest('[data-qv-color]');
  if (sw) {
    qvState.deckColor = sw.dataset.qvColor || null;
    qvState.deckColorName = sw.dataset.cname;
    $('#qvColorName', quickModal).textContent = qvState.deckColorName;
    $$('[data-qv-color]', quickModal).forEach(b => b.classList.toggle('is-active', b === sw));
    const cv = $('canvas[data-motif]', quickModal);
    if (cv) drawCompleteBoard(cv, cv.dataset.motif, qvState.deckColor ? { deckColor: qvState.deckColor } : {});
  }
  const s = e.target.closest('[data-size]');
  if (s) { qvState.size = s.dataset.size; $$('[data-size]', quickModal).forEach(b => b.classList.toggle('is-active', b === s)); }
  const q = e.target.closest('[data-qvqty]');
  if (q) {
    qvState.qty = clamp(qvState.qty + +q.dataset.qvqty, 1, 20);
    $('#qvQty').textContent = qvState.qty;
  }
  const a = e.target.closest('[data-qvadd]');
  if (a) {
    const p = findProduct(a.dataset.qvadd);
    if (p && qvState.deckColor) {
      const sizeLabel = `${qvState.size} · ${qvState.deckColorName}`;
      const id = `${p.id}-${qvState.deckColor}`;
      const line = STORE.cart.find(i => i.id === id && i.size === sizeLabel);
      if (line) line.qty += qvState.qty;
      else STORE.cart.push({ id, name: p.name, price: p.price, cat: p.cat, motif: p.motif, qty: qvState.qty, size: sizeLabel, customOpts: { deckColor: qvState.deckColor } });
      STORE.save(); renderCart(); toast(`${p.name} (${qvState.deckColorName}) added to your bag`);
      bumpBadge($('#cartCount'), cartQty());
    } else {
      addToCart(a.dataset.qvadd, qvState.qty, qvState.size);
    }
    closeOverlay(quickView);
  }
});

/* ==========================================================================
   8. OVERLAYS / DRAWERS / MODALS
   ========================================================================== */
const scrim = document.createElement('div');
scrim.className = 'scrim'; document.body.appendChild(scrim);
let openStack = [];

function openOverlay(el) {
  el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
  scrim.classList.add('is-on'); document.body.classList.add('no-scroll');
  openStack.push(el);
}
function closeOverlay(el) {
  if (!el) return;
  el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true');
  openStack = openStack.filter(o => o !== el);
  if (!openStack.length) { scrim.classList.remove('is-on'); document.body.classList.remove('no-scroll'); }
}
scrim.addEventListener('click', () => [...openStack].forEach(closeOverlay));
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeOverlay(e.target.closest('.overlay, .drawer')); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') [...openStack].forEach(closeOverlay); });

$('#cartOpen').addEventListener('click', () => openOverlay(cartDrawer));
$('#wishlistOpen').addEventListener('click', () => openOverlay(wishDrawer));
const designOpenBtn = $('#designOpen');
if (designOpenBtn) designOpenBtn.addEventListener('click', () => openOverlay($('#designModal')));
document.addEventListener('click', e => { const dBtn = e.target.closest('[data-open-design]'); if (dBtn) openOverlay($('#designModal')); });
$$('[data-open="storyModal"]').forEach(b => b.addEventListener('click', () => openOverlay($('#storyModal'))));

/* search */
const searchOverlay = $('#searchOverlay'), searchInput = $('#searchInput'), searchResults = $('#searchResults');
$('#searchOpen').addEventListener('click', () => {
  openOverlay(searchOverlay); setTimeout(() => searchInput.focus(), 300); renderSearch('');
});
searchInput.addEventListener('input', e => renderSearch(e.target.value));
$$('[data-search-chip]').forEach(c => c.addEventListener('click', () => {
  searchInput.value = c.dataset.searchChip; renderSearch(c.dataset.searchChip);
}));
function renderSearch(q) {
  const term = q.trim().toLowerCase();
  const list = term ? PRODUCTS.filter(p =>
    (p.name + ' ' + p.cat).toLowerCase().includes(term)) : PRODUCTS.slice(0, 5);
  searchResults.innerHTML = list.length ? list.map(p => `
    <div class="search-result" data-search-go="${p.id}">
      <div class="search-result__thumb">${productVisual(p)}</div>
      <div><h4>${p.name}</h4><p>${p.cat}</p></div><b>${money(p.price)}</b>
    </div>`).join('') : `<p class="no-result">No products found for “${q}”. Try “deck”, “wheels” or “hoodie”.</p>`;
  paintCanvasesIn(searchResults);
}
searchResults.addEventListener('click', e => {
  const go = e.target.closest('[data-search-go]');
  if (go) { closeOverlay(searchOverlay); openQuickView(go.dataset.searchGo); }
});

/* mobile menu */
const mobileMenu = $('#mobileMenu'), burger = $('#burger');
function toggleMenu(force) {
  const open = force !== undefined ? force : !mobileMenu.classList.contains('is-open');
  mobileMenu.classList.toggle('is-open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  burger.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('no-scroll', open);
}
burger.addEventListener('click', () => toggleMenu());
$('#mobileClose').addEventListener('click', () => toggleMenu(false));
$$('.m-link', mobileMenu).forEach(l => l.addEventListener('click', () => toggleMenu(false)));

/* ==========================================================================
   9. TOAST
   ========================================================================== */
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('is-on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('is-on'), 2600);
}

/* ==========================================================================
   10. SCROLL: reveal, parallax, nav, progress
   ========================================================================== */
let revealObserver;
function observeReveals(scope = document) {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('in-view');
          revealObserver.unobserve(en.target);
        } else if (!reduceMotion) {
          // allow re-animation when scrolling back up for key hero elements only
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  }
  $$('[data-reveal]', scope).forEach(el => {
    if (el.classList.contains('in-view') || el.dataset.observed) return;
    el.dataset.observed = '1';
    if (el.dataset.delay) el.style.transitionDelay = el.dataset.delay + 'ms';
    revealObserver.observe(el);
  });
}

function initScrollFX() {
  const bar = $('#progressBar span'), nav = $('#navbar'), toTop = $('#toTop');
  const parallaxEls = $$('[data-parallax]');
  const parallaxImgs = $$('[data-parallax-img]');
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    nav.classList.toggle('is-scrolled', y > 60);
    toTop.classList.toggle('is-on', y > 700);

    if (!reduceMotion) {
      parallaxEls.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const speed = parseFloat(el.dataset.parallax) || .2;
        const off = (r.top + r.height / 2 - innerHeight / 2) * speed;
        el.style.transform = `translate3d(0,${(-off).toFixed(2)}px,0)`;
      });
      parallaxImgs.forEach(img => {
        const r = img.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const speed = parseFloat(img.dataset.parallaxImg) || .06;
        const off = (r.top + r.height / 2 - innerHeight / 2) * speed;
        img.style.setProperty('--py', off.toFixed(2) + 'px');
      });
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* active nav link */
  const links = $$('.nav__link');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      const match = links.find(l => l.getAttribute('href') === '#' + id);
      if (match) links.forEach(l => l.classList.toggle('is-active', l === match));
    });
  }, { threshold: .28, rootMargin: '-20% 0px -30% 0px' });
  $$('section[id]').forEach(s => secObs.observe(s));
}

/* mouse parallax on hero + 3D feel */
function initHeroMouse() {
  const hero = $('.hero');
  if (!hero || isTouch || reduceMotion) return;
  const img = $('.hero__img'), inner = $('.hero__inner');
  hero.addEventListener('mousemove', e => {
    const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
    img.style.transform = `translate3d(${(x * -26).toFixed(1)}px,${(y * -16).toFixed(1)}px,0) scale(1.09) rotate(-1deg)`;
    inner.style.transform = `perspective(1200px) rotateY(${(x * 1.6).toFixed(2)}deg) rotateX(${(-y * 1.1).toFixed(2)}deg)`;
  });
  hero.addEventListener('mouseleave', () => { img.style.transform = ''; inner.style.transform = ''; });
}

/* card tilt */
function bindCardTilt() {
  if (isTouch || reduceMotion) return;
  $$('.product-card', grid).forEach(card => {
    const media = $('.product-card__media', card);
    card.addEventListener('mousemove', e => {
      if (!card.classList.contains('in-view')) return;
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - .5) * -7;
      const ry = ((e.clientX - r.left) / r.width - .5) * 9;
      card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-10px)`;
      media.style.transform = `rotateY(${(ry * .6).toFixed(2)}deg) rotateX(${(rx * .5).toFixed(2)}deg)`;