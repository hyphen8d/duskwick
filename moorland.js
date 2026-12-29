// What makes the stretches of the Moor differ. Each has its own ground, growth and landmark, so that a player knows where he is by looking round, not by reading signs.
//   LANDS    where a stretch lies (a line along its road), and its colors: turf for the hills, ground for the grass
//   PLOTS    room for a landmark. It stands where nobody walks: no hills and no bushes grow there, and the ways past it stay as they are
// Nothing here may look lit, or like something to use or walk into.
import * as THREE from 'three';
import { ball, glow } from './geo.js';
import { drift, hash } from './tex.js';
import { patch } from './view.js';
const PLAIN = { turf: [1.62, 1.06, .62], ground: null, near: .16 };
export const LANDS = {
  heather: { line: [[32, 32], [27, 38], [24, 42]], turf: [3.2, .44, 1.7], ground: [2.6, .7, 1.4], tufts: [4, 4, 1, 4], stones: .75 },
  croft: { line: [[15, 44], [22, 46]], turf: [1.2, 1.2, .55], ground: [1.25, 1.15, .6], tufts: [0, 0, 1, 0], stones: .7 },
  peat: { line: [[15, 51], [13, 54], [11, 58]], turf: [1.75, .56, .62], ground: [1.5, .55, .6], tufts: [2, 5, 1, 2], stones: .8 },
  rocks: { line: [[46, 41], [53, 46]], turf: [2.5, 1.12, 1.15], ground: [2.5, 1.15, 1.05], tufts: [1, 1, 0, 1], stones: .12 },
  bog: { line: [[38.4, 43], [39, 46], [37.6, 56]], turf: [1.05, .62, .75], ground: [1, .58, .75], tufts: [5, 6, 5, 6], stones: .5 },
  bracken: { line: [[54, 25], [59, 27], [65, 30]], turf: [2.9, .72, .42], ground: [2.3, .82, .5], tufts: [2, 2, 1, 2], stones: .6 },
  pasture: { line: [[38.4, 66], [39, 85]], turf: [1.35, 1.25, .5], ground: [1.5, 1.2, .5], tufts: [0, 0, 1, 3], stones: .65 },
};
const all = Object.entries(LANDS), away = (l, x, z) => { let d = 99; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], u = l[i][0] - a, v = l[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - u * t, z - b - v * t)); } return d; };
// how much of each stretch there is at a spot. They run into each other along uneven borders
const shares = (x, z) => { const X = x + (drift(x * .3, z * .3, 41) - .5) * 5, Z = z + (drift(x * .3, z * .3, 42) - .5) * 5; return all.map(([id, l]) => [id, 1 / (1 + (away(l.line, X, Z) / 5.4) ** 6)]); };
const blend = (key, plain) => (x, z) => { let n = PLAIN.near; const c = plain(x, z).map(v => v * n); for (const [id, k] of shares(x, z)) { n += k; LANDS[id][key].forEach((v, i) => { c[i] += v * k; }); } return c.map(v => v / n); };
export const turf = blend('turf', () => PLAIN.turf), ground = (dry) => blend('ground', dry);
// the stretch a plant belongs to. null: the open moor
export const landAt = (x, z) => { const [id, k] = shares(x, z).sort((a, b) => b[1] - a[1])[0]; return k > .35 + (hash(x * 7, z * 7, 9) - .5) * .4 ? id : null; };

// ---- where the landmarks stand
export const FOLD = { x: 23, z: 34.6, r: 2.9 }, COT = { x: 12.8, z: 40, r: 3 }, CUT = { x: 8.8, z: 52.6, r: 2.7 }, TORS = [{ x: 53.8, z: 40.4, r: 2.8, s: 1 }, { x: 46.6, z: 49, r: 2.3, s: .74 }];
const POOLS = [{ x: 33.8, z: 45.6, r: 3.1 }, { x: 33.6, z: 52.8, r: 2.6 }, { x: 42.8, z: 51.4, r: 2.7 }], WALK = [[38.6, 44], [39, 46], [37.7, 55.4]];
const TREES = [[57, 22.2, 1], [60.6, 23.2, 1.2], [63.6, 25.2, .9], [33.2, 67.8, 1.1], [44.2, 80.6, 1], [31.6, 49.2, .8, true]];
const WALLS = [[[35.3, 65], [36.2, 70]], [[36, 77], [36.2, 82]], [[41.4, 64.6], [41.9, 69.6]], [[41.9, 78], [42, 82]]];
const beside = WALLS.flatMap(([a, b]) => Array.from({ length: 8 }, (_, i) => ({ x: a[0] + (b[0] - a[0]) * i / 7, z: a[1] + (b[1] - a[1]) * i / 7, r: .35 })));
export const PLOTS = [FOLD, COT, CUT, ...TORS, ...POOLS, ...TREES.map(([x, z]) => ({ x, z, r: .5 })), ...beside];
export const taken = (x, z, r) => PLOTS.some(p => Math.hypot(p.x - x, p.z - z) < p.r + r);
export const boards = (x, z) => z > WALK[0][1] && z < WALK[2][1] && away(WALK, x, z) < 1.5;

// ---- what grows and lies along the foot of the hills
export function heath(b, x, z, s) { b.shape('leaf', ball(.5 * s, 1), x, .16 * s, z, { wob: .2, low: .45, scale: [1.15, .72, 1.15], tint: [1.5, .62, .9] }); for (let i = 0; i < 6; i++) b.shape('pale', ball(.12 * s, 0), x + Math.cos(i * 1.1 + x) * .36 * s, (.28 + hash(i, x * 9) * .22) * s, z + Math.sin(i * 1.1 + x) * .36 * s, { tint: [.75, .42, 4.6], low: .8 }); }
const fern = (b, x, z, s) => { for (let i = 0; i < 3; i++) b.shape('leaf', ball(.36 * s, 0), x + Math.cos(i * 2.1 + z) * .26 * s, .16 * s, z + Math.sin(i * 2.1 + z) * .26 * s, { wob: .2, low: .45, scale: [1.2, .8, 1.2], tint: [4.4, .8, .5] }); };
const tussock = (b, x, z, s) => b.shape('grass', ball(.42 * s, 1), x, .1 * s, z, { wob: .16, low: .4, tint: [2.6, 1.2, 1.1] });
export const shrub = { heather: heath, bracken: fern, peat: fern, bog: tussock };

// ---- parts
const PALE = [1.5, 1.45, 1.4];
// a wall of loose stones along a line. tall(t): how high it still stands, 0 to 1 along it
function dry(b, pts, tall, k = 1) {
  for (let i = 1; i < pts.length; i++) { const [a, c] = [pts[i - 1], pts[i]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / .52)), turn = -Math.atan2(c[1] - a[1], c[0] - a[0]);
    for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t, h = tall((i - 1 + t) / (pts.length - 1)); for (let y = 0, r = 0; y < h - .1; y += .27, r++) { const e = hash(x * 11, z * 11, r), g = (.85 + e * .45) * k; b.box('stone', x + (r % 2 ? .1 : -.06) * Math.cos(turn), y, z - (r % 2 ? .1 : -.06) * Math.sin(turn), l / n * (.94 + e * .1), .26, .4 - r * .012 + e * .08, { turn: turn + (e - .5) * .16, tint: PALE.map(v => v * g), low: .62 }); } } }
}
const slab = (b, x, y, z, w, h, d, turn, tint) => b.shape('rock', ball(1, 1), x, y, z, { scale: [w, h, d], wob: .2, turn, low: .5, tint });
// a tree that the wind has bent. All of them lean the same way
function bent(b, x, z, s, bare) {
  let X = x, Y = 0, Z = z; for (let i = 0; i < 5; i++) { const k = (.05 + i * .1) * s; b.box('bark', X, Y, Z, (.3 - i * .04) * s, .46 * s, (.3 - i * .04) * s, { turn: i * .5, lean: k * .7, tint: bare ? [1.3, 1.2, 1.25] : undefined }); X += k * .7; Z -= k * .7; Y += .42 * s; }
  if (bare) { for (const [u, h, l] of [[.1, 1.1, .7], [.35, 1.6, .9], [.6, 2, .8]]) b.box('bark', x + u * s, h * s, z - u * s, .09, .5, .09, { lean: l, turn: .785, tint: [1.3, 1.2, 1.25] }); return; }
  for (const [u, h, r] of [[.05, 1.75, .5], [.5, 2.05, .66], [1.05, 2.15, .58], [1.55, 2.1, .4]]) b.shape('leaf', ball(r * s, 1), x + u * s, h * s, z - u * s, { scale: [1.2, .62, 1.2], wob: .2, low: .45, tint: [1.15, .85, .7] });
}

// at: puts what f draws into the part of the map that a spot lies in (moor.js). It returns the reeds along the pools, for A.plants
export function landmarks(A, at) {
  const reeds = [], put = (p, f) => at(p.z, (b) => b.whole(() => f(b, p.x, p.z)), p.x);
  // an empty sheepfold. A hurdle closes it
  put(FOLD, (b, x, z) => { const R = 2.3, ring = (a) => [x + Math.cos(a) * R, z + Math.sin(a) * R], gap = .34, n = 14; dry(b, Array.from({ length: n + 1 }, (_, i) => ring(.785 + gap + i / n * (6.283 - gap * 2))), (t) => .95 - .35 * (Math.abs(t - .3) < .07 ? 1 : 0) + hash(t * 40, 3) * .12);
    const [p, q] = [ring(.785 - gap), ring(.785 + gap)], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; for (const [u, v] of [p, q]) b.box('beam', u, 0, v, .16, 1.05, .16); for (const y of [.2, .48, .76]) b.box('plank', m[0], y, m[1], 1.5, .1, .07, { turn: .785, tint: PALE }); b.box('plank', m[0], .15, m[1], .1, .75, .09, { turn: .785, tint: PALE });
    b.box('stone', x - .7, 0, z - .5, 1.3, .36, .6, { turn: .5, tint: PALE }); b.box('top', x - .7, .33, z - .5, 1.05, .05, .36, { turn: .5 }); for (const [u, v] of [[.6, -.9], [.2, .8], [-1.2, .7]]) b.shape('plaster', ball(.13, 0), x + u, .06, z + v, { wob: .08, tint: [1.1, 1.1, 1.15] }); });
  // a cottage without a roof
  put(COT, (b, x, z) => { const h = (t) => 1.5 + drift(t * 9, 2, 8) * .9; dry(b, [[x - 2.2, z - 1.7], [x + 2.4, z - 1.7]], (t) => (t > .72 ? 1.1 - (t - .72) * 2 : h(t)) - (Math.abs(t - .55) < .06 ? .9 : 0)); dry(b, [[x - 2.2, z + 1.5], [x - 2.2, z - 1.7]], (t) => .5 + t * 1.7); dry(b, [[x - 2, z + 1.6], [x - .2, z + 1.6]], () => .45); dry(b, [[x + 1.3, z + 1.6], [x + 2.4, z + 1.6], [x + 2.4, z - 1.4]], (t) => .4 + t * .3);
    b.box('cobble', x - 1.1, 0, z - 1.35, 1.3, 1.3, .7, { tint: PALE }); b.box('top', x - 1.1, .05, z - 1, .7, .7, .1); b.box('cobble', x - 1.1, 1.3, z - 1.5, .8, 1.7, .6, { tint: PALE }); b.box('stone', x - 1.1, 3, z - 1.5, .95, .16, .75, { tint: PALE });
    for (const [u, v, l, t] of [[.7, .1, 2.6, .5], [.2, .7, 2.1, -.35], [1.2, -.7, 1.6, 1.1]]) b.box('beam', x + u, .04, z + v, l, .17, .19, { turn: t }); for (let i = 0; i < 6; i++) b.shape('stone', ball(.2, 0), x + .4 + hash(i, 5) * 2, .08, z - 1 + hash(i, 6) * 2, { wob: .12, tint: PALE }); }); A.covers.push({ x0: COT.x - 2, x1: COT.x - .3, z0: COT.z - 2, z1: COT.z - 1, h: 3 });
  // where peat was cut: dark steps in the ground, and the bricks stacked to dry
  put(CUT, (b, x, z) => { const D = [1.15, .8, .62]; b.shape('grass', ball(1, 2), x - 2.5, -.2, z - .4, { scale: [2, 1.5, 2.9], wob: .06, low: .55, tint: turf(x - 2, z) });
    for (const [u, h, l] of [[-1.25, .82, 3.7], [-.7, .5, 3.3], [-.2, .2, 2.9]]) b.shape('cinder', new THREE.BoxGeometry(.7, h, l, 2, 1, 8).translate(0, h / 2, 0), x + u, 0, z - .3, { wob: .16, low: .45, tint: D.map(v => v * (1.25 - h * .5)) });
    for (const [u, v, turn] of [[.5, -1.3, .3], [.9, .3, -.2], [.2, 1.6, .5]]) for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) { const o = (i - (3 - r) / 2) * .36; b.box('cinder', x + u + o * Math.cos(turn), r * .2, z + v - o * Math.sin(turn), .32, .18, .5, { turn: turn + (hash(i, r, u * 9) - .5) * .2, tint: D.map(k => k * (1.1 + hash(i, r) * .6)) }); }
    b.box('beam', x + .05, .3, z - .9, .08, 1.15, .08, { lean: -.2, tint: PALE }); b.box('beam', x - .14, 1.44, z - .9, .32, .07, .08, { tint: PALE }); b.box('iron', x + .05, .14, z - .9, .26, .32, .06); });
  // flat rocks, piled up by nobody
  for (const T of TORS) { put(T, (b, x, z) => { const s = T.s, p = (u, y, v, w, h, d, turn, k = 1) => slab(b, x + u * s, y * s, z + v * s, w * s, h * s, d * s, turn, [1.7 * k, 1.6 * k, 1.5 * k]); p(-.2, .35, -.2, 2, .62, 1.7, .3, .85); p(-.35, 1.15, -.35, 1.6, .5, 1.35, .9); p(-.1, 1.9, -.3, 1.7, .44, 1.2, .2, .92); p(-.4, 2.55, -.5, 1.15, .4, 1, 1.4); p(-.1, 3.1, -.5, 1.4, .3, .85, .5, 1.06); p(1.5, .25, 1.1, .85, .4, .7, .8, .9); p(1.6, .75, 1, .6, .26, .55, .2); p(-1.5, .2, 1.4, .7, .36, .6, .1, .85); }); const r = 1.3 * T.s; A.covers.push({ x0: T.x - r - .2, x1: T.x + r - .2, z0: T.z - r - .3, z1: T.z + r - .3, h: 3.2 * T.s }); }
  // black water on both sides of a way of boards. It ends where the walking does
  { const p = [], c = [], dark = new THREE.Color('#142838'), sheen = new THREE.Color('#34536a'), mud = [.3, .36, .44], add = (q, k) => { for (const v of q) { p.push(...v); c.push(k.r, k.g, k.b); } };
    POOLS.forEach((P, k) => { const n = 26, far = (i, more = 0) => { const a = (i % n) / n * 6.2832, most = P.r * (.72 + drift(Math.cos(a) * 1.6 + k * 7, Math.sin(a) * 1.6 + 9, 14) * .5); let d = 0; while (d < most && A.solid(P.x + Math.cos(a) * (d + .3), P.z + Math.sin(a) * (d + .3))) d += .1; d += more; return [P.x + Math.cos(a) * d, more ? .014 : .018, P.z + Math.sin(a) * d]; }; for (let i = 0; i < n; i++) { add([[P.x, .018, P.z], far(i + 1), far(i)], dark); const q = [far(i, .36), far(i), far(i + 1), far(i + 1, .36)]; at(P.z, (b) => b.quad('dirt', ...q, q.map(e => [e[0] / 2, e[2] / 2]), [1.2, .7, .7, 1.2], mud), P.x); if (hash(i, k, 7) < .6) { const e = far(i, .1 + hash(i, k, 8) * .3); reeds.push([e[0], e[2], hash(i, k, 9) < .7 ? 5 : 6]); } }
      for (let i = 0; i < 5; i++) { const x = P.x + (hash(i, k, 3) - .5) * P.r, z = P.z + (hash(i, k, 4) - .5) * P.r, l = .2 + hash(i, k, 5) * .3; add([[x - l, .024, z + l], [x + l, .024, z - l], [x + l - .05, .024, z - l - .05], [x - l, .024, z + l], [x + l - .05, .024, z - l - .05], [x - l - .05, .024, z + l - .05]], sheen); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = patch(Object.assign(glow('#ffffff', 1), { vertexColors: true }), 'flat'), o = new THREE.Mesh(g, m); o.userData.own = [m]; A.group.add(o); }
  for (let i = 1; i < WALK.length; i++) { const [a, c] = [WALK[i - 1], WALK[i]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.round(l / .42), u = (c[0] - a[0]) / l, v = (c[1] - a[1]) / l; for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t, e = hash(j, i, 21), w = 1.15 + e * .3, k = (hash(j, i, 22) - .5) * .12, U = u - v * k, V = v + u * k, P = (s, o) => [x - V * s * w + U * o, .026, z + U * s * w + V * o], q = [P(1, .185), P(-1, .185), P(-1, -.185), P(1, -.185)]; if (e > .95) continue; const T = [1.1, 1.05, 1.1].map(o => o * (.7 + e * .4)); at(z, (b) => b.whole(() => b.quad('plank', ...q, [[0, 0], [0, 1.2], [.18, 1.2], [.18, 0]], undefined, T)), x); } A.planks.push([Math.min(a[0], c[0]) - 1.2, Math.max(a[0], c[0]) + 1.2, a[1], c[1]]); }
  for (const [x, z, s, bare] of TREES) put({ x, z }, (b) => bent(b, x, z, s, bare));
  WALLS.forEach((w, i) => put({ x: w[0][0], z: w[0][1] }, (b) => dry(b, w, (t) => .8 - (hash(Math.floor(t * 7), i, 6) < .25 ? .4 : 0) - Math.max(0, t - .85) * 3)));
  return reeds;
}
