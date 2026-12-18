// Güngör Digital ana sayfa hero'su: 2.5D Dijital Fabrika (PixiJS 8).
// Prototip: ~/Desktop/gungordigital-fabrika. Bu dosya PixiHero.astro tarafından sayfa yüklendikten sonra dinamik olarak yüklenir.
import { Application, Container, Graphics, Text, Polygon, FillGradient } from 'pixi.js';

/* ---------------- yardımcılar ---------------- */
const HW = 32, HH = 16;                                   // yarım karo (64×32 izometrik)
const I = (x, y, z = 0) => [(x - y) * HW, (x + y) * HH - z];
const HOLO = 0x6ffce0;
const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const SKEW_L = Math.atan2(HH, HW);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rnd = (a, b) => a + Math.random() * (b - a);
function shade(c, f) {
  let r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255;
  if (f >= 1) { const k = Math.min(f - 1, 1); r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  else { r *= f; g *= f; b *= f; }
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

/* Çizici: aynı çizim kodu hem gerçek (katı) hem hologram (tel kafes) üretir. */
function painter(holo) {
  const P = { holo };
  P.box = (g, x, y, z, w, d, h, c, a = 1) => {
    const A = I(x, y, z + h), B = I(x + w, y, z + h), C = I(x + w, y + d, z + h), E = I(x, y + d, z + h);
    const B0 = I(x + w, y, z), C0 = I(x + w, y + d, z), E0 = I(x, y + d, z);
    const top = [...A, ...B, ...C, ...E], L = [...E, ...C, ...C0, ...E0], R = [...B, ...C, ...C0, ...B0];
    if (holo) {
      g.poly(L).fill({ color: HOLO, alpha: .08 * a });
      g.poly(R).fill({ color: HOLO, alpha: .04 * a });
      g.poly(top).fill({ color: HOLO, alpha: .15 * a });
      const hull = [...A, ...B, ...B0, ...C0, ...E0, ...E];
      g.poly(hull).stroke({ width: 4, color: HOLO, alpha: .12 * a });
      g.poly(hull).stroke({ width: 1.2, color: HOLO, alpha: .9 * a });
      g.moveTo(...E).lineTo(...C).lineTo(...B).moveTo(...C).lineTo(...C0).stroke({ width: 1, color: HOLO, alpha: .55 * a });
    } else {
      g.poly(L).fill({ color: shade(c, .74), alpha: a });
      g.poly(R).fill({ color: shade(c, .52), alpha: a });
      g.poly(top).fill({ color: shade(c, 1.12), alpha: a });
      g.moveTo(...E).lineTo(...C).lineTo(...B).stroke({ width: 1, color: shade(c, 1.6), alpha: .55 * a });
    }
  };
  P.face = (x, y, z, w, d, h) => (u, v) => I(x + u * w, y + d, z + v * h);   // izleyiciye bakan sol yüz
  P.faceR = (x, y, z, w, d, h) => (u, v) => I(x + w, y + u * d, z + v * h);  // sağ yüz
  P.top = (x, y, z, w, d) => (u, v) => I(x + u * w, y + v * d, z);
  P.poly = (g, pts, c, a = 1) => {
    if (holo) g.poly(pts).fill({ color: HOLO, alpha: .1 * a }).stroke({ width: 1, color: HOLO, alpha: .75 * a });
    else g.poly(pts).fill({ color: c, alpha: a });
  };
  P.quad = (g, F, u0, v0, u1, v1, c, a = 1) =>
    P.poly(g, [...F(u0, v0), ...F(u1, v0), ...F(u1, v1), ...F(u0, v1)], c, a);
  P.circ = (g, x, y, r, c, a = 1) => {
    if (holo) g.circle(x, y, r).fill({ color: HOLO, alpha: .1 * a }).stroke({ width: 1, color: HOLO, alpha: .8 * a });
    else g.circle(x, y, r).fill({ color: c, alpha: a });
  };
  P.ell = (g, x, y, rx, ry, c, a = 1) => {
    if (holo) g.ellipse(x, y, rx, ry).stroke({ width: 1, color: HOLO, alpha: .8 * a });
    else g.ellipse(x, y, rx, ry).fill({ color: c, alpha: a });
  };
  P.ring = (g, x, y, rx, ry, c, a = 1, w = 2) => g.ellipse(x, y, rx, ry).stroke({ width: w, color: holo ? HOLO : c, alpha: a });
  P.line = (g, pts, w, c, a = 1) => {
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.stroke({ width: w, color: holo ? HOLO : c, alpha: a, cap: 'round', join: 'round' });
  };
  P.text = (s, size, c, weight = '800', extra = {}) => {
    const t = new Text({ text: s, style: { fontFamily: FONT, fontSize: size, fontWeight: weight, fill: holo ? HOLO : c, ...extra } });
    t.resolution = 3; t.anchor.set(.5);
    return t;
  };
  P.onL = (t, p) => { t.skew.set(0, SKEW_L); t.position.set(p[0], p[1]); return t; };
  P.shadow = (g, x, y, w, d) => {
    if (holo) return;
    g.poly([...I(x - .1, y - .05), ...I(x + w + .25, y - .05), ...I(x + w + .25, y + d + .2), ...I(x - .1, y + d + .2)])
      .fill({ color: 0x07030f, alpha: .35 });
  };
  P.plate = (g, it, col = 0x3a2560) => {
    P.shadow(g, it.x, it.y, it.w, it.d);
    P.box(g, it.x, it.y, 0, it.w, it.d, 6, col);
    if (!holo) {   // ince nane kenar çizgisi
      g.poly([...I(it.x, it.y + it.d, 6), ...I(it.x + it.w, it.y + it.d, 6), ...I(it.x + it.w, it.y, 6)])
        .stroke({ width: 1, color: 0x82f5b8, alpha: .25 });
    }
  };
  return P;
}

/* ---------------- istasyonlar ---------------- */
// Her build(P, c, it) çizer ve update(T, dt) döndürür.
const PAL = [0xff6fae, 0xffc85a, 0x82f5b8, 0x5fd3ff, 0xb58cff, 0xff8a4c];

function buildAds(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it);
  P.box(g, x + .25, y + .4, 6, 1.3, 1.5, 34, 0x4b3375);
  const F = P.face(x + .25, y + .4, 6, 1.3, 1.5, 34);
  P.quad(g, F, .08, .18, .92, .86, 0x110a1f);
  P.box(g, x + .78, y + .98, 40, .26, .26, 96, 0x9a86c4);
  for (let k = 0; k < 4; k++) P.box(g, x + .7, y + .9, 52 + k * 22, .42, .42, 3, 0x6f58a0);
  P.box(g, x + .6, y + .8, 136, .62, .62, 8, 0x6f58a0);
  const top = I(x + .91, y + 1.11, 152);
  const cols = [0x4285f4, 0xea4335, 0xfbbc05, 0x34a853];
  return T => {
    dg.clear();
    for (let k = 0; k < 3; k++) {
      const q = T * .55 + k / 3, p = q % 1, r = 8 + p * 74;
      P.ring(dg, top[0], top[1], r, r * .5, cols[Math.floor(q) % 4], (1 - p) * .85, 2.5);
    }
    P.circ(dg, top[0], top[1], 8 + Math.sin(T * 6) * 1.2, 0xffffff);
    P.circ(dg, top[0], top[1], 4, 0x4285f4);
    for (let i = 0; i < 4; i++) {
      const h = .12 + .5 * (.5 + .5 * Math.sin(T * 2.2 + i * 1.3));
      P.quad(dg, F, .15 + i * .19, .26, .28 + i * .19, .26 + h, cols[i]);
    }
  };
}

function buildErp(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it);
  const post = (px, py) => P.box(g, px, py, 6, .12, .12, 104, 0x8a76b8);
  post(x + .3, y + .45); post(x + 2.0, y + .45);
  const crates = [];
  for (let s = 0; s < 3; s++) {
    const z = 10 + s * 34;
    P.box(g, x + .3, y + .45, z, 1.82, 1.0, 4, 0x6f58a0);
    for (let k = 0; k < 3; k++) {
      const cx = x + .4 + k * .58, col = [0xb58cff, 0x7b5bc4, 0x9d7be0][(k + s) % 3];
      P.box(g, cx, y + .58, z + 4, .48, .72, 22, col);
      crates.push(I(cx + .24, y + 1.3, z + 15));
    }
  }
  post(x + .3, y + 1.33); post(x + 2.0, y + 1.33);
  P.box(g, x + .45, y + 1.82, 6, 1.35, .3, 44, 0x2a1d44);
  const F = P.face(x + .45, y + 1.82, 6, 1.35, .3, 44);
  P.quad(g, F, .07, .12, .93, .9, 0x0e0a1c);
  return T => {
    dg.clear();
    crates.forEach((p, i) => {
      const on = Math.sin(T * 3 + i * 1.7) > .2;
      P.circ(dg, p[0], p[1], 2.2, on ? 0x82f5b8 : 0x3c2a5a);
    });
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const v = .25 + .45 * (.5 + .5 * Math.sin(T * 1.6 + i * .8)) * (i / 8 * .6 + .4);
      pts.push(...F(.12 + i * .095, v));
    }
    P.line(dg, pts, 2, 0x82f5b8, .95);
  };
}

function buildAi(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it);
  P.box(g, x + .78, y + 1.6, 6, .8, .75, 10, 0x4b3375);              // çıkış tablası
  P.box(g, x + .3, y + .55, 6, .35, 1.1, 98, 0x6f58a0);
  P.box(g, x + .7, y + .65, 6, .9, .9, 16, 0x5a4384);                 // masa
  const front = new Graphics(); c.addChild(front);
  P.box(front, x + 1.62, y + .55, 6, .35, 1.1, 98, 0x6f58a0);
  P.box(front, x + .3, y + .55, 104, 1.67, 1.1, 22, 0x7b62ad);
  const FB = P.face(x + .3, y + .55, 104, 1.67, 1.1, 22);
  const lbl = P.onL(P.text('AI', 11, 0x1b0f2e), FB(.5, .5)); c.addChild(lbl);
  const eyes = new Graphics(); c.addChild(eyes);
  let lastStamp = -1;
  return (T) => {
    dg.clear(); eyes.clear();
    const p = (T % 1.8) / 1.8;
    const down = p < .38 ? 0 : p < .48 ? easeInOut((p - .38) / .1) : p < .56 ? 1 : 1 - easeOut((p - .56) / .3);
    const hz = lerp(70, 24, clamp(down));
    P.box(dg, x + 1.05, y + 1.05, hz + 14, .14, .14, 104 - hz - 14, 0xc9b6f0);
    // kâğıt
    const slide = p < .6 ? 0 : easeInOut(clamp((p - .6) / .35));
    const stamped = p > .48;
    const py = lerp(y + .85, y + 1.75, slide), pz = lerp(22, 16, slide);
    P.box(dg, x + .88, py, pz, .55, .48, 2, stamped ? 0xdafbea : 0xffffff);
    if (stamped) { const c0 = I(x + 1.15, py + .24, pz + 2); P.circ(dg, c0[0], c0[1], 3, 0x2cc784); }
    P.box(dg, x + .72, y + .78, hz, .8, .8, 14, 0xb79ef0);
    const glow = .5 + .5 * Math.sin(T * 4);
    for (const u of [.25, .75]) { const e = FB(u, .52); P.circ(eyes, e[0], e[1], 3.4, 0x82f5b8, .5 + .5 * glow); }
    const k = Math.floor(T / 1.8);
    if (p > .48 && lastStamp !== k) { lastStamp = k; if (!P.holo) { const s = I(x + 1.15, y + 1.1, 24); fx.sparks(s[0], s[1], 10, 0x82f5b8); } }
  };
}

function buildMobil(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it);
  P.box(g, x + .35, y + .95, 6, 1.3, .65, 8, 0x4b3375);
  P.box(g, x + .45, y + 1.15, 14, 1.1, .22, 114, 0x1a1228);
  const F = P.face(x + .45, y + 1.15, 14, 1.1, .22, 114);
  P.quad(g, F, .07, .04, .93, .96, 0x0e0a1c);
  P.quad(g, F, .38, .925, .62, .945, 0x2a2040);
  return T => {
    dg.clear();
    P.quad(dg, F, .07, .82, .93, .91, 0xffc85a);
    const off = (T * .09) % .17;
    for (let i = 0; i < 6; i++) {
      const v1 = .76 - i * .17 + off, v0 = v1 - .12;
      if (v1 > .8 || v0 < .07) continue;
      P.quad(dg, F, .14, v0, .3, v1, PAL[i % PAL.length], .95);
      P.quad(dg, F, .36, v1 - .05, .86, v1 - .01, 0x6b5a92);
      P.quad(dg, F, .36, v0 + .01, .7, v0 + .045, 0x3d3160);
    }
    const n = (T % 3.2) / 3.2;
    if (n < .5) {
      const a = n < .08 ? n / .08 : 1 - clamp((n - .38) / .12);
      P.quad(dg, F, .1, .64, .9, .78, 0xff6fae, a);
    }
  };
}

function buildWeb(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it);
  P.box(g, x + .6, y + 1.0, 6, 1.0, .75, 4, 0x4b3375);
  P.box(g, x + .95, y + 1.15, 10, .3, .25, 22, 0x6f58a0);
  P.box(g, x + .15, y + 1.2, 30, 1.9, .18, 74, 0x231a38);
  const F = P.face(x + .15, y + 1.2, 30, 1.9, .18, 74);
  P.quad(g, F, .04, .06, .96, .94, 0x0e0a1c);
  return T => {
    dg.clear();
    const p = (T % 5) / 5;
    const A = t0 => clamp((p - t0) / .06) * (1 - clamp((p - .9) / .08));
    P.quad(dg, F, .04, .84, .96, .94, 0x3a2d5c);
    [.08, .13, .18].forEach((u, i) => { const q = F(u, .89); P.circ(dg, q[0], q[1], 1.8, [0xff5f57, 0xfebc2e, 0x28c840][i]); });
    if (A(.08)) P.quad(dg, F, .08, .72, .92, .79, 0x5fd3ff, A(.08));
    if (A(.2)) P.quad(dg, F, .08, .44, .92, .68, 0x82f5b8, A(.2) * .9);
    for (let k = 0; k < 3; k++) if (A(.35 + k * .1)) P.quad(dg, F, .08 + k * .29, .14, .34 + k * .29, .4, 0xb58cff, A(.35 + k * .1));
    if (A(.66)) { const q = F(.5, .56); P.circ(dg, q[0], q[1], 4, 0xffffff, A(.66)); }
  };
}

function buildMeta(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it);
  P.box(g, x + 1, y + 1.3, 6, .2, .2, 38, 0x6f58a0);
  P.box(g, x + .25, y + 1.2, 42, 1.7, .18, 54, 0x2b2347);
  const F = P.face(x + .25, y + 1.2, 42, 1.7, .18, 54);
  [0x4f6bff, 0x8a5cf5, 0xd45bd0, 0xff6fae].forEach((col, i) => P.quad(g, F, .04, .06 + i * .22, .96, .06 + (i + 1) * .22, col, .95));
  const cnt = P.onL(P.text('♥ 1.240', 12, 0xffffff), F(.5, .6)); c.addChild(cnt);
  const sub = P.onL(P.text('Instagram · Facebook', 6.5, 0xffffff, '600'), F(.5, .3)); c.addChild(sub);
  const hearts = []; let next = 0, n = 1240;
  const heart = (gx, hx, hy, s, col, a) => {
    if (P.holo) { gx.circle(hx - s * .5, hy, s * .55).circle(hx + s * .5, hy, s * .55).stroke({ width: 1, color: HOLO, alpha: a }); return; }
    gx.circle(hx - s * .5, hy, s * .58).fill({ color: col, alpha: a });
    gx.circle(hx + s * .5, hy, s * .58).fill({ color: col, alpha: a });
    gx.poly([hx - s * 1.05, hy + s * .15, hx + s * 1.05, hy + s * .15, hx, hy + s * 1.35]).fill({ color: col, alpha: a });
  };
  return (T, dt) => {
    dg.clear();
    if (T > next) {
      next = T + rnd(.25, .5);
      const s = F(rnd(.2, .8), 1.02);
      hearts.push({ x: s[0], y: s[1], t: 0, s: rnd(3, 5.5), col: Math.random() < .7 ? 0xff4f8b : 0x5fd3ff, w: rnd(0, 6) });
      if (++n % 3 === 0) cnt.text = '♥ ' + n.toLocaleString('tr-TR');
    }
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i]; h.t += dt;
      if (h.t > 1.8) { hearts.splice(i, 1); continue; }
      heart(dg, h.x + Math.sin(h.t * 4 + h.w) * 5, h.y - h.t * 48, h.s * (1 + h.t * .2), h.col, 1 - h.t / 1.8);
    }
  };
}

function buildBoncuk(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it, 0x452a70);
  P.box(g, x + .25, y + .3, 6, .15, .15, 86, 0x8a76b8);
  P.box(g, x + 2.85, y + .3, 6, .15, .15, 86, 0x8a76b8);
  P.box(g, x + .25, y + .3, 92, 2.75, .15, 6, 0x9d86c9);
  P.box(g, x + .2, y + .55, 6, 2.8, 1.8, 12, 0x5a3590);
  const TF = P.top(x + .2, y + .55, 18, 2.8, 1.8);
  const slot = (i, j) => TF((i + .5) / 6, (j + .5) / 3);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const s = slot(i, j); P.ell(g, s[0], s[1], 8, 4, 0x24133d); }
  // huni
  const hc = I(x + 1.6, y + .38, 0);
  const hp = (z, w) => [hc[0] - w, hc[1] - z, hc[0] + w, hc[1] - z];
  const [a1, a2, a3, a4] = hp(90, 28), [b1, b2, b3, b4] = hp(62, 7);
  P.poly(g, [a1, a2, a3, a4, b3, b4, b1, b2], 0x7b52c4);
  P.poly(g, [hc[0], a2, a3, a4, b3, b4, hc[0], b2], 0x5c3a9a);
  P.ell(g, hc[0], hc[1] - 90, 28, 8, 0x2a1645);
  for (let k = 0; k < 6; k++) P.circ(g, hc[0] - 20 + k * 8, hc[1] - 90 + Math.sin(k * 2.3) * 2, 4.5, PAL[k], .95);
  P.ring(g, hc[0], hc[1] - 90, 28, 8, 0xc9b6f0, .8, 1.5);
  const ROWS = ['ELMAYT', 'BONCUK', 'ADIRSE'];
  const letters = [];
  for (let k = 0; k < 18; k++) { const t = P.text(ROWS[Math.floor(k / 6)][k % 6], 8.5, 0x1b0f2e, '900'); c.addChild(t); letters.push(t); }
  const CYCLE = 6;
  let burstDone = -1;
  return T => {
    dg.clear();
    const u = T % CYCLE, cyc = Math.floor(T / CYCLE);
    const glowOn = u > 3.4 && u < 5.0;
    if (glowOn) {
      const a = Math.min(1, (u - 3.4) / .15) * (1 - clamp((u - 4.8) / .2));
      const band = [...TF(-.02, 1 / 3), ...TF(1.02, 1 / 3), ...TF(1.02, 2 / 3), ...TF(-.02, 2 / 3)];
      if (P.holo) dg.poly(band).stroke({ width: 1, color: HOLO, alpha: a });
      else dg.poly(band).fill({ color: 0x82f5b8, alpha: .35 * a }).stroke({ width: 2, color: 0xc9ffdf, alpha: a });
      if (!P.holo && burstDone !== cyc) { burstDone = cyc; const s = TF(.5, .5); fx.sparks(s[0], s[1] - 10, 36, 0x82f5b8, { spread: 260, up: 200 }); fx.sparks(s[0], s[1] - 10, 16, 0xffc85a, { spread: 200, up: 160 }); }
    }
    for (let k = 0; k < 18; k++) {
      const i = k % 6, j = Math.floor(k / 6), t0 = k * .16, land = t0 + .36;
      const L = letters[k];
      if (u < t0) { L.visible = false; continue; }
      const s = slot(i, j);
      let bx, by, sc = 1;
      if (u < land) {
        const f = (u - t0) / .36;
        bx = lerp(hc[0], s[0], f); by = lerp(hc[1] - 60, s[1] - 5, f * f) - Math.sin(f * Math.PI) * 10;
      } else {
        bx = s[0]; by = s[1] - 5;
        sc = 1 + .3 * Math.exp(-(u - land) * 12) * Math.cos((u - land) * 30);
        if (glowOn && j === 1) { sc = 1.12 + .1 * Math.sin(T * 12 + i); by -= 4 + 2 * Math.sin(T * 9 + i); }
      }
      if (u > 5.1) sc *= clamp(1 - (u - 5.1 - k * .03) / .25);
      if (sc <= 0.01) { L.visible = false; continue; }
      const col = j === 1 && glowOn ? 0xffd36b : PAL[(k * 5) % PAL.length];
      P.circ(dg, bx, by + 1.5, 8.6 * sc, shade(col, .55));
      P.circ(dg, bx, by, 8.4 * sc, col);
      if (!P.holo) dg.circle(bx - 2.6 * sc, by - 3 * sc, 2.4 * sc).fill({ color: 0xffffff, alpha: .65 });
      L.visible = true; L.position.set(bx, by + .5); L.scale.set(sc);
    }
  };
}

function buildKelime(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it);
  P.box(g, x + .2, y + .45, 6, 2.6, 1.7, 10, 0x3b2a64);
  const TF = P.top(x + .2, y + .45, 16, 2.6, 1.7);
  if (!P.holo) for (let k = 1; k < 6; k++) { g.moveTo(...TF(k / 6, 0)).lineTo(...TF(k / 6, 1)).stroke({ width: 1, color: 0x82f5b8, alpha: .18 }); }
  const W = 'KELİME', S = .38, cols = [0x9bff6a, 0x5fd3ff, 0xffc85a, 0xff6fae, 0xb58cff, 0x82f5b8];
  const txt = [...W].map(ch => { const t = P.text(ch, 13, 0x1b0f2e, '900'); c.addChild(t); t.skew.set(0, SKEW_L); return t; });
  let lastJump = -1;
  return T => {
    dg.clear();
    const jk = Math.floor(T / 2.4) % 6, jp = (T % 2.4) / .7;
    for (let i = 0; i < 6; i++) {
      const cx = x + .34 + i * .4, cy = y + .95;
      let z = 16 + 6 * Math.max(0, Math.sin(T * 3 - i * .7));
      if (i === jk && jp < 1) z += 34 * Math.sin(Math.PI * jp);
      const sh = I(cx + S / 2, cy + S / 2, 16);
      if (!P.holo) dg.ellipse(sh[0], sh[1], 11 - (z - 16) * .1, 5).fill({ color: 0x000000, alpha: .25 });
      P.box(dg, cx, cy, z, S, S, 24, cols[(i + Math.floor(T / 2.4)) % 6]);
      const p = I(cx + S / 2, cy + S, z + 12);
      txt[i].position.set(p[0], p[1]);
    }
    if (!P.holo && jp >= 1 && lastJump !== Math.floor(T / 2.4)) {
      lastJump = Math.floor(T / 2.4);
      const p = I(x + .34 + jk * .4 + .2, y + 1.15, 40); fx.sparks(p[0], p[1], 12, cols[jk]);
    }
  };
}

function buildOto(P, c, it) {
  const { x, y } = it, g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.plate(g, it);
  P.box(g, x + .3, y + .4, 6, .25, .25, 98, 0x7a6aa0);
  P.box(g, x + 2.45, y + .4, 6, .25, .25, 98, 0x7a6aa0);
  P.box(g, x + .3, y + .4, 104, 2.4, .25, 8, 0x9d86c9);
  const hz = I(x + .4, y + .4, 104);
  [0, 1, 2].forEach(k => P.box(g, x + .55 + k * .7, y + .43, 96, .3, .18, 8, 0xffc85a));
  let lastSpark = -1;
  return T => {
    dg.clear();
    const z = 10 + 36 * (.5 - .5 * Math.cos(T * .9));
    P.box(dg, x + .45, y + .75, z, 2.1, 1.3, 5, 0x5d4a80);
    const cz = z + 11;
    P.box(dg, x + .55, y + .95, cz, 1.9, .95, 14, 0xe8505b);
    P.box(dg, x + .95, y + 1.0, cz + 14, 1.0, .85, 13, 0xf06b74);
    const FC = P.face(x + .95, y + 1.0, cz + 14, 1.0, .85, 13);
    P.quad(dg, FC, .08, .2, .46, .85, 0x9fdcff); P.quad(dg, FC, .54, .2, .92, .85, 0x9fdcff);
    for (const wx of [x + .9, x + 2.1]) {
      const w = I(wx, y + 1.9, cz + 1);
      P.ell(dg, w[0], w[1], 6.5, 7.5, 0x141018); P.ell(dg, w[0], w[1], 3, 3.5, 0xb9b3c9);
    }
    const hl = I(x + 2.45, y + 1.75, cz + 9); P.circ(dg, hl[0], hl[1], 3, 0xfff3b0);
    const k = Math.floor(T / 2.2);
    if (!P.holo && k !== lastSpark && (T % 2.2) > 1.4) { lastSpark = k; const w = I(x + .9, y + 1.9, cz); fx.sparks(w[0], w[1], 14, 0xffc85a); }
  };
}

/* ---- hat elemanları ---- */
let beltOn = false;
function buildBelt(P, c, it) {
  const g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.shadow(g, 1, 5.2, 15, 1.2);
  for (let k = 0; k < 8; k++) P.box(g, 1.3 + k * 2, 6.1, 0, .2, .2, 14, 0x4b3375);
  P.box(g, 1, 5.2, 8, 15, 1.2, 6, 0x4a3a78);
  P.box(g, 1, 5.25, 14, 15, 1.1, 6, 0x5a4b8a);
  let off = 0;
  return (T, dt) => {
    dg.clear();
    if (beltOn) off = (off + dt * 1.35) % .5;
    for (let k = 0; k < 30; k++) {
      const xs = 1.05 + ((k * .5 + off) % 14.9);
      P.line(dg, [...I(xs, 5.28, 20), ...I(xs, 6.32, 20)], 1.4, 0x9a8ccc, .85);
    }
    for (let k = 0; k < 15; k++) {
      const p = I(1.5 + k, 6.42, 11), a = off * 12.6 + k;
      P.circ(dg, p[0], p[1], 3.2, 0x1d1430);
      P.line(dg, [p[0] - Math.cos(a) * 3, p[1] - Math.sin(a) * 3, p[0] + Math.cos(a) * 3, p[1] + Math.sin(a) * 3], 1, 0x82f5b8, .6);
    }
    P.line(dg, [...I(1, 6.35, 20), ...I(16, 6.35, 20)], 1.5, 0x82f5b8, .35);
  };
}

function buildArmBase(P, c, it) {
  const g = new Graphics(); c.addChild(g);
  P.shadow(g, .15, 3.0, 1, 1.9);
  P.box(g, .2, 3.0, 0, .5, .5, 16, 0x9d7be0);
  P.box(g, .72, 3.05, 0, .45, .45, 16, 0x7b5bc4);
  P.box(g, .4, 3.1, 16, .45, .45, 14, 0xb58cff);
  P.box(g, .2, 4.05, 0, .8, .8, 14, 0x4b3375);
  const s = I(.6, 4.45, 14);
  P.ell(g, s[0], s[1], 13, 6.5, 0x6f58a0);
  return () => {};
}

function buildDock(P, c, it) {
  const g = new Graphics(), dg = new Graphics(); c.addChild(g, dg);
  P.shadow(g, 16, 4.4, 1.4, 2.6);
  P.box(g, 16, 4.4, 0, 1.4, 2.6, 80, 0x2e1d4a);
  P.box(g, 15.9, 4.3, 80, 1.6, 2.8, 8, 0x46306e);
  const F = P.face(16, 4.4, 0, 1.4, 2.6, 80);
  for (let k = 0; k < 7; k++) P.quad(g, F, k / 7, .02, (k + .5) / 7, .1, 0xffc85a, .9);
  P.quad(g, F, .12, .3, .88, .72, 0x160d26);
  const t = P.onL(P.text('SEVK', 12, 0x82f5b8, '900'), F(.5, .51)); c.addChild(t);
  return T => {
    dg.clear();
    const a = clamp(it.flash || 0);
    if (a > 0) P.quad(dg, F, .12, .3, .88, .72, 0x82f5b8, a * .7);
    const l = I(16.7, 5.7, 92); P.circ(dg, l[0], l[1], 3.5, Math.sin(T * 5) > 0 ? 0xff6f5a : 0x5a2a2a);
    it.flash = Math.max(0, (it.flash || 0) - .04);
  };
}

/* ---------------- tanımlar ---------------- */
const SITE = '';   // site içi bağlantılar göreli
const DEFS = [
  { id: 'floor', x: 0, y: 0, w: 17.5, d: 12, H: 0, z: -100, room: true, line: true, build: buildFloorItem },
  { id: 'walls', x: -.4, y: -.4, w: 17.9, d: 9.6, H: 150, z: 95, room: true, line: true, build: buildWallsItem },
  { id: 'ads', x: 1.6, y: 1.4, w: 1.8, d: 2.4, H: 168, rank: 1, color: 0x4285f4, title: 'Google Ads', tag: 'ARAMA & PERFORMANCE MAX',
    desc: 'Arama ve Performance Max kampanyalarının kurulumu, takibi ve raporlanması.', url: SITE + '/tarsus/google-ads-yonetimi/', build: buildAds },
  { id: 'erp', x: 4.6, y: 1.4, w: 2.2, d: 2.4, H: 118, rank: 1, color: 0xb58cff, title: 'ERP & CRM', tag: 'DANIŞMANLIK & CRM',
    desc: 'ERP seçimi, süreç analizi, ekibin yeni sisteme geçişi ve ihtiyaca özel CRM.', url: SITE + '/tarsus/crm-ve-kurumsal-yazilim/', build: buildErp },
  { id: 'ai', x: 7.8, y: 1.4, w: 2.2, d: 2.4, H: 130, rank: 1, color: 0x82f5b8, title: 'Yapay Zekâ', tag: 'OTOMASYON',
    desc: 'E-posta, belge işleme ve raporlama gibi tekrar eden işleri azaltan otomasyonlar.', url: SITE + '/tarsus/yapay-zeka-otomasyonu/', build: buildAi },
  { id: 'mobil', x: 11, y: 1.4, w: 2, d: 2.4, H: 132, rank: 1, color: 0xffc85a, title: 'Mobil Uygulama', tag: 'iOS & ANDROID',
    desc: 'İşletmenize özel iOS ve Android uygulaması; saha, sipariş ve müşteri takibi.', url: SITE + '/tarsus/mobil-uygulama-gelistirme/', build: buildMobil },
  { id: 'web', x: 13.8, y: 1.4, w: 2.2, d: 2.4, H: 110, rank: 1, color: 0x5fd3ff, title: 'Kurumsal Web', tag: 'WEB',
    desc: 'Hızlı, mobil uyumlu ve aramada bulunabilir kurumsal web sitesi.', url: SITE + '/tarsus/kurumsal-web-sitesi/', build: buildWeb },
  { id: 'meta', x: 1.4, y: 7.6, w: 2.2, d: 2.6, H: 110, rank: 4, color: 0xff6fae, title: 'Meta Ads', tag: 'INSTAGRAM & FACEBOOK',
    desc: 'Instagram ve Facebook reklamlarının kurulumu, hedefleme ve haftalık takibi.', url: SITE + '/tarsus/sosyal-medya-reklamciligi/', build: buildMeta },
  { id: 'boncuk', x: 4.6, y: 7.6, w: 3.2, d: 2.6, H: 108, rank: 4, color: 0xffa23f, title: 'Boncuk', tag: 'MOBİL OYUN', game: true,
    desc: 'Harf ızgarasında Türkçe, İngilizce ve Almanca gizli kelimeleri bul.', url: 'https://boncuk.gungordigital.com/', cta: 'Oyunu aç →', build: buildBoncuk },
  { id: 'kelime', x: 9, y: 7.6, w: 3, d: 2.6, H: 70, rank: 4, color: 0x9bff6a, title: 'Kelime Oyunu 3D', tag: 'MOBİL OYUN', game: true,
    desc: 'Harfleri üç boyutlu bir dünyada birleştirip gizli kelimeleri bul.', url: 'https://kelimeoyunu3d.gungordigital.com/', cta: 'Oyunu aç →', build: buildKelime },
  { id: 'oto', x: 13, y: 7.6, w: 3, d: 2.6, H: 116, rank: 4, color: 0xff5a5f, title: 'Oto Bakım', tag: 'OTO SERVİS UYGULAMASI',
    desc: 'Sanayideki ustalar için iş emri ve ön muhasebe. Bakımı gelen müşteri tek dokunuşla geri çağrılır.', url: SITE + '/oto-servis-uygulamasi/', cta: 'Uygulamayı incele →', build: buildOto },
  { id: 'belt', x: 1, y: 5.2, w: 15, d: 1.2, H: 24, rank: 2, build: buildBelt, line: true },
  { id: 'arm', x: .15, y: 3.0, w: 1.1, d: 1.9, H: 40, rank: 1, build: buildArmBase, line: true },
  { id: 'dock', x: 16, y: 4.4, w: 1.4, d: 2.6, H: 92, rank: 3.5, build: buildDock, line: true },
];

/* ---------------- uygulama ---------------- */
const kutu = document.getElementById('fb-kutu');
const app = new Application();
await app.init({ resizeTo: document.getElementById('fb-sahne'), backgroundAlpha: 0, antialias: true,
  resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true });
document.getElementById('fb-sahne').appendChild(app.canvas);
kutu.classList.add('hazir');

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cam = new Container(); app.stage.addChild(cam);
const flashG = new Graphics(); app.stage.addChild(flashG);
app.stage.eventMode = 'static'; app.stage.hitArea = app.screen;

let floorL, objL, maskL, fxN, fxA, labelL, items, crates, crateG, cube, lidC, beamG, ambient;
let T = 0, IT = 0, done = false, shake = 0, flash = 0, sent = 0, mouse = { x: 0, y: 0 };
const P = painter(false), PH = painter(true);

/* ---- parçacıklar ---- */
const parts = [], debris = [];
const fx = {
  sparks(x, y, n, c, o = {}) {
    for (let i = 0; i < n; i++) parts.push({ x, y, vx: rnd(-1, 1) * (o.spread ?? 120), vy: -rnd(.2, 1) * (o.up ?? 130),
      g: o.g ?? 320, t: 0, max: rnd(.45, .9) * (o.life ?? 1), s: rnd(1.2, 2.8), c, add: true });
  },
  dust(x, y, n, o = {}) {
    for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), v = rnd(30, 90) * (o.v ?? 1);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - 8, g: 0, t: 0, max: rnd(.5, .9), s: rnd(4, 9), c: 0xb9a6dc, dust: true }); }
  },
};

/* ---- oda (zemin + duvarlar): bunlar da kutunun ışığından doğar ---- */
function buildFloorItem(P, c) {
  const g = new Graphics(); c.addChild(g);
  if (P.holo) {
    P.box(g, 0, 0, -16, 17.5, 12, 16, 0);
    for (let i = 0; i <= 17; i++) g.moveTo(...I(i, 0)).lineTo(...I(i, 12));
    for (let j = 0; j <= 12; j++) g.moveTo(...I(0, j)).lineTo(...I(17.5, j));
    g.stroke({ width: 1, color: HOLO, alpha: .28 });
    return () => {};
  }
  P.box(g, 0, 0, -16, 17.5, 12, 16, 0x24153b);
  for (let i = 0; i < 17; i++) for (let j = 0; j < 12; j++) {
    const col = (i + j) % 2 ? 0x2c1a48 : 0x281641;
    g.poly([...I(i, j), ...I(i + 1, j), ...I(i + 1, j + 1), ...I(i, j + 1)]).fill(col);
  }
  for (let i = 0; i <= 17; i++) g.moveTo(...I(i, 0)).lineTo(...I(i, 12));
  for (let j = 0; j <= 12; j++) g.moveTo(...I(0, j)).lineTo(...I(17.5, j));
  g.stroke({ width: 1, color: 0x82f5b8, alpha: .05 });
  for (const yy of [4.75, 7.05]) for (let k = 0; k < 34; k += 2) {
    g.poly([...I(k * .5 + .1, yy), ...I(k * .5 + .4, yy), ...I(k * .5 + .4, yy + .1), ...I(k * .5 + .1, yy + .1)]).fill({ color: 0xffc85a, alpha: .35 });
  }
  g.moveTo(...I(0, 12)).lineTo(...I(17.5, 12)).lineTo(...I(17.5, 0)).stroke({ width: 2, color: 0x82f5b8, alpha: .45 });
  return () => {};
}
function buildWallsItem(P, c) {
  const bg = new Graphics(); c.addChild(bg);
  P.box(bg, 0, -.4, 0, 17.5, .4, 150, 0x2a1a45);
  const F = P.face(0, -.4, 0, 17.5, .4, 150);
  for (let k = 0; k < 6; k++) {
    const u0 = .04 + k * .16;
    P.quad(bg, F, u0, .32, u0 + .12, .7, 0x1a2550);
    if (!P.holo) {
      P.quad(bg, F, u0 + .01, .34, u0 + .11, .68, 0x22346a);
      bg.poly([...F(u0 + .02, .4), ...F(u0 + .05, .66), ...F(u0 + .07, .66), ...F(u0 + .04, .4)]).fill({ color: 0x9fdcff, alpha: .12 });
    }
  }
  P.box(bg, 0, -.05, 118, 17.5, .12, 6, 0x5a4384);
  P.box(bg, 0, -.05, 104, 17.5, .1, 4, 0x82f5b8, .5);
  c.addChild(P.onL(P.text('GÜNGÖR DIGITAL', 22, 0xeafff4, '900',
    { letterSpacing: 6, dropShadow: { color: 0x82f5b8, blur: 10, distance: 0, alpha: 1, angle: 0 } }), F(.5, .86)));
  const lg = new Graphics(); c.addChild(lg);
  P.box(lg, -.4, 0, 0, .4, 4.6, 150, 0x24163c);
  P.box(lg, -.4, 6.8, 0, .4, 2.4, 150, 0x24163c);
  P.box(lg, -.4, 4.6, 80, .4, 2.2, 70, 0x24163c);
  const FR = P.faceR(-.4, 0, 0, .4, 9.2, 150);
  for (let k = 0; k < 3; k++) { const v = .22 + k * .2; P.quad(lg, FR, .05, v, .4, v + .1, 0x1a1030); }
  P.quad(lg, FR, .78, .3, .95, .62, 0x1a1030);
  const door = (u, v) => I(0, 4.6 + u * 2.2, v * 80);
  P.poly(lg, [...door(0, 0), ...door(1, 0), ...door(1, 1), ...door(0, 1)], 0x3d2c5e);
  if (!P.holo) {
    for (let k = 1; k < 8; k++) lg.moveTo(...door(0, k / 8)).lineTo(...door(1, k / 8));
    lg.stroke({ width: 1, color: 0x1a1030, alpha: .9 });
    for (let k = 0; k < 8; k++) lg.poly([...door(k / 8, 1.0), ...door((k + .5) / 8, 1.0), ...door((k + .5) / 8, 1.08), ...door(k / 8, 1.08)]).fill({ color: 0xffc85a, alpha: .9 });
  }
  return () => {};
}

let walls;
function kur() {
  cam.removeChildren().forEach(c => c.destroy({ children: true }));
  parts.length = 0; debris.length = 0;
  floorL = new Container(); objL = new Container(); objL.sortableChildren = true;
  maskL = new Container(); fxN = new Graphics(); fxA = new Graphics(); fxA.blendMode = 'add';
  beamG = new Graphics(); beamG.blendMode = 'add';
  labelL = new Container(); ambient = new Graphics(); ambient.blendMode = 'add';
  darkG = new Graphics(); coneMask = new Graphics();
  cam.addChild(floorL, objL, darkG, coneMask, maskL, beamG, fxN, fxA, ambient, labelL);

  items = DEFS.map((d, idx) => {
    const it = { ...d, idx, state: 'off', hover: false, pulse: 0 };
    it.solid = new Container(); it.holo = new Container();
    it.hg = new Graphics(); it.solid.addChild(it.hg);
    it.upS = d.build(P, it.solid, it);
    it.upH = d.build(PH, it.holo, it);
    it.holo.blendMode = 'add';
    it.solid.zIndex = it.holo.zIndex = d.z ?? d.rank * 1000 + d.x + d.w + d.y + d.d;
    it.holo.zIndex += .5;
    objL.addChild(it.solid, it.holo);
    it.upS(0, 0); it.upH(0, 0);
    const b = it.solid.getLocalBounds();
    it.b = { x: b.minX - 30, y: b.minY - 50, r: b.maxX + 30, btm: b.maxY + 8 };
    it.mS = new Graphics(); it.mH = new Graphics(); maskL.addChild(it.mS, it.mH);
    it.solid.mask = it.mS; it.holo.mask = it.mH;
    it.solid.visible = false; it.holo.visible = false;
    it.cx = d.x + d.w / 2;
    if (!d.line) {
      const A = I(d.x, d.y, d.H), B = I(d.x + d.w, d.y, d.H), B0 = I(d.x + d.w, d.y, 0), C0 = I(d.x + d.w, d.y + d.d, 0), E0 = I(d.x, d.y + d.d, 0), E = I(d.x, d.y + d.d, d.H);
      it.solid.hitArea = new Polygon([...A, ...B, ...B0, ...C0, ...E0, ...E]);
      it.label = makeLabel(it); labelL.addChild(it.label);
      it.pin = makePin(it); labelL.addChild(it.pin);
    }
    return it;
  });
  crates = []; crateG = new Graphics(); crateG.zIndex = 3000; objL.addChild(crateG);
  // köşe küpü (sitedeki gibi sağ alt köşede)
  if (corner) corner.c.destroy({ children: true });
  corner = makeCorner(); app.stage.addChildAt(corner.c, app.stage.getChildIndex(flashG));
  coneR = 0; coneA = 0; dark = .55;
  objL.mask = coneMask;
  IT = 0; done = false; beltOn = false; sent = 0; updateCounter();
  document.getElementById('fb-gec').hidden = false;
    closeCard();
  fit(); placeCorner();
  INTRO_END = scanSchedule();
  if (reduced) finishIntro();
}

function makeLabel(it) {
  const c = new Container();
  const t = new Text({ text: it.title, style: { fontFamily: FONT, fontSize: 12, fontWeight: '700', fill: 0xffffff } });
  t.resolution = 3; t.anchor.set(0, .5);
  const badge = it.game ? 38 : 0, h = 24, w = 26 + t.width + 12 + badge;
  const bg = new Graphics();
  bg.roundRect(-w / 2, -h, w, h, 12).fill({ color: 0x170c2a, alpha: .9 }).stroke({ width: 1.5, color: it.color, alpha: .9 });
  bg.poly([-6, 0, 6, 0, 0, 7]).fill({ color: 0x170c2a, alpha: .9 });
  bg.circle(-w / 2 + 13, -h / 2, 4.5).fill(it.color);
  bg.circle(-w / 2 + 13, -h / 2, 8).fill({ color: it.color, alpha: .25 });
  t.position.set(-w / 2 + 24, -h / 2);
  c.addChild(bg, t);
  if (it.game) {
    const bx = w / 2 - badge - 4;
    bg.roundRect(bx, -h + 4, badge, h - 8, 8).fill(0x82f5b8);
    const o = new Text({ text: 'OYNA', style: { fontFamily: FONT, fontSize: 9, fontWeight: '900', fill: 0x1b0f2e } });
    o.resolution = 3; o.anchor.set(.5); o.position.set(bx + badge / 2, -h / 2); c.addChild(o);
  }
  const p = I(it.x + it.w / 2, it.y + it.d / 2, it.H + 8);
  c.position.set(p[0], p[1]); c.baseY = p[1];
  c.scale.set(0); c.eventMode = 'static'; c.cursor = 'pointer';
  c.on('pointerover', () => hoverOn(it)); c.on('pointerout', () => hoverOff(it));
  c.on('pointertap', e => { e.stopPropagation(); openCard(it); });
  return c;
}

function makePin(it) {
  const c = new Container(), g = new Graphics();
  g.circle(0, 0, 15).fill({ color: it.color, alpha: .22 });
  g.circle(0, 0, 7.5).fill(it.color).stroke({ width: 2.5, color: 0xffffff });
  if (it.game) g.circle(7, -7, 3.5).fill(0x82f5b8).stroke({ width: 1.5, color: 0x170c2a });
  c.addChild(g);
  const p = I(it.x + it.w / 2, it.y + it.d / 2, it.H + 4);
  c.position.set(p[0], p[1]); c.baseY = p[1];
  c.visible = false; c.eventMode = 'static'; c.cursor = 'pointer';
  c.hitArea = new Polygon([-22, -22, 22, -22, 22, 22, -22, 22]);
  c.on('pointertap', e => { e.stopPropagation(); openCard(it); });
  return c;
}

/* ---- etkileşim ---- */
let hovered = null, openIt = null;
function hoverOn(it) { if (!done) return; hovered = it; it.hover = true; }
function hoverOff(it) { it.hover = false; if (hovered === it) hovered = null; }
function wireItem(it) {
  if (it.line) return;
  const s = it.solid; s.eventMode = 'static'; s.cursor = 'pointer';
  s.on('pointerover', () => hoverOn(it)); s.on('pointerout', () => hoverOff(it));
  s.on('pointertap', e => { e.stopPropagation(); openCard(it); });
}
const kart = document.getElementById('fb-kart');
function openCard(it) {
  if (!done) return;
  openIt = it;
  document.getElementById('fb-etiket').textContent = it.tag;
  document.getElementById('fb-baslik').textContent = it.title;
  document.getElementById('fb-metin').textContent = it.desc;
  const a = document.getElementById('fb-link'); a.href = it.url; a.textContent = it.cta || 'Detaylı bilgi →';
  if (/^https?:/.test(it.url)) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); a.removeAttribute('rel'); }
  kart.style.setProperty('--renk', '#' + it.color.toString(16).padStart(6, '0'));
  placeCard(); kart.classList.add('acik');
  const lp = cam.toLocal((it.pin?.visible ? it.pin : it.label).getGlobalPosition()); fx.sparks(lp.x, lp.y, 14, it.color);
}
function placeCard() {
  if (!openIt) return;
  const p = (openIt.pin?.visible ? openIt.pin : openIt.label).getGlobalPosition(), W = app.screen.width, H = app.screen.height;
  const cw = kart.offsetWidth || 260, ch = kart.offsetHeight || 170;
  const left = clamp(p.x - cw / 2, 10, W - cw - 10);
  const top = p.y - 40 - ch > 10 ? p.y - 40 - ch : clamp(p.y + 14, 10, H - ch - 10);
  kart.style.left = left + 'px'; kart.style.top = top + 'px';
}
function closeCard() { openIt = null; kart.classList.remove('acik'); }
document.getElementById('fb-kapat').onclick = closeCard;
addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
app.stage.on('pointertap', () => closeCard());
app.stage.on('pointermove', e => { mouse.x = e.global.x / app.screen.width - .5; mouse.y = e.global.y / app.screen.height - .5; });
document.getElementById('fb-gec').onclick = () => finishIntro();
function updateCounter() {}

/* ---- giriş: köşedeki küpten ışık süzülür ---- */
const APPEAR = .7, POP = 1.4, CONE0 = 1.5, CONE_LEN = 2.4, ROOM0 = 2.2, SCAN0 = 3.6, SCAN_STEP = .28, SCAN_LEN = .8, RMAX = 1700;
let corner = null, darkG = null, coneMask = null, coneR = 0, coneA = 0, dark = .55, INTRO_END = 9;

function grad(x0, y0, x1, y1, c0, c1) {
  try { const f = new FillGradient(x0, y0, x1, y1); f.addColorStop(0, c0); f.addColorStop(1, c1); return f; } catch { return c0; }
}
// Sitedeki .hero-cube SVG'si (viewBox 0 0 100 100), rotate(-15deg); kapak: translateY(-13) rotate(-21deg), merkez %94 %18
function makeCorner() {
  const c = new Container(), glow = new Graphics(), body = new Graphics(), mouth = new Graphics(), lid = new Container(), lidG = new Graphics();
  glow.blendMode = 'add'; mouth.blendMode = 'add';
  c.addChild(glow, body, mouth, lid); lid.addChild(lidG);
  const TOP = [50, 3, 93, 26, 50, 51, 7, 26];
  body.poly(TOP).fill(0x244f54).stroke({ width: 1.2, color: 0xa7ffda });
  body.poly([50, 10, 80, 26, 50, 44, 20, 26]).fill({ color: 0x93ffd0, alpha: .88 });
  body.poly([7, 26, 50, 51, 50, 97, 7, 73]).fill(grad(7, 26, 50, 97, 0x8de6ce, 0x4ca394));
  body.poly([50, 51, 93, 26, 93, 73, 50, 97]).fill(grad(50, 26, 93, 97, 0xa3f6d2, 0x52bc9e));
  body.moveTo(7, 26).lineTo(50, 51).lineTo(93, 26).moveTo(50, 51).lineTo(50, 97).stroke({ width: .6, color: 0xceffe6, alpha: .56 });
  lidG.poly(TOP).fill(grad(7, 3, 93, 51, 0xe1ffe9, 0x8cf6cc)).stroke({ width: .65, color: 0xceffe6 });
  const ox = 7 + .94 * 86, oy = 3 + .18 * 48;          // transform-origin: 94% 18% (fill-box)
  lid.pivot.set(ox, oy);
  c.pivot.set(50, 50); c.rotation = -15 * Math.PI / 180;
  c.eventMode = 'static'; c.cursor = 'pointer';
  c.on('pointertap', e => { e.stopPropagation(); if (done) kur(); });
  return { c, glow, mouth, lid, ox, oy, open: 0, pop: false, appearS: 0, glowI: 0 };
}
function placeCorner() {
  const W = app.screen.width, H = app.screen.height;
  const small = W < 480, cw = small ? clamp(W * .2, 64, 92) : clamp(W * .118, 90, 164), sc = cw / 100;   // sitedeki --cube-width
  corner.c.scale.set(sc * corner.appearS);
  corner.c.position.set(W - (small ? 14 : clamp(W * .11, 36, 180)) - cw / 2, H - cw * .62 - H * .06 + Math.sin(T * 1.6) * 2.5);
}
function coneOrigin() { return cam.toLocal(corner.c.toGlobal({ x: 50, y: 24 })); }
function coneAngles(O) {
  const as = [[-400, -175], [575, -175], [-400, 500]].map(([x, y]) => { let a = Math.atan2(y - O.y, x - O.x); if (a < 0) a += Math.PI * 2; return a; });
  const a0 = Math.min(...as) - .1, a1 = Math.max(...as) + .1;
  return [(a0 + a1) / 2, (a1 - a0) / 2];
}
function fan(O, R, sp = 1) {
  const [m, hw] = coneAngles(O), out = [O.x - 14, O.y + 4, O.x + 14, O.y - 4];
  for (let i = 0; i <= 32; i++) { const a = m + hw * sp - 2 * hw * sp * i / 32; out.push(O.x + Math.cos(a) * R, O.y + Math.sin(a) * R); }
  return out;
}
function drawCone(O, R, a) {
  beamG.clear();
  if (a <= 0 || R <= 0) return;
  [[1, .045], [.78, .045], [.52, .055], [.28, .07]].forEach(([sp, al]) => beamG.poly(fan(O, R, sp)).fill({ color: HOLO, alpha: al * a }));
  const [m, hw] = coneAngles(O);
  for (const e of [m - hw, m + hw]) beamG.moveTo(O.x, O.y).lineTo(O.x + Math.cos(e) * R, O.y + Math.sin(e) * R).stroke({ width: 1.5, color: 0xc9ffdf, alpha: .4 * a });
  // süzülen ışık huzmeleri
  for (let k = 0; k < 9; k++) {
    const ang = m + hw * .9 * Math.sin(k * 12.9898), r = R * ((T * .18 + k / 9) % 1), L = 40 + 50 * Math.abs(Math.sin(k * 3.1));
    beamG.moveTo(O.x + Math.cos(ang) * r, O.y + Math.sin(ang) * r).lineTo(O.x + Math.cos(ang) * (r + L), O.y + Math.sin(ang) * (r + L))
      .stroke({ width: 2, color: 0xeafff8, alpha: .35 * a * (1 - r / R) });
  }
  // hologram yansıtma çizgileri
  items.forEach(it => {
    if (it.state === 'holo' || it.state === 'scan') {
      const q = I(it.x + it.w / 2, it.y + it.d / 2, it.H * .6);
      beamG.moveTo(O.x, O.y).lineTo(q[0], q[1]).stroke({ width: 1, color: HOLO, alpha: .1 + .1 * Math.random() });
    }
  });
}
function drawDark(O, R, a) {
  darkG.clear();
  if (a <= 0) return;
  darkG.rect(-3000, -3000, 6000, 6000).fill({ color: 0x07030f, alpha: a });
  if (R > 0) darkG.poly(fan(O, R, 1)).cut();
}

function scanSchedule() {
  const O = coneOrigin();
  items.forEach(it => { const q = I(it.x + it.w / 2, it.y + it.d / 2, it.H * .3); it.dist = Math.hypot(q[0] - O.x, q[1] - O.y); });
  items.filter(i => i.room).forEach((it, k) => { it.dist = 0; it.scanAt = ROOM0 + k * .45; it.scanLen = 1.1; });
  const st = items.filter(i => !i.line).sort((a, b) => a.dist - b.dist);
  st.forEach((it, k) => { it.scanAt = SCAN0 + k * SCAN_STEP; });
  const last = SCAN0 + (st.length - 1) * SCAN_STEP + SCAN_LEN;
  items.filter(i => i.line && !i.room).sort((a, b) => a.dist - b.dist).forEach((it, k) => { it.scanAt = last + .1 + k * .2; });
  return Math.max(...items.map(i => i.scanAt + (i.scanLen ?? SCAN_LEN)));
}

function finishIntro() {
  INTRO_END = scanSchedule();
  IT = INTRO_END + .01;
  Object.assign(corner, { appearS: 1, pop: true, open: 1, glowI: 1 });
  coneR = RMAX; dark = 0;
  items.forEach(it => { if (it.state !== 'done') settle(it); });
  startPlay();
}
function settle(it) {
  it.state = 'done'; it.solid.visible = true; it.solid.mask = null;
  it.mS.destroy(); it.mH.destroy(); it.holo.destroy({ children: true }); it.holo = null;
  wireItem(it);
}
function startPlay() {
  if (done) return;
  done = true; beltOn = true; dark = 0;
  items.forEach(it => { if (it.state !== 'done') settle(it); });
  items.forEach((it, k) => { if (it.label) it.labelAt = T + k * .07; });
  document.getElementById('fb-gec').hidden = true;
    armT = 0;
  const st = items.filter(i => !i.line);
  for (const x of [4.7, 7.9, 11.1, 14.3]) crates.push({ x, prevX: x, bob: 0, stripes: st.filter(i => i.cx < x).sort((p, q) => p.cx - q.cx).map(i => i.color) });
}

function intro(dt) {
  if (done) return;
  IT += dt;
  const t = IT, cn = corner;
  cn.appearS = backOut(clamp(t / APPEAR));
  if (t > APPEAR * .6 && t < POP) {
    cn.glowI = clamp((t - APPEAR * .6) / (POP - APPEAR * .6));
    cn.lid.rotation = (Math.random() - .5) * .07 * cn.glowI;
    if (Math.random() < .35) { const O = coneOrigin(), a = rnd(0, 6.28);
      parts.push({ x: O.x + Math.cos(a) * 70, y: O.y + Math.sin(a) * 40, tx: O.x, ty: O.y, t: 0, max: .35, s: 2, c: 0x82f5b8, add: true, homing: true }); }
  }
  if (t >= POP && !cn.pop) {
    cn.pop = true; flash = .28; shake = 6;
    const O = coneOrigin();
    fx.sparks(O.x, O.y, 44, 0x82f5b8, { spread: 280, up: 320 });
    fx.sparks(O.x, O.y, 18, 0xffffff, { spread: 200, up: 260 });
    fx.dust(O.x, O.y + 10, 10);
    for (let k = 0; k < 14; k++) parts.push({ x: O.x + rnd(-20, 20), y: O.y, vx: rnd(-220, 120), vy: -rnd(120, 340), g: 760, t: 0, max: rnd(.9, 1.4),
      s: rnd(2.5, 5.5), c: [0xa9fbd2, 0x72cca9, 0xeafff8][k % 3], shard: true, rot: rnd(0, 6), vr: rnd(-10, 10) });
  }
  if (cn.pop) cn.open = Math.min(1, cn.open + dt * 3.2);
  const k = clamp((t - CONE0) / CONE_LEN);
  coneR = RMAX * (k * k * (3 - 2 * k)) ** .85;
  coneA = clamp((t - CONE0) / .35);
  dark = .55 * (1 - clamp((t - (CONE0 + CONE_LEN * .85)) / 1.4));
  items.forEach(it => {
    if (it.state === 'off' && coneR > 0 && coneR >= it.dist) { it.state = 'holo'; it.holoAt = t; it.holo.visible = true; }
    if (it.state === 'holo' && t >= it.scanAt) { it.state = 'scan'; it.scanAt = Math.max(it.scanAt, t); it.solid.visible = true; }
    if (it.state === 'scan' && t >= it.scanAt + (it.scanLen ?? SCAN_LEN)) {
      settle(it);
      const q = I(it.x + it.w / 2, it.y + it.d / 2, 10); fx.dust(q[0], q[1], 8, { v: .8 });
    }
  });
  if (t >= INTRO_END) startPlay();
}

/* ---- kol + kasalar ---- */
let armT = 0;
const SHOULDER = I(.6, 4.45, 22), PILE = I(.62, 3.35, 36), DROP = I(1.55, 5.8, 46);
function drawArm(g, tgt, carry) {
  const L1 = 46, L2 = 40, sx = SHOULDER[0], sy = SHOULDER[1];
  let dx = tgt[0] - sx, dy = tgt[1] - sy, d = Math.min(Math.hypot(dx, dy), L1 + L2 - 1);
  const base = Math.atan2(dy, dx), a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const e1 = [sx + Math.cos(base - a) * L1, sy + Math.sin(base - a) * L1], e2 = [sx + Math.cos(base + a) * L1, sy + Math.sin(base + a) * L1];
  const el = e1[1] < e2[1] ? e1 : e2;
  const hx = sx + Math.cos(base) * d, hy = sy + Math.sin(base) * d;
  const seg = (ax, ay, bx, by) => {
    g.moveTo(ax, ay).lineTo(bx, by).stroke({ width: 13, color: 0x160d28, cap: 'round' });
    g.moveTo(ax, ay).lineTo(bx, by).stroke({ width: 8, color: 0xa58bd2, cap: 'round' });
    g.moveTo(ax, ay - 2).lineTo(bx, by - 2).stroke({ width: 1.5, color: 0xf3e4ff, alpha: .55, cap: 'round' });
  };
  g.moveTo(sx, sy + 10).lineTo(sx, sy).stroke({ width: 14, color: 0x6f58a0 });
  seg(sx, sy, el[0], el[1]); seg(el[0], el[1], hx, hy);
  g.circle(sx, sy, 7).fill(0x35204f).stroke({ width: 2, color: 0xc9ffdf });
  g.circle(el[0], el[1], 6).fill(0x35204f).stroke({ width: 2, color: 0xc9ffdf });
  g.moveTo(hx - 7, hy).lineTo(hx - 7, hy + 9).moveTo(hx + 7, hy).lineTo(hx + 7, hy + 9).stroke({ width: 3, color: 0xbda3e5, cap: 'round' });
  if (carry) { const s = .3; const c0 = [hx, hy + 22]; const pts = (x, y, z) => { const q = I(x, y, z); return [q[0] + c0[0], q[1] + c0[1]]; };
    const A = pts(-s, -s, 20), B = pts(s, -s, 20), C = pts(s, s, 20), E = pts(-s, s, 20), C0 = pts(s, s, 0), E0 = pts(-s, s, 0), B0 = pts(s, -s, 0);
    g.poly([...E, ...C, ...C0, ...E0]).fill(shade(0x8c6bbf, .74)); g.poly([...B, ...C, ...C0, ...B0]).fill(shade(0x8c6bbf, .52)); g.poly([...A, ...B, ...C, ...E]).fill(shade(0x8c6bbf, 1.12)); }
}

const stationsByX = () => items.filter(i => !i.line).sort((a, b) => a.cx - b.cx);
function playStep(dt) {
  crateG.clear();
  const armIt = items.find(i => i.id === 'arm');
  if (!done || armIt.state !== 'done') return;
  // kol döngüsü
  const per = 2.4, prev = armT; armT += dt;
  const p = (armT % per) / per, pp = (prev % per) / per;
  let tgt, carry;
  if (p < .35) { const f = easeInOut(p / .35); tgt = [lerp(PILE[0], DROP[0], f), lerp(PILE[1], DROP[1], f) - Math.sin(f * Math.PI) * 30]; carry = true; }
  else if (p < .45) { tgt = DROP; carry = p < .4; }
  else if (p < .85) { const f = easeInOut((p - .45) / .4); tgt = [lerp(DROP[0], PILE[0], f), lerp(DROP[1], PILE[1], f) - Math.sin(f * Math.PI) * 30]; carry = false; }
  else { tgt = PILE; carry = p > .95; }
  if (pp < .4 && p >= .4) crates.push({ x: 1.55, stripes: [], prevX: 1.55, bob: 1 });
  // kasalar
  const st = stationsByX();
  for (let i = crates.length - 1; i >= 0; i--) {
    const k = crates[i]; k.prevX = k.x; k.x += dt * 1.35; k.bob = Math.max(0, k.bob - dt * 4);
    for (const s of st) if (k.prevX < s.cx && k.x >= s.cx) {
      k.stripes.push(s.color); s.pulse = 1;
      const q = I(k.x, 5.8, 44); fx.sparks(q[0], q[1], 8, s.color, { spread: 90, up: 110 });
    }
    if (k.x > 16.9) {
      crates.splice(i, 1); sent++; updateCounter();
      items.find(j => j.id === 'dock').flash = 1;
      const q = I(16, 5.8, 40); fx.sparks(q[0], q[1], 14, 0x82f5b8);
    }
  }
  for (const k of crates) {
    const x0 = k.x - .32, z0 = 20 + k.bob * 10;
    P.box(crateG, x0, 5.45, z0, .64, .7, 20, 0x8c6bbf);
    const F = P.face(x0, 5.45, z0, .64, .7, 20);
    k.stripes.forEach((c, i) => P.quad(crateG, F, .06, .08 + i * .095, .94, .08 + i * .095 + .07, c));
    crateG.moveTo(...I(x0 + .32, 5.45, z0 + 20)).lineTo(...I(x0 + .32, 6.15, z0 + 20)).stroke({ width: 2, color: 0x82f5b8, alpha: .7 });
  }
  drawArm(crateG, tgt, carry);
}

/* ---- parçacık çizimi ---- */
const dustMotes = Array.from({ length: 46 }, () => ({ x: rnd(-380, 560), y: rnd(-160, 480), v: rnd(4, 14), s: rnd(.6, 1.8), p: rnd(0, 6) }));
function drawFx(dt) {
  fxN.clear(); fxA.clear(); ambient.clear();
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i]; q.t += dt;
    if (q.t >= q.max) { parts.splice(i, 1); continue; }
    const f = q.t / q.max;
    if (q.homing) { q.x = lerp(q.x, q.tx, .18); q.y = lerp(q.y, q.ty, .18); }
    else { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.dust) { q.vx *= .94; q.vy *= .94; } }
    if (q.shard) { q.rot += q.vr * dt; const ca = Math.cos(q.rot) * q.s, sa = Math.sin(q.rot) * q.s;
      fxN.poly([q.x + ca, q.y + sa, q.x - sa * .6, q.y + ca * .6, q.x - ca, q.y - sa, q.x + sa * .6, q.y - ca * .6]).fill({ color: q.c, alpha: 1 - f * f }); continue; }
    if (q.dust) fxN.circle(q.x, q.y, q.s * (1 + f * 1.4)).fill({ color: q.c, alpha: .35 * (1 - f) });
    else { fxA.circle(q.x, q.y, q.s * (1 - f * .5)).fill({ color: q.c, alpha: 1 - f }); fxA.circle(q.x, q.y, q.s * 3).fill({ color: q.c, alpha: .15 * (1 - f) }); }
  }
  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i]; d.t += dt;
    d.vz -= 700 * dt; d.z += d.vz * dt; d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.z < 0) { d.z = 0; d.vz *= -.35; d.vx *= .6; d.vy *= .6; }
    const a = 1 - clamp((d.t - 1.6) / .6);
    if (a <= 0) { debris.splice(i, 1); continue; }
    if (d.z === 0 && d.t < 1.7) { const q = I(d.x, d.y); fxN.ellipse(q[0], q[1], 6, 3).fill({ color: 0, alpha: .15 * a }); }
    P.box(fxN, d.x, d.y, d.z, d.s, d.s, d.s * 40, d.c, a);
  }
  for (const m of dustMotes) {
    m.y -= m.v * dt; m.x += Math.sin(T * .5 + m.p) * 4 * dt;
    if (m.y < -170) { m.y = 480; m.x = rnd(-380, 560); }
    ambient.circle(m.x, m.y, m.s).fill({ color: 0xc9ffdf, alpha: .18 + .12 * Math.sin(T * 2 + m.p) });
  }
}

/* ---- ana döngü ---- */
function fit() {
  const W = app.screen.width, H = app.screen.height;
  const bx0 = -400, bx1 = 575, by0 = -175, by1 = 500;
  let s = Math.min(W / (bx1 - bx0), H / (by1 - by0)) * .98;
  if (W < 700) s = Math.min(W / 680, H / (by1 - by0) * 1.12);   // telefonda kenarlar hafif kırpılır, fabrika büyür
  const sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake;
  cam.scale.set(s);
  cam.x = W / 2 - (bx0 + bx1) / 2 * s - mouse.x * 14 + sx;
  cam.y = H / 2 - (by0 + by1) / 2 * s - mouse.y * 10 + sy;
}

kur();

app.ticker.add(tk => {
  const dt = Math.min(tk.deltaMS / 1000, 1 / 20);
  T += dt;
  intro(dt);
  // köşe küpü + ışık konisi
  {
    const cn = corner, op = easeOut(cn.open);
    placeCorner();
    cn.lid.rotation = cn.pop ? (-21 * Math.PI / 180) * op + (done ? Math.sin(T * 1.3) * .025 : 0) : cn.lid.rotation;
    cn.lid.position.set(cn.ox, cn.oy - 13 * op);
    cn.mouth.clear(); cn.glow.clear();
    const gi = Math.max(cn.glowI * .7, op);
    for (let r = 30; r <= 110; r += 8) cn.glow.circle(50, 52, r).fill({ color: 0x73eab6, alpha: .02 * gi * (.85 + .15 * Math.sin(T * 3)) });
    if (op > 0) {
      cn.mouth.poly([50, 10, 80, 26, 50, 44, 20, 26]).fill({ color: 0xc9ffe6, alpha: .5 * op });
      cn.mouth.ellipse(50, 26, 18 * op, 9 * op).fill({ color: 0xffffff, alpha: .7 });
    }
    const O = coneOrigin();
    drawCone(O, done ? RMAX : coneR, done ? .5 + .08 * Math.sin(T * 1.7) : coneA);
    drawDark(O, coneR, done ? 0 : dark);
    if (objL.mask) {
      if (done) { objL.mask = null; coneMask.clear(); coneMask.visible = false; }
      else coneMask.clear().poly(fan(O, Math.max(coneR, 1), 1)).fill(0xffffff);
    }
  }
  // istasyonlar
  items.forEach(it => {
    if (it.state === 'off') return;
    it.upS(T, dt);
    if (it.holo) {
      it.upH(T, dt);
      const fade = clamp((IT - it.holoAt) / .4);
      const fl = Math.random() < .06 ? .25 : .8 + .2 * Math.sin(T * 50 + it.idx);
      it.holo.alpha = fade * fl;
      it.holo.x = Math.random() < .03 ? rnd(-3, 3) : 0;
      const b = it.b, k = it.state === 'scan' ? easeInOut(clamp((IT - it.scanAt) / (it.scanLen ?? SCAN_LEN))) : 0;
      const sy = lerp(b.btm, b.y, k);
      it.mS.clear().rect(b.x, sy, b.r - b.x, b.btm - sy + 40).fill(0xffffff);
      it.mH.clear().rect(b.x, b.y - 80, b.r - b.x, sy - b.y + 80).fill(0xffffff);
      if (it.state === 'scan') {
        fxA.moveTo(b.x + 20, sy).lineTo(b.r - 20, sy).stroke({ width: 10, color: HOLO, alpha: .18 });
        fxA.moveTo(b.x + 20, sy).lineTo(b.r - 20, sy).stroke({ width: 2, color: 0xeafff8, alpha: .95 });
        if (Math.random() < .7) parts.push({ x: rnd(b.x + 30, b.r - 30), y: sy, vx: rnd(-30, 30), vy: rnd(-90, -20), g: 200, t: 0, max: rnd(.3, .6), s: rnd(1, 2.2), c: HOLO, add: true });
      }
    }
    // üzerine gelme halkası
    if (it.label) {
      it.hg.clear();
      it.pulse = Math.max(0, it.pulse - dt * 2.5);
      const on = it.hover || openIt === it;
      const target = on ? -4 : 0; it.solid.y = lerp(it.solid.y, target, .2);
      if (on || it.pulse > 0) {
        const e = .12, pts = [...I(it.x - e, it.y - e, 6), ...I(it.x + it.w + e, it.y - e, 6), ...I(it.x + it.w + e, it.y + it.d + e, 6), ...I(it.x - e, it.y + it.d + e, 6)];
        const a = on ? .7 + .3 * Math.sin(T * 6) : it.pulse;
        it.hg.poly(pts).fill({ color: it.color, alpha: .12 * a }).stroke({ width: 2, color: it.color, alpha: a });
      }
      const L = it.label, compact = app.screen.width < 600;
      L.visible = !compact;
      it.pin.visible = compact && done && T >= (it.labelAt ?? 1e9);
      if (it.pin.visible) {
        const f = clamp((T - it.labelAt) / .45);
        it.pin.scale.set(backOut(f) * (1 + (openIt === it ? .25 : .08 * Math.sin(T * 4 + it.idx))) / cam.scale.x);
        it.pin.y = it.pin.baseY + it.solid.y;
      }
      if (done && T >= (it.labelAt ?? 1e9)) {
        const f = clamp((T - it.labelAt) / .45), sc = backOut(f) * (on ? 1.12 : 1) * (1 + it.pulse * .12);
        L.scale.set(lerp(L.scale.x, sc, f < 1 ? 1 : .25));
        L.y = L.baseY + Math.sin(T * 2 + it.idx) * 2.5 + it.solid.y;
      }
    }
  });
  playStep(dt);
  drawFx(dt);
  // flaş
  flash = Math.max(0, flash - dt * 1.6); flashG.clear();
  if (flash > 0) flashG.rect(0, 0, app.screen.width, app.screen.height).fill({ color: 0xeafff8, alpha: flash });
  shake = Math.max(0, shake - dt * 22);
  fit(); placeCard();
});

document.addEventListener('visibilitychange', () => { document.hidden ? app.ticker.stop() : app.ticker.start(); });
