// Three creatures of the open hills, and the three who took the roads. Drawn by code.
//   mislaid                     a crooked signpost that walks when nobody looks
//   boots1, boots2, boots3      one pair of lost walking boots. A Bootmarch is a line of them
//   kitetail                    a torn kite with a tail of map scraps
//   wrongway, deadend, waymaster
//   node tools/sheet.mjs art/moor.js mislaid out.png 4      to look at them
import { Px, sheet } from './kit.js';
import { FADE, ball, dissolve, eye, flash, limb, part, tone, wisp } from './hush.js';
const WOOD = ['#33222c', '#5a3c34', '#866040', '#b58a58', '#e2c08a'], OLDW = ['#2c2430', '#4a3e44', '#6e6058', '#988870', '#c8b894'], PAINT = ['#6a5648', '#a08a68', '#d0b888', '#ecdcb0', '#fff6d8'], IRON = ['#23202e', '#3c4054', '#626a80', '#94a0b0', '#d0dae0'];
const TAN = ['#3a2028', '#6a3c2c', '#9c6438', '#c89050', '#f0c484'], BRICK = ['#3a2430', '#5e3a40', '#865450', '#aa7464', '#d4a48a'], GUM = ['#1c2c30', '#2c4a48', '#447062', '#6c9c7c', '#a8ccA0'.toLowerCase()], RED = ['#40182e', '#702a3a', '#a84444', '#d0685a', '#f2a088'], CREAM = ['#5a4656', '#8e7672', '#c2aa90', '#e6d4b0', '#fff4d8'];
const STONE = ['#2a2838', '#46445a', '#6c6a80', '#9896a6', '#ccccd4'], MOSS = ['#22343a', '#33564c', '#4c7c58', '#7aa468', '#b4cc84'], MAP = ['#6e5444', '#a88a60', '#d8c088', '#f0e0b0', '#fff8dc'], GOLD = ['#5e3a24', '#9c6a2c', '#d8a040', '#f4cc68', '#fff0b0'], BLUE = ['#222648', '#354272', '#5070a0', '#7ea4c4', '#bfe0ea'];
const CLOAK = ['#17202e', '#22344a', '#34506a', '#587c92', '#98b8c0'], UNDER = ['#10151f', '#182434', '#24384c', '#3a5468', '#5c7c8c'], HAIR = ['#5a5870', '#8a8a9e', '#bcbcc8', '#e4e4e8', '#ffffff'], SKIN = ['#4c4660', '#7a7490', '#a8a4b8', '#d0ced8', '#f2f0f4'];
const LINE = '#0e0a1e', DARK = '#120d26', VIO = ['#6a35c8', '#a05cf0', '#d9a2ff', '#fff0ff'], S = Math.sin, C = Math.cos, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, wave = (i, n = 6) => S(i / n * 2 * PI);

// a board that ends in an arrow. (x, y): where it is nailed on, a: which way it points, L: how long, h: half its height
function board(q, x, y, a, L, h, R = PAINT, back = 5, words = true, sq = 1) {
  const dx = C(a), dy = S(a), at = (u, v) => [x + u * dx - v * dy, y + (u * dy + v * dx) * sq];
  for (let u = -back; u <= L; u += .5) { const w = u > L - h * 1.2 ? (L - u) / 1.2 : h; for (let v = -w; v <= w; v += .5) { const [i, j] = at(u, v), up = v * Math.sign(dx || 1); q.set(i, j, R[Math.abs(v) > w - 1 ? (up < 0 ? 4 : 1) : Math.sin(u * 3 + v) > .93 ? 2 : 3]); } }
  if (words) for (let u = -back + 3; u < L - h - 2; u += 1) if (Math.sin(u * 1.9 + L) > -.5) { const [i, j] = at(u, -.8); q.set(i, j, R[1]); const [k, l] = at(u + 1, 1.8); if (Math.sin(u * 2.7) > 0) q.set(k, l, R[1]); }
}
const post = (q, x0, y0, x1, y1, w, R = WOOD) => { limb(q, x0, y0, x1, y1, w, w * .86, R, .05); for (let t = .15; t < .9; t += .17) { const x = lerp(x0, x1, t), y = lerp(y0, y1, t); q.line(x - 1, y, x, y - 3, R[1]); } };

// ---- mislaid
function sign(p, dir, o) {
  const { lean = 0, hop = 0, e = 0, a1 = .06, a2 = Math.PI - .16, walk = 0, x = 0, mouth = 0 } = o, f = dir === 'f', G = 54 - hop, cx = 32 + x, tx = cx + lean, ty = G - 41;
  part(p, q => { for (const [s, k] of [[-1, 0], [1, 1], [0, 2]]) limb(q, cx + s * 2, G - 5, cx + s * 7 + S(walk + k * 2) * 2, G + (hop ? 1 : 0) - (k === 2 ? 0 : 1), 2.4, 1, OLDW); }); // roots, which it walks on
  part(p, q => { post(q, cx, G - 3, tx, ty, 3); q.poly([[tx - 4, ty + 1], [tx + 4, ty + 1], [tx + 1, ty - 4]], WOOD[3]); });
  const low = () => part(p, q => board(q, lerp(cx, tx, .52), lerp(G, ty, .52), a2, 17, 4, OLDW, 6)), high = () => part(p, q => board(q, lerp(cx, tx, .8), lerp(G, ty, .8), a1, 19, 5.4, PAINT, 8, e <= 0));
  low(); high();
  if (f && e > 0) { const X = lerp(cx, tx, .8), Y = lerp(G, ty, .8), k = C(a1); eye(p, X + k * 1, Y + S(a1) * 1, e); eye(p, X + k * 8, Y + S(a1) * 8, e); if (mouth) { p.line(X + 1, Y + 3, X + k * 9, Y + 3 + S(a1) * 8, LINE); if (mouth > 1) p.line(X + 2, Y + 4, X + k * 8, Y + 4 + S(a1) * 8, LINE); } }
  part(p, q => { for (const k of [.52, .8]) q.set(lerp(cx, tx, k), lerp(G, ty, k), IRON[3]); }, null);
}
export const mislaid = sheet({ w: 64, h: 64, foot: 10, anims: {
  idle: { n: 1, fps: 1, draw: (p, i, d) => sign(p, d, { lean: 2 }) },
  still: { n: 4, fps: 3, draw: (p, i, d) => sign(p, d, { lean: 2, e: i === 3 ? .5 : 0 }) }, // caught: it plays a signpost, badly
  walk: { n: 6, fps: 10, draw: (p, i, d) => sign(p, d, { lean: [5, 2, -2, -4, -1, 3][i], hop: [0, 2, 3, 0, 2, 2][i], walk: i, e: 1.6, a1: .06 + wave(i) * .12, a2: PI - .16 + wave(i + 2) * .14 }) },
  wind: { n: 3, fps: 8, loop: false, draw: (p, i, d) => sign(p, d, { lean: -3 - i * 3, e: 2, a1: -.5 - i * .45, a2: PI + .3, mouth: 1 }) },
  atk: { n: 3, fps: 13, loop: false, draw: (p, i, d) => sign(p, d, [{ lean: 6, e: 2.2, a1: .2, a2: PI - .5, mouth: 2, x: 2 }, { lean: 12, e: 2.2, a1: .7, a2: PI - .8, mouth: 2, x: 4 }, { lean: 7, e: 1.6, a1: .4, mouth: 1, x: 2 }][i]) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { sign(p, d, { lean: -9 + i * 4, e: .5, a1: -.35, a2: PI + .4, x: -2 }); if (!i) flash(p); } },
  die: { n: 6, fps: 11, loop: false, draw: (p, i, d) => { sign(p, d, { lean: 3 + i * 3, a1: .1 + i * .24, a2: PI - .2 - i * .24 }); dissolve(p, FADE[i], 16); } },
} });

// ---- one pair of boots. l, r: [forward, up, tilt] of each
function pair(p, dir, o, kind) {
  const { l = [0, 0, 0], r = [0, 0, 0], ph = 0, flat = 0 } = o, f = dir === 'f', G = 26, [R, tall] = [[TAN, 9], [GUM, 12], [RED, 8]][kind];
  const boot = (x, [fw, up, t], n) => { const X = x + fw * .9, Y = G - up - fw * .3;
    part(p, q => { for (let k = 0; k < 2; k++) wisp(q, X - 1 + k * 2 + t * 3, Y - tall, 5 + S(ph + k * 2 + n) * 1.5, ph + k, .2, 1.4); }, null);
    part(p, q => { const a = flat ? 1.3 * (n ? 1 : -1) : t, up = (u, v) => [X + u * C(a) - v * S(a), Y - 1 + u * S(a) + v * C(a)]; limb(q, ...up(0, -tall + 1), ...up(0, -3), 2.9, 2.8, R, .1); limb(q, ...up(0, -1.4), ...up(f ? 4 : 1.4, -1), 2.4, 2.1, R, 0); for (let u = -2; u <= (f ? 6 : 3); u += .5) q.set(...up(u, 1), kind === 1 ? GUM[0] : '#241820'); q.line(...up(-2.6, -tall + 1), ...up(2.6, -tall + 1), kind === 1 ? CREAM[3] : R[4]); if (f && kind !== 1) for (const v of [-3, -5, -7]) if (v > -tall + 1) { q.set(...up(1, v), CREAM[4]); q.set(...up(2.4, v), CREAM[3]); } }); };
  boot(12, l, 0); boot(19, r, 1); if (f && !flat) { p.set(19, G - tall - 1 - r[1], '#c8fff6', true); p.set(21, G - tall - 1 - r[1], '#c8fff6', true); }
}
const boots = (k) => sheet({ w: 32, h: 32, foot: 6, anims: {
  idle: { n: 2, fps: 3, draw: (p, i, d) => pair(p, d, { ph: i, r: [0, i, 0] }, k) },
  walk: { n: 4, fps: 9, draw: (p, i, d) => pair(p, d, { ph: i, ...[{ l: [2, 0, 0], r: [-2, 1, -.2] }, { l: [0, 0, 0], r: [0, 4, .1] }, { l: [-2, 1, -.2], r: [2, 0, 0] }, { l: [0, 4, .1], r: [0, 0, 0] }][i] }, k) },
  wind: { n: 2, fps: 8, draw: (p, i, d) => pair(p, d, { ph: i, l: [0, i * 2, 0], r: [0, 2 - i * 2, 0] }, k) },
  atk: { n: 4, fps: 16, draw: (p, i, d) => pair(p, d, { ph: i, ...[{ l: [3, 0, 0], r: [-3, 2, -.3] }, { r: [0, 6, .2] }, { l: [-3, 2, -.3], r: [3, 0, 0] }, { l: [0, 6, .2] }][i] }, k) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { pair(p, d, { flat: 1, ph: i, l: [0, 1 - i, 0], r: [0, 2 - i, 0] }, k); if (!i) flash(p); } },
  die: { n: 6, fps: 12, loop: false, draw: (p, i, d) => { pair(p, d, { flat: 1 }, k); dissolve(p, FADE[i], 10); } },
} });
export const boots1 = boots(0), boots2 = boots(1), boots3 = boots(2);

// ---- kitetail
function kite(p, dir, o) {
  const { x = 0, y = 0, a = 0, ph = 0, e = 1.6, sq = 1, tail = 1, mouth = 0 } = o, f = dir === 'f', cx = 48 + x, cy = 26 + y, at = (u, v) => [cx + (u * sq) * C(a) - v * S(a), cy + (u * sq) * S(a) + v * C(a)];
  part(p, q => { let P = at(0, 15); const n = 16; for (let i = 1; i <= n; i++) { const t = i / n, Q = [at(0, 15)[0] - S(a) * t * 22 * tail + S(ph + t * 7) * 5 * t, Math.min(66, at(0, 15)[1] + C(a) * t * 22 * tail + (1 - Math.abs(C(a))) * t * 7)]; q.line(...P, ...Q, CREAM[2]); P = Q; if (i % 4 === 0) { const r = S(ph + i) * 1.5; q.poly([[Q[0] - 4, Q[1] - 3 + r], [Q[0] + 4, Q[1] - 2 - r], [Q[0] + 3, Q[1] + 3 - r], [Q[0] - 4, Q[1] + 2 + r]], MAP[3]); q.line(Q[0] - 3, Q[1] + 1, Q[0] + 2, Q[1] - 1, i % 8 ? RED[2] : BLUE[2]); q.line(Q[0] - 4, Q[1] - 3 + r, Q[0] + 4, Q[1] - 2 - r, MAP[4]); } } });
  part(p, q => { const T = at(0, -15), B = at(0, 16), L = at(-12, -3), R = at(12, -3), M = at(0, -3); q.poly([T, L, M], (f ? RED : BRICK)[3]); q.poly([T, M, R], (f ? MAP : CREAM)[2]); q.poly([L, B, M], (f ? MAP : CREAM)[3]); q.poly([M, B, R], (f ? RED : BRICK)[2]); q.line(...T, ...B, WOOD[1]); q.line(...L, ...R, WOOD[1]); q.line(...T, ...L, CREAM[4]); q.line(...T, ...R, CREAM[3]);
    for (const [u, v, w] of [[7, 3, 3], [-6, 6, 2]]) { const [i, j] = at(u, v); q.ellipse(i, j, w * .6, w, null); } }); // two rips that let the dark through
  if (f) { eye(p, ...at(-4, -4), e); eye(p, ...at(4, -4), e); if (mouth) { const [i, j] = at(0, 2); p.ellipse(i, j, 2 + mouth, 1 + mouth, DARK); } }
}
export const kitetail = sheet({ w: 96, h: 76, foot: 10, anims: {
  idle: { n: 6, fps: 7, draw: (p, i, d) => kite(p, d, { ph: i * PI / 3, y: Math.round(wave(i) * 2), a: wave(i + 1) * .14 }) },
  walk: { n: 6, fps: 9, draw: (p, i, d) => kite(p, d, { ph: i * PI / 3, y: Math.round(wave(i) * 2), a: .24 + wave(i + 1) * .12, sq: 1 - Math.abs(wave(i)) * .16 }) },
  wind: { n: 4, fps: 8, loop: false, draw: (p, i, d) => kite(p, d, { ph: i, y: -i * 2, a: -.2 - i * .14, e: 2.2, mouth: 1 }) },
  atk: { n: 2, fps: 12, draw: (p, i, d) => kite(p, d, { ph: i * 3, y: 8, a: 1.95, e: 2, sq: .62, mouth: 1 }) },
  stuck: { n: 4, fps: 9, draw: (p, i, d) => kite(p, d, { ph: i, y: 24, x: -2, a: 2.75 + wave(i, 4) * .12, sq: .8, e: 0, tail: .7 }) }, // nose in the ground
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { kite(p, d, { ph: i * 2, y: 4, a: .7 - i * .3, e: 0, sq: .8 }); if (!i) flash(p); } },
  die: { n: 6, fps: 11, loop: false, draw: (p, i, d) => { kite(p, d, { ph: i, y: 6 + i * 4, a: .4 + i * .3, e: 0 }); dissolve(p, FADE[i], 14); } },
} });

// ---- wrongway: a running signpost in a driver's cap and scarf. a1, a2: which way his arms point
function wrong(p, dir, o) {
  const { ph = 0, lean = 0, hop = 0, a1 = -.25, a2 = PI + .25, step = 0, e = 2, kneel = 0, x = 0, dizzy = 0 } = o, f = dir === 'f', G = 82 - hop, cx = 56 + x, sx = cx + lean, top = G - 40 + kneel, hy = top - 12;
  for (const s of [-1, 1]) part(p, q => { const fx = cx + s * 4 + s * step * 9, up = Math.max(0, s * S(ph)) * Math.abs(step) * 6; limb(q, lerp(sx, cx, .7) + s * 3, G - 16 + kneel * .6, fx, G - 5 - up, 2.6, 2.2, IRON); limb(q, fx, G - 7 - up, fx, G - 3 - up, 3.2, 3, TAN); limb(q, fx - 1, G - 2 - up, fx + 4, G - 1.6 - up, 2.6, 2.2, TAN); });
  const arm = (s, a, R) => part(p, q => { const ax = sx + s * 8, ay = top + 6; board(q, ax + C(a) * 9, ay + S(a) * 9, a, 19, 5, R, 8); limb(q, ax, ay, ax + C(a) * 6, ay + S(a) * 6, 2.8, 2.2, WOOD); });
  arm(-1, a2, OLDW); if (!f) arm(1, a1, PAINT);
  part(p, q => { post(q, cx, G - 12 + kneel * .7, sx, top - 4, 5.5); }); // the post is his body
  part(p, q => { for (let y = top; y < G - 13 + kneel; y++) { const t = (y - top) / (G - 13 - top), w = 8 + t * 2.6, mx = lerp(sx, cx, t); for (let k = -w; k <= w; k++) { if (f && Math.abs(k - 1) < 1.6 + t * 2) continue; q.set(mx + k, y, tone(BRICK, -k / w * .8 + .3 + (Math.abs(k) > w - 2 ? .2 : 0))); } } if (f) for (const y of [6, 13, 20]) { q.set(sx - 4, top + y, GOLD[3]); q.set(sx + 6, top + y, GOLD[2]); } }); // the driver's waistcoat, open over the wood
  part(p, q => { board(q, sx - 4, hy, 0, 17, 7, PAINT, 8, !f); });
  if (f) { if (dizzy) for (const k of [0, 9]) { p.ellipse(sx - 3 + k, hy, 2.6, 2.6, '#f4fffc', true); p.rect(sx - 3 + k + C(ph + k), hy + S(ph + k), 2, 2, DARK); } else { eye(p, sx - 3, hy, e); eye(p, sx + 6, hy, e); } }
  part(p, q => { ball(q, sx - 2, hy - 8, 9, 4.6, BLUE, .1); limb(q, sx + 2, hy - 5.6, sx + 11, hy - 5, 1.6, 1.2, BLUE, -.2); q.rect(sx - 10, hy - 6, 15, 1, GOLD[2]); }); // cap
  part(p, q => { limb(q, sx - 6, top - 1, sx + 7, top, 2.6, 2.6, RED, .1); for (let k = 0; k < 13; k++) q.rect(sx - 8 - k, top + 1 + S(ph + k * .5) * 2 + (1 - Math.min(1, Math.abs(lean) / 8)) * k * .7, 1, 4, RED[k % 5 === 0 ? 4 : k % 5 < 3 ? 2 : 3]); }); // scarf
  if (f) arm(1, a1, PAINT);
}
// what he leaves behind: one of his boards. sq: how flat it lies
function arrow(q, x, y, a, sq) { board(q, x, y + 2, a, 19, 5, WOOD, 8, false, sq); board(q, x, y, a, 19, 5, PAINT, 8, true, sq); q.rect(x - 1, y - 1, 2, 2, IRON[2]); }
export const wrongway = sheet({ w: 112, h: 96, foot: 14, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => wrong(p, d, { ph: i * PI / 3, a1: -.2 + wave(i) * .1, a2: PI + .4 + wave(i + 2) * .12, hop: 0 }) },
  walk: { n: 6, fps: 13, draw: (p, i, d) => wrong(p, d, { ph: i * PI / 3, lean: 8, hop: [0, 2, 3, 0, 2, 3][i], step: S(i * PI / 3 + .5), a1: .5 + wave(i) * .3, a2: PI + .2 + wave(i) * .4 }) },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => wrong(p, d, { ph: i, lean: -i * 2, a1: -.5 - i * .5, a2: PI + .5 + i * .2, e: 2 + i * .2 }) },
  sweep: { n: 5, fps: 14, loop: false, draw: (p, i, d) => wrong(p, d, { ph: i, lean: [4, 8, 9, 6, 2][i], a1: [-.6, .5, 1.3, .9, .2][i], a2: PI - [.3, .8, 1, .6, 0][i], e: 2.4, step: .5 }) },
  gloat: { n: 4, fps: 8, draw: (p, i, d) => wrong(p, d, { ph: i, hop: [0, 3, 0, 3][i], a1: [-1.2, -.8, -1.2, -.4][i], a2: PI + [1.2, .4, 1.2, .8][i] }) },
  stun: { n: 4, fps: 6, draw: (p, i, d) => wrong(p, d, { ph: i * PI / 2, kneel: 9, lean: 4 + wave(i, 4) * 3, a1: 1.1 + wave(i, 4) * .1, a2: PI - 1.1, dizzy: 1 }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { wrong(p, d, { lean: -6, a1: -.8, a2: PI + .8, e: 1, x: -2 }); if (!i) flash(p); } },
  die: { n: 8, fps: 9, loop: false, draw: (p, i, d) => { // one board spins off its nail and stays
    if (i < 6) { wrong(p, d, { ph: i, kneel: Math.min(12, i * 3), lean: 4, a1: 1 + i * .05, a2: PI - 1 - i * .05, e: 0 }); dissolve(p, [.05, .2, .36, .52, .7, .86][i], 22); }
    const [x, y, a, sq] = [[71, 56, 1, 1], [73, 57, 1.3, 1], [77, 57, 1.9, 1], [82, 63, 2.6, .9], [87, 75, 3.4, .7], [89, 70, 2.95, .75], [90, 77, 3.3, .65], [90, 77, 3.24, .65]][i]; part(p, q => arrow(q, x, y, a, sq)); } },
} });

// ---- dead end: a piece of wall with arms and very short legs
function wall(p, dir, o) {
  const { ph = 0, lean = 0, y = 0, squat = 0, step = 0, h1 = [27, -12], h2 = [-27, -12], e = 2.2, x = 0, dizzy = 0 } = o, f = dir === 'f', G = 88, cx = 64 + x, sx = cx + lean, top = G - 54 + squat - y, bot = G - 9 - y;
  for (const s of [-1, 1]) part(p, q => { const up = Math.max(0, s * step) * 5 + y, fx = cx + s * 11 + s * step * 3; limb(q, fx, G - 11, fx, G - 5 - up, 5, 5, STONE); limb(q, fx - 2, G - 3 - up, fx + 5, G - 3 - up, 3.6, 3.4, TAN, -.1); });
  const arm = (s, H, dim) => part(p, q => { const ax = sx + s * 19, ay = top + 17, X = cx + H[0], Y = G + H[1] - y; limb(q, ax, ay, (ax + X) / 2 + s * 4, (ay + Y) / 2, 5, 4.4, STONE, dim); limb(q, (ax + X) / 2 + s * 4, (ay + Y) / 2, X, Y, 4.6, 4.8, STONE, dim); ball(q, X, Y + 1, 7, 6.4, STONE, dim + .1); q.line(X - 3, Y - 2, X + 2, Y - 3, STONE[1]); q.line(X + 1, Y + 1, X + 4, Y + 4, STONE[0]); });
  arm(-1, h2, -.15); if (!f) arm(1, h1, 0);
  part(p, q => { for (let j = Math.round(top); j <= bot; j++) { const t = (j - top) / (bot - top), w = 19 + t * 3, mx = lerp(sx, cx, t), row = Math.floor((j - top) / 7), off = row % 2 * 6 + (row * 5 % 3); for (let i = Math.round(mx - w); i <= mx + w; i++) { const u = i - mx + 40 + off, seam = (j - Math.round(top)) % 7 === 6 || Math.floor(u) % 13 === 0, n = (i - mx) / w, b = Math.sin(row * 7.3 + Math.floor(u / 13) * 4.1); if (j < top + 3 && Math.sin((i + 3) * .55) > .62) continue; q.set(i, j, seam ? BRICK[0] : tone(b > .55 ? STONE : BRICK, -n * .6 + .28 + b * .2 - t * .15 + ((j - Math.round(top)) % 7 === 0 ? .25 : 0))); } } });
  part(p, q => { for (let k = -19; k < 20; k += 5) ball(q, sx + k + S(k) * 2, top + 1, 4.4, 2.6 + S(k * 2) * .8, MOSS, .15); for (const [u, l] of [[-15, 9], [-3, 5], [14, 12]]) q.line(sx + u, top + 2, sx + u + 1, top + 2 + l, MOSS[2], 2); }); // moss along the top
  if (f) { // she looks out through a gap between the bricks, and wears a mason's belt
    part(p, q => { q.rect(sx - 12, top + 13, 25, 9, DARK); q.rect(sx - 13, top + 11, 27, 3, STONE[3]); q.rect(sx - 13, top + 22, 27, 2, STONE[1]); }, null); if (dizzy) for (const k of [-5, 6]) { p.ellipse(sx + k, top + 17, 3, 3, '#f4fffc', true); p.rect(sx + k + C(ph + k) - .5, top + 17 + S(ph + k), 2, 2, DARK); } else { eye(p, sx - 5, top + 18, e); eye(p, sx + 7, top + 18, e); }
    part(p, q => { q.rect(cx - 21, bot - 9, 43, 5, TAN[2]); q.rect(cx - 21, bot - 9, 43, 1, TAN[4]); q.rect(cx - 3, bot - 10, 8, 7, GOLD[3]); q.rect(cx - 1, bot - 8, 4, 3, TAN[0]); q.rect(cx + 11, bot - 5, 7, 7, TAN[1]); q.line(cx + 13, bot - 5, cx + 13, bot - 11, WOOD[3], 2); }); arm(1, h1, 0);
  }
}
// what she leaves behind: one brick, with its moss. (x, y): the middle of its lower edge
function brick(q, x, y, a) {
  const R = (u, v) => [x + u * C(a) - v * S(a), y + u * S(a) + v * C(a)], face = (P, c) => q.poly(P.map(([u, v]) => R(u, v)), c);
  face([[-11, -8], [8, -8], [8, 0], [-11, 0]], BRICK[2]); face([[-11, -8], [-6, -13], [13, -13], [8, -8]], BRICK[4]); face([[8, -8], [13, -13], [13, -5], [8, 0]], BRICK[1]);
  q.line(...R(-11, -8), ...R(-11, 0), BRICK[3]); q.line(...R(-10, 0), ...R(8, 0), BRICK[1]); for (const [u, v, c] of [[-6, -3, 1], [-5, -3, 1], [3, -5, 3], [4, -5, 3], [0, -2, 1], [5, -2, 1]]) q.set(...R(u, v), BRICK[c]);
  for (const [u, v, r] of [[-7, -10, 3.4], [-2, -12, 3.6], [3, -12, 2.6]]) ball(q, ...R(u, v), r, 2.2, MOSS, .15); q.line(...R(-8, -8), ...R(-8, -4), MOSS[2], 2); q.line(...R(-3, -9), ...R(-3, -7), MOSS[2], 2);
}
export const deadend = sheet({ w: 128, h: 104, foot: 16, anims: {
  idle: { n: 6, fps: 5, draw: (p, i, d) => wall(p, d, { ph: i, squat: [0, 0, 1, 2, 1, 0][i], h1: [27, -12 + wave(i)], h2: [-27, -12 - wave(i)] }) },
  walk: { n: 6, fps: 8, draw: (p, i, d) => wall(p, d, { ph: i, lean: 2 + wave(i) * 2, step: S(i * PI / 3 + .5), y: Math.round(Math.abs(wave(i)) * 2), h1: [28, -14 + wave(i) * 4], h2: [-28, -14 - wave(i) * 4] }) },
  raise_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => wall(p, d, { squat: -i, h1: [28 + i, -14 - i * 13], h2: [-28 - i, -14 - i * 13], e: 2.2 + i * .2 }) },
  raise: { n: 4, fps: 14, loop: false, draw: (p, i, d) => wall(p, d, [{ squat: 4, h1: [28, -20], h2: [-28, -20], e: 3 }, { squat: 9, h1: [25, -1], h2: [-25, -1], e: 3 }, { squat: 9, h1: [25, 0], h2: [-25, 0], e: 2.6 }, { squat: 5, h1: [26, -4], h2: [-26, -4] }][i]) },
  charge_w: { n: 4, fps: 6, draw: (p, i, d) => wall(p, d, { lean: -4 - i, squat: 3, step: i % 2 ? .9 : 0, h1: [20, -22], h2: [-26, -20], e: 2.8 }) },
  charge: { n: 4, fps: 14, draw: (p, i, d) => wall(p, d, { lean: 9, squat: 4, y: i % 2 * 2, step: [1, .2, -1, -.2][i], h1: [29, -24], h2: [-18, -20], e: 3 }) },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => wall(p, d, { lean: -i * 2, h1: [25 - i * 2, -20 - i * 9], h2: [-28, -10], e: 2.6 }) },
  sweep: { n: 5, fps: 13, loop: false, draw: (p, i, d) => wall(p, d, { lean: [3, 7, 8, 5, 2][i], h1: [[32, -30], [36, -12], [28, -2], [22, -4], [25, -8]][i], h2: [-29, -16], e: 2.8 }) },
  stun: { n: 4, fps: 6, draw: (p, i, d) => wall(p, d, { ph: i * PI / 2, squat: 7, lean: wave(i, 4) * 3, h1: [27, -3], h2: [-27, -3], dizzy: 1 }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { wall(p, d, { lean: -5, e: 1, h1: [28, -20], h2: [-28, -20] }); if (!i) flash(p); } },
  die: { n: 8, fps: 9, loop: false, draw: (p, i, d) => { // the wall goes, and one brick drops out of it
    if (i < 6) { wall(p, d, { squat: i * 3, h1: [27, -3], h2: [-27, -3], e: 0 }); dissolve(p, [.05, .2, .36, .52, .7, .86][i], 20); }
    if (i) { const [x, y, a] = [0, [77, 57, .06], [79, 62, .2], [82, 74, .4], [85, 87, .1], [88, 82, -.25], [90, 88, .08], [90, 88, 0]][i]; part(p, q => brick(q, x, y, a)); } } },
} });

// ---- the waymaster: a very tall wanderer. Every road she took winds over her cloak, and it moves
// h1: the hand with the staff, from the feet. a: how the staff leans. arm2: the other hand. fold: 0..1, how thin she has made herself to slip into a wall
function way(p, dir, o) {
  const { ph = 0, bob = 0, lean = 0, kneel = 0, sway = 0, h1 = [19, -46], a = .04, h2 = [-13, -34], tilt = 0, e = 2, step = 0, point = 0, fold = 0, spin = 0 } = o, f = dir === 'f', G = 124, cx = 88, sx = cx + lean, top = G - 72 + bob + kneel, H1 = [sx + h1[0], G + h1[1] + bob + kneel * .8], H2 = [sx + h2[0], G + h2[1] + bob + kneel * .8], q1 = 1 - fold * .7;
  const staff = () => { const at = (u) => [H1[0] + S(a) * u, H1[1] - C(a) * u]; part(p, q => { post(q, ...at(-Math.min(46, (G - 1 - H1[1]) / Math.max(.3, C(a)))), ...at(42), 1.8, WOOD); }); part(p, q => { const [x, y] = at(37); board(q, x, y, a + spin - .06, 15, 4, PAINT, 5); }); part(p, q => { const [x, y] = at(28); board(q, x, y, PI + a - spin * .8 + .14, 14, 4, OLDW, 5); }); part(p, q => { const [x, y] = at(19); board(q, x, y, a + .3 + spin * .6, 11, 3.4, BRICK, 4); }); if (point) for (let k = 0; k < 6; k++) { const [x, y] = at(42), t = ph + k; p.glow(x + C(t) * (3 + point * 2), y + S(t) * (3 + point * 2), VIO[2]); p.ellipse(x, y, point, point, VIO[point > 2 ? 3 : 2], true); } };
  const arm = (s, H, R) => part(p, q => { const ax = sx + s * 11.5 * q1, ay = top + 9, ex = (ax + H[0]) / 2 + s * 3, ey = (ay + H[1]) / 2 + 6; limb(q, ax, ay, ex, ey, 4.6, 3.6, R); limb(q, ex, ey, H[0], H[1], 3.6, 3, R); q.poly([[ex - 2, ey], [H[0], H[1] - 1], [H[0], H[1] + 3], [ex, ey + 11]], R[1]); ball(q, H[0], H[1], 2.8, 2.6, SKIN, .15); });
  for (const s of [-1, 1]) part(p, q => { const up = Math.max(0, s * step) * 3, fx = cx + s * 6 * q1 + s * step * 4; limb(q, fx, G - 12, fx, G - 3 - up, 3.6, 3.4, TAN); limb(q, fx, G - 1.5 - up, fx + 5, G - 1.2 - up, 2.8, 2.6, TAN); q.line(fx - 3, G - 9 - up, fx + 3, G - 8 - up, TAN[0]); if (s > 0) { q.rect(fx + 5, G - 2 - up, 3, 2, SKIN[3]); q.set(fx + 6, G - 3 - up, TAN[0]); } }); // boots worn right through at the toe
  arm(-1, H2, f ? UNDER : CLOAK); if (!f) { staff(); arm(1, H1, CLOAK); }
  part(p, q => { for (let y = Math.round(top); y <= G - 5; y++) { const t = (y - top) / (G - 5 - top), w = (9 * Math.sqrt(Math.min(1, (y - top + 1.5) / 6)) + 10 * t ** 1.5) * q1 + kneel * .3 * t, mx = lerp(sx, cx - sway * 2, t ** .8) + S(ph + t * 3) * t * 1.6, tail = t ** 4 * (4 + sway * 4) * q1;
    for (let x = Math.round(mx - w - tail); x <= mx + w; x++) { const n = x < mx ? (x - mx) / (w + tail) : (x - mx) / w; if (y > G - 6 - Math.abs(S(n * 7 + ph * .6)) * 5 * (t > .9 ? 1 : 0)) continue; let l = -n * .6 + .06 + S(n * 9 + ph * .4) * t * .34 - t * .16; q.set(x, y, tone(CLOAK, l)); const road = S(t * 8.5 + ph * .35) * .45 * (.5 + t * .5), d = Math.abs(n - road) * w, rw = .8 + t * 2.3; if (t > .1 && d < rw) q.set(x, y, d > rw - .9 ? GOLD[1] : MAP[d < .6 && Math.floor(t * 26 - ph * .7) % 3 === 0 ? 1 : l > .1 ? 3 : 2]); } } });
  const tuck = f && H1[1] > top + 8; if (tuck) arm(1, H1, CLOAK); // the shoulder goes under the cape, unless the hand is up
  part(p, q => { for (let y = 0; y < 15; y++) { const w = (6 + y * .62) * q1; for (let x = -w; x <= w; x++) if (y < 13 + S(x * 1.1) * 2) q.set(sx + x, top - 2 + y, tone(UNDER, -x / w * .8 + .5 + (y < 2 ? .3 : 0))); } if (f) { ball(q, sx + 1, top + 5, 2.6, 2.6, GOLD, .2); } }); // the short cape on her shoulders
  const hx = sx + 1 + S(tilt) * 9, hy = top - 9 + Math.abs(tilt) * 4;
  part(p, q => { for (let k = 0; k < 13; k++) q.rect(hx - 8 * q1 - S(ph + k * .4) * 1.4 * k / 12, hy + 1 + k, 4, 1, HAIR[k % 4 === 0 ? 1 : 2]); ball(q, hx - 1, hy + 1, 7.4 * q1, 7.6, HAIR, 0); if (f) ball(q, hx + 1.6, hy + 2, 5.8 * q1, 6.4, SKIN, .1); }); // a long grey plait
  if (f) { p.rect(hx - 3, hy - 1, 11 * q1, 3, DARK); eye(p, hx, hy + 1, e); eye(p, hx + 6 * q1, hy + 1, e); p.rect(hx + 1, hy + 6, 4, 1, SKIN[1]); }
  part(p, q => { const b = [C(tilt * .5), S(tilt * .5)]; for (let u = -20 * q1; u <= 21 * q1; u += .5) for (let v = -2.4; v <= 2.4; v += .5) { if ((u / (21 * q1)) ** 2 + (v / 2.5) ** 2 > 1) continue; const droop = (u / 21) ** 2 * 3; q.set(hx + u * b[0] - v * b[1], hy - 4 + u * b[1] + v * b[0] + droop, tone(UNDER, -u / 24 - v * .24 + .28)); } ball(q, hx - 1, hy - 9, 8 * q1, 6.6, UNDER, .15); q.rect(hx - 9 * q1, hy - 7, 17 * q1, 2, BRICK[2]); q.rect(hx - 9 * q1, hy - 7, 8 * q1, 1, BRICK[3]); if (f) { q.poly([[hx + 5, hy - 6], [hx + 11, hy - 15], [hx + 8, hy - 6]], MAP[3]); q.line(hx + 7, hy - 7, hx + 10, hy - 13, MAP[1]); } }); // a wide travelling hat, with a folded map in its band
  if (f) { staff(); if (tuck) part(p, q => ball(q, H1[0], H1[1], 2.8, 2.6, SKIN, .15)); else arm(1, H1, CLOAK); }
}
// what she leaves behind: her hat, map and all. (x, y): the middle of the brim, open: how much of the brim is seen from above
function travelHat(q, x, y, a, open) {
  const R = (u, v) => [x + u * C(a) - v * S(a), y + u * S(a) + v * C(a)]; for (let u = -21; u <= 21; u += .5) for (let v = -open; v <= open; v += .5) { const r = (u / 21) ** 2 + (v / open) ** 2; if (r <= 1) q.set(...R(u, v), UNDER[r > .8 ? (v < 0 || u < -12 ? 4 : 3) : u < -4 ? 3 : 2]); }
  for (let v = -12; v <= 1; v += .5) { const w = 8.4 * Math.sqrt(Math.max(0, 1 - (Math.max(0, -5 - v) / 7.4) ** 2)); for (let u = -w; u <= w; u += .5) { const y = v + (v > -5 ? (1 - (u / 8.4) ** 2) * 1.4 : 0); q.set(...R(u, y), v > -3.4 && v < -.4 ? BRICK[u < -2 ? 3 : 2] : tone(UNDER, -u / 8.4 * .8 + .5 - v * .02)); } }
  q.poly([R(3, -2), R(10, -13), R(13, -10), R(7, -1)], MAP[3]); q.line(...R(6, -3), ...R(11, -11), MAP[1]); q.line(...R(3, -2), ...R(10, -13), MAP[4]);
}
export const waymaster = sheet({ w: 176, h: 140, foot: 16, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => way(p, d, { ph: i * PI / 3, bob: Math.round(wave(i)), a: .04 + wave(i) * .02, h2: [-13, -34 + wave(i + 1)] }) },
  walk: { n: 6, fps: 8, draw: (p, i, d) => way(p, d, { ph: i * PI / 3, bob: Math.round(Math.abs(wave(i)) * -2), lean: 4, sway: 2, step: S(i * PI / 3 + .5), h1: [21, -44 + wave(i) * 2], a: .12 + wave(i) * .1, h2: [-14, -34 - wave(i) * 2] }) },
  point_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => way(p, d, { ph: i, lean: -i, bob: -i, h1: [[19, -50], [17, -58], [14, -64], [13, -66]][i], a: [0, -.12, -.25, -.32][i], h2: [-14 - i * 3, -36 - i * 4], e: 2 + i * .25, point: i ? i - .5 : 0, spin: i * .5 }) },
  point: { n: 4, fps: 12, loop: false, draw: (p, i, d) => way(p, d, { ph: i * 2, lean: [5, 8, 8, 5][i], kneel: [0, 3, 3, 1][i], h1: [[22, -56], [26, -50], [26, -50], [22, -48]][i], a: [.7, 1.2, 1.24, .7][i], h2: [-19, -44], e: 2.8, point: [2, 3, 2, 0][i], sway: 2 }) },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => way(p, d, { ph: i, lean: -i * 2, h1: [[18, -48], [10, -50], [-2, -50], [-8, -50]][i], a: [-.1, -.5, -.9, -1.15][i], h2: [-14, -34], e: 2.2 + i * .2 }) },
  sweep: { n: 5, fps: 14, loop: false, draw: (p, i, d) => way(p, d, [{ lean: 2, h1: [-6, -46], a: -1.2, e: 2.8 }, { lean: 6, h1: [12, -40], a: .6, h2: [-16, -42], e: 2.8 }, { lean: 9, h1: [24, -38], a: 1.5, h2: [-17, -44], e: 2.8, sway: 2 }, { lean: 8, h1: [24, -42], a: 1.8, h2: [-17, -42], sway: 2 }, { lean: 3, h1: [20, -46], a: .8 }][i]) },
  step: { n: 4, fps: 10, loop: false, draw: (p, i, d) => { way(p, d, { ph: i, fold: i / 3, lean: i * 3, h1: [16 - i * 3, -46], a: .04, h2: [-10 + i * 2, -34], sway: i }); if (i > 1) dissolve(p, (i - 1) * .3, 6); } },
  stun: { n: 4, fps: 6, draw: (p, i, d) => way(p, d, { ph: i * PI / 2, kneel: 16, lean: 6, tilt: .3 + wave(i, 4) * .08, h1: [20, -30], a: .2, h2: [-6, -12], e: i === 2 ? 0 : 1 }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { way(p, d, { ph: i, lean: -6 + i * 2, tilt: -.2, h1: [18, -50], a: -.3, h2: [-17, -44], e: 1 }); if (!i) flash(p); } },
  die: { n: 8, fps: 7, loop: false, draw: (p, i, d) => { // the cloak comes apart, and her hat sails down
    if (i < 6) { way(p, d, { ph: i * .6, kneel: Math.min(18, i * 6), lean: 5, tilt: .2, h1: [20, -30], a: .2 + i * .08, h2: [-8, -14], e: i < 3 ? 1 : 0 }); dissolve(p, [0, .06, .2, .38, .56, .76][i], 26); }
    if (i) { const [x, y, a, o] = [0, [97, 47, .12, 2.6], [101, 54, .3, 3], [111, 69, .1, 4], [116, 87, -.3, 4], [110, 108, -.12, 4.4], [112, 119, .1, 4.8], [113, 119, 0, 4.8]][i]; part(p, q => travelHat(q, x, y, a, o)); } } },
} });
