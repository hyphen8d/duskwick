// Collects shapes by material and turns them into one mesh each, so a whole place is only a few draw calls.
import * as THREE from 'three';
import { tex, hash } from './tex.js';
import { patch } from './view.js';
const mats = {};
export const mat = (n, kind = 'world') => (mats[n + kind] ||= patch(new THREE.MeshLambertMaterial({ map: tex(n), vertexColors: true, side: THREE.FrontSide }), kind, n === 'grass' || n === 'moss'));
const FLAT = new Set(['grass', 'dirt', 'moss', 'cinder']), NOSHADE = new Set(['brass*', 'stone*']); // the feet and caps of lamp posts and signs: nobody misses their shadows, and each costs up to 7 draws
// Makes whatever f builds bigger, without stretching its textures. o: the corner it grows from, to: where that corner goes. x, z: how much.
// y: pairs of [old height, new height], so that a storey can grow more than a roof
export let MAP = null;
export const grow = ({ o, to = o, x = 1, z = 1, y = [[0, 0], [1, 1]] }, f) => {
  const Y = (v) => { let i = 0; while (i < y.length - 2 && v > y[i + 1][0]) i++; const [[a, b], [c, d]] = [y[i], y[i + 1]]; return b + (v - a) * (d - b) / (c - a); };
  MAP = { p: (p) => [to[0] + (p[0] - o[0]) * x, Y(p[1]), to[1] + (p[2] - o[1]) * z], x, z, h: (a, b) => Y(b) - Y(a) }; try { return f(MAP); } finally { MAP = null; }
};
const MM = new THREE.Matrix4(), MP = new THREE.Vector3(), MS = new THREE.Vector3(), MQ = new THREE.Quaternion(), ME = new THREE.Euler();
export class Build {
  constructor() { this.b = {}; this.tag = ''; }
  to(m) { return (this.b[m + this.tag] ||= { p: [], n: [], u: [], c: [] }); }
  // what f builds never opens up round the hero: for props, which would look broken with a piece missing
  whole(f) { const t = this.tag; this.tag = '*'; f(); this.tag = t; }
  tri(m, a, b, c, ua, ub, uc, ca = 1, cb = ca, cc = ca, tint = [1, 1, 1]) {
    if (MAP) { a = MAP.p(a); b = MAP.p(b); c = MAP.p(c); } const o = this.to(m), x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], i = c[0] - a[0], j = c[1] - a[1], k = c[2] - a[2]; let nx = y * k - z * j, ny = z * i - x * k, nz = x * j - y * i; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    // number by number: this runs for every triangle of a place, and spreading small lists here took half the time at a door
    o.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); o.n.push(nx, ny, nz, nx, ny, nz, nx, ny, nz); o.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]); const [r, g, e] = tint; o.c.push(r * ca, g * ca, e * ca, r * cb, g * cb, e * cb, r * cc, g * cc, e * cc);
  }
  // corners anticlockwise as seen from outside. s: brightness of each corner
  quad(m, a, b, c, d, uv, s = [1, 1, 1, 1], tint) { this.tri(m, a, b, c, uv[0], uv[1], uv[2], s[0], s[1], s[2], tint); this.tri(m, a, c, d, uv[0], uv[2], uv[3], s[0], s[2], s[3], tint); }
  // centre of the foot, size, turn round the upright axis
  box(m, x, y, z, w, h, d, { turn = 0, tint, top = m, low = .7, lean = 0 } = {}) {
    const c = Math.cos(turn), s = Math.sin(turn), W = w, D = d, H = h, P = (i, j, k) => { const X = i * W / 2 + j * lean, Z = k * D / 2; return [x + X * c + Z * s, y + j * H, z - X * s + Z * c]; }, u = (a, b) => [[0, 0], [a / 2, 0], [a / 2, b / 2], [0, b / 2]].map(([p, q]) => [p + hash(x * 9, z * 9) * 2, q + (y % 2) / 2]), sh = [low, low, 1, 1]; if (MAP) { h = MAP.h(y, y + h); w *= MAP.x; d *= MAP.z; }
    this.quad(m, P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), u(w, h), sh, tint); this.quad(m, P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1), u(w, h), sh, tint);
    this.quad(m, P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), u(d, h), sh, tint); this.quad(m, P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), u(d, h), sh, tint);
    this.quad(top, P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), u(w, d), undefined, tint);
  }
  // any three.js shape, with the texture laid on from the side each face looks at. wob: how far corners stray
  shape(m, g, x, y, z, { turn = 0, tint, wob = 0, tilt = 0, scale = [1, 1, 1], low = .75 } = {}) {
    const P = g.attributes.position.array, I = g.index?.array, N = I ? I.length : P.length / 3, T = MM.compose(MP.set(x, y, z), MQ.setFromEuler(ME.set(tilt, turn, 0, 'YXZ')), MS.set(...scale)).elements, seed = Math.round(x * 13 + z * 57), v = []; let lo = 1e9, hi = -1e9;
    for (let i = 0; i < N; i++) { const at = (I ? I[i] : i) * 3; let X = P[at], Y = P[at + 1], Z = P[at + 2]; if (wob) { const k = Math.round(X * 50) * 7 + Math.round(Y * 50) * 131, e = Math.round(Z * 50) + seed; X += (hash(k, e, 1) - .5) * wob; Y += (hash(k, e, 2) - .5) * wob; Z += (hash(k, e, 3) - .5) * wob; } const w = T[1] * X + T[5] * Y + T[9] * Z + T[13]; v.push([T[0] * X + T[4] * Y + T[8] * Z + T[12], w, T[2] * X + T[6] * Y + T[10] * Z + T[14]]); lo = Math.min(lo, w); hi = Math.max(hi, w); }
    const sh = (a) => low + (1 - low) * (a[1] - lo) / (hi - lo || 1);
    for (let i = 0; i < v.length; i += 3) { const [a, b, c] = [v[i], v[i + 1], v[i + 2]], n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])].map(Math.abs), f = n[1] > n[0] && n[1] > n[2] ? (e) => [e[0] / 2, e[2] / 2] : n[0] > n[2] ? (e) => [e[2] / 2, e[1] / 2] : (e) => [e[0] / 2, e[1] / 2]; const g = MAP ? (e) => f(MAP.p(e)) : f; this.tri(m, a, b, c, g(a), g(b), g(c), sh(a), sh(b), sh(c), tint); }
  }
  // a ridge roof over a w x d house. The ridge runs along x
  roof(m, end, x, y, z, w, h, d, over = .35) {
    const X = w / 2 + over, Z = d / 2 + over, l = Math.hypot(h, Z), A = [x - X, y, z + Z], B = [x + X, y, z + Z], C = [x + X, y + h, z], D = [x - X, y + h, z], E = [x + X, y, z - Z], F = [x - X, y, z - Z], uv = [[0, 0], [X, 0], [X, l / 2], [0, l / 2]];
    this.quad(m, A, B, C, D, uv, [.8, .8, 1.05, 1.05]); this.quad(m, E, F, D, C, uv, [.8, .8, 1.05, 1.05]); const k = (p) => [p[2] / 2, p[1] / 2], r = w / 2;
    for (const s of [1, -1]) { const a = [x + s * r, y - .1, z + s * d / 2], b = [x + s * r, y - .1, z - s * d / 2], c = [x + s * r, y + h * (1 - .02), z]; this.tri(end, a, b, c, k(a), k(b), k(c), .9); }
    for (const s of [1, -1]) this.box('beam', x + s * X, y - .12, z + Z - .05, .1, .16, .1);
  }
  mesh(group, { cast = true } = {}) {
    for (const [key, o] of Object.entries(this.b)) { const m = key.replace('*', ''), g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.computeBoundingSphere(); const e = new THREE.Mesh(g, mat(m, FLAT.has(m) || key !== m ? 'flat' : 'world')); e.castShadow = cast && !FLAT.has(m) && !NOSHADE.has(key); e.receiveShadow = true; group.add(e); }
    this.b = {}; return group;
  }
}
export const cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0);
export const cone = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n).translate(0, h / 2, 0);
export const ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
export const glow = (color, k = 1.6) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }); return m; };
