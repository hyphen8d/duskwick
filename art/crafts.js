// More people at their work. Each keeps the figure he has in town-folk.js, folk.js, road-folk.js and mere-folk.js. Only the arms are left out there (ARMS) and drawn here, from the shoulder to wherever the hand is.
// Each sheet has `work` and `hold`, see art/trades.js
import { Px } from './kit.js'; import { orb, part, cloth } from './warden.js'; import { ARMS } from './wood-folk.js';
import { arm, figure, trade, G, H, INK, W, X } from './trades.js';
import { hattieAt } from './folk.js'; import { wrenAt } from './town-folk.js'; import { saffiAt } from './road-folk.js'; import { beaAt, dovAt, ilseAt } from './mere-folk.js';
const DARK = ['#3f2230', '#6b3a34', '#96583e', '#bd7c50'], OLD = ['#86504c', '#bd8068', '#e0ae8c', '#f6d3b0'], OLIVE = ['#6a4038', '#a06a4a', '#cc9668', '#ecc491'];
const TEAL = ['#1c3440', '#28545c', '#3f8080', '#7cb8a4'], PLUM = ['#2c1838', '#4c2a54', '#70406e', '#a06a90'], OIL = ['#7a4a1c', '#b87a22', '#e4ae34', '#fcdc74'], NAVY = ['#141a34', '#22305a', '#34508a', '#6a8cbc'], MAUVE = ['#4a2a4e', '#74456e', '#a06a8e', '#d2a2b4'];
const WHITE = ['#7c7c9c', '#aeb0c4', '#dbdce2', '#fbf8ee'], GOLD = ['#8a4a20', '#cc8428', '#f4bc48', '#ffe696'], RED = ['#5c1c36', '#962c3c', '#cf4a3e', '#f0805a'], WOOD = ['#36232c', '#5a3a34', '#85583e', '#b07c4e'], ROPE = ['#7a5c40', '#b89468', '#e2c490', '#fff0c4'], STEEL = ['#3a3f5c', '#5f6a88', '#93a3b8', '#d3dfe2'], DYE = ['#1c3c6a', '#2f6ca0', '#4f9cc8', '#a4dcec'];
const P = (p, f, e = INK) => part(p, e, f);
// him without arms, his feet where the other sheet has them. frame 2 blinks. Gives back where a point of his body has gone to
const stand = (p, at, frame, how = {}) => figure(p, q => { const own = new Px(48, 56); ARMS.off = true; try { at(own, frame, false); } finally { ARMS.off = false; } q.blit(own, X - 23, G - 48); }, how);
const none = () => {};

// ---- Wren throws a ball up and catches it
//             his hand        the ball
const TOSS = [{ h: [10, -6], b: [10, -9] }, { h: [10, -4], b: [10, -7], sink: 1 }, { h: [9, -15], b: [10, -21], sink: -1 }, { h: [9, -14], b: [10, -33] }, { h: [9, -11], b: [10, -39] }, { h: [9, -9], b: [10, -36] }, { h: [10, -8], b: [10, -24] }, { h: [10, -5], b: [10, -8], sink: 1 }];
function wrenWork(p, i) { const s = TOSS[i], at = stand(p, wrenAt, i === 4 ? 1 : 0, s), A = { R: TEAL, S: DARK, w: 3, long: 11 }; arm(p, at(X - 5, G - 12), at(X - 7, G - 5), A); P(p, q => orb(q, X + s.b[0], G + s.b[1], 3, 3, RED, .2)); P(p, q => q.rect(X + s.b[0] - 2, G + s.b[1], 5, 1, WHITE[3]), null); arm(p, at(X + 5, G - 12), [X + s.h[0], G + s.h[1]], { ...A, lit: 1, bend: 1 }); }

// ---- Hattie knits a long scarf
const KNIT = [{ a: 0, long: 0 }, { a: 1, long: 0 }, { a: 2, long: 1 }, { a: 1, long: 1, blink: 1 }, { up: 1, long: 1 }, { up: 2, long: 1 }];
const wool = (p, roll = 0) => P(p, q => { orb(q, X + 15 + roll, G - 2, 3.6, 3.4, RED, .2); q.line(X + 13 + roll, G - 3, X + 17 + roll, G - 1, RED[3]); q.line(X + 14 + roll, G, X + 17 + roll, G - 4, RED[1]); });
function hattieWork(p, i) {
  const s = KNIT[i], at = stand(p, hattieAt, s.blink ? 2 : 0, { sink: 0 }), up = s.up ? 5 + s.up : 0, y = G - 9 - up, wide = s.up ? 7 : 4 + (s.a === 1 ? 1 : 0), A = { R: MAUVE, S: OLD, w: 3, long: 12, bend: 1 }, tall = 10 + s.long;
  wool(p, s.a === 2 ? 1 : 0); p.line(X + 5, y + 1, X + 13, G - 2, RED[2]);
  P(p, q => { for (let k = 0; k < tall; k++) q.rect(X - 3, y + k, 7, 1, (k >> 1) % 2 ? RED[2] : GOLD[2]); q.rect(X - 3, y, 1, tall, RED[3]); for (const k of [-3, -1, 1, 3]) q.set(X + k, y + tall, GOLD[3]); });
  P(p, q => { q.line(X - 6, y - 3 + (s.a || 0), X + 4, y + 1, STEEL[3]); q.line(X + 6, y - 1 - (s.a || 0), X - 3, y + 1, STEEL[2]); });
  arm(p, at(X - 7, G - 13), [X - wide - 1, y + 1], { ...A, bend: 'l' }); arm(p, at(X + 7, G - 13), [X + wide + 1, y + 1 - (s.a === 1 ? 1 : 0)], { ...A, lit: 1, bend: 'r' });
}

// ---- the dyer stirs her vat, and lifts out a cloth to see if it is blue enough
const vat = (p, swirl = 0) => { P(p, q => { q.poly([[X - 13, G - 9], [X + 14, G - 9], [X + 12, G + 5], [X - 11, G + 5]], WOOD[2]); q.rect(X - 12, G - 8, 5, 12, WOOD[3]); q.rect(X + 8, G - 8, 5, 12, WOOD[1]); for (const k of [-7, -1, 5]) q.line(X + k, G - 8, X + k, G + 4, WOOD[1]); q.rect(X - 12, G - 4, 25, 1, STEEL[1]); q.rect(X - 11, G + 2, 23, 1, STEEL[1]); q.ellipse(X + .5, G - 9, 13.5, 3.4, WOOD[3]); q.ellipse(X + .5, G - 9, 11.5, 2.4, DYE[1]); }); for (let k = 0; k < 3; k++) { const a = swirl + k * 2.1; p.rect(Math.round(X + Math.cos(a) * 7) - 1, Math.round(G - 9 + Math.sin(a) * 1.4), 4, 1, DYE[k ? 2 : 3]); } };
const STIR = [...Array(6).keys()].map(k => ({ t: k / 6 * 6.283 })).concat([{ up: 6 }, { up: 13, blink: 1 }, { up: 14, drip: 1 }]);
function saffiWork(p, i) {
  const s = STIR[i], at = stand(p, saffiAt, s.blink ? 2 : 0, { lean: s.up ? 0 : Math.round(Math.cos(s.t) * 2), sink: s.up ? 0 : 1 }), A = { R: TEAL, S: OLIVE, w: 3, long: 13 }, L = at(X - 6, G - 18), R = at(X + 7, G - 18);
  if (s.up) { const y = G - 8 - s.up; P(p, q => { cloth(q, [[y, X - 9, X + 10], [y + 5, X - 8, X + 9], [G - 9, X - 9, X + 8]], DYE); for (const k of [-5, 0, 5]) q.line(X + k, y + 2, X + k - 1, G - 10, DYE[1]); q.rect(X - 9, y, 19, 1, DYE[3]); }); vat(p, s.up); if (s.drip) for (const k of [-6, 1, 6]) p.rect(X + k, G - 12 + k % 2, 1, 2, DYE[3]); arm(p, L, [X - 11, y + 1], { ...A, bend: 'l' }); arm(p, R, [X + 12, y + 1], { ...A, lit: 1, bend: 'r' }); return; }
  const c = Math.cos(s.t), d = Math.sin(s.t), top = [X + 11 + c * 3, G - 21 + d], low = [X - 1 + c * 6, G - 9 + d * 1.5], on = (k) => [top[0] + (low[0] - top[0]) * k, top[1] + (low[1] - top[1]) * k]; vat(p, s.t); P(p, q => { q.line(...top, ...low, WOOD[2], 2); q.line(top[0] - 1, top[1], low[0] - 1, low[1], WOOD[3]); }); p.rect(Math.round(low[0]) - 3, Math.round(low[1]), 7, 1, DYE[3]); arm(p, R, on(.12), { ...A, lit: 1, bend: 'r' }); arm(p, L, on(.5), { ...A, bend: 'l' });
}
const saffiHold = (p) => vat(p);

// ---- the ferry captain looks out over the lake
const glass = (p, x, y, tilt = 0) => P(p, q => { for (const [a, w, c] of [[0, 3, 1], [5, 3, 2], [11, 5, 1]]) { const n = a > 10 ? 3 : 6; for (let k = 0; k < n; k++) { const Y = Math.round(y - (a + k) * tilt); q.rect(x + a + k, Y - (w >> 1), 1, w, GOLD[c]); q.set(x + a + k, Y - (w >> 1), GOLD[3]); } } });
const WATCH = [{ g: [9, -14], h: [10, -13] }, { g: [8, -22], h: [12, -21], tilt: .3 }, { g: [7, -32], h: [13, -31] }, { g: [7, -32], h: [13, -32], tilt: .12 }, { g: [7, -32], h: [13, -30], tilt: -.12, lean: 1 }, { g: [9, -15], h: [11, -14], blink: 1 }];
function ilseWork(p, i) { const s = WATCH[i], at = stand(p, ilseAt, s.blink ? 2 : 0, s), A = { R: NAVY, S: DARK, w: 3 }; arm(p, at(X - 7, G - 23), at(X - 8, G - 14), { ...A, bend: 'l', long: 13 }); glass(p, X + s.g[0] + (s.lean || 0), G + s.g[1], s.tilt); arm(p, at(X + 8, G - 23), [X + s.h[0] + (s.lean || 0), G + s.h[1]], { ...A, lit: 1, bend: 1, long: 14 }); }

// ---- the ferry hand pulls in a rope, hand over hand, and it lies down in a coil
const coil = (p, n = 3) => P(p, q => { for (let k = 0; k < n; k++) { q.ellipse(X + 17, G + 1 - k * 2, 7 - k * .4, 2.6, ROPE[1]); q.ellipse(X + 17, G - k * 2, 7 - k * .4, 2.4, ROPE[2]); q.rect(X + 12, G - 1 - k * 2, 5, 1, ROPE[3]); } q.ellipse(X + 17, G - n * 2 + 1, 3, 1, ROPE[0]); });
const HAUL = [{ l: [-16, -9], r: [4, -11], lean: -2 }, { l: [-11, -10], r: [8, -10], lean: 0 }, { l: [-6, -11], r: [12, -8], lean: 2, sink: 1 }, { l: [-6, -10], r: [7, -11], lean: 1 }, { l: [-7, -10], r: [2, -11], lean: 0 }, { l: [-12, -11], r: [3, -11], lean: -1 }, { l: [-15, -10], r: [4, -11], lean: -2 }];
function beaWork(p, i) {
  const s = HAUL[i], at = stand(p, beaAt, i === 5 ? 2 : 0, s), A = { R: OIL, S: OLIVE, w: 4, long: 16 }, hands = [s.l, s.r].sort((a, b) => a[0] - b[0]), pts = [[-30, 1], [-22, -3 + i % 2], ...hands, [16, -4]]; coil(p, 3);
  P(p, q => { for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = [pts[k], pts[k + 1]]; q.line(X + a[0], G + a[1], X + b[0], G + b[1], ROPE[2], 2); } for (let x = -28 + i % 3; x < 14; x += 4) q.set(X + x, G + 2, null); });
  arm(p, at(X + 9, G - 17), [X + s.r[0], G + s.r[1]], { ...A, lit: 1, bend: 'r' }); arm(p, at(X - 8, G - 17), [X + s.l[0], G + s.l[1]], { ...A, bend: 'l' });
}
const beaHold = (p) => coil(p, 3);

// ---- the doorman looks at his watch and polishes it
const TICK = [{ w: [-1, -12] }, { w: [-2, -18] }, { w: [-2, -18], blink: 1 }, { w: [-2, -17], r: [2, -17] }, { w: [-2, -17], r: [0, -15] }, { w: [-2, -17], r: [-1, -18] }];
function dovWork(p, i) { const s = TICK[i], at = stand(p, dovAt, s.blink ? 2 : 0), A = { R: PLUM, S: WHITE, w: 3, long: 14 }, [x, y] = [X + s.w[0], G + s.w[1]]; p.line(x + 1, y + 1, X + 5, G - 11, GOLD[3]); arm(p, at(X - 7, G - 21), [x - 2, y + 2], { ...A, bend: 'l' }); P(p, q => { orb(q, x, y, 2.8, 2.8, GOLD, .3); q.set(x, y, WHITE[3]); q.set(x, y - 1, WHITE[3]); }); if (s.r) { P(p, q => q.rect(X + s.r[0] - 1, G + s.r[1] + 1, 5, 4, WHITE[2])); arm(p, at(X + 8, G - 21), [X + s.r[0] + 3, G + s.r[1]], { ...A, lit: 1, bend: 'r' }); } else arm(p, at(X + 8, G - 21), at(X + 10, G - 11), { ...A, lit: 1, bend: 'r', long: 11 }); }

export const wrenTrade = trade(TOSS.length, wrenWork, none), hattieTrade = trade(KNIT.length, hattieWork, (p) => wool(p)), saffiTrade = trade(STIR.length, saffiWork, saffiHold), ilseTrade = trade(WATCH.length, ilseWork, none), beaTrade = trade(HAUL.length, beaWork, beaHold), dovTrade = trade(TICK.length, dovWork, none);
