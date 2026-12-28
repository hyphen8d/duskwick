// Creatures of the lake: ink that has crept into things a harbour lost. Drawn by code.
//   undertow   a heap of nets with a washing line through it
//   oarlock    a small boat turned upside down, that walks on its oars
//   clanger    a ship's bell on two short legs
//   node tools/sheet.mjs art/mere.js oarlock out.png 5      to look at them
import { sheet } from './kit.js';
import { ball, dissolve, flash, limb, part, INK, BRASS, CREAM, RED, FADE } from './hush.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, LINE = '#0e0a1e', VOID = '#120d26', CYAN = '#c8fff6', CYAN2 = '#62d8e4';
const SEA = ['#10202c', '#183440', '#245058', '#38767a', '#68a89c'], ROPE = ['#3c3238', '#66584c', '#94846a', '#c0b090', '#e8dcb8'], HULL = ['#2c2440', '#46405e', '#5c6a84', '#7f98a8', '#b8d0d0'], TRIM = ['#40182e', '#702a3a', '#a84444', '#d0685a', '#f2a088'], OAR = ['#3c2834', '#644238', '#94664a', '#bc9060', '#e4c48c'], GREEN = ['#1c3a3c', '#2c5c54', '#46867a', '#74b09a', '#b4dcc0'];
const eye = (p, x, y, r, sleepy) => { x = Math.round(x); y = Math.round(y); if (sleepy) { p.rect(x - 1, y, 3, 1, CYAN2, true); return; } p.ellipse(x, y, r, r, CYAN2, true); p.ellipse(x, y, r - .8, r - .8, CYAN, true); };

// ---- undertow. arm: where the thrown line ends, from the middle and the ground
function nets(p, dir, o) {
  const { ph = 0, sx = 1, sy = 1, x = 0, arm = null, e = 2, up = 0 } = o, f = dir === 'f', G = 50, cx = 40 + x, rx = 14.5 * sx, ry = 13 * sy, cy = G - ry * .82 - up;
  part(p, (q) => { for (let k = -2; k < 3; k++) limb(q, cx + k * 5, G - 5, cx + k * 8 + S(ph + k) * 2, G - 1 + (k & 1), 2.6, 1, INK); });
  part(p, (q) => { // the heap: dark water inside, a net pulled over it
    ball(q, cx, cy, rx, ry, SEA, -.1); ball(q, cx - 7 * sx, G - 6, 8, 6, SEA, .05); ball(q, cx + 8 * sx, G - 6, 8, 6, SEA, -.15);
    for (let y = 0; y < q.h; y++) for (let X = 0; X < q.w; X++) if (q.has(X, y)) { const u = X - cx + S(y * .2 + ph) * 1.2, v = y - cy + (X - cx) ** 2 * .02, a = ((u + v) % 6 + 6) % 6, b = ((u - v) % 6 + 6) % 6; if (a < 1 || b < 1) q.set(X, y, ROPE[u + v < -8 ? 3 : u + v < 6 ? 2 : 1]); }
    for (const [u, v, r] of [[-11, -3, 2.4], [9, 4, 2.2], [2, -12, 2.2]]) ball(q, cx + u * sx, cy + v * sy, r, r, TRIM, .2); }); // floats
  // the washing line, pegged across it, with a few things nobody came back for
  part(p, (q) => { const y0 = cy - 4 * sy, at = (t) => [cx - 16 + t * 32, y0 + S(t * PI) * 5 + S(ph) * .6]; for (let t = 0; t <= 1; t += .02) q.set(...at(t), ROPE[4]); if (!f) return; const hang = (t, w, h, R, sleeves) => { const [X, Y] = at(t), s = S(ph + t * 5); for (let j = 0; j < h; j++) q.rect(Math.round(X - w / 2 + s * j / h), Math.round(Y + j), w, 1, R[j < 1 ? 4 : j > h - 2 ? 2 : 3]); if (sleeves) { q.rect(Math.round(X - w / 2 - 2), Math.round(Y), 2, 4, R[3]); q.rect(Math.round(X + w / 2), Math.round(Y), 2, 4, R[1]); } q.rect(Math.round(X - 1), Math.round(Y - 1), 1, 2, OAR[4]); }; hang(.14, 4, 8, CREAM); hang(.84, 7, 7, TRIM, true); });
  if (f) { p.ellipse(cx + 1, cy + 5 * sy, 7.5, 4.4, VOID); eye(p, cx - 2, cy + 4.5 * sy, e, e < 1); eye(p, cx + 5, cy + 4.5 * sy, e, e < 1); }
  if (arm) part(p, (q) => { const [ax, ay] = arm, X = cx + ax, Y = G + ay, n = 26; for (let i = 0; i <= n; i++) { const t = i / n, u = cx + 8 + (X - cx - 8) * t, v = cy + 2 + (Y - cy - 2) * t - S(t * PI) * 7; ball(q, u, v, 1.6, 1.6, i % 4 < 2 ? ROPE : CREAM, .15); } limb(q, X - 1, Y - 3, X + 3, Y, 2, 1.6, ROPE); q.line(X + 3, Y - 3, X + 5, Y - 1, BRASS[4]); q.line(X + 5, Y - 1, X + 3, Y + 2, BRASS[3]); }); // a hook of brass at the end
}
export const undertow = sheet({ w: 88, h: 64, foot: 14, anims: {
  idle: { n: 4, fps: 5, draw: (p, i, d) => nets(p, d, { ph: i * PI / 2, sy: [1, 1.04, 1.07, 1.03][i], sx: [1.03, 1, .98, 1.01][i] }) },
  walk: { n: 4, fps: 7, draw: (p, i, d) => nets(p, d, { ph: i * PI / 2, sx: [1.1, 1, .94, 1][i], sy: [.92, 1.02, 1.1, 1.02][i], x: [0, 1, 2, 1][i] }) },
  wind: { n: 3, fps: 6, loop: false, draw: (p, i, d) => nets(p, d, { ph: i, sx: .94 - i * .03, sy: 1.1 + i * .06, x: -i * 2, arm: [[2, -34], [-6, -40], [-14, -42]][i], e: 2.5 }) },
  atk: { n: 4, fps: 12, loop: false, draw: (p, i, d) => nets(p, d, { ph: i, x: [2, 4, 2, 0][i], sx: 1.08, sy: .94, arm: [[34, -20], [41, -8], [34, -6], [22, -5]][i], e: 2.5 }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { nets(p, d, { ph: i, x: -3 + i, sx: i ? 1.1 : .94, sy: i ? .86 : 1.05, e: 0 }); if (!i) flash(p); } },
  dry: { n: 4, fps: 6, draw: (p, i, d) => nets(p, d, { ph: i * PI / 2, sx: 1.16 + S(i * PI / 2) * .04, sy: .62 + (i & 1) * .05, up: (i & 1) * 2, e: 0 }) },
  die: { n: 6, fps: 11, loop: false, draw: (p, i, d) => { nets(p, d, { ph: i, sx: 1.1 + i * .04, sy: .9 - i * .08, e: 0 }); dissolve(p, FADE[i], 12); } },
} });

// ---- oarlock. Closed: only the hull, two oars and two eyes under its edge. open: it lies on its back
function boat(p, dir, o) {
  const { ph = 0, x = 0, y = 0, tip = 0, open = 0, step = 0, a1 = 0, a2 = 0, e = 2, rock = 0 } = o, f = dir === 'f', G = 52, cx = 48 + x, by = G - 9 - y;
  const oar = (s, a) => part(p, (q) => { const X0 = cx + s * 14, Y0 = by - 4, X1 = cx + s * (27 + a * 3), Y1 = G - 1 - a * 13; limb(q, X0, Y0, X1, Y1 - 3, 1.5, 1.4, OAR, .1); limb(q, X1, Y1 - 6, X1 + s * 3, Y1, 2.8, 3.2, OAR, .25); q.line(X1 - 1, Y1 - 5, X1 + s * 2, Y1, OAR[1]); });
  if (open) { // on its back: the inside is full of ink, and it doesn't know which way is up
    for (const s of [-1, 1]) part(p, (q) => { const a = S(ph + s) * 5; limb(q, cx + s * 15, G - 11, cx + s * 25, G - 27 + a * s, 1.5, 1.4, OAR, .1); limb(q, cx + s * 25, G - 27 + a * s, cx + s * 28, G - 34 + a * s, 2.8, 3.2, OAR, .25); });
    part(p, (q) => { for (let Y = -13; Y <= 0; Y++) { const t = -Y / 13, w = 11 + 13 * Math.sqrt(t), r = rock * (t - .3) * 3; for (let X = -w; X <= w; X++) { const n = X / w; q.set(cx + X + r, G + Y - Math.abs(n) ** 3 * 5, HULL[(Y + 20) % 4 === 0 ? 0 : n < -.6 ? 3 : n < .3 ? 2 : 1]); } } });
    part(p, (q) => { q.ellipse(cx + rock * 2, G - 13, 21, 6, TRIM[3]); q.ellipse(cx + rock * 2, G - 13, 18.6, 4.4, VOID); });
    part(p, (q) => { for (const k of [-1, 0, 1]) limb(q, cx + k * 7 + rock * 2, G - 13, cx + k * 9 + S(ph + k * 2) * 2 + rock * 2, G - 21 - (k ? 0 : 3), 4, 1.4, INK, .1); ball(q, cx + rock * 2, G - 15, 11, 7, INK, .12); });
    for (const k of [-4, 4]) { const X = cx + k + rock * 2, Y = G - 16; p.ellipse(X, Y, 3, 3, CYAN, true); p.rect(Math.round(X + C(ph * 1.5 + k) * 1.3), Math.round(Y + S(ph * 1.5 + k) * 1.3), 1, 1, VOID); p.rect(Math.round(X), Math.round(Y), 1, 1, VOID); } return;
  }
  if (!f) oar(1, a1); oar(-1, a2);
  part(p, (q) => { for (const s of [-1, 0, 1]) { const u = Math.max(0, S(step + s * 2)) * 2; limb(q, cx + s * 9, by + 2, cx + s * 10, G - 2 - u, 2.6, 2, INK); } ball(q, cx, by + 1, 17, 5, INK, 0); });
  if (f) { eye(p, cx - 1, by + 2, e, e < 1); eye(p, cx + 7, by + 2, e, e < 1); }
  // the hull: planks that run from end to end, a red band, and a keel along the top
  part(p, (q) => { for (let X = -24; X <= 24; X++) { const n = X / 24, h = 23 * (1 - Math.abs(n) ** 2.6) + 1; for (let k = 0; k <= h; k++) { const t = k / h, row = Math.floor(t * 5), seam = t * 5 - row < .16 && t > .1, l = -n * .5 + t * .9 - .1; const R = k < 4 ? TRIM : HULL; let c = l > .75 ? 4 : l > .4 ? 3 : l > .05 ? 2 : 1; if (seam) c = Math.max(0, c - 2); q.set(cx + X + tip * k * .3, by + 1 - k - (n * n) * 1.5, R[c]); } }
    for (let X = -19; X <= 19; X++) { const n = X / 24, h = 23 * (1 - Math.abs(n) ** 2.6); q.rect(Math.round(cx + X + tip * h * .3), Math.round(by - 1 - h - n * n * 1.5), 1, 3, TRIM[X < 0 ? 3 : 2]); }
    if (f) for (const [X, Y, w] of [[-13, -9, 6], [-12, -8, 1], [-8, -7, 1], [8, -14, 7], [9, -13, 1], [14, -13, 1]]) q.rect(Math.round(cx + X + tip * 3), Math.round(by + Y), w, 1, X < 0 ? GREEN[3] : HULL[0]); for (const [X, Y] of [[-17, -6], [-16, -7], [-15, -5], [13, -4], [14, -5], [4, -19], [5, -19]]) q.set(cx + X + tip * 3, by + Y, GREEN[3]); });
  if (f) oar(1, a1);
}
const row = (i) => S(i * PI / 2);
export const oarlock = sheet({ w: 96, h: 64, foot: 12, anims: {
  idle: { n: 4, fps: 5, draw: (p, i, d) => boat(p, d, { ph: i, y: [0, 0, 1, 1][i] }) },
  walk: { n: 4, fps: 9, draw: (p, i, d) => boat(p, d, { y: i % 2 * 2, step: i * PI / 2, a1: Math.max(0, row(i)) * .7, a2: Math.max(0, -row(i)) * .7, tip: row(i) * .2 }) },
  wind: { n: 3, fps: 6, loop: false, draw: (p, i, d) => boat(p, d, { x: -2 - i * 2, y: -1, tip: -.3 - i * .15, a1: .5 + i * .4, a2: .5 + i * .4, e: 2.6 }) },
  atk: { n: 3, fps: 12, draw: (p, i, d) => boat(p, d, { x: 3, y: 1 + (i & 1), step: i * 2, tip: .5, a1: [.1, .5, .2][i], a2: [.5, .1, .6][i], e: 2.6 }) },
  open: { n: 4, fps: 7, draw: (p, i, d) => boat(p, d, { open: 1, ph: i * PI / 2, rock: row(i) }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { boat(p, d, { open: 1, ph: i, rock: i ? 1 : -1 }); if (!i) flash(p); } },
  die: { n: 6, fps: 11, loop: false, draw: (p, i, d) => { boat(p, d, { open: 1, ph: i, rock: 0 }); dissolve(p, FADE[i], 14); } },
} });

// ---- clanger. a: how far the bell leans, tongue: where the clapper hangs
function bell(p, dir, o) {
  const { a = 0, x = 0, y = 0, step = 0, tongue = 0, e = 2, ring = 0, sq = 1 } = o, f = dir === 'f', G = 46, cx = 32 + x, top = G - 7 - y, at = (u, v) => [cx + u * C(a) - v * S(a), top + u * S(a) + v * C(a)];
  for (const s of [-1, 1]) part(p, (q) => { const u = Math.max(0, S(step + (s > 0 ? PI : 0))) * 3; limb(q, cx + s * 4, top - 1, cx + s * 5 + 1, G - 3 - u, 2.2, 1.6, INK); ball(q, cx + s * 5 + 2, G - 1.5 - u, 3, 1.8, INK, .2); });
  part(p, (q) => { const [X, Y] = at(tongue * 5, 3); limb(q, ...at(0, -3), X, Y, 1, 1, ROPE); ball(q, X, Y + 1, 2.6, 2.6, BRASS, .2); });
  part(p, (q) => { // the bell: narrow shoulders, a wide lip, green where the lake got at it
    for (let v = -26; v <= 0; v += .5) { const t = (v + 26) / 26, w = (6.4 + 3.4 * t + 5.4 * t ** 5) * (t < .12 ? Math.sqrt(t / .12 + .05) : 1); for (let u = -w; u <= w; u += .5) { const n = u / w; let l = -n * .8 + .35 - Math.abs(t - .5) * .2; if (Math.abs(t - .2) < .03 || Math.abs(t - .78) < .03) l -= .9; const green = S(u * .7 + 3) + S(v * .5 + u * .2) > 1.05; const k = l > .85 ? 4 : l > .5 ? 3 : l > .1 ? 2 : l > -.4 ? 1 : 0; q.set(...at(u, v * sq), (green ? GREEN : BRASS)[k]); } }
    for (let i = 0; i < 24; i++) { const g = i / 24 * 6.283; q.set(...at(C(g) * 3.4, -28 * sq + S(g) * 2.6), BRASS[g > 3 ? 4 : 1]); } });
  if (f) { const [X, Y] = at(2, -9 * sq); p.ellipse(X, Y, 6.6, 4, VOID); eye(p, ...at(-1.4, -9 * sq), e, e < 1); eye(p, ...at(5, -9 * sq), e, e < 1); }
  if (ring) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) for (let i = -4; i <= 4; i++) { const r = 19 + k * 4 + ring * 2, g = i * .1; if (k <= ring) p.glow(cx + s * r * C(g), top - 13 + S(g) * r, k ? '#d9a2ff' : '#ffe39a'); }
}
export const clanger = sheet({ w: 64, h: 60, foot: 14, anims: {
  idle: { n: 4, fps: 5, draw: (p, i, d) => bell(p, d, { a: row(i) * .06, tongue: -row(i) * .3 }) },
  walk: { n: 4, fps: 11, draw: (p, i, d) => bell(p, d, { a: row(i) * .16, y: i % 2 * 2, step: i * PI / 2, tongue: -row(i) * .7 }) },
  wind: { n: 4, fps: 6, loop: false, draw: (p, i, d) => bell(p, d, { a: -.12 - i * .16, tongue: -.6 - i * .2, y: i, e: 2.6 }) },
  atk: { n: 6, fps: 12, loop: false, draw: (p, i, d) => bell(p, d, { a: [.5, -.4, .4, -.3, .2, 0][i], tongue: [1, -1, 1, -1, .6, 0][i], y: 2 - (i & 1), ring: (i % 3) + 1, e: 0 }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { bell(p, d, { a: i ? -.2 : -.5, x: -3 + i, tongue: 1, e: 0 }); if (!i) flash(p); } },
  die: { n: 6, fps: 11, loop: false, draw: (p, i, d) => { bell(p, d, { a: .2 + i * .25, y: i > 3 ? 0 : 3 - i, tongue: .8, e: 0 }); dissolve(p, FADE[i], 12); } },
} });
