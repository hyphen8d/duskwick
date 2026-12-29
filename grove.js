// What makes the stretches of Candlewood differ: the color of the ground, the trees, what grows under them, and one landmark each (lands.js).
// Landmarks stand among the trees, where nobody walks. Nothing here may look lit, or like something to use.
import * as THREE from 'three';
import { ball, cone, cyl } from './geo.js';
import { stretches } from './lands.js';
import { prop } from './props.js';
import { hash } from './tex.js';
//   ground: its color.   crown: [texture, color] of the trees.   size, thin: how big they are, and how many are left out.   ferns: which plants (wood.js)
export const LANDS = {
  giants: { line: [[6, 66], [13, 66], [24, 61], [30, 57]], ground: [.75, 1.05, .6], crown: ['teal', [.8, 1.05, .7]], size: 1.12, thin: .1, ferns: [0, 1, 1, 2] },
  caps: { line: [[33, 44.8], [28, 43], [23, 41]], ground: [1.6, .8, 1.05], crown: ['teal', [1.25, .85, 1.1]], size: 1, thin: 0, ferns: [6, 6, 1, 1] },
  gold: { line: [[43, 32], [42, 27], [45, 20]], ground: [5, 1.35, .42], crown: ['pale', [1.05, .7, .45]], size: 1.05, thin: 0, ferns: [7, 7, 1, 7] },
  felled: { line: [[36, 31.6], [31, 28], [26, 25.6]], ground: [3, 1.1, .7], crown: ['leaf', [.8, 1, .75]], size: .72, thin: .55, ferns: [7, 1, 0, 7] },
  ferns: { line: [[46, 48.2], [50, 49], [54, 50]], ground: [1.5, 1.45, .5], crown: ['leaf', [.95, 1.15, .7]], size: 1, thin: .3, ferns: [2, 0, 2, 2] },
  bloom: { line: [[53, 31], [58, 31], [70, 32]], ground: [2.6, 1.5, .55], crown: ['pale', [.82, .42, 2.1]], size: .9, thin: .15, ferns: [4, 5, 4, 5] },
};
export const lands = (keep) => stretches(LANDS, { reach: 5.6, near: .14, keep });

// ---- parts
const times = (n, f) => { for (let i = 0; i < n; i++) f(i, n > 1 ? i / (n - 1) : 0); };
const cap = (b, x, z, h, r, tint, lean = 0) => { b.shape('plaster', cyl(r * .22, r * .34, h, 8), x, 0, z, { tilt: lean, tint: [.72, .66, .6], low: .5 }); const X = x, Z = z + Math.sin(lean) * h; b.shape('plaster', cyl(r * .86, r * .5, r * .16, 10), X, h - r * .06, Z, { tint: [.62, .5, .46], low: .5 }); b.shape('tile', new THREE.SphereGeometry(r, 11, 5, 0, 6.3, 0, 1.58), X, h + r * .08, Z, { scale: [1, .68, 1], tint, low: .55 }); times(6, (i) => { const a = i * 1.05 + x, e = .5 + (i % 2) * .5; b.shape('plaster', ball(r * .1, 0), X + Math.cos(a) * Math.sin(e) * r, h + r * .1 + Math.cos(e) * r * .68, Z + Math.sin(a) * Math.sin(e) * r, { scale: [1.3, .6, 1.3], tint: [.8, .74, .66] }); }); };
const stump = (b, x, z, r, h) => { b.shape('birch', cyl(r, r * 1.2, h, 9), x, 0, z, { wob: .05 }); b.shape('plank', cyl(r * .86, r * .86, .03, 9), x, h, z, { tint: [1.7, 1.6, 1.4] }); };
const log = (b, x, y, z, r, L, turn, m = 'birch') => { b.shape(m, new THREE.CylinderGeometry(r, r * 1.08, L, 9).rotateZ(Math.PI / 2), x, y, z, { turn, wob: r * .12, low: .55 }); for (const s of [-1, 1]) b.shape('plank', new THREE.CylinderGeometry(r * .85, r * .85, .05, 9).rotateZ(Math.PI / 2), x + Math.cos(turn) * s * L / 2, y, z - Math.sin(turn) * s * L / 2, { turn, tint: [1.5, 1.4, 1.2] }); };
// a fern as tall as he is: fronds that arch out from the middle
const frond = (b, x, z, s, tint) => times(9, (i) => { const a = i * .698 + x, c = Math.cos(a), d = Math.sin(a), W = .2 * s; let P = [x, 0, z]; times(5, (j) => { const t = (j + 1) / 5, r = 1.5 * s * t, y = (1.75 * Math.sin(t * 2.15)) * s, Q = [x + c * r, y, z + d * r], w = W * (1.1 - t * .95), v = W * (1.1 - (t - .2) * .95), k = [.5 + t * .4, .5 + t * .4, .65 + t * .4, .65 + t * .4], q = [[P[0] - d * v, P[1], P[2] + c * v], [Q[0] - d * w, Q[1], Q[2] + c * w], [Q[0] + d * w, Q[1], Q[2] - c * w], [P[0] + d * v, P[1], P[2] - c * v]], uv = [[0, 0], [.3, 0], [.3, .2], [0, .2]]; b.quad('leaf', ...q, uv, k, tint); b.quad('leaf', ...[...q].reverse(), uv, k.map(o => o * .7), tint); P = Q; }); });

// where the landmarks stand: x, z, how much room, and what is drawn. h: how high it is, if it could hide him
export const PLOTS = [
  // an old giant that fell, roots and all, and the stump of another
  { x: 19.6, z: 57, r: 3.1, h: 2.4, draw(b, x, z) { prop(b, 'hollowtrunk', x, z); } },
  { x: 9, z: 59.8, r: 1.9, h: 1.6, draw(b, x, z) { prop(b, 'greatstump', x, z, { s: .95 }); } },
  // mushrooms taller than he is
  { x: 30.4, z: 38, r: 2.7, h: 2.6, draw(b, x, z) { cap(b, x - .5, z - .7, 2.5, 1.5, [1.25, .62, .55], .05); cap(b, x + 1.4, z + .3, 1.5, 1, [1.1, .7, .75], .12); cap(b, x - 1.6, z + 1.1, 1.1, .8, [1.35, .85, .6], -.05); cap(b, x + .2, z + 1.4, .6, .5, [1.25, .62, .55]); cap(b, x + 2.1, z - 1.1, .8, .55, [1.35, .85, .6]); } },
  { x: 23.4, z: 45.4, r: 1.5, h: 1, draw(b, x, z) { cap(b, x, z, 1, .8, [1.1, .7, .75], .06); cap(b, x + .9, z + .6, .55, .45, [1.25, .62, .55]); cap(b, x - .7, z + .8, .4, .34, [1.35, .85, .6]); } },
  { x: 36.6, z: 41, r: 1.3, h: 1.4, draw(b, x, z) { cap(b, x, z, 1.4, .85, [1.35, .85, .6], .05); cap(b, x + .7, z + .7, .5, .42, [1.1, .7, .75]); } },
  // the oldest tree of the golden grove, with a swing
  { x: 37.4, z: 24.6, r: 2.8, h: 6, draw(b, x, z) { b.shape('birch', cyl(.55, .85, 4, 9), x, 0, z, { wob: .1 }); times(4, (i) => b.shape('birch', cone(.35, 1, 6), x + Math.cos(i * 1.6) * .8, -.2, z + Math.sin(i * 1.6) * .8)); for (const [i, y, k, r] of [[0, 4.9, 0, 1.9], [1.6, 4.3, .2, 1.2], [-1.5, 4.4, .5, 1.3], [.1, 6.2, -.4, 1.2]]) b.shape('pale', ball(r, 1), x + i, y, z + k, { wob: .3, low: .5, tint: [1.1, .78, .45] }); b.box('birch', x + 1.1, 3.1, z + .5, 2.4, .2, .2, { turn: -.35 }); for (const s of [-.32, .32]) b.box('plaster', x + 1.5 + s, .62, z + .75 + s * .35, .05, 2.55, .05, { tint: [.8, .72, .55] }); b.box('plank', x + 1.5, .55, z + .75, .85, .08, .34, { turn: -.35, tint: [1.4, 1.1, .8] }); } },
  // where the woodcutters were at work: stumps, a trunk on trestles with the saw still in it
  { x: 30.6, z: 24.4, r: 2.8, h: 1.2, draw(b, x, z) { prop(b, 'sawhorse', x, z - .3); for (const [u, v, r, h] of [[-1.8, 1.4, .42, .4], [.4, 1.7, .36, .5], [2.1, 1.2, .46, .35]]) prop(b, 'stump', x + u, z + v, { r, h }); times(6, (i) => b.box('plank', x - .8 + hash(i, 1) * 2.4, .02, z + .4 + hash(i, 2), .3, .06, .14, { turn: i, tint: [1.7, 1.5, 1.2] })); } },
  { x: 26.6, z: 29.8, r: 1.7, h: 1, draw(b, x, z) { prop(b, 'stump', x - .7, z, { r: .44, h: .42 }); prop(b, 'stump', x + .8, z + .6, { r: .34, h: .5 }); prop(b, 'mossylog', x + .3, z - .8); } },
  // a hollow of ferns as tall as he is
  { x: 49.6, z: 44.2, r: 2.6, h: 1.4, draw(b, x, z) { frond(b, x, z - .2, 1.15, [1.5, 1.6, .8]); frond(b, x - 1.7, z + 1, .8, [1.2, 1.5, .85]); frond(b, x + 1.7, z + .7, .9, [1.35, 1.5, .7]); } },
  { x: 47.6, z: 53.6, r: 1.6, h: .5, draw(b, x, z) { frond(b, x, z, .7, [1.5, 1.6, .8]); frond(b, x + 1.1, z + .6, .5, [1.2, 1.5, .85]); } },
  // more of the beekeeper's hives, on a bench under a little roof
  { x: 56, z: 26.4, r: 2.4, h: 2, draw(b, x, z) { b.box('plank', x, .4, z, 3.2, .1, .8, { tint: [1.2, 1, .8] }); for (const u of [-1.4, 1.4]) { b.box('birch', x + u, 0, z - .4, .14, 2.1, .14); b.box('birch', x + u, 0, z + .4, .14, 1.8, .14); } times(8, (i) => b.box('plank', x - 1.58 + i * .45, 1.95 - (i % 2) * .03, z, .43, .08, 1.5, { tint: [1.3, .95, .6] })); times(3, (i) => { times(4, (k) => b.shape('pale', cyl(.38 - k * .06, .42 - k * .05, .2, 9), x - 1 + i, .5 + k * .18, z, { tint: [.95, .82, .65] })); b.box('top', x - 1 + i, .55, z + .4, .16, .12, .05); }); } },
];
export const taken = (x, z, r) => PLOTS.some(p => Math.hypot(p.x - x, p.z - z) < p.r + r);
