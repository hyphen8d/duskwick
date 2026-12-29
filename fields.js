// What lies along the Market Road: farm fields with hedges between them, an orchard, and a camp of travelers waiting for the road to open.
// All of it stands where nobody walks. Nothing here may look lit, or like something to use.
//   FIELDS   x0, x1, z0, z1: how far each reaches, crop: which plant (CROPS), row and step: how far apart, soil: its color
//   PLOTS    room for what is built. No hills grow in either (taken)
import * as THREE from 'three';
import { Px } from './art/kit.js';
import { hash } from './tex.js';
import { ball, cone, cyl } from './geo.js';
const crop = (f) => { const p = new Px(12, 18); f(p); return p; };
const wheat = (a, c, d) => crop((p) => { for (const [x, h, l] of [[2, 12, -1], [5, 15, 0], [7, 13, 1], [10, 11, 1]]) { p.line(x, 17, x + l, 17 - h, a); p.rect(x + l, 17 - h, 2, 4, c); p.set(x + l, 16 - h, d); } });
const CROPS = [wheat('#8a7434', '#c89c44', '#e8c468'), wheat('#7c6a30', '#b88c3c', '#d8b058'),
  crop((p) => { for (const [x, h, l] of [[2, 8, -1], [4, 10, 0], [6, 11, 0], [8, 10, 1], [10, 8, 1]]) { p.line(x, 17, x + l, 17 - h, '#4c6a48'); p.rect(x + l, 17 - h, 1, 5, '#8a68b8'); p.set(x + l, 17 - h, '#b494dc'); p.set(x + l + 1, 19 - h, '#6c4c98'); } }),
  crop((p) => { p.rect(2, 12, 8, 5, '#3c6a54'); p.rect(3, 11, 6, 5, '#5c9470'); p.rect(4, 11, 4, 3, '#94bc84'); p.set(5, 12, '#c4dca4'); p.set(1, 14, '#5c9470'); p.set(10, 13, '#5c9470'); }),
  crop((p) => { p.rect(0, 13, 4, 3, '#3f6b3c'); p.rect(1, 12, 2, 2, '#5c935a'); p.rect(8, 14, 4, 3, '#3f6b3c'); p.rect(9, 13, 2, 2, '#5c935a'); p.rect(2, 11, 8, 5, '#a8562c'); p.rect(3, 10, 6, 7, '#c46c30'); p.rect(5, 10, 2, 7, '#d88440'); p.rect(3, 11, 1, 3, '#e09850'); p.rect(5, 8, 2, 2, '#4c6a3c'); }),
  crop((p) => { p.rect(1, 13, 5, 3, '#3f6b3c'); p.rect(5, 12, 5, 4, '#4c7a4a'); p.rect(6, 11, 3, 2, '#5c935a'); p.rect(2, 12, 2, 2, '#5c935a'); p.set(9, 15, '#86b96a'); })];
export const FIELDS = [
  { x0: 17.4, x1: 21.6, z0: 3, z1: 10.4, crop: 2, row: .95, step: .3, soil: [.62, .56, .62] },
  { x0: 22.6, x1: 32, z0: 5.4, z1: 11.8, crop: 0, also: 1, row: .6, step: .32, soil: [.95, .8, .55] },
  { x0: 33, x1: 42.6, z0: 5.8, z1: 12, crop: 3, row: 1.05, step: .72, soil: [.6, .5, .45] },
  { x0: 22, x1: 35, z0: 28.4, z1: 33, crop: 4, also: 5, row: 1.05, step: .66, soil: [.6, .5, .45] },
];
// ---- parts
const tri = (b, m, p, q, r, uv, s, tint) => b.tri(m, p, q, r, ...uv, ...s, tint);
const hedge = (b, x0, z0, x1, z1, h = .8) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / .62); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, t = .9 + hash(i, x0 + z0) * .25; b.shape('leaf', ball(.5, 1), x, h * .48, z, { scale: [.95, h * 1.05, .95], wob: .13, low: .5, tint: [1.1 * t, 1.02 * t, .7 * t] }); } };
const fence = (b, x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.3), t = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i <= n; i++) b.box('beam', x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, .14, .72, .14, { turn: t, tint: [1.5, 1.35, 1.15] }); for (const y of [.26, .52]) b.box('plank', (x0 + x1) / 2, y, (z0 + z1) / 2, L, .1, .06, { turn: t, tint: [1.45, 1.3, 1.1] }); };
const stack = (b, x, z, s = 1) => { b.shape('cloth', cyl(.8 * s, .95 * s, .8 * s, 10), x, 0, z, { wob: .07, low: .6, tint: [1.5, 1, .4] }); b.shape('cloth', cone(.98 * s, .85 * s, 10), x, .78 * s, z, { wob: .07, low: .8, tint: [1.7, 1.12, .42] }); b.box('beam', x, 1.5 * s, z, .07, .35 * s, .07); };
const tent = (b, x, z, w, d, tint) => { const h = w * .82, P = (u, y, v) => [x + u, y, z + v], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const s of [-1, 1]) { const q = [P(s * w / 2, 0, s * d / 2), P(s * w / 2, 0, -s * d / 2), P(0, h, -s * d / 2), P(0, h, s * d / 2)]; b.quad('cloth', ...q, uv, [.7, .7, 1.1, 1.1], tint); } const back = [.65, .65, 1], f = z + d / 2 - .02; for (const s of [-1, 1]) tri(b, 'cloth', P(s < 0 ? -w / 2 : w * .14, 0, d / 2), P(s < 0 ? -w * .14 : w / 2, 0, d / 2), P(0, h, d / 2), [[0, 0], [.4, 0], [.2, 1]], back, tint); tri(b, 'beam', [x - w * .16, 0, f], [x + w * .16, 0, f], [x, h * .97, f], [[0, 0], [.4, 0], [.2, 1]], [.3, .3, .3], [1, 1, 1]); for (const v of [-1, 1]) b.box('beam', x, 0, z + v * (d / 2 + .06), .08, h + .22, .08, { tint: [1.4, 1.25, 1.05] }); };
// a covered wagon
const wagon = (b, x, z, tint) => { b.box('plank', x, .62, z, 3, .5, 1.5, { tint }); b.box('plank', x, 1.1, z, 3.1, .09, 1.6, { tint: [1.5, 1.3, 1] }); for (const u of [-1, 1]) for (const v of [-1, 1]) { b.shape('beam', new THREE.CylinderGeometry(.52, .52, .12, 12).rotateX(Math.PI / 2), x + u, .52, z + v * .86, { tint: [1.5, 1.3, 1.1] }); b.shape('brass', new THREE.CylinderGeometry(.12, .12, .2, 8).rotateX(Math.PI / 2), x + u, .52, z + v * .86); }
  b.shape('cloth', new THREE.CylinderGeometry(.86, .86, 3.1, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), x, 1.15, z, { low: .6, tint: [2, 1.85, 1.5] }); for (const u of [-1.5, -.5, .5, 1.5]) b.shape('beam', new THREE.TorusGeometry(.88, .035, 4, 10, Math.PI).rotateY(Math.PI / 2), x + u, 1.15, z, { tint: [1.5, 1.3, 1.1] }); b.box('beam', x + 2.2, .55, z, 1.5, .1, .12, { tint: [1.3, 1.1, 1] }); };
const line = (b, x0, z0, x1, z1) => { const n = 5; for (const [x, z] of [[x0, z0], [x1, z1]]) b.box('beam', x, 0, z, .11, 1.7, .11, { tint: [1.4, 1.25, 1.05] }); const t = -Math.atan2(z1 - z0, x1 - x0); b.box('plaster', (x0 + x1) / 2, 1.58, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), .03, .03, { turn: t }); for (let i = 0; i < n; i++) { const k = (i + .7) / (n + .4), h = .5 + hash(i, 5) * .4; b.box('cloth', x0 + (x1 - x0) * k, 1.57 - h, z0 + (z1 - z0) * k, .44, h, .04, { turn: t, tint: [[1.9, .7, .6], [1.9, 1.8, 1.6], [.7, 1.1, 1.6], [2, 1.5, .6], [.8, 1.4, .9]][i] }); } };
const apple = (b, x, z, s) => { b.shape('bark', cyl(.13 * s, .2 * s, 1.2 * s, 6), x, 0, z, { wob: .05 }); b.shape('leaf', ball(1.05 * s, 1), x, 1.75 * s, z, { scale: [1.05, .85, 1.05], wob: .2, low: .55, tint: [1.5, 1.2, .7] }); for (let i = 0; i < 8; i++) { const a = i * 2.4, y = -.3 + hash(i, x) * .8, r = Math.sqrt(1 - y * y * .8); b.shape('plaster', ball(.1, 0), x + Math.cos(a) * r * s * 1.06, (1.75 + y * .85) * s, z + Math.sin(a) * r * s * 1.06, { tint: [1.5, .42, .34] }); } };
const basket = (b, x, z, tint) => { b.shape('plank', cyl(.26, .2, .32, 9), x, 0, z, { tint: [1.5, 1.2, .8] }); for (let i = 0; i < 4; i++) b.shape('plaster', ball(.11, 0), x + Math.cos(i * 1.6) * .11, .35, z + Math.sin(i * 1.6) * .11, { tint }); };
const barn = (b, x, z) => { b.box('stone', x, 0, z, 4, .4, 2.8, { tint: [1.1, 1.05, 1] }); b.box('plank', x, .4, z, 3.8, 1.8, 2.6, { tint: [1.7, .72, .55] }); for (const u of [-1.9, -.75, .75, 1.9]) b.box('beam', x + u, .4, z + 1.31, .16, 1.8, .08, { tint: [1.8, 1.65, 1.4] }); b.box('beam', x, .4, z + 1.31, 1.34, 1.6, .05, { tint: [.7, .6, .55] }); b.box('beam', x, 1.98, z + 1.33, 1.6, .16, .08, { tint: [1.8, 1.65, 1.4] });
  const X = 2.2, e = 2.1, r = 3.4, d = 1.65, uv = [[0, 0], [2, 0], [2, 1], [0, 1]]; b.quad('tile', [x - X, e, z + d], [x + X, e, z + d], [x + X, r, z], [x - X, r, z], uv, [.8, .8, 1.05, 1.05], [.95, .85, .75]); b.quad('tile', [x + X, e, z - d], [x - X, e, z - d], [x - X, r, z], [x + X, r, z], uv, [.6, .6, .8, .8], [.95, .85, .75]); tri(b, 'plank', [x + 1.9, 2.2, z + 1.3], [x + 1.9, 2.2, z - 1.3], [x + 1.9, r - .1, z], [[0, 0], [1, 0], [.5, .6]], [.8, .8, .9], [1.7, .72, .55]); b.box('beam', x, r - .06, z, X * 2 + .1, .12, .16, { tint: [1.2, 1.1, 1] }); };
export const PLOTS = [
  { x: 4.8, z: 10.6, r: 2.3, draw(b, x, z) { tent(b, x, z, 2.5, 2.4, [1.9, .8, .6]); basket(b, x + 1.7, z + 1.3, [1.7, 1.3, .5]); b.shape('cloth', new THREE.CylinderGeometry(.17, .17, .9, 8).rotateZ(1.57), x - .2, .17, z + 1.9, { tint: [.7, 1.1, 1.6], turn: .3 }); } },
  { x: 4.6, z: 15.4, r: 2.6, draw(b, x, z) { wagon(b, x, z, [.75, 1.15, 1]); b.box('plank', x - .9, 0, z + 1.5, .6, .45, .5, { tint: [1.4, 1.2, .9], turn: .2 }); b.shape('beam', cyl(.24, .27, .42, 8), x + .5, 0, z + 1.7, { tint: [1.4, 1.2, 1] }); } },
  { x: 6.6, z: 20, r: 2.2, draw(b, x, z) { tent(b, x, z, 2.1, 2, [.7, .95, 1.7]); line(b, x - 2.4, z - 2, x + .9, z - 2.2); } },
  { x: 27.6, z: 6.6, r: 2.7, draw(b, x, z) { barn(b, x, z); } },
  { x: 24.4, z: 8.2, r: 1, draw(b, x, z) { stack(b, x, z, 1); } }, { x: 31, z: 9.2, r: 1, draw(b, x, z) { stack(b, x, z, .8); } },
  { x: 46.6, z: 12.6, r: 1.5, draw(b, x, z) { apple(b, x, z, 1); basket(b, x + 1, z + .7, [1.6, .45, .35]); } },
  { x: 49.8, z: 12, r: 1.5, draw(b, x, z) { apple(b, x, z, 1.1); for (const s of [-.2, .2]) b.box('beam', x + 1.05 + s, 0, z + 1, .07, 1.9, .07, { tint: [1.8, 1.6, 1.2] }); for (let i = 0; i < 5; i++) b.box('beam', x + 1.05, .3 + i * .33, z + 1, .4, .05, .06, { tint: [1.8, 1.6, 1.2] }); } },
  { x: 53, z: 12.8, r: 1.5, draw(b, x, z) { apple(b, x, z, .95); basket(b, x - 1, z + .8, [1.6, .45, .35]); } },
  { x: 48.2, z: 9, r: 1.5, draw(b, x, z) { apple(b, x, z, 1.05); } }, { x: 51.6, z: 9.2, r: 1.5, draw(b, x, z) { apple(b, x, z, 1); } }, { x: 45, z: 9.2, r: 1.5, draw(b, x, z) { apple(b, x, z, .9); } },
];
const FENCES = [[17, 7.6, 17, 3.2], [22.4, 33.4, 35, 33.4]], HEDGES = [[22.1, 11.4, 22.1, 3.4], [32.5, 12, 32.5, 5.4], [43.2, 12.4, 43.2, 6]];
const inside = (f, x, z, r = 0) => x > f.x0 - r && x < f.x1 + r && z > f.z0 - r && z < f.z1 + r;
export const taken = (x, z, r) => PLOTS.some(p => Math.hypot(p.x - x, p.z - z) < p.r + r) || FIELDS.some(f => inside(f, x, z, r));
// open(x, z): true close to where one can walk. There the fields stop
export function farms(A, open) {
  const b = A.b, on = (f) => (x, z) => inside(f, x, z) && !open(x, z), spots = [];
  for (const f of FIELDS) { const at = on(f); A.patches('dirt', (x, z) => { const X = x + (hash(x * 2, z * 2, 7) - .5) * .4; return at(X, z) ? .9 : 0; }, { tint: f.soil, y: .009 });
    for (let z = f.z0 + .4; z < f.z1; z += f.row) for (let x = f.x0 + .3; x < f.x1; x += f.step) { const X = x + (hash(x * 9, z * 9) - .5) * .14, Z = z + (hash(x * 9, z * 9, 1) - .5) * .12; if (at(X, Z) && !PLOTS.some(p => Math.hypot(p.x - X, p.z - Z) < p.r * .95) && hash(x * 9, z * 9, 2) > .06) spots.push([X, Z, f.also !== undefined && hash(x * 9, z * 9, 3) < .4 ? f.also : f.crop]); } }
  A.plants(CROPS, spots);
  const clear = (l) => { const [x0, z0, x1, z1] = l; for (let t = 0; t <= 1; t += .05) if (open(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false; return true; };
  for (const [list, draw] of [[FENCES, fence], [HEDGES, hedge]]) for (const l of list) { if (!clear(l)) console.warn('in the way', l.join()); b.whole(() => draw(b, ...l)); }
  for (const p of PLOTS) b.whole(() => p.draw(b, p.x, p.z));
}
