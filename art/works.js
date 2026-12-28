// The creatures of the last road: the Snuffling (a candle snuffer on two little legs) and the Shardling (lantern glass that got up again, in three sizes).
import { sheet } from './kit.js'; import { S, C, PI, noise, tone, light, ball, limb, part, dissolve, flash, eye } from './choir.js';
const BRASS = ['#3b2430', '#6e4430', '#a8713a', '#dba650', '#ffe39a'], INK = ['#120d26', '#1e1638', '#33285c', '#50448a', '#8f86d0'], DARK = '#120d26';
const FADE = [0, .16, .34, .54, .74, .94];
// ---- snuffling
function snuff(p, dir, o) {
  const { x = 0, y = 0, tilt = 0, sq = 1, step = 0, e = 1.6, ph = 0, puff = 0 } = o, f = dir === 'f', cx = 20 + x, base = 38 - y, h = 17 * sq, w = 9.4 / sq;
  part(p, (q) => { for (const s of [-1, 1]) { const up = Math.max(0, S(step + (s > 0 ? PI : 0))) * 3 * (step ? 1 : 0), fx = cx + s * 3.6 + (step ? C(step + (s > 0 ? PI : 0)) * 2.4 : 0); limb(q, cx + s * 3, base - 8, fx, 41 - y - up, 1.3, 1.1, INK, .2); q.rect(fx - 1, 41 - y - up, 5, 2, INK[2]); q.rect(fx - 1, 41 - y - up, 3, 1, INK[3]); } });
  const at = (u, v) => [cx + S(tilt) * v * h + u * w * (1 - v * .86), base - 7 - v * h + (f ? 0 : 0)]; // v: 0 at the rim, 1 at the point
  part(p, (q) => { const [ax, ay] = at(0, 1); q.line(ax, ay, ax - 3, ay - 4, BRASS[2], 2); q.line(ax - 3, ay - 4, ax - 7, ay - 4 + S(ph) * .8, BRASS[3], 2); q.ellipse(ax - 8, ay - 2.4, 2.4, 2.4, BRASS[3]); q.set(ax - 8, ay - 2.4, null); }); // the curled handle
  part(p, (q) => { for (let v = 0; v <= 1; v += .02) for (let u = -1; u <= 1; u += .06) { const [X, Y] = at(u, v); q.set(X, Y + (1 - u * u) * 2.2 * (1 - v), tone(BRASS, light(u, -.35, Math.sqrt(1 - u * u)) + (v > .5 && v < .58 ? -.4 : 0) - (noise(Math.round(X), Math.round(Y)) > .93 ? .4 : 0) - .05)); } });
  if (f) { part(p, (q) => q.ellipse(cx + 1, base - 5.6, w - 1.6, 3, DARK)); eye(p, cx - 1, base - 5, e); eye(p, cx + 5, base - 5, e); } else p.line(cx - w + 1, base - 5, cx + w - 1, base - 5, BRASS[1]);
  for (let k = 0; k < puff; k++) { const a = noise(k, 2) * 6.28, r = 4 + k * 1.4; p.set(cx + 6 + C(a) * r, base - 6 - Math.abs(S(a)) * r, k % 2 ? '#8f86d0' : '#50448a'); }
}
export const snuffling = sheet({ w: 40, h: 50, foot: 7, anims: {
  idle: { n: 4, fps: 6, draw: (p, i, d) => snuff(p, d, { ph: i, sq: [1, .98, .94, .97][i], tilt: [0, .04, .08, .04][i] }) },
  walk: { n: 6, fps: 14, draw: (p, i, d) => snuff(p, d, { ph: i, step: i / 6 * 2 * PI + .01, y: i % 3 === 1 ? 1 : 0, tilt: .14 + S(i / 6 * 2 * PI) * .1 }) },
  wind: { n: 3, fps: 10, loop: false, draw: (p, i, d) => snuff(p, d, { ph: i, sq: .9 - i * .06, tilt: -.1 * i, e: 2 }) },
  atk: { n: 5, fps: 12, loop: false, draw: (p, i, d) => snuff(p, d, [{ sq: 1.12, y: 5, x: 2 }, { sq: 1.08, y: 7, x: 4, tilt: .3 }, { sq: .76, x: 4, tilt: .3, puff: 5 }, { sq: .84, x: 3, tilt: .2, puff: 9 }, { sq: .96, x: 1, puff: 5 }][i]) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { snuff(p, d, { x: -2, tilt: -.4 + i * .2, y: i ? 0 : 2, e: 1 }); if (!i) flash(p); } },
  die: { n: 6, fps: 12, loop: false, draw: (p, i, d) => { snuff(p, d, { tilt: .2 * i, sq: 1 - i * .05, e: 0 }); dissolve(p, FADE[i], 12, BRASS); } },
} });
// ---- shardling
const COLORS = [['#14304a', '#1f5a7a', '#3a93ac', '#7ccfd8', '#e0fbff'], ['#3a1636', '#6a2450', '#a83c66', '#e0748a', '#ffd6d6'], ['#3e2a14', '#7a4a1c', '#bd7e2c', '#f0b850', '#fff0c0'], ['#163a2a', '#256044', '#46926a', '#86cc98', '#e2ffe4']], LEAD = ['#17142a', '#2a2640', '#474262'];
// one splinter: a long kite from (x, y), pointing along a, cut in a lit and a dark half
function splinter(q, x, y, a, len, wide, R, k = 0) { const dx = C(a), dy = S(a), m = .38, tip = [x + dx * len, y + dy * len], l = [x + dx * len * m - dy * wide, y + dy * len * m + dx * wide], r = [x + dx * len * m + dy * wide, y + dy * len * m - dx * wide], up = l[0] + l[1] < r[0] + r[1]; q.poly([[x, y], l, tip], R[up ? 3 : 1 + k]); q.poly([[x, y], r, tip], R[up ? 1 + k : 3]); q.line(x, y, ...tip, R[4]); q.set(...tip, R[4]); }
const q0 = (p, x, y, rx, ry) => p.ellipse(x, y, rx, ry, DARK);
function shard(p, dir, o, size, hue) {
  const { ph = 0, y = 0, x = 0, open = 1, lean = 0, e = 1.8, hop = 0 } = o, f = dir === 'f', W = p.w, G = p.h - 8, r = [6, 9, 13][size], cx = W / 2 + x, cy = G - r - 1 - y + hop, n = [5, 7, 9][size];
  part(p, (q) => { for (const s of [-1, 1]) { const u = S(ph * 1.6 + (s > 0 ? PI : 0)); splinter(q, cx + s * r * .45, cy + r * .4, PI / 2 + s * -.25 + u * .25, r * .9, 1.6 + size * .4, COLORS[(hue + 1) % 4]); } }); // it walks on two points
  for (const back of [true, false]) part(p, (q) => { for (let k = 0; k < n; k++) { const t = k / (n - 1), a = -PI + t * PI + lean + S(ph + k * 1.7) * .06, inner = k % 2 === 0; if (inner === back) splinter(q, cx + C(a) * r * .15, cy + S(a) * r * .15, a, (r * (1.25 + noise(k, size, hue) * .55)) * open, 2 + size * .9, COLORS[(hue + k) % 4]); } });
  part(p, (q) => { ball(q, cx, cy, r * .72, r * .68, COLORS[hue], .1); q.poly([[cx - r * .4, cy - r * .5], [cx, cy - r * .62], [cx - r * .2, cy]], COLORS[hue][4]); q.line(cx - r * .7, cy + 1, cx + r * .7, cy - 1, LEAD[1]); q.line(cx + r * .1, cy - r * .66, cx + r * .2, cy + r * .66, LEAD[1]); if (size === 2) q.line(cx - r * .5, cy - r * .4, cx - r * .3, cy + r * .5, LEAD[2]); }); // the lead that held the panes
  if (f) { const s = [2, 3, 4][size]; q0(p, cx + 1, cy, s + e + 1.6, e + 1); eye(p, cx - s / 2 + 1, cy, e); eye(p, cx + s + 1, cy, e); }
}
const shardOf = (size, hue) => { const w = [30, 44, 64][size], h = [32, 44, 60][size]; return sheet({ w, h, foot: 8, anims: {
  idle: { n: 4, fps: 6, draw: (p, i, d) => shard(p, d, { ph: i * PI / 2, open: [1, 1.03, 1.06, 1.03][i] }, size, hue) },
  walk: { n: 6, fps: 11, draw: (p, i, d) => shard(p, d, { ph: i * PI / 3, y: Math.abs(S(i * PI / 3)) * 2, lean: .12 }, size, hue) },
  wind: { n: 2, fps: 8, loop: false, draw: (p, i, d) => shard(p, d, { ph: i, open: .72 - i * .1, x: -1, e: 2.2 }, size, hue) },
  atk: { n: 3, fps: 12, loop: false, draw: (p, i, d) => shard(p, d, [{ open: 1.25, y: 3, x: 1, lean: .3 }, { open: 1.35, y: 4, x: 2, lean: .4 }, { open: 1.1, x: 1, lean: .1 }][i], size, hue) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { shard(p, d, { x: -2, lean: -.3, open: .9, y: i ? 0 : 2, e: 1 }, size, hue); if (!i) flash(p); } },
  die: { n: 6, fps: 14, loop: false, draw: (p, i, d) => { shard(p, d, { open: 1 + i * .22, e: 0 }, size, hue); dissolve(p, FADE[i], 6, COLORS[hue]); } },
} }); };
export const shardBig = shardOf(2, 0), shardMid = [shardOf(1, 1), shardOf(1, 2)], shardSmall = [shardOf(0, 0), shardOf(0, 3), shardOf(0, 2)], shardMidA = shardMid[0], shardSmallA = shardSmall[1];
// a splinter of glass in the air
export const sliver = sheet({ w: 16, h: 16, foot: 8, dirs: ['f'], anims: { fly: { n: 4, fps: 14, draw: (p, i) => { const a = i * PI / 4; for (const [k, c] of [[0, '#7ccfd8'], [PI / 2, '#e0748a']]) p.line(8 - C(a + k) * 5, 8 - S(a + k) * 5, 8 + C(a + k) * 5, 8 + S(a + k) * 5, c, k ? 1 : 2, true); p.rect(7, 7, 2, 2, '#ffffff', true); } } } });
