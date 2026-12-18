// Site geneli oyun hissi efektleri (PixiJS 8): tıklama patlaması, kombo, sayfa geçiş ışığı,
// imleç izi ve buton/kart parıltısı. Tek şeffaf tuval, tıklamaları engellemez (pointer-events:none).
// Efekt yokken çizim döngüsü durur. Efektler.astro tarafından sayfa yüklendikten sonra yüklenir.
import { Application, Graphics, Container, Text } from 'pixi.js';

const MINT = 0x8ef2ba, ROSE = 0xff4f87, WA = 0x2bd96b, LILA = 0xb58cff, SARI = 0xffc85a, BEYAZ = 0xffffff;
const PALET = [MINT, LILA, SARI, 0x5fd3ff, ROSE];
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function shade(c, f) {
  let r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255;
  if (f >= 1) { const k = Math.min(f - 1, 1); r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } else { r *= f; g *= f; b *= f; }
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

const app = new Application();
await app.init({ backgroundAlpha: 0, antialias: true, resizeTo: window, autoDensity: true,
  resolution: Math.min(window.devicePixelRatio || 1, 2), preference: 'webgl' });
const cv = app.canvas;
cv.setAttribute('aria-hidden', 'true');
Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '2147483000' });
document.body.appendChild(cv);
app.stage.eventMode = 'none';

const gN = new Graphics(), gA = new Graphics(), yazilar = new Container();
gA.blendMode = 'add';
app.stage.addChild(gN, gA, yazilar);

const halkalar = [], kivilcimlar = [], kupler = [], izler = [], metinler = [];
let calisiyor = true;
const uyandir = () => { if (!calisiyor) { calisiyor = true; app.ticker.start(); } };

/* ---------- efekt üreticileri ---------- */
function halka(x, y, c, r1 = 46, sure = .5, gecikme = 0, kalin = 3) { halkalar.push({ x, y, c, r1, sure, t: -gecikme, kalin }); }
function kivilcim(x, y, c, n, guc = 1) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), v = rnd(120, 340) * guc;
    kivilcimlar.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, max: rnd(.35, .7), s: rnd(1.3, 2.8), c: Math.random() < .25 ? BEYAZ : c });
  }
}
function kup(x, y, n, guc = 1, renkler = PALET) {
  for (let i = 0; i < n; i++) {
    const a = rnd(-Math.PI, 0), v = rnd(140, 300) * guc;
    kupler.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: rnd(0, 6), vr: rnd(-9, 9), s: rnd(4, 7) * Math.min(guc, 1.6), t: 0, max: rnd(.8, 1.2), c: renkler[i % renkler.length] });
  }
}
function yazi(x, y, s, c, boy = 18) {
  const t = new Text({ text: s, style: { fontFamily: 'Manrope, system-ui, sans-serif', fontSize: boy, fontWeight: '800', fill: c,
    stroke: { color: 0x190d2b, width: 4 }, dropShadow: { color: c, blur: 8, distance: 0, alpha: .8, angle: 0 } } });
  t.resolution = 2; t.anchor.set(.5); t.position.set(x, y); yazilar.addChild(t);
  metinler.push({ o: t, y0: y, t: 0, max: .9 });
}
function patlat(x, y, c, guc = 1) {
  halka(x, y, c, 38 * guc, .45);
  halka(x, y, BEYAZ, 22 * guc, .3, .04, 2);
  kivilcim(x, y, c, Math.round(12 * guc), guc);
  kup(x, y, Math.round(4 * guc), guc, [c, ...PALET]);
  uyandir();
}
function portal(x, y, c) {
  halka(x, y, c, 170, 1.1, 0, 5); halka(x, y, BEYAZ, 110, .8, .08, 2.5); halka(x, y, c, 70, .7, .2, 2.5);
  kivilcim(x, y, c, 30, 1.4); kup(x, y, 8, 1.3, [c, ...PALET]);
  uyandir();
}

/* ---------- tıklanan öğeye göre renk ---------- */
function renk(el) {
  const h = el.closest?.('a,button,.card,summary,input,label');
  if (!h) return MINT;
  if (h.matches('.btn-wa, [href*="wa.me"], [href*="whatsapp"]')) return WA;
  if (h.matches('.btn-primary, [href^="tel:"]')) return ROSE;
  if (h.matches('.card, .urun-kart')) return PALET[[...document.querySelectorAll('.card')].indexOf(h) % PALET.length] ?? MINT;
  return MINT;
}

/* ---------- tıklama + kombo ---------- */
let sonTik = 0, kombo = 0;
document.addEventListener('pointerdown', (e) => {
  if (e.button > 0) return;
  const now = performance.now();
  kombo = now - sonTik < 650 ? kombo + 1 : 1; sonTik = now;
  const c = renk(e.target), guc = 1 + Math.min(kombo - 1, 5) * .3;
  patlat(e.clientX, e.clientY, c, guc);
  if (kombo >= 2) yazi(e.clientX, e.clientY - 26, 'x' + kombo, c, 16 + Math.min(kombo, 8) * 1.5);
  if (kombo === 5 || kombo === 10 || kombo === 20) { yazi(e.clientX, e.clientY - 56, 'Harika!', SARI, 26); portal(e.clientX, e.clientY, SARI); }
}, { passive: true, capture: true });

// Site içi bağlantıya tıklanınca yeni sayfa aynı noktada ışıkla açılır.
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
  try {
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    sessionStorage.setItem('gd-efekt', JSON.stringify({ x: e.clientX / innerWidth, y: e.clientY / innerHeight, c: renk(a), t: Date.now() }));
  } catch { /* sessionStorage kapalı olabilir */ }
}, { capture: true });
try {
  const v = JSON.parse(sessionStorage.getItem('gd-efekt') || 'null');
  sessionStorage.removeItem('gd-efekt');
  if (v && Date.now() - v.t < 6000) portal(v.x * innerWidth, clamp(v.y, .1, .9) * innerHeight, v.c);
} catch { /* yok say */ }

/* ---------- masaüstü: imleç izi + parıltı ---------- */
const ince = matchMedia('(pointer: fine)').matches;
let parlayan = null, parilti = 0, sx = -1, sy = -1;
if (ince) {
  document.addEventListener('pointermove', (e) => {
    if (sx < 0 || Math.hypot(e.clientX - sx, e.clientY - sy) > 14) {
      sx = e.clientX; sy = e.clientY;
      izler.push({ x: sx, y: sy, t: 0, max: .45, s: rnd(1.6, 2.6) });
      uyandir();
    }
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const h = e.target.closest?.('.btn, .card, .menu a, .fb-kart a');
    if (h !== parlayan) { parlayan = h; if (h) uyandir(); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { parlayan = null; });
}

/* ---------- çizim ---------- */
function kupCiz(g, x, y, s, r, c, a) {
  const k = Math.cos(r), n = Math.sin(r);
  const p = (px, py) => [x + px * k - py * n, y + px * n + py * k];
  const w = s * .87;
  g.poly([...p(0, -s), ...p(w, -s / 2), ...p(0, 0), ...p(-w, -s / 2)]).fill({ color: shade(c, 1.3), alpha: a });
  g.poly([...p(-w, -s / 2), ...p(0, 0), ...p(0, s), ...p(-w, s / 2)]).fill({ color: c, alpha: a });
  g.poly([...p(0, 0), ...p(w, -s / 2), ...p(w, s / 2), ...p(0, s)]).fill({ color: shade(c, .65), alpha: a });
}

app.ticker.add((tk) => {
  const dt = Math.min(tk.deltaMS / 1000, 1 / 20);
  gN.clear(); gA.clear();
  for (let i = halkalar.length - 1; i >= 0; i--) {
    const h = halkalar[i]; h.t += dt;
    if (h.t < 0) continue;
    const f = h.t / h.sure;
    if (f >= 1) { halkalar.splice(i, 1); continue; }
    const r = 4 + h.r1 * (1 - Math.pow(1 - f, 3));
    gA.circle(h.x, h.y, r).stroke({ width: h.kalin * (1 - f) + .5, color: h.c, alpha: 1 - f });
    gA.circle(h.x, h.y, r).stroke({ width: 10 * (1 - f), color: h.c, alpha: .12 * (1 - f) });
  }
  for (let i = kivilcimlar.length - 1; i >= 0; i--) {
    const q = kivilcimlar[i]; q.t += dt;
    if (q.t >= q.max) { kivilcimlar.splice(i, 1); continue; }
    q.vy += 520 * dt; q.vx *= .96; q.x += q.vx * dt; q.y += q.vy * dt;
    const f = q.t / q.max;
    gA.circle(q.x, q.y, q.s * (1 - f * .5)).fill({ color: q.c, alpha: 1 - f });
    gA.circle(q.x, q.y, q.s * 3).fill({ color: q.c, alpha: .12 * (1 - f) });
  }
  for (let i = kupler.length - 1; i >= 0; i--) {
    const q = kupler[i]; q.t += dt;
    if (q.t >= q.max) { kupler.splice(i, 1); continue; }
    q.vy += 700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
    const f = q.t / q.max;
    kupCiz(gN, q.x, q.y, q.s * (1 - f * .3), q.r, q.c, 1 - f * f);
  }
  for (let i = izler.length - 1; i >= 0; i--) {
    const q = izler[i]; q.t += dt;
    if (q.t >= q.max) { izler.splice(i, 1); continue; }
    const f = q.t / q.max;
    gA.circle(q.x, q.y, q.s * (1 - f)).fill({ color: MINT, alpha: .55 * (1 - f) });
  }
  if (parlayan && parlayan.isConnected) {
    parilti -= dt;
    if (parilti <= 0) {
      parilti = .11;
      const b = parlayan.getBoundingClientRect(), u = Math.random() * 2 * (b.width + b.height);
      const [x, y] = u < b.width ? [b.left + u, b.top] : u < b.width + b.height ? [b.right, b.top + u - b.width]
        : u < 2 * b.width + b.height ? [b.right - (u - b.width - b.height), b.bottom] : [b.left, b.bottom - (u - 2 * b.width - b.height)];
      kivilcimlar.push({ x, y, vx: rnd(-20, 20), vy: rnd(-50, -15), t: 0, max: rnd(.35, .6), s: rnd(1, 2), c: renk(parlayan) });
    }
  }
  for (let i = metinler.length - 1; i >= 0; i--) {
    const m = metinler[i]; m.t += dt;
    const f = m.t / m.max;
    if (f >= 1) { m.o.destroy(); metinler.splice(i, 1); continue; }
    const pop = f < .2 ? .6 + 2.4 * f : 1.08 - .08 * clamp((f - .2) / .3);
    m.o.scale.set(pop); m.o.y = m.y0 - 34 * f; m.o.alpha = 1 - clamp((f - .6) / .4);
  }
  if (!halkalar.length && !kivilcimlar.length && !kupler.length && !izler.length && !metinler.length && !(parlayan && parlayan.isConnected)) {
    calisiyor = false; app.ticker.stop(); gN.clear(); gA.clear(); app.render();
  }
});

document.addEventListener('visibilitychange', () => { if (document.hidden) { app.ticker.stop(); calisiyor = false; } });
