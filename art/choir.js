// Three rivals, drawn by code: choirmaster (tall, robe and baton), shush (small, wrapped in scarves) and copycat (patchwork cloak, mirror mask).
// shushTail is the loose end of the scarf on its own, frame for frame in the same place as in shush.
//   node tools/sheet.mjs art/choir.js copycat out.png 4      to look at them
import { Px, sheet } from './kit.js';

// colour ramps, dark to light. The last tone is the rim light
const ROBE = ['#16122e', '#231d4c', '#372e7a', '#5c52c0', '#a6a2ff'], ROBE2 = ['#0f0c20', '#171332', '#221c4c', '#383078', '#5a52a8'], HAND = ['#4a4474', '#6f689c', '#9d98c4', '#c9c8e6', '#f2f2ff'], WHITE = ['#7078a0', '#a4acc8', '#d4dae6', '#f4f6f6', '#ffffff'];
const BRASS = ['#3b2430', '#6e4430', '#a8713a', '#dba650', '#ffe39a'], PLUM = ['#2c1236', '#4c1f54', '#743272', '#a45296', '#e08cc4'], TEAL = ['#0f2c38', '#1a4a56', '#2a7076', '#46a09a', '#8ee0cc'], SEAM = ['#0f1c30', '#1a1a3c', '#28204a', '#3a2c5e', '#5a4a80'], LOOSE = ['#8a4a2a', '#d08a34', '#ffc24e', '#ffe08a', '#fff6d0'], MITT = ['#5a3050', '#94587a', '#cc8ca4', '#f0bcc4', '#ffe6e0'], BOOT = ['#1e1430', '#33233f', '#523850', '#7c566a', '#a8808a'];
const MIRROR = ['#4a5a84', '#7c90b4', '#aec2d8', '#dcebf4', '#ffffff'];
const PATCH = [['#4c1730', '#7e2638', '#b83e42', '#e06a52', '#ffa880'], ['#5a3420', '#90582a', '#cc8c34', '#f0bc54', '#ffe49c'], ['#12343c', '#1e5658', '#2f8078', '#54b09a', '#a0e8c8'], ['#2e1c52', '#4a3080', '#6e4cb0', '#9c7ade', '#d4bcff'], ['#24401e', '#3c662c', '#64923c', '#98c058', '#d4ec98'], ['#1c2c5a', '#2c4a88', '#4472b8', '#72a4dc', '#b8dcf8']];
const LINE = '#0e0a1e', DARK = '#120d26', CYAN = '#c8fff6', CYAN2 = '#62d8e4', VIO = ['#6a35c8', '#a05cf0', '#d9a2ff', '#fff0ff'];

const S = Math.sin, C = Math.cos, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, mix = (P, Q, t) => [lerp(P[0], Q[0], t), lerp(P[1], Q[1], t)];
const noise = (x, y, s = 0) => { const n = S(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const tone = (ramp, l) => ramp[l > .9 ? 4 : l > .6 ? 3 : l > .2 ? 2 : l > -.3 ? 1 : 0];
const light = (nx, ny, nz) => nx * -.52 + ny * -.68 + nz * .5; // from the upper left
// a rounded lump. paint(nx, ny) may pick another ramp for each spot
function ball(p, cx, cy, rx, ry, ramp, bias = 0, paint = null) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny; if (d <= 1) p.set(x, y, tone(paint ? paint(nx, ny) : ramp, light(nx, ny, Math.sqrt(1 - d)) + bias)); }
}
// a tapering limb
function limb(p, x0, y0, x1, y1, r0, r1, ramp, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = lerp(r0, r1, t), ox = x - x0 - dx * t, oy = y - y0 - dy * t, d = (ox * ox + oy * oy) / (r * r); if (d <= 1) p.set(x, y, tone(ramp, light(ox / r, oy / r, Math.sqrt(1 - d)) + bias));
  }
}
// draw a part on its own picture, give it a dark edge, then lay it on top
function part(p, draw) { const q = new Px(p.w, p.h); draw(q); q.outline(LINE); p.blit(q); }
// the figure comes apart and drifts up. t 0..1, 1 = gone
function dissolve(p, t, rise, ramp) {
  const q = new Px(p.w, p.h);
  if (t < 1) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (!p.has(x, y)) continue; const n = noise(x >> 1, y >> 1) * .65 + noise(x >> 2, y >> 2, 3) * .35, k = n - t * 1.05; if (k < 0) continue;
    q.set(x + S(y * .35 + t * 7) * t * 5, y - t * rise * (.4 + n * 1.2), ramp[k < .1 ? 4 : k < .22 ? 3 : k < .4 ? 2 : 1]);
  }
  p.c.set(q.c); p.g.set(q.g);
}
// struck: everything flashes pale for a moment
function flash(p) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.has(x, y)) { const i = (y * p.w + x) * 4, l = p.c[i] + p.c[i + 1] + p.c[i + 2]; p.set(x, y, l < 80 ? '#5f5cae' : l < 260 ? '#b9c4ff' : '#f4f6ff', l >= 80); } }
// the pale trail of something fast, from angle a0 to a1, widest at a1. sq flattens it onto the ground
function trail(p, cx, cy, r, a0, a1, wide, sq, cols) { for (let k = 0; k <= 90; k++) { const t = k / 90, a = lerp(a0, a1, t); for (let j = 0; j < wide * t; j++) { const x = cx + C(a) * (r - j), y = cy + S(a) * (r - j) * sq; if (!p.has(x, y)) p.glow(x, y, cols[j < wide * t * .35 ? 2 : j < wide * t * .7 ? 1 : 0]); } } }

// ---- choirmaster
// the brass snuffer he wears: (x, y) is the middle of the crown, tilt in radians, f shows the dark under the rim
function snuffer(p, x, y, tilt, f = true) {
  const h = 27, R = (u, v) => [x + u * C(tilt) - v * S(tilt), y + u * S(tilt) + v * C(tilt)], wide = (v) => 2.6 + v / h * 6.4 + (v > 20 ? (v - 20) * .42 : 0), rim = wide(h) - 1.4;
  for (let k = 0; k < 26; k++) { const a = k / 26 * 2 * PI, [a1, b1] = R(C(a) * 2.8, -2.6 + S(a) * 2.8); p.set(a1, b1, BRASS[a > 2.4 && a < 5.4 ? 4 : 2]); } // the ring on top
  for (let v = 0; v <= h; v += .5) { const w = wide(v); for (let u = -w; u <= w; u += .5) { const n = u / w; let l = -n * .85 + .26 - v / h * .1; if (v > h - 2.5) l += .4; if (v > 19 && v < 20.6 || v > 8 && v < 9.2) l -= .75; if (n > -.6 && n < -.36 && v > 3 && v < h - 4) l = 1; const [a, b] = R(u, v); p.set(a, b + (f ? 0 : (1 - n * n) * Math.max(0, v - h + 7) * .35), tone(BRASS, l)); } }
  if (!f) return null;
  for (let u = -rim; u <= rim; u += .5) for (let v = 0; v < 7 * Math.sqrt(1 - (u / (rim + .5)) ** 2); v += .5) { const [a, b] = R(u, h - 1 + v); p.set(a, b, v < 1 ? BRASS[0] : DARK); }
  return [R(-3, h + 2.5), R(5, h + 2.5)];
}
function eye(p, x, y, r) { x = Math.round(x); y = Math.round(y); if (r <= 0) p.rect(x - 1, y, 3, 1, CYAN2, true); else if (r < 1.5) { p.rect(x - 1, y - 1, 2, 2, CYAN2, true); p.glow(x - 1, y - 1, CYAN); } else { p.ellipse(x - .5, y - .5, r, r, CYAN2, true); p.ellipse(x - .5, y - .5, r - .9, r - .9, CYAN, true); } }
// a white baton with a cork grip. a: angle, len: how long, tip 0..4: how brightly the end glows
function baton(p, x, y, a, len, tip) {
  const dx = C(a), dy = S(a), ex = x + dx * len, ey = y + dy * len; part(p, (q) => { q.line(x, y, ex, ey, WHITE[2], 2); q.line(x, y, ex, ey, WHITE[4]); limb(q, x - dx * 5, y - dy * 5, x - dx, y - dy, 2.4, 1.5, BRASS, .15); });
  if (tip > 1) p.ellipse(ex, ey, tip + 1, tip + 1, VIO[1], true); if (tip) { p.ellipse(ex, ey, tip * .8 + .6, tip * .8 + .6, VIO[2], true); p.ellipse(ex, ey, tip * .5 + .5, tip * .5 + .5, VIO[3], true); }
  if (tip > 2) for (let k = 0; k < 4; k++) for (let r = tip + 2; r < tip * 2 + 2; r++) p.glow(ex + [1, 0, -1, 0][k] * r, ey + [0, 1, 0, -1][k] * r, VIO[r < tip * 2 ? 2 : 1]);
}
// h1: the hand with the baton, h2: the other. Both are measured from the feet
function master(p, dir, o) {
  const { ph = 0, sway = 0, bob = 0, lean = 0, kneel = 0, tilt = 0, e = 2.2, h1 = [17, -40], h2 = [-13, -36], a = -.9, len = 36, tip = 0, notes = 0, arc = null } = o, f = dir === 'f', G = 120, cx = 72, sx = cx + lean, top = G - 58 + bob + kneel, H1 = [sx + h1[0], G + h1[1] + bob + kneel * .8], H2 = [sx + h2[0], G + h2[1] + bob + kneel * .8];
  const arm = (s, H, R) => part(p, (q) => { const ax = sx + s * 6, ay = top + 5, ex = (ax + H[0]) / 2 + s * 3, ey = (ay + H[1]) / 2 + 5; limb(q, ax, ay, ex, ey, 3.8, 2.8, R); limb(q, ex, ey, H[0], H[1], 2.8, 2.4, R);
    const [wx, wy] = mix([ex, ey], H, .8); q.poly([[ex, ey], [wx, wy - 1], [wx, wy + 2], [lerp(ex, H[0], .45), lerp(ey, H[1], .45) + 8]], R[1]); q.line(ex, ey + 2, lerp(ex, H[0], .45), lerp(ey, H[1], .45) + 7, R[3]); // the wide sleeve
    limb(q, wx, wy, lerp(wx, H[0], .5), lerp(wy, H[1], .5), 2.6, 2.6, WHITE, .1); ball(q, H[0], H[1], 2.6, 2.4, HAND, .15); });
  const lead = () => { baton(p, H1[0], H1[1], a, len, tip); arm(1, H1, f ? ROBE : ROBE2); };
  if (arc) trail(p, sx + 2, G - 36, ...arc, VIO);
  arm(-1, H2, f ? ROBE2 : ROBE); if (!f) lead();
  part(p, (q) => { // the robe: narrow in the waist, wide where it glides over the floor
    for (let y = Math.round(top); y <= G + 2; y++) { const t = (y - top) / (G + 1 - top), w = 7.6 * Math.sqrt(Math.min(1, (y - top + 1.5) / 5)) - S(Math.min(1, t * 2.2) * PI) * 1.4 + 9 * t ** 2.2 + kneel * .3 * t, mx = lerp(sx, cx - sway * 2, t ** .8) + S(ph + t * 3) * t * 1.2, tail = t ** 5 * (4 + sway * 3);
      for (let x = Math.round(mx - w - tail); x <= mx + w; x++) { const n = x < mx ? (x - mx) / (w + tail) : (x - mx) / w; if (y > G + 1 - n * n * 3 + S(n * 11 + ph) * 1.1) continue; let l = -n * .55 - .12 + S(n * 10 + ph * .5 + t) * t * .35 - t * .12; if (n > -.62 && n < -.34) l += .55 - t * .15; if (n > .72 && n < .9) l += .5; if (n < -.86) l = .95; q.set(x, y, tone(ROBE, l)); } }
    if (f) for (let k = 0; k < 5; k++) { const y = top + 13 + k * 7, t = (y - top) / (G - top); q.set(lerp(sx, cx - sway * 2, t ** .8) + 2, y, WHITE[2]); }
  });
  part(p, (q) => { if (f) { q.poly([[sx - 7, top + 1], [sx + 1, top + 3], [sx - 3, top + 10]], WHITE[3]); q.poly([[sx + 2, top + 3], [sx + 9, top + 1], [sx + 6, top + 10]], WHITE[2]); q.line(sx + 2, top + 4, sx + 5, top + 9, WHITE[1]); q.rect(sx - 6, top, 14, 2, WHITE[3]); } else q.poly([[sx - 7, top - 1], [sx + 7, top - 1], [sx + 5, top + 3], [sx - 5, top + 3]], WHITE[2]); });
  let eyes; part(p, (q) => { eyes = snuffer(q, sx + 1 + S(tilt) * 14, top - 31 + Math.abs(tilt) * 3, tilt, f); });
  if (f) lead(); if (eyes) for (const [x, y] of eyes) eye(p, x, y, e);
  for (let k = 0; k < notes * 6; k++) { const t = (k / 6 + ph / 7) % 1, x = Math.round(sx + S(k * 2.3) * 46), y = Math.round(G - 14 - t * 78); if (p.has(x, y) || p.has(x + 2, y - 5)) continue; p.rect(x, y, 3, 2, VIO[k % 2 ? 2 : 1], true); p.rect(x + 2, y - 5, 1, 5, VIO[2], true); p.glow(x + 3, y - 4, VIO[2]); }
}
const wave = (i, n = 6) => S(i / n * 2 * PI);
export const choirmaster = sheet({ w: 144, h: 136, foot: 16, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => master(p, d, { ph: i * PI / 3, bob: Math.round(wave(i)), tilt: wave(i) * .04, a: -.95 + wave(i + 1) * .16, h1: [17, -41 + wave(i + 1) * 1.5] }) },
  walk: { n: 6, fps: 8, draw: (p, i, d) => master(p, d, { ph: i * PI / 3, bob: Math.round(-1 + wave(i) * 1.4), lean: 4, sway: 2.2 + wave(i) * .5, tilt: .08, a: -.5 + wave(i) * .08, h1: [18, -38], h2: [-15, -33 + wave(i)] }) },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => master(p, d, { ph: i, lean: -i * 1.6, tilt: -.05 * i, h1: [[15, -46], [8, -43], [-8, -44], [-14, -46]][i], h2: [-13 - i, -30], a: [-1.1, -3.6, -3.4, -3.25][i], tip: i * .6, e: 2.2 + i * .3 }) },
  sweep: { n: 5, fps: 14, loop: false, draw: (p, i, d) => master(p, d, [{ ph: 1, lean: 1, h1: [-12, -38], a: 2.7, tip: 1, e: 2.8, arc: [44, 3.7, 2.7, 6, .75] }, { ph: 2, lean: 5, h1: [8, -28], h2: [-14, -40], a: 1.15, len: 30, tip: 1.5, e: 2.8, tilt: .06, arc: [48, 3.1, 1.15, 12, .7] }, { ph: 3, lean: 8, h1: [20, -33], h2: [-15, -42], a: .2, len: 40, tip: 1.5, e: 2.8, tilt: .12, sway: 2, arc: [58, 2.4, .1, 14, .62] }, { ph: 4, lean: 7, h1: [21, -42], h2: [-15, -41], a: -.35, len: 38, tip: 1, e: 2.6, tilt: .1, sway: 2, arc: [58, .7, -.35, 7, .7] }, { ph: 5, lean: 3, h1: [18, -42], a: -.75, tilt: .04 }][i]) },
  ring_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => master(p, d, { ph: i, bob: -i, tilt: -.03 * i, h1: [[18, -52], [20, -66], [20, -77], [20, -78]][i], h2: [-14, -36 - i * 2], a: [-1.2, -1.45, -1.57, -1.57][i], len: 30, tip: i + 1, e: 2.2 + i * .3 }) },
  ring: { n: 4, fps: 14, loop: false, draw: (p, i, d) => { master(p, d, [{ ph: 1, lean: 4, h1: [21, -56], h2: [-14, -40], a: -.5, tip: 3, e: 2.8, tilt: .08, arc: [56, -1.4, -.75, 8, 1] }, { ph: 2, lean: 7, kneel: 7, h1: [21, -27], h2: [-15, -42], a: .72, len: 31, tip: 3.4, e: 3, tilt: .18, sway: 2, arc: [52, -.8, .55, 10, 1] }, { ph: 3, lean: 7, kneel: 8, h1: [21, -27], h2: [-15, -40], a: .72, len: 31, tip: 2, e: 2.8, tilt: .2, sway: 2 }, { ph: 4, lean: 4, kneel: 4, h1: [20, -32], a: .4, len: 34, tip: 0, tilt: .1, sway: 1 }][i]);
    if (i === 1 || i === 2) for (let k = 0; k < 44; k++) { const a = k / 44 * 2 * PI, r = i === 1 ? 10 : 18; if (i === 1 || k % 4 < 2) p.glow(121 + C(a) * r, 119 + S(a) * r * .42, VIO[i === 1 ? 3 : 1]); } } }, // a ring runs out from where the tip lands
  call: { n: 6, fps: 8, loop: false, draw: (p, i, d) => { const u = [.25, .7, 1, 1, 1, .45][i], k = [0, 0, -3, 2, -3, 0][i]; master(p, d, { ph: i * 1.1, bob: -u * 3, tilt: -.08 * u, h1: [17 + u * 11, -42 - u * 20 + k], h2: [-14 - u * 15, -36 - u * 28 - k], a: -.95 + u * .25 + k * .05, len: 34, tip: u * 1.6, e: 2.2 + u, notes: u >= .7 ? 1 : 0 }); } },
  stun: { n: 4, fps: 6, draw: (p, i, d) => { const s = S(i * PI / 2); master(p, d, { ph: i * PI / 2, kneel: 13, lean: 5, tilt: .4 + s * .07, bob: Math.round(s), h1: [18, -24], h2: [-9, -23], a: 1.05, len: 18, e: i === 2 ? 0 : 1 }); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { master(p, d, { ph: i, lean: -6 + i * 2, tilt: -.2 + i * .1, a: -1.4, h1: [18, -46], h2: [-16, -44], e: 1 }); if (!i) flash(p); } },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => { // the robe comes apart, and the brass rolls away whole
    if (i < 6) { master(p, d, { ph: i, kneel: Math.min(16, i * 5), lean: 4, tilt: .2, h1: [18, -30], h2: [-11, -28], a: .9, len: 24, e: i ? 0 : 1 }); dissolve(p, [.05, .2, .38, .56, .74, .9][i], 26, ROBE); }
    const [x, y, tl] = [[79, 32, .2], [81, 44, .34], [84, 62, .6], [95, 99, 1.1], [105, 108, 1.75], [110, 109, 1.4], [114, 109, 1.64], [115, 109, 1.57]][i]; part(p, (q) => snuffer(q, x, y, tl, i > 2 || d === 'f')); } },
} });

// ---- shush
// the loose scarf end: a ribbon along a few points, striped, with a fringe
function ribbon(p, pts, glow = false) {
  const N = pts.length - 1, at = (t) => { const k = Math.min(N - 1, Math.floor(t * N)), u = t * N - k, P = (j) => pts[Math.max(0, Math.min(N, j))], c = (a) => .5 * (2 * P(k)[a] + (P(k + 1)[a] - P(k - 1)[a]) * u + (2 * P(k - 1)[a] - 5 * P(k)[a] + 4 * P(k + 1)[a] - P(k + 2)[a]) * u * u + (3 * P(k)[a] - P(k - 1)[a] - 3 * P(k + 1)[a] + P(k + 2)[a]) * u ** 3); return [c(0), c(1)]; };
  part(p, (q) => { let run = 0, last = at(0); const n = 160; for (let k = 0; k <= n; k++) { const t = k / n, A = at(t), B = at(Math.min(1, t + .01)), D = at(Math.max(0, t - .01)); let dx = B[0] - D[0], dy = B[1] - D[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; run += Math.hypot(A[0] - last[0], A[1] - last[1]); last = A; const w = 1.6 + t * 1.9;
    for (let u = -w; u <= w; u += .5) { const up = dx > 0 ? u : -u; if (t > .95 && Math.round(u + 8) % 2) continue; const stripe = run % 9 > 6.4, l = up < -w * .4 ? 4 : up < w * .45 ? 2 : 1; q.set(A[0] - dy * u, A[1] + dx * u, stripe ? PLUM[l === 4 ? 4 : 3] : LOOSE[l], glow); } } });
}
// h1, h2: hands, from the feet. mood: open, shut, laugh, dizzy. tail: the ribbon's points, from the feet
function hush(p, dir, o, only) {
  const { ph = 0, y = 0, x = 0, squash = 0, lean = 0, step = 0, h1 = [5, -20], h2 = [-9, -11], finger = false, mood = 'open', look = 1, tail = null } = o, f = dir === 'f', G = 64 + y, cx = 48 + x, hx = cx + lean, hy = G - 28 + squash, w = 10 + squash * .35;
  const T = (tail || [[-7, -21 + squash], [-14, -21 + S(ph) * 1.5], [-21, -15 + S(ph + 1) * 2.5], [-29, -14 + S(ph + 2.2) * 3], [-35, -9 + S(ph + 3.2) * 3]]).map(([a, b]) => [cx + a, G + b]);
  if (only) return ribbon(p, T, true); if (f) ribbon(p, T);
  // turns of cloth that run round her: plum and teal by turns, dark where one goes under the next
  const wrap = (turns, slope, at) => (nx, ny) => { const b = (ny + nx * slope - nx * nx * .22) * turns + at; return b - Math.floor(b) < .16 ? SEAM : Math.floor(b) % 2 ? TEAL : PLUM; };
  for (const s of [-1, 1]) part(p, (q) => { const lift = Math.max(0, s * step) * 4, fx = cx + s * 4 + s * step * 2; limb(q, cx + s * 4, G - 8, fx, G - 3 - lift, 2.6, 2, BOOT); ball(q, fx + 1.5, G - 1.5 - lift, 3.4, 2, BOOT, .2); });
  const hand = (H, s) => part(p, (q) => { const X = cx + H[0], Y = G + H[1]; limb(q, cx + s * 7, G - 16 + squash, X, Y, 3, 2.5, s > 0 ? PLUM : TEAL); ball(q, X, Y, 3, 2.8, MITT, .2); if (finger && s > 0) { q.rect(X - 1, Y - 8, 2, 7, MITT[4]); q.rect(X + 1, Y - 7, 1, 6, MITT[2]); } });
  if (!f) hand(h1, 1); hand(h2, -1);
  part(p, (q) => { ball(q, lerp(cx, hx, .4), G - 12 + squash * .5, w, 9.5 - squash * .3, TEAL, .05, wrap(2, -.35, 6.5)); for (let k = -1; k < 2; k++) q.rect(cx + k * 5 - 1, G - 4, 2, 2 + (k & 1), PLUM[2]); });
  part(p, (q) => { q.poly([[hx - 2, hy - 9], [hx - 9, hy - 11], [hx - 7, hy - 16]], PLUM[3]); q.line(hx - 3, hy - 10, hx - 7, hy - 16, PLUM[4]); q.poly([[hx - 1, hy - 9], [hx + 3, hy - 16], [hx + 7, hy - 12]], PLUM[2]); q.line(hx - 1, hy - 10, hx + 3, hy - 16, PLUM[3]); }); // the ends are tied on top
  part(p, (q) => { ball(q, hx, hy, 11, 10.4, TEAL, .1, wrap(2.3, .3, 6.2)); ball(q, hx - 1, hy - 10, 2.6, 2, PLUM, .3); });
  if (f) { // the gap in the wrapping, and wide eyes
    p.ellipse(hx + 1.5, hy - .5, 9.4, 3.6, DARK); for (const k of [-3, 6]) { const X = hx + k, Y = hy - .5;
      if (mood === 'open') { p.ellipse(X, Y, 3.4, 3.8, CYAN2, true); p.ellipse(X, Y - .3, 2.7, 3, '#f4fffc', true); p.rect(X + look, Y - 1, 2, 3, DARK); } else if (mood === 'laugh') { p.line(X - 3, Y + 1, X, Y - 2, CYAN, 1, true); p.line(X, Y - 2, X + 3, Y + 1, CYAN, 1, true); p.line(X - 2, Y + 1, X, Y - 1, CYAN2, 1, true); p.line(X, Y - 1, X + 2, Y + 1, CYAN2, 1, true); } else if (mood === 'shut') p.rect(X - 2, Y, 5, 1, CYAN2, true); else { p.ellipse(X, Y, 3.2, 3.2, '#f4fffc', true); const a = ph + k; p.rect(X + C(a) * 1.4 - .5, Y + S(a) * 1.4 - .5, 2, 2, DARK); } } }
  part(p, (q) => { for (let k = -9; k <= 9; k++) { const Y = hy + 9 + (1 - (k / 9) ** 2) * 2.4; for (let j = -2; j <= 2; j++) q.set(hx + k, Y + j, PLUM[j < -1 ? 4 : j < 1 ? (k < 2 ? 3 : 2) : 1]); } }); // a thick turn round the neck
  if (!f) ribbon(p, T); if (f) hand(h1, 1);
}
const HUSH = {
  idle: { n: 6, fps: 6, pose: (i) => ({ ph: i * PI / 3, squash: [0, 0, 1, 1, 1, 0][i], finger: true, h1: [3, -16 + [0, 0, 1, 1, 1, 0][i]], look: i > 3 ? -1 : 1 }) },
  walk: { n: 6, fps: 9, pose: (i) => ({ ph: i * PI / 3, y: -Math.round(Math.abs(wave(i)) * 2), lean: 3, step: S(i * PI / 3 + .5), h1: [11, -19 + wave(i) * 2], h2: [-10, -18 - wave(i) * 2] }) },
  slam_w: { n: 4, fps: 6, loop: false, pose: (i) => ({ ph: i, squash: 2 + i * 1.6, lean: -i, h1: [12 + i, -16 - i * 6], h2: [-11 - i, -15 - i * 5], tail: [[[-7, -20], [-15, -22], [-22, -20], [-29, -22], [-34, -27]], [[-7, -18], [-16, -22], [-22, -28], [-25, -36], [-22, -43]], [[-6, -17], [-15, -23], [-19, -33], [-16, -43], [-7, -47]], [[-6, -16], [-15, -22], [-20, -33], [-16, -44], [-5, -48]]][i] }) },
  slam: { n: 4, fps: 14, loop: false, pose: (i) => [{ y: -13, x: 3, lean: 2, step: .8, h1: [15, -36], h2: [-11, -34], tail: [[-4, -20], [-12, -32], [-2, -43], [11, -44], [22, -38]] }, { y: -10, x: 9, lean: 4, step: -.8, h1: [13, -24], h2: [2, -26], tail: [[2, -19], [11, -33], [23, -31], [30, -18], [32, -2]] }, { x: 11, squash: 6, lean: 4, h1: [13, -9], h2: [-10, -9], tail: [[5, -14], [13, -17], [20, -9], [26, -2], [32, -2]] }, { x: 9, squash: 3, lean: 2, h1: [12, -11], h2: [-10, -11], tail: [[5, -16], [13, -13], [20, -5], [27, -3], [33, -4]] }][i] },
  gloat: { n: 4, fps: 8, pose: (i) => ({ ph: i * PI / 2, y: [0, -1, 0, -2][i], squash: [1, 0, 1, 0][i], lean: [-1, 0, 1, 0][i], mood: 'laugh', h1: [4, -17], h2: [-5, -10] }) },
  stun: { n: 4, fps: 6, pose: (i) => ({ ph: i * PI / 2, squash: 5, lean: [3, 5, 3, 1][i], mood: 'dizzy', h1: [11, -5], h2: [-11, -5], tail: [[-6, -14], [-14, -11], [-21, -4], [-28, -2], [-35, -3 - (i & 1)]] }) },
  hurt: { n: 2, fps: 10, loop: false, pose: (i) => ({ x: -4 + i * 2, lean: -4 + i * 2, mood: 'shut', h1: [12, -24], h2: [-12, -24], tail: [[-4, -20], [-12, -27], [-20, -28], [-27, -33], [-34, -31]] }) },
  die: { n: 8, fps: 8, loop: false, pose: (i) => ({ ph: i, squash: Math.min(6, i * 2), mood: 'shut', h1: [10, -12], h2: [-10, -12], tail: [[[-7, -19], [-14, -23], [-20, -19], [-27, -21], [-33, -16]], [[-6, -22], [-12, -29], [-19, -25], [-25, -29], [-31, -24]], [[2, -26], [-6, -32], [-13, -27], [-20, -32], [-27, -28]], [[6, -20], [-1, -27], [-8, -21], [-16, -26], [-23, -20]], [[10, -13], [2, -18], [-6, -11], [-13, -16], [-21, -11]], [[12, -6], [4, -10], [-4, -4], [-12, -8], [-20, -4]], [[13, -2], [5, -4], [-3, -1], [-11, -4], [-20, -1]], [[13, -1], [5, -3], [-3, 0], [-11, -3], [-20, 0]]][i] }) }, // she is gone, and the scarf floats down
};
const hushes = (only) => sheet({ w: 96, h: 80, foot: 16, anims: Object.fromEntries(Object.entries(HUSH).map(([name, { n, fps, loop, pose }]) => [name, { n, fps, loop, draw(p, i, d) {
  const o = pose(i); if (name === 'die') { if (!only && i < 6) { hush(p, d, o); dissolve(p, [.05, .22, .4, .58, .76, .9][i], 18, PLUM); } hush(p, d, o, true); if (!only) { const q = new Px(p.w, p.h); hush(q, d, o, true); q.g.fill(0); for (let k = 3; k < q.g.length; k += 4) q.g[k] = q.c[k]; p.blit(q); } return; }
  hush(p, d, o, only); if (name === 'hurt' && !i) flash(p); } }])) });
export const shush = hushes(false), shushTail = hushes(true);

// ---- copycat
const scrap = (a, b) => PATCH[(((Math.floor(a) * 2 + Math.floor(b) * 3 + (noise(Math.floor(a), Math.floor(b)) > .6 ? 1 : 0)) % 6) + 6) % 6], seam = (a) => { const f = a - Math.floor(a); return f < .13; };
// a piece of the cloak between four corners: a - b is the top edge, d - c the hem
function patchwork(q, a, b, c, d, across, down, ph = 0, dim = 0) {
  const n = Math.ceil(Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - d[0], c[1] - d[1])) * 1.6), m = Math.ceil(Math.max(Math.hypot(d[0] - a[0], d[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])) * 1.6);
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / m, [x, y] = mix(mix(a, b, u), mix(d, c, u), v), hem = 1 - Math.abs(S(u * across * PI)) * .07; if (v > hem) continue; const U = u * across + S(v * 3) * .15, V = v * down, stitched = seam(U) || seam(V); let l = .42 - u * .3 - v * .25 + S(u * across * PI * 1.1 + ph + v) * .38 - dim; if (v > hem - .06) l = .75 - dim; if (stitched) l = -.35; q.set(x, y, tone(scrap(U, V), l)); }
}
// the mirror: a smooth disc in a thin brass rim. shine -1..1 is where the bright band lies, sq flattens it, tilt turns it
function mirror(q, x, y, shine, sq = 1, tilt = 0, r = 8.6) {
  for (let b = -r; b <= r; b += .5) for (let a = -r; a <= r; a += .5) { const d = Math.hypot(a, b) / r; if (d > 1) continue; const k = (a * .8 + b * .6) / r - shine; let col; if (d > .86) col = BRASS[a + b < -3 ? 4 : a + b < 4 ? 3 : 1]; else if (Math.abs(k) < .17 || k > .3 && k < .4) col = MIRROR[4]; else col = MIRROR[b / r > .42 ? 1 : b / r > .3 ? 0 : b / r < -.35 ? 3 : 2]; const X = a, Y = b * sq; q.set(x + X * C(tilt) - Y * S(tilt), y + X * S(tilt) + Y * C(tilt), col, col === MIRROR[4]); }
}
// h1, h2: hands, from the feet. drape: how far the cloak hangs from each hand (0 = no cloak in it)
function cat(p, dir, o) {
  const { ph = 0, x = 0, y = 0, lean = 0, kneel = 0, tilt = 0, step = 0, sway = 0, shine = -.4, h1 = [16, -24], h2 = [-15, -22], d1 = 0, d2 = 0, swirl = null } = o, f = dir === 'f', G = 80, cx = 56 + x, sx = cx + lean, top = G - 34 + y + kneel, hx = sx + 1 + S(tilt) * 9, hy = top - 8 + Math.abs(tilt) * 2;
  const H = (h) => [sx + h[0], G + h[1] + y + kneel * .7], H1 = H(h1), H2 = H(h2);
  const arm = (s, P, dr) => { const a = [sx + s * 6, top + 4]; if (dr) part(p, (q) => patchwork(q, a, P, [P[0] + s * dr * .1, P[1] + dr], [sx + s * 5, G - 6], 4, 4, ph)); part(p, (q) => { const e = [(a[0] + P[0]) / 2 + s * 2, (a[1] + P[1]) / 2 + 3]; limb(q, ...a, ...e, 3.4, 2.7, s > 0 ? PATCH[3] : PATCH[0]); limb(q, ...e, ...P, 2.7, 2.2, s > 0 ? PATCH[5] : PATCH[1]); }); part(p, (q) => { ball(q, P[0], P[1], 2.7, 2.5, WHITE, .1); q.set(P[0] + s * 3, P[1] - 2, WHITE[3]); q.set(P[0] + s * 3, P[1], WHITE[3]); q.set(P[0] + s, P[1] - 3, WHITE[4]); }); };
  const whirl = () => { const [a0, a1, r, sq] = swirl; part(p, (q) => { for (let j = 0; j <= 220; j++) { const t = j / 220, a = lerp(a0, a1, t), out = r * (.45 + .55 * Math.sqrt(t)) - Math.abs(S(t * 5 * PI)) * 3; for (let b = 5; b <= out; b += .5) { const v = b / r, U = t * 5, V = v * 4; let l = .3 + S(t * 15) * .4 - v * .1; if (seam(U) || seam(V)) l = -.35; if (b > out - 2) l = .95; q.set(sx + C(a) * b, top + 9 + S(a) * b * sq, tone(scrap(U, V), l)); } } }); }; // the whole cloak thrown round
  if (swirl && !f) whirl(); if (!f) arm(1, H1, d1); arm(-1, H2, d2);
  for (const s of [-1, 1]) part(p, (q) => { const lift = Math.max(0, s * step) * 5, fx = cx + s * 5 + step * s * 6; limb(q, cx + s * 4, G - 9, fx, G - 3 - lift, 2.2, 1.8, BOOT); limb(q, fx - 1, G - 1.5 - lift, fx + 5, G - 1.5 - lift, 2, 1.1, BOOT, .2); q.rect(fx + 6, G - 4 - lift, 1, 3, BOOT[4]); }); // shoes that curl up
  part(p, (q) => { for (let Y = Math.round(top); Y <= G - 5; Y++) { const t = (Y - top) / (G - 7 - top), w = 8.5 * Math.sqrt(Math.min(1, (Y - top + 1.5) / 5)) + 7 * t ** 1.4 + kneel * .3 * t, mx = lerp(sx, cx - sway * 2.5, t);
    for (let X = Math.round(mx - w); X <= mx + w; X++) { const n = (X - mx) / w, hem = G - 6 - Math.abs(S(n * 2.6 * PI / 1.3 + .6)) * 3; if (Y > hem) continue; const U = (n * (1 - .22 * n * n) + 1.05) * 2.6 + 9, V = t * 3.6 + n * .35 + 4; let l = -n * .7 + .3 - t * .18 + S(n * 8 + ph + t * 2) * t * .22; if (seam(U) || seam(V)) l = -.35; if (Y > hem - 1.6) l += .35; if (n < -.88) l = .95; q.set(X, Y, tone(scrap(U, V), l)); } } });
  part(p, (q) => { const R = (a, b) => [hx + a * C(tilt) - b * S(tilt), hy + a * S(tilt) + b * C(tilt)], ear = (s, R1) => { q.poly([R(s * 2, -9), R(s * 10.5, -3), R(s * 12, -16)], R1[2]); q.line(...R(s * 2, -9), ...R(s * 12, -16), R1[4]); q.line(...R(s * 10.5, -3), ...R(s * 12, -15), R1[1]); ball(q, ...R(s * 12, -16.5), 1.8, 1.8, BRASS, .2); }; ear(-1, PATCH[0]); ear(1, PATCH[2]); // a hood with two points
    ball(q, hx, hy, 11, 11, PATCH[3], .05, (nx, ny) => Math.abs(nx + tilt) < .07 ? PATCH[1] : nx < 0 ? PATCH[0] : PATCH[2]); });
  if (f) part(p, (q) => mirror(q, hx + 1.5, hy + .8, shine, 1, tilt));
  part(p, (q) => { for (let k = -3; k <= 3; k++) { const R = PATCH[(k + 9) % 3 ? 1 : 5]; q.poly([[sx + k * 3.4 - 2.5, top + 1 - Math.abs(k) * .5], [sx + k * 3.4 + 2.5, top + 1 - Math.abs(k) * .5], [sx + k * 3.6, top + 7 - Math.abs(k)]], R[k < 0 ? 3 : 2]); } }); // a ruff of points
  if (swirl && f) whirl(); if (f) arm(1, H1, d1); else arm(-1, H2, 0);
}
const gleam = (i, n) => -1.3 + i / (n - 1) * 2.6;
export const copycat = sheet({ w: 112, h: 96, foot: 16, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => cat(p, d, { ph: i * PI / 3, y: Math.round(wave(i) * .8), tilt: wave(i) * .07, shine: gleam(i, 6), h1: [16, -26 + wave(i)], h2: [-16, -18 - wave(i)] }) },
  walk: { n: 6, fps: 8, draw: (p, i, d) => { const s = S(i * PI / 3 + .5); cat(p, d, { ph: i * PI / 3, y: Math.round(1 - Math.abs(s) * 2), lean: 4, step: s, sway: 1.2, tilt: .1, shine: gleam(i, 6), h1: [18, -30 + s * 3], h2: [-17, -30 - s * 3], d2: 20 }); } },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => cat(p, d, { ph: i, lean: -i * 1.5, kneel: i, tilt: -.05 * i, shine: gleam(i, 4), h1: [[12, -28], [4, -28], [-5, -28], [-8, -28]][i], h2: [-17 - i * 3, -24 - i * 5], d2: 14 + i * 5 }) },
  sweep: { n: 5, fps: 14, loop: false, draw: (p, i, d) => cat(p, d, [{ ph: 1, h1: [-6, -22], h2: [-20, -28], swirl: [3.5, 2.2, 40, .6], shine: -.6 }, { ph: 2, lean: 3, h1: [6, -18], h2: [-16, -28], swirl: [3.2, 1, 44, .62], shine: -.2, tilt: .06 }, { ph: 3, lean: 5, h1: [18, -20], h2: [-16, -30], swirl: [2.6, -.05, 47, .6], shine: .2, tilt: .12 }, { ph: 4, lean: 4, h1: [22, -28], h2: [-16, -28], swirl: [1.3, -.45, 46, .62], shine: .6, tilt: .1 }, { ph: 5, lean: 2, h1: [22, -30], h2: [-16, -22], d1: 22, shine: 1 }][i]) },
  call: { n: 6, fps: 8, loop: false, draw: (p, i, d) => { const u = [.3, .75, 1, 1, 1, .5][i], w = [0, 0, 1, -1, 1, 0][i]; cat(p, d, { ph: i, y: -u * 2, tilt: -.06 * u + w * .03, h1: [16 + u * 18, -26 - u * 22 + w], h2: [-16 - u * 18, -22 - u * 26 - w], d1: 16 + u * 20, d2: 16 + u * 20, shine: gleam(i, 6) }); } },
  stun: { n: 4, fps: 6, draw: (p, i, d) => { const s = S(i * PI / 2); cat(p, d, { ph: i * PI / 2, kneel: 8, lean: 3 + s, tilt: .3 + s * .1, h1: [15, -12], h2: [-13, -12], shine: s * .5 }); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { cat(p, d, { ph: i, lean: -5 + i * 2, tilt: -.25 + i * .1, h1: [19, -38], h2: [-20, -36], step: .6 }); if (!i) flash(p); } },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => { // the cloak comes apart, and the mask rocks to rest on the floor
    if (i < 6) { cat(p, d, { ph: i, kneel: Math.min(12, i * 4), lean: 2, tilt: .15, h1: [16, -20], h2: [-16, -20] }); dissolve(p, [.05, .22, .4, .58, .76, .9][i], 20, PATCH[3]); }
    const [x, y, sq, tl, sh] = [[60, 40, 1, .2, -.4], [61, 46, 1, .4, 0], [63, 58, .9, .7, .4], [66, 72, .7, .5, .8], [68, 75, .55, -.4, .2], [69, 76, .5, .3, -.3], [69, 76, .48, -.17, .3], [69, 77, .46, 0, 0]][i]; part(p, (q) => { if (i > 2) mirrorEdge(q, x, y + 2, sq, tl); mirror(q, x, y, sh, sq, tl); }); } },
} });
function mirrorEdge(q, x, y, sq, tilt) { for (let k = 0; k < 90; k++) { const a = k / 90 * 2 * PI, X = C(a) * 8.6, Y = S(a) * 8.6 * sq; for (const j of [-1, 0]) q.set(x + X * C(tilt) - Y * S(tilt), y + j + X * S(tilt) + Y * C(tilt), BRASS[1]); } }
