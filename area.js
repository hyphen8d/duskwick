// What every place has in common: a grid of solid cells to walk round, round obstacles, things to use, and rock walls grown from the grid.
import * as THREE from 'three';
import { hash } from './tex.js';
import { Build, ball, cone, cyl, glow, mat } from './geo.js';
import { PPU, COS, SIN, S, patch } from './view.js';
import { Px } from './art/kit.js';
export class Area {
  constructor(w, h, open = true) { this.w = w; this.h = h; this.grid = new Uint8Array(w * h).fill(open ? 0 : 1); this.group = new THREE.Group(); this.b = new Build(); this.round = []; this.things = []; this.lights = []; this.ticks = []; this.rooms = []; this.covers = []; this.ground = []; this.planks = []; }
  // things tall enough to hide the hero: { x0, x1, z0, z1, h, ridge } with ridge = how much higher the middle is. Is he behind one?
  hides(o) {
    let n = 0; for (const y of [.35, .9, 1.4]) for (let t = .2; t < 6; t += .2) { const x = o.x + t * .743, z = o.z + t * .743, up = y + t * .946; if (this.covers.some(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && up < c.h + (c.ridge || 0) * (1 - Math.abs(z - (c.z0 + c.z1) / 2) / ((c.z1 - c.z0) / 2)))) { n++; break; } }
    return n > 0;
  }
  solid(x, z) { x = Math.floor(x); z = Math.floor(z); return x < 0 || z < 0 || x >= this.w || z >= this.h || this.grid[z * this.w + x] > 0; }
  set(x, z, v) { x = Math.floor(x); z = Math.floor(z); if (x >= 0 && z >= 0 && x < this.w && z < this.h) { this.grid[z * this.w + x] = v; this.nav = null; } }
  fill(x0, z0, x1, z1, v = 1) { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) this.set(x, z, v); }
  // hollow out an uneven round room, or a passage between two points
  hollow(cx, cz, rx, rz) { for (let z = Math.floor(cz - rz - 1); z <= cz + rz + 1; z++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) if (((x + .5 - cx) / rx) ** 2 + ((z + .5 - cz) / rz) ** 2 < 1 + (hash(x, z, 5) - .5) * .28) this.set(x, z, 0); }
  passage(a, b, r = 1.1) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; for (let j = Math.floor(z - r); j <= z + r; j++) for (let k = Math.floor(x - r); k <= x + r; k++) if (Math.hypot(k + .5 - x, j + .5 - z) < r + .25) this.set(k, j, 0); } }
  // move a circle by dx, dz and slide along what is in the way
  move(o, dx, dz, r = o.r) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .2)); let hit = false;
    for (let i = 0; i < n; i++) {
      o.x += dx / n; o.z += dz / n;
      for (let pass = 0; pass < 2; pass++) for (let z = Math.floor(o.z - r); z <= Math.floor(o.z + r); z++) for (let x = Math.floor(o.x - r); x <= Math.floor(o.x + r); x++) if (this.solid(x, z)) {
        const px = Math.max(x, Math.min(x + 1, o.x)), pz = Math.max(z, Math.min(z + 1, o.z)); let ax = o.x - px, az = o.z - pz, d = Math.hypot(ax, az); if (d >= r) continue; hit = true;
        if (d < 1e-5) { const e = [[o.x - x, -1, 0], [x + 1 - o.x, 1, 0], [o.z - z, 0, -1], [z + 1 - o.z, 0, 1]].filter(([, a, c]) => !this.solid(x + a, z + c)).sort((p, q) => p[0] - q[0])[0]; if (e) { o.x += e[1] * (e[0] + r); o.z += e[2] * (e[0] + r); } } else { o.x += ax / d * (r - d); o.z += az / d * (r - d); }
      }
      for (const c of this.round) { const ax = o.x - c.x, az = o.z - c.z, d = Math.hypot(ax, az), m = r + c.r; if (d < m && d > 1e-5) { o.x += ax / d * (m - d); o.z += az / d * (m - d); hit = true; } }
    }
    return hit;
  }
  sees(a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d * 3); for (let i = 1; i < n; i++) if (this.solid(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; }
  // the grid with the round obstacles put in, kept until a wall opens or closes
  walkable() { if (this.nav) return this.nav; const n = this.nav = Uint8Array.from(this.grid); for (const c of this.round) for (let z = Math.floor(c.z - 1); z <= c.z + 1; z++) for (let x = Math.floor(c.x - 1); x <= c.x + 1; x++) if (x >= 0 && z >= 0 && x < this.w && z < this.h && Math.hypot(x + .5 - c.x, z + .5 - c.z) < c.r + .28) n[z * this.w + x] = 1; return n; }
  // steps to the target from every cell, so creatures find their way round corners
  flow(x, z) {
    const { w, h } = this, grid = this.walkable(), f = this.field ||= new Int16Array(w * h), q = this.queue ||= new Int32Array(w * h); f.fill(-1); let a = 0, b = 0; const s = Math.floor(z) * w + Math.floor(x); if (s < 0 || s >= f.length) return; f[s] = 0; q[b++] = s;
    while (a < b) { const c = q[a++], d = f[c]; if (d > 90) break; for (const o of [1, -1, w, -w]) { const n = c + o; if (n >= 0 && n < f.length && f[n] < 0 && !grid[n]) { f[n] = d + 1; q[b++] = n; } } }
  }
  // the way to a place for the goal arrow: a point a few steps ahead of o, or null when there is no way
  ahead(o, x, z, steps = 5) { const f = this.field, q = { x: o.x, z: o.z }; this.field = this.trail; this.flow(x, z); this.trail = this.field; let n = 0; for (; n < steps; n++) { const w = this.way(q); if (!w) break; q.x += w[0]; q.z += w[1]; } this.field = f; return n ? q : null; }
  way(o) { const f = this.field, w = this.w, x = Math.floor(o.x), z = Math.floor(o.z); if (!f) return null; let best = f[z * w + x], to = null; if (best < 0) best = 1e4; const shut = (a, b) => this.solid(a, b) || f[b * w + a] < 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (i && j && (shut(x + i, z) || shut(x, z + j))) continue; const v = this.solid(x + i, z + j) ? -1 : f[(z + j) * w + x + i]; if (v >= 0 && v < best) { best = v; to = [x + i + .5 - o.x, z + j + .5 - o.z]; } } return to; }
  // rock: walls round every open cell, dark tops behind them. only(x, z) limits it to part of the map
  rock({ tall = 1.9, wall = 'rock', only = () => true } = {}) {
    const J = (x, z, k) => (hash(x, z, k) - .5), P = (x, z, y) => [x + J(x, z, 1) * .34, y, z + J(x, z, 2) * .34], M = (x, z) => [x + J(x, z, 3) * .5, tall * (.45 + J(x, z, 4) * .25), z + J(x, z, 6) * .5], H = (x, z) => tall + J(x, z, 7) * .7 + (hash(x >> 2, z >> 2, 8) - .3) * .5, T = (x, z) => P(x, z, H(x, z)), U = (p, x, z) => [(x + z) / 2 + (p[0] - x + p[2] - z) / 2, p[1] / 2], b = this.b;
    for (let z = 0; z < this.h; z++) for (let x = 0; x < this.w; x++) {
      if (!this.solid(x, z) || !only(x, z)) continue; let near = false; for (let j = -3; j <= 3 && !near; j++) for (let i = -3; i <= 3; i++) if (x + i >= 0 && z + j >= 0 && x + i < this.w && z + j < this.h && !this.solid(x + i, z + j)) { near = true; break; } if (!near) continue;
      b.quad('top', T(x, z + 1), T(x + 1, z + 1), T(x + 1, z), T(x, z), [[x / 2, z / 2 + .5], [x / 2 + .5, z / 2 + .5], [x / 2 + .5, z / 2], [x / 2, z / 2]]);
      for (const [i, j, a, c] of [[0, 1, [x, z + 1], [x + 1, z + 1]], [0, -1, [x + 1, z], [x, z]], [1, 0, [x + 1, z + 1], [x + 1, z]], [-1, 0, [x, z], [x, z + 1]]]) {
        if (this.solid(x + i, z + j)) continue; const A = P(...a, -.02), B = P(...c, -.02), Am = M(...a), Bm = M(...c), At = T(...a), Bt = T(...c), u = (p, q) => U(p, ...q), t = .92 + J(x, z, 9) * .2;
        b.quad(wall, A, B, Bm, Am, [u(A, a), u(B, c), u(Bm, c), u(Am, a)], [.45 * t, .45 * t, t, t]); b.quad(wall, Am, Bm, Bt, At, [u(Am, a), u(Bm, c), u(Bt, c), u(At, a)], [t, t, .8 * t, .8 * t]);
      }
    }
  }
  // floor(x, z) names the texture of each half cell, or null. under(x, z) tells what is there: 'grass', 'dirt', 'cobble', 'stone' or 'plank'
  under(x, z) { return this.planks.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3]) ? 'plank' : this.ground[Math.floor(z * 2) * this.w * 2 + Math.floor(x * 2)]; }
  floor(kind) {
    const step = .5;
    const near = (x, z) => { let n = 0; for (const [i, j] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) if (this.solid(x + i, z + j)) n++; return n ? .58 : 1; };
    for (let z = 0; z < this.h; z += step) for (let x = 0; x < this.w; x += step) { const k = kind(x + step / 2, z + step / 2); if (!k) continue; this.ground[Math.round(z / step) * this.w * 2 + Math.round(x / step)] = k; const c = [[x, z + step], [x + step, z + step], [x + step, z], [x, z]], v = c.map(([a, e]) => near(a, e) * (.9 + .2 * hash(Math.round(a / 2), Math.round(e / 2), 3))); this.b.quad(k, ...c.map(([a, e]) => [a, 0, e]), c.map(([a, e]) => [a / 2, e / 2]), v); }
  }
  light(o) { this.lights.push(o); return o; }
  // little plants: cards that face the camera. pics: a list of Px, all the same size
  plants(pics, spots) {
    const w = pics[0].w, h = pics[0].h, all = new Px(w * pics.length, h); pics.forEach((p, i) => all.blit(p, i * w, 0)); const t = new THREE.DataTexture(new Uint8Array(all.c.buffer), all.w, h); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    const p = [], n = [], u = [], W = w / PPU / 2, H = h / PPU / COS; for (const [x0, z0, k] of spots) { const a = Math.round((x0 * S - z0 * S) * PPU) / PPU, e = Math.round(-(x0 + z0) * S * SIN * PPU) / PPU / SIN, x = (a - e) * S, z = (-a - e) * S, l = [x - W * S, z + W * S], r = [x + W * S, z - W * S], U0 = k / pics.length, U1 = (k + 1) / pics.length; p.push(l[0], 0, l[1], r[0], 0, r[1], r[0], H, r[1], l[0], 0, l[1], r[0], H, r[1], l[0], H, l[1]); u.push(U0, 0, U1, 0, U1, 1, U0, 0, U1, 1, U0, 1); for (let i = 0; i < 6; i++) n.push(0, 1, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); const m = new THREE.Mesh(g, patch(new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }), 'tuft')); m.receiveShadow = true; this.group.add(m);
  }
  crate(x, z, s = .7, turn = .3) { this.b.whole(() => { this.b.box('plank', x, 0, z, s, s, s, { turn }); for (const y of [0, s - .1]) this.b.box('beam', x, y, z, s + .06, .1, s + .06, { turn }); }); this.round.push({ x, z, r: s * .6 }); }
  barrel(x, z) { this.b.whole(() => { this.b.shape('plank', cyl(.3, .26, .7, 9), x, 0, z); this.b.shape('iron', cyl(.32, .31, .07, 9), x, .16, z); this.b.shape('iron', cyl(.32, .32, .07, 9), x, .5, z); }); this.round.push({ x, z, r: .32 }); }
  boulder(x, z, r = .5, tint) { this.b.whole(() => this.b.shape('rock', ball(r, 1), x, r * .45, z, { wob: r * .5, turn: x, scale: [1, .8, 1], low: .5, tint })); if (r > .3) this.round.push({ x, z, r: r * .85 }); }
  tree(x, z, s = 1, kind = 'leaf') {
    const b = this.b, tint = [.85 + hash(x * 7, z * 7) * .35, .9 + hash(x * 7, z * 7, 1) * .2, .9]; b.shape('bark', cyl(.13 * s, .24 * s, 1.5 * s, 6), x, 0, z, { wob: .06, turn: x }); this.round.push({ x, z, r: .28 * s }); this.covers.push({ x0: x - .8 * s, x1: x + .8 * s, z0: z - .8 * s, z1: z + .8 * s, h: 3 * s });
    if (hash(x * 3, z * 3, 2) < .5) for (const [y, r, h] of [[.8, 1.05, 1.3], [1.6, .8, 1.2], [2.35, .52, 1.1]]) b.shape(kind, cone(r * s, h * s, 8), x, y * s, z, { wob: .2, turn: x + y, tint, low: .6 }); else for (const [i, y, k, r] of [[0, 1.9, 0, .95], [.55, 1.55, .3, .6], [-.5, 1.6, .35, .62], [.1, 2.5, -.25, .6]]) b.shape(kind, ball(r * s, 1), x + i * s, y * s, z + k * s, { wob: .28, tint, low: .55 });
  }
  // a lantern on a post. on: burning now. Returns { x, z, on, set(on) }
  lampPost(x, z, { on = false, tall = 1.5, power = 5, range = 7 } = {}) {
    const b = this.b; b.whole(() => { b.shape('stone', cyl(.24, .32, .22, 6), x, 0, z); b.shape('iron', cyl(.05, .07, tall, 5), x, .2, z); b.box('brass', x, tall + .12, z, .34, .07, .34); b.shape('brass', cone(.3, .24, 4), x, tall + .52, z, { turn: Math.PI / 4 }); for (const [i, k] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.box('brass', x + i * .14, tall + .18, z + k * .14, .05, .36, .05); });
    const lit = glow('#ffc25e', 2.4), dead = glow('#2c3040', .7), g = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, .2), dead); g.position.set(x, tall + .35, z); this.group.add(g); this.round.push({ x, z, r: .3 }); let l = null; const area = this;
    const o = { x, z, on: false, set(v) { o.on = v; g.material = v ? lit : dead; if (v && !l) { l = area.light({ x: x + .3, y: tall + .35, z: z + .3, color: '#ffb45e', power, range, flicker: .1 }); area.lit?.(l); } } }; if (on) o.set(true); return o;
  }
  finish() { this.b.mesh(this.group); return this; }
}
