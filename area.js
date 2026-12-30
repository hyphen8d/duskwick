// What every place has in common: a grid of solid cells to walk round, round obstacles, things to use, and rock walls grown from the grid.
import * as THREE from 'three';
import { drift, hash, tex } from './tex.js';
import { Build, ball, cone, cyl, glow, mat } from './geo.js';
import { PPU, COS, SIN, S, EDGE, patch } from './view.js';
import { Px } from './art/kit.js';
const SOFT = {};
export class Area {
  constructor(w, h, open = true) { this.w = w; this.h = h; this.grid = new Uint8Array(w * h).fill(open ? 0 : 1); this.group = new THREE.Group(); this.b = new Build(); this.round = []; this.things = []; this.lights = []; this.ticks = []; this.rooms = []; this.covers = []; this.ground = []; this.planks = []; this.laid = []; }
  // things tall enough to hide the hero: { x0, x1, z0, z1, h, ridge } with ridge = how much higher the middle is. Is he behind one?
  hides(o, far = 6) {
    let n = 0; for (const y of [.35, .9, 1.4]) for (let t = .2; t < far; t += .2) { const x = o.x + t * .743, z = o.z + t * .743, up = y + t * .946; if (this.covers.some(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && up < c.h + (c.ridge || 0) * (1 - Math.abs(z - (c.z0 + c.z1) / 2) / ((c.z1 - c.z0) / 2)))) { n++; break; } }
    return n > 0;
  }
  // a free spot in a room of a mine: near its wall (edge 1) or further in, off the paths, in view of the camera, and clear of everything that stands (round) or lies (laid) there
  // R: the mine's own chance. off(x, z): how far that is from the paths. room: how much is left free beside it. skip(x, z): not here
  // Where there is no room for that, it settles for less, but never for a spot inside something else, unless the room is full (then the answer says full)
  spot(R, r, { edge = .72, gap = 1.7, room = 1.35, off, skip }) {
    for (const more of [room, Math.max(.75, room * .6), .75]) { let best = null, score = -1e9; for (let i = 0; i < 40; i++) {
      const a = R() * 6.283, e = more === room ? edge : .2 + R() * .7, x = r.x + Math.cos(a) * r.rx * e, z = r.z + Math.sin(a) * r.rz * e; if (skip?.(x, z) || [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]].some(([i, j]) => this.solid(x + i, z + j)) || [...this.round, ...this.laid].some(c => Math.hypot(c.x - x, c.z - z) < c.r + more)) continue;
      let d = Math.min(gap, off(x, z)) - (r.kind === 'arena' ? 0 : (x - r.x + z - r.z) * .06) - (this.shows(x, z) ? 0 : 3) - (off(x, z) < 1.1 ? 6 : 0); /* never in the way: that counts most */ if (d > score && this.cuts(x, z)) d -= 9; if (d > score) { score = d; best = { x, z }; } } if (best) return best; }
    return { x: r.x - 1, z: r.z - 1, full: true };
  }
  // would something standing there cut the floor round it in two?
  cuts(x, z, r = .5) {
    const N = 9, X = Math.floor(x) - 4, Z = Math.floor(z) - 4, near = this.round.filter(c => Math.hypot(c.x - x, c.z - z) < 8), parts = (own) => {
      const at = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = X + i + .5, v = Z + j + .5; at.push(!this.solid(u, v) && !near.some(c => Math.hypot(c.x - u, c.z - v) < c.r + .4) && !(own && Math.hypot(x - u, z - v) < r + .4)); }
      let n = 0; for (let k = 0; k < at.length; k++) if (at[k]) { let size = 0; const todo = [k]; at[k] = false; while (todo.length) { const c = todo.pop(), i = c % N; size++; for (const o of [i > 0 ? c - 1 : -1, i < N - 1 ? c + 1 : -1, c - N, c + N]) if (at[o]) { at[o] = false; todo.push(o); } } if (size > 1) n++; } return n; };
    return parts(true) > parts(false);
  }
  // the posts of a gate, so that nothing is put into them. side: it stands across a passage from left to right
  posts(x, z, side) { for (const u of [-2.6, -2.1, -1, 0, 1, 2.1, 2.6]) this.laid.push(side ? { x, z: z + u, r: .5 } : { x: x + u, z, r: .5 }); }
  bare(x, z, r) { return !this.laid.some(c => Math.hypot(c.x - x, c.z - z) < c.r + r); }
  // can the camera see the ground there, over the rock in front of it? Ask this before you put down something to find in a mine
  shows(x, z, tall = 2.2) { for (let t = .3; t * .946 < tall; t += .2) if (this.solid(x + t * .743, z + t * .743)) return false; return true; }
  solid(x, z) { x = Math.floor(x); z = Math.floor(z); return x < 0 || z < 0 || x >= this.w || z >= this.h || this.grid[z * this.w + x] > 0; }
  set(x, z, v) { x = Math.floor(x); z = Math.floor(z); if (x >= 0 && z >= 0 && x < this.w && z < this.h) { this.grid[z * this.w + x] = v; this.nav = null; } }
  fill(x0, z0, x1, z1, v = 1) { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) this.set(x, z, v); }
  // hollow out an uneven round room, or a passage between two points
  hollow(cx, cz, rx, rz) { for (let z = Math.floor(cz - rz - 1); z <= cz + rz + 1; z++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) if (((x + .5 - cx) / rx) ** 2 + ((z + .5 - cz) / rz) ** 2 < 1 + (hash(x, z, 5) - .5) * .28) this.set(x, z, 0); }
  passage(a, b, r = 1.1) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; for (let j = Math.floor(z - r); j <= z + r; j++) for (let k = Math.floor(x - r); k <= x + r; k++) if (Math.hypot(k + .5 - x, j + .5 - z) < r + .25) this.set(k, j, 0); } }
  // how far a circle is inside a wall or something round
  deep(o, r) {
    let most = 0; for (let z = Math.floor(o.z - r); z <= Math.floor(o.z + r); z++) for (let x = Math.floor(o.x - r); x <= Math.floor(o.x + r); x++) if (this.solid(x, z)) most = Math.max(most, r - Math.hypot(o.x - Math.max(x, Math.min(x + 1, o.x)), o.z - Math.max(z, Math.min(z + 1, o.z))));
    for (const c of this.round) most = Math.max(most, r + c.r - Math.hypot(o.x - c.x, o.z - c.z)); return most;
  }
  // move a circle by dx, dz and slide along what is in the way. It never squeezes through a gap that is too narrow for it: it might not get out again
  move(o, dx, dz, r = o.r) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .2)); let hit = false;
    for (let i = 0; i < n; i++) {
      const x0 = o.x, z0 = o.z; let bump = false; o.x += dx / n; o.z += dz / n;
      for (let pass = 0; pass < 2; pass++) for (let z = Math.floor(o.z - r); z <= Math.floor(o.z + r); z++) for (let x = Math.floor(o.x - r); x <= Math.floor(o.x + r); x++) if (this.solid(x, z)) {
        const px = Math.max(x, Math.min(x + 1, o.x)), pz = Math.max(z, Math.min(z + 1, o.z)); let ax = o.x - px, az = o.z - pz, d = Math.hypot(ax, az); if (d >= r) continue; hit = true;
        if (d < 1e-5) { const e = [[o.x - x, -1, 0], [x + 1 - o.x, 1, 0], [o.z - z, 0, -1], [z + 1 - o.z, 0, 1]].filter(([, a, c]) => !this.solid(x + a, z + c)).sort((p, q) => p[0] - q[0])[0]; if (e) { o.x += e[1] * (e[0] + r); o.z += e[2] * (e[0] + r); } } else { o.x += ax / d * (r - d); o.z += az / d * (r - d); }
      }
      if (!o.loose) for (const c of this.round) { const ax = o.x - c.x, az = o.z - c.z, d = Math.hypot(ax, az), m = r + c.r; if (d < m && d > 1e-5) { o.x += ax / d * (m - d); o.z += az / d * (m - d); hit = bump = true; } }
      if (bump) { const now = this.deep(o, r); if (now > .07 && now >= this.deep({ x: x0, z: z0 }, r)) { o.x = x0; o.z = z0; } }
    }
    return hit;
  }
  // the hero walks. Should he ever be shut in between a wall and something round, pushing for a moment lets him step past it
  tread(o, dx, dz, dt) {
    const x = o.x, z = o.z; this.move(o, dx, dz); if (o.loose) { o.loose = Math.max(.001, o.loose - dt); if (o.loose < .01 && !this.round.some(c => Math.hypot(o.x - c.x, o.z - c.z) < o.r + c.r)) o.loose = 0; return; }
    o.still = Math.hypot(o.x - x, o.z - z) < Math.hypot(dx, dz) * .2 ? (o.still || 0) + dt : 0; if (o.still > .35) { o.still = 0; if (this.boxed(o)) o.loose = .5; }
  }
  // is there no way out in any direction?
  boxed(o) { for (let k = 0; k < 16; k++) { const q = { x: o.x, z: o.z, r: o.r }, a = k * .3927; for (let i = 0; i < 14; i++) this.move(q, Math.cos(a) * .06, Math.sin(a) * .06); if (Math.hypot(q.x - o.x, q.z - o.z) > .45) return false; } return true; }
  sees(a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d * 3); for (let i = 1; i < n; i++) if (this.solid(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; }
  // the grid with the round obstacles put in, kept until a wall opens or closes
  walkable() { if (this.nav) return this.nav; const n = this.nav = Uint8Array.from(this.grid); for (const c of this.round) for (let z = Math.floor(c.z - 1); z <= c.z + 1; z++) for (let x = Math.floor(c.x - 1); x <= c.x + 1; x++) if (x >= 0 && z >= 0 && x < this.w && z < this.h && Math.hypot(x + .5 - c.x, z + .5 - c.z) < c.r + .28) n[z * this.w + x] = 1; return n; }
  // steps to the target from every cell, so creatures find their way round corners
  flow(x, z, far = 90) {
    const { w, h } = this, grid = this.walkable(), f = this.field ||= new Int16Array(w * h), q = this.queue ||= new Int32Array(w * h); f.fill(-1); let a = 0, b = 0; const s = Math.floor(z) * w + Math.floor(x); if (s < 0 || s >= f.length) return; f[s] = 0; q[b++] = s;
    while (a < b) { const c = q[a++], d = f[c]; if (d > far) break; for (const o of [1, -1, w, -w]) { const n = c + o; if ((o === 1 && n % w === 0) || (o === -1 && c % w === 0)) continue; if (n >= 0 && n < f.length && f[n] < 0 && !grid[n]) { f[n] = d + 1; q[b++] = n; } } }
  }
  way(o) { const f = this.field, w = this.w, x = Math.floor(o.x), z = Math.floor(o.z); if (!f) return null; let best = f[z * w + x], to = null; if (best < 0) best = 1e4; const shut = (a, b) => this.solid(a, b) || f[b * w + a] < 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (i && j && (shut(x + i, z) || shut(x, z + j))) continue; const v = this.solid(x + i, z + j) ? -1 : f[(z + j) * w + x + i]; if (v >= 0 && v < best) { best = v; to = [x + i + .5 - o.x, z + j + .5 - o.z]; } } return to; }
  // ---- creatures find their way with their own width in mind, on points half a cell apart. This is the way for the wide ones too, and out of the pockets between props
  // may a circle go straight from a to b? It may slide along what it already touches
  clear(a, b, r) {
    const x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z), R = r - .06; if (l < .01) return true;
    for (const c of this.round) { const t = Math.max(0, Math.min(1, ((c.x - a.x) * x + (c.z - a.z) * z) / (l * l))); if (Math.hypot(a.x + x * t - c.x, a.z + z * t - c.z) < Math.min(R + c.r, Math.hypot(a.x - c.x, a.z - c.z) - .01)) return false; }
    for (let i = 1, n = Math.ceil(l * 4); i <= n; i++) { const u = a.x + x * i / n, v = a.z + z * i / n; for (let j = Math.floor(v - R); j <= v + R; j++) for (let k = Math.floor(u - R); k <= u + R; k++) if (this.solid(k, j) && Math.hypot(u - Math.max(k, Math.min(k + 1, u)), v - Math.max(j, Math.min(j + 1, v))) < R) return false; } return true;
  }
  // the points where a circle has room, kept for each width until a wall opens or closes
  room(r) {
    const base = this.walkable(); if (this.roomOf !== base) { this.roomOf = base; this.rooms2 = new Map(); } let m = this.rooms2.get(r); if (m) return m; const W = this.w * 2 + 1, H = this.h * 2 + 1, R = r - .03; m = new Uint8Array(W * H).fill(1);
    const shut = (x0, x1, z0, z1, d) => { for (let j = Math.max(0, Math.ceil((z0 - R) * 2)); j <= Math.min(H - 1, (z1 + R) * 2); j++) for (let i = Math.max(0, Math.ceil((x0 - R) * 2)); i <= Math.min(W - 1, (x1 + R) * 2); i++) if (d(i / 2, j / 2) < R) m[j * W + i] = 0; };
    for (let z = 0; z < this.h; z++) for (let x = 0; x < this.w; x++) if (this.grid[z * this.w + x]) shut(x, x + 1, z, z + 1, (u, v) => Math.hypot(u - Math.max(x, Math.min(x + 1, u)), v - Math.max(z, Math.min(z + 1, v)))); for (const c of this.round) shut(c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r, (u, v) => Math.hypot(u - c.x, v - c.z) - c.r); this.rooms2.set(r, m); return m;
  }
  // steps to the goal from every point where a circle has room. All creatures of one width share it. t: the time, for it is only drawn up again now and then
  trail(goal, r, t) {
    const room = this.room(r), all = this.trails ||= new Map(), key = r + (goal.kind || ''); let T = all.get(key); if (T && T.room === room && (t - T.t < .2 && t >= T.t || Math.hypot(goal.x - T.x, goal.z - T.z) < 2 || Math.hypot(goal.x - T.x, goal.z - T.z) < .1)) return T; if (!T) all.set(key, T = { f: new Int16Array(room.length), q: new Int32Array(room.length) }); Object.assign(T, { room, t, x: goal.x, z: goal.z });
    const W = this.w * 2 + 1, { f, q } = T; const away = (n) => Math.abs(n % W - goal.x * 2) + Math.abs(Math.floor(n / W) - goal.z * 2);
    for (const far of [2, 4, 6]) { // a goal squeezed in behind a prop has only a pocket round it, cut off from the rest: then from a little further out
      f.fill(-1); let a = 0, b = 0; for (let j = Math.ceil(goal.z * 2 - far); j <= goal.z * 2 + far; j++) for (let i = Math.ceil(goal.x * 2 - far); i <= goal.x * 2 + far; i++) if (i >= 0 && j >= 0 && i < W && j * W + i < room.length && room[j * W + i] && this.sees(goal, { x: i / 2, z: j / 2 })) q[b++] = j * W + i;
      let n = 0; for (let i = 0; i < b; i++) if (this.clear(goal, { x: q[i] % W / 2, z: Math.floor(q[i] / W) / 2 }, .26)) { const k = q[n]; q[n++] = q[i]; q[i] = k; } if (n) b = n; // the far side of a prop is not there yet, if any point is on his own side
      q.subarray(0, b).sort((m, n) => away(m) - away(n)); for (let i = 0; i < b; i++) f[q[i]] = Math.round(away(q[i]));
      while (a < b) { const c = q[a++], d = f[c] + 1; if (d > 180) break; for (const o of [1, -1, W, -W]) { const n = c + o; if (n < 0 || n >= f.length || !room[n] || f[n] >= 0 || o === 1 && n % W === 0 || o === -1 && c % W === 0) continue; f[n] = d; q[b++] = n; } } if (b > (r > .26 ? 0 : 60)) break; // the wide ones then try the way of a small creature (hunt)
    } return T;
  }
  // which way to the goal? Straight there if nothing is between them, or else to the point furthest along the way that it can go straight to. null: there is no way
  // Where every way is too narrow for it, it takes the one a small creature would, and squeezes through (step in actors.js)
  hunt(o, goal, t) {
    const x0 = goal.x - o.x, z0 = goal.z - o.z, l = Math.hypot(x0, z0), away = (a) => Math.hypot(a.x - o.x, a.z - o.z); if (l < 7 && this.sees(o, goal) && this.clear(o, goal, o.r)) { o.next = null; return [x0, z0]; }
    const p = o.next; if (p && t >= p.t && t - p.t < .15 && away(p) > .1) return [p.x - o.x, p.z - o.z]; const W = this.w * 2 + 1, H = this.h * 2 + 1, X = Math.round(o.x * 2), Z = Math.round(o.z * 2);
    for (const r of [o.r, .26]) {
      const { f } = this.trail(goal, r, t), near = []; for (let j = Math.max(0, Z - 5); j <= Math.min(H - 1, Z + 5); j++) for (let i = Math.max(0, X - 5); i <= Math.min(W - 1, X + 5); i++) if (f[j * W + i] >= 0) { const q = { x: i / 2, z: j / 2, t }; q.far = f[j * W + i] + away(q) * .5; near.push(q); } if (!near.length) continue;
      near.sort((a, b) => a.far - b.far); if (l < o.r + 1.3 || away(near[0]) < .3) return [x0, z0]; const to = near.find(q => away(q) > .1 && this.clear(o, q, r)) || (r < o.r ? near.sort((a, b) => away(a) - away(b))[0] : null); if (to) { o.next = to; return [to.x - o.x, to.z - o.z]; }
    } return null;
  }
  // can the hero walk to this place in a few steps? The field of steps always leads to him
  near(o, n) { const f = this.field; if (!f) return false; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const v = f[Math.floor(o.z + j) * this.w + Math.floor(o.x + i)]; if (v >= 0 && v < n) return true; } return false; }
  // the way on foot from a to b, as a list of points with the corners rounded off
  route(a, b) {
    const f = this.field; this.field = null; this.flow(b.x, b.z, 9999); const p = { x: a.x, z: a.z }, out = []; for (let i = 0; i < 400; i++) { const w = this.way(p); if (!w) break; p.x += w[0]; p.z += w[1]; out.push({ ...p }); if (Math.hypot(p.x - b.x, p.z - b.z) < 1) break; } this.field = f;
    for (let k = 0; k < 2; k++) for (let i = 1; i + 1 < out.length; i++) { const o = out[i], u = out[i - 1], v = out[i + 1]; o.x = (u.x + v.x + o.x * 2) / 4; o.z = (u.z + v.z + o.z * 2) / 4; } return out;
  }
  // rock: walls round every open cell, dark tops behind them. only(x, z) limits it to part of the map
  // smooth: the steps of the grid are drawn as slopes, and the top runs on without points. The gap this leaves at its foot is filled with stone floor
  // flat: [x0, z0, x1, z1] strips where the wall stands straight and full height, so that a door can be hung on it
  // cap, tint: under the open sky the tops are grass or slag that the light falls on, not the black of a mine. low: how high it stands where it would hide the ground behind it
  rock({ tall: most = 1.9, wall = 'rock', only = () => true, smooth = false, flat = [], cap = 'top', tint, low = most } = {}) {
    const highs = new Map(), high = (x, z) => { const k = z * 1000 + x; if (!highs.has(k)) { let d = 0; if (low < most && !flat.some(f => x >= f[0] && z >= f[1] && x <= f[2] && z <= f[3])) while (d < 4 && this.solid(x - .35 - d * .7, z - .35 - d * .7)) d += .5; else d = 4; highs.set(k, low + (most - low) * (d / 4) ** 2); } return highs.get(k); };
    const even = (x, z) => flat.some(f => x >= f[0] && z >= f[1] && x <= f[2] && z <= f[3]), J = (x, z, k) => (k < 9 && even(x, z) ? 0 : hash(x, z, k) - .5), full = (x, z) => this.solid(x, z) ? 1 : 0, G = (x, z) => { if (!smooth) return [x, z]; const q = [[-1, -1], [0, -1], [-1, 0], [0, 0]], f = q.map(([i, j]) => full(x + i, z + j)), n = f[0] + f[1] + f[2] + f[3]; if (n !== 1 && n !== 3) return [x, z]; const [i, j] = q[f.indexOf(n === 1 ? 1 : 0)]; return [x + (i ? -.25 : .25), z + (j ? -.25 : .25)]; }, Q = smooth ? .2 : .34, P = (x, z, y) => { const [a, b] = G(x, z); return [a + J(x, z, 1) * Q, y, b + J(x, z, 2) * Q]; }, M = (x, z) => { const [a, b] = G(x, z); return [a + J(x, z, 3) * (smooth ? .3 : .5), high(x, z) * (.45 + J(x, z, 4) * .25), b + J(x, z, 6) * (smooth ? .3 : .5)]; }, H = (x, z) => smooth ? high(x, z) + (drift(x * .45, z * .45, 7) - .5) * .9 + J(x, z, 7) * .14 : high(x, z) + (even(x, z) ? 0 : J(x, z, 7) * .7 + (hash(x >> 2, z >> 2, 8) - .3) * .5), T = (x, z) => P(x, z, H(x, z)), U = (p, x, z) => [(x + z) / 2 + (p[0] - x + p[2] - z) / 2, p[1] / 2], b = this.b;
    for (let z = 0; z < this.h; z++) for (let x = 0; x < this.w; x++) {
      if (!this.solid(x, z) || !only(x, z)) continue; let near = false; for (let j = -3; j <= 3 && !near; j++) for (let i = -3; i <= 3; i++) if (x + i >= 0 && z + j >= 0 && x + i < this.w && z + j < this.h && !this.solid(x + i, z + j)) { near = true; break; } if (!near) continue; (this.rocky ||= new Set()).add(z * this.w + x);
      b.quad(cap, T(x, z + 1), T(x + 1, z + 1), T(x + 1, z), T(x, z), [[x / 2, z / 2 + .5], [x / 2 + .5, z / 2 + .5], [x / 2 + .5, z / 2], [x / 2, z / 2]], [.9, .9, .9, .9], tint);
      for (const [i, j, a, c] of [[0, 1, [x, z + 1], [x + 1, z + 1]], [0, -1, [x + 1, z], [x, z]], [1, 0, [x + 1, z + 1], [x + 1, z]], [-1, 0, [x, z], [x, z + 1]]]) {
        if (this.solid(x + i, z + j)) continue; const A = P(...a, -.02), B = P(...c, -.02), Am = M(...a), Bm = M(...c), At = T(...a), Bt = T(...c), u = (p, q) => U(p, ...q), t = .92 + J(x, z, 9) * .2;
        if (smooth) { const e = [[a[0], -.005, a[1]], [c[0], -.005, c[1]], [B[0], -.005, B[2]], [A[0], -.005, A[2]]]; b.quad('stone', ...e, e.map(o => [o[0] / 2, o[2] / 2]), [.58, .58, .55, .55]); }
        b.quad(wall, A, B, Bm, Am, [u(A, a), u(B, c), u(Bm, c), u(Am, a)], [.45 * t, .45 * t, t, t]); b.quad(wall, Am, Bm, Bt, At, [u(Am, a), u(Bm, c), u(Bt, c), u(At, a)], [t, t, .8 * t, .8 * t]);
      }
    }
  }
  // floor(x, z) names the texture of each half cell, or null. under(x, z) tells what is there: 'grass', 'dirt', 'cobble', 'stone' or 'plank'
  under(x, z) { return this.planks.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3]) ? 'plank' : this.ground[Math.floor(z * 2) * this.w * 2 + Math.floor(x * 2)]; }
  // tint(kind, x, z): a colour to lay over it, if any
  floor(kind, tint) {
    const step = .5;
    const near = (x, z) => { let n = 0; for (const [i, j] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) if (this.solid(x + i, z + j)) n++; return n ? .58 : 1; };
    const W = this.w * 2 + 1, known = new Float64Array(W * (this.h * 2 + 1)).fill(-1), bright = ([a, e]) => { const i = e * 2 * W + a * 2; return known[i] >= 0 ? known[i] : (known[i] = near(a, e) * (.9 + .2 * hash(Math.round(a / 2), Math.round(e / 2), 3))); }; // four half cells share each corner
    for (let z = 0; z < this.h; z += step) for (let x = 0; x < this.w; x += step) { const k = kind(x + step / 2, z + step / 2); if (!k) continue; this.ground[Math.round(z / step) * this.w * 2 + Math.round(x / step)] = k; const c = [[x, z + step], [x + step, z + step], [x + step, z], [x, z]], v = c.map(bright); this.b.quad(k, ...c.map(([a, e]) => [a, 0, e]), c.map(([a, e]) => [a / 2, e / 2]), v, tint?.(k, x, z)); }
  }
  // loose ground laid over the floor in patches with crumbling edges. how(x, z): how much of it lies there, 0 to 1. It shows from .5
  // part(x, z): lay only this part of it. over(x, z): where it may lie with no floor under it, such as a bank that hangs over the water
  patches(m, how, { tint = [1, 1, 1], y = .012, sound, over, part } = {}) {
    const W = this.w * 2 + 1, known = new Float64Array(W * (this.h * 2 + 1)).fill(-1), shade = new Float64Array(known.length), much = (i, j, x, z) => { const k = j * W + i; return known[k] >= 0 ? known[k] : (known[k] = Math.max(0, Math.min(1, how(x, z)))); };
    const p = [], u = [], c = [], n = [], step = .5, old = this.ground; for (let j = 0; j < this.h * 2; j++) for (let i = 0; i < this.w * 2; i++) {
      if (!old[j * this.w * 2 + i] && !over?.((i + .5) * step, (j + .5) * step) || part && !part((i + .5) * step, (j + .5) * step)) continue; const e = [[0, 1], [1, 1], [1, 0], [0, 0]].map(([a, b]) => { const x = (i + a) * step, z = (j + b) * step; return [x, z, much(i + a, j + b, x, z)]; }); if (!e.some(o => o[2] > .12)) continue; if (sound && e.reduce((s, o) => s + o[2], 0) > 2) old[j * this.w * 2 + i] = sound;
      for (const k of [0, 1, 2, 0, 2, 3]) { const [x, z, a] = e[k], at = z * 2 * W + x * 2, s = shade[at] ||= .86 + drift(x * .6, z * .6, 4) * .28; p.push(x, y, z); n.push(0, 1, 0); u.push(x / 2, z / 2); c.push(tint[0] * s, tint[1] * s, tint[2] * s, a); }
    }
    const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); const e = new THREE.Mesh(g, SOFT[m] ||= patch(new THREE.MeshLambertMaterial({ map: tex(m), vertexColors: true, alphaTest: .5 }), 'soft')); e.receiveShadow = true; this.group.add(e); return e;
  }
  // where the ground of an open place ends, the Dim lies over it, so nobody sees a straight edge (view.js). Call it last, and again when more of the place comes back.
  // also(x, z): what else belongs to the place, such as water. only(x, z): the part that is there now
  mist({ also = () => false, only = () => true } = {}) {
    const W = this.w * 2, H = this.h * 2, far = EDGE * 2, d = new Float32Array(W * H), at = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? 0 : d[j * W + i], q = Math.SQRT2;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + .5) / 2, z = (j + .5) / 2; d[j * W + i] = only(x, z) && (this.ground[j * W + i] || this.rocky?.has(Math.floor(z) * this.w + Math.floor(x)) || also(x, z)) ? far : 0; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = Math.min(at(i, j), at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + q, at(i + 1, j - 1) + q);
    for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) d[j * W + i] = Math.min(at(i, j), at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + q, at(i - 1, j + 1) + q);
    const t = this.edge ||= new THREE.DataTexture(new Uint8Array(W * H), W, H, THREE.RedFormat); d.forEach((v, i) => { t.image.data[i] = v / far * 255; }); t.unpackAlignment = 1; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  }
  // a worn path or a square, laid over the grass with a crumbling edge. on(x, z): is it there?
  worn(m, on, o) { return this.patches(m, (x, z) => { let n = 0; for (const [i, j] of [[0, 0], [.45, 0], [-.45, 0], [0, .45], [0, -.45]]) if (on(x + i, z + j)) n++; return n && n / 5 + (drift(x * 1.4, z * 1.4, 12) - .5) * .5; }, { sound: m, ...o }); }
  light(o) { this.lights.push(o); return o; }
  // little plants: cards that face the camera. pics: a list of Px, all the same size
  plants(pics, spots, kind = 'tuft') {
    const w = pics[0].w, h = pics[0].h, all = new Px(w * pics.length, h); pics.forEach((p, i) => all.blit(p, i * w, 0)); const t = new THREE.DataTexture(new Uint8Array(all.c.buffer), all.w, h); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    const p = [], n = [], u = [], W = w / PPU / 2, H = h / PPU / COS; for (const [x0, z0, k] of spots) { const a = Math.round((x0 * S - z0 * S) * PPU) / PPU, e = Math.round(-(x0 + z0) * S * SIN * PPU) / PPU / SIN, x = (a - e) * S, z = (-a - e) * S, l = [x - W * S, z + W * S], r = [x + W * S, z - W * S], U0 = k / pics.length, U1 = (k + 1) / pics.length; p.push(l[0], 0, l[1], r[0], 0, r[1], r[0], H, r[1], l[0], 0, l[1], r[0], H, r[1], l[0], H, l[1]); u.push(U0, 0, U1, 0, U1, 1, U0, 0, U1, 1, U0, 1); for (let i = 0; i < 6; i++) n.push(0, 1, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); const m = new THREE.Mesh(g, patch(new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }), kind)); m.receiveShadow = true; m.userData.own = [m.material]; this.group.add(m);
  }
  crate(x, z, s = .7, turn = .3) { this.b.whole(() => { this.b.box('plank', x, 0, z, s, s, s, { turn }); for (const y of [0, s - .12]) this.b.box('beam', x, y, z, s + .06, .1, s + .06, { turn }); }); this.round.push({ x, z, r: s * .6 }); }
  barrel(x, z) { this.b.whole(() => { this.b.shape('plank', cyl(.3, .26, .7, 9), x, 0, z); this.b.shape('iron', cyl(.32, .31, .07, 9), x, .16, z); this.b.shape('iron', cyl(.32, .32, .07, 9), x, .5, z); }); this.round.push({ x, z, r: .32 }); }
  boulder(x, z, r = .5, tint) { this.b.whole(() => this.b.shape('rock', ball(r, 1), x, r * .45, z, { wob: r * .5, turn: x, scale: [1, .8, 1], low: .5, tint })); (r > .3 ? this.round : this.laid).push({ x, z, r: r * .85 }); }
  tree(x, z, s = 1, kind = 'leaf') {
    const b = this.b, tint = [.85 + hash(x * 7, z * 7) * .35, .9 + hash(x * 7, z * 7, 1) * .2, .9]; b.shape('bark', cyl(.13 * s, .24 * s, 1.5 * s, 6), x, 0, z, { wob: .06, turn: x }); this.round.push({ x, z, r: .28 * s }); this.covers.push({ x0: x - .8 * s, x1: x + .8 * s, z0: z - .8 * s, z1: z + .8 * s, h: 3 * s });
    if (hash(x * 3, z * 3, 2) < .5) for (const [y, r, h] of [[.8, 1.05, 1.3], [1.6, .8, 1.2], [2.35, .52, 1.1]]) b.shape(kind, cone(r * s, h * s, 8), x, y * s, z, { wob: .2, turn: x + y, tint, low: .6 }); else for (const [i, y, k, r] of [[0, 1.9, 0, .95], [.55, 1.55, .3, .6], [-.5, 1.6, .35, .62], [.1, 2.5, -.25, .6]]) b.shape(kind, ball(r * s, 1), x + i * s, y * s, z + k * s, { wob: .28, tint, low: .55 });
  }
  // a signpost, turned to the camera so that it can be read. boards: [height, 1 points right or -1 left]. lamp: a little lantern still burns on it. K: its size. It is painted wood and must never look lit itself: keep PAINT low enough not to bloom
  // the way out of a mine, at A.out: timbers round it, and the night sky's own light on the floor
  wayOut(color, wood) {
    const { x, z } = this.out, b = this.b; for (const s of [-1, 1]) this.laid.push({ x: x + s * 1.12, z: z - 1.6, r: .35 }); b.quad('top', [x - 1.6, 0, z + 1.3], [x + 1.6, 0, z + 1.3], [x + 1.6, 1.9, z + 1.3], [x - 1.6, 1.9, z + 1.3], [[0, 0], [1, 0], [1, 1], [0, 1]], [.25, .25, .2, .2]);
    b.whole(() => { for (const s of [-1, 1]) b.box('beam', x + s * 1.12, 0, z - 1.6, .3, 2.5, .3, { tint: wood }); b.box('beam', x, 2.45, z - 1.6, 3, .3, .36, { tint: wood }); });
    this.light({ x, y: 1.5, z: z + .2, color, power: 13, range: 6.5 });
  }
  signPost(x, z, boards = [[1.3, 1]], lamp = true) {
    boards = boards.map(([y, s]) => [y + .35, s]); const b = this.b, T = Math.PI / 4, K = .58, tall = Math.max(...boards.map(o => o[0])) + .75, at = (u, v = 0) => [x + (u + v) * S * K, z + (v - u) * S * K], put = (m, u, y, v, w, h, d, tint) => { const [a, c] = at(u, v); b.box(m, a, y * K, c, w * K, h * K, d * K, { turn: T, tint, low: .9 }); }, PAINT = lamp ? [.62, .53, .4] : [.95, .82, .62];
    b.whole(() => { b.shape('stone', cyl(.22, .3, .17, 6), x, 0, z); put('beam', 0, 0, 0, .2, tall, .2, [1.3, 1.2, 1.1]);
      for (const [y, s] of boards) { put('beam', s * .12, y - .05, .13, 1.9, .6, .06); put('plaster', s * .12, y, .17, 1.8, .5, .06, PAINT); for (let i = 0; i < 4; i++) { const h = .5 - i * .12; put('plaster', s * (1.06 + i * .1), y + .25 - h / 2, .17, .11, h, .06, PAINT); } for (const [row, words] of [[.3, [.34, .2, .42, .16]], [.12, [.18, .44, .26]]]) { let u = -.62; for (const w of words) { put('top', s * .12 + u + w / 2, y + row, .21, w, .09, .02); u += w + .1; } } }
      if (lamp) { put('iron', .28, tall - .1, 0, .6, .06, .06); put('brass', .5, tall - .22, 0, .2, .06, .2); put('brass', .5, tall - .52, 0, .2, .05, .2); } });
    if (lamp) { const [a, c] = at(.5), g = new THREE.Mesh(new THREE.BoxGeometry(.13, .2, .13), glow('#ffc879', 1)); g.position.set(a, (tall - .35) * K, c); this.group.add(g); const [i, j] = at(.35, .7); this.light({ x: i, y: (tall - .4) * K, z: j, color: '#ffd9a0', power: .9, range: 3.2 }); }
    this.round.push({ x, z, r: .3 });
  }
  // a tent of striped canvas on two crossed poles. Its open end looks to +z, towards the camera
  tent(x, z, w = 2.6, h = 2, d = 2.6) {
    const b = this.b, X = w / 2, Z = d / 2, N = 5, C = [[1.45, 1.3, 1.05], [1.15, .6, .45]], dark = [.35, .28, .3], sag = (t) => Math.sin(t * Math.PI) * .13;
    b.whole(() => {
      for (const s of [1, -1]) for (let i = 0; i < N; i++) { const z0 = z - Z + d * i / N, z1 = z - Z + d * (i + 1) / N; for (let k = 0; k < 4; k++) { const a = k / 4, c = (k + 1) / 4, P = (t, q) => [x + s * (X * (1 - t) - sag(t)), h * t, q], v = [P(a, z0), P(a, z1), P(c, z1), P(c, z0)], l = [.7 + a * .4, .7 + a * .4, .7 + c * .4, .7 + c * .4]; if (s > 0) v.reverse(), l.reverse(); b.quad('plaster', ...v, [[0, a], [.3, a], [.3, c], [0, c]], l, C[i % 2]); b.quad('plaster', v[3], v[2], v[1], v[0], [[0, a], [.3, a], [.3, c], [0, c]], [.4, .4, .4, .4], C[i % 2]); } }
      b.tri('plaster', [x - X, 0, z - Z], [x + X, 0, z - Z], [x, h, z - Z], [0, 0], [1.2, 0], [.6, 1], .45, .45, .3, [1.1, .9, .8]); // the far end, seen from inside
      b.quad('top', [x - X, .02, z + Z], [x + X, .02, z + Z], [x + X, .02, z - Z], [x - X, .02, z - Z], [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, .6, .6], [1.4, 1, .9]);
      for (const s of [1, -1]) { b.tri('plaster', [x + s * X, 0, z + Z], [x + s * X * .52, 0, z + Z + .42], [x, h, z + Z], [0, 0], [.5, 0], [.2, 1], .85, .75, 1.05, C[0]); b.tri('plaster', [x, h, z + Z], [x + s * X * .52, 0, z + Z + .42], [x + s * X, 0, z + Z], [.2, 1], [.5, 0], [0, 0], 1.05, .75, .85, C[0]); } // the flaps, folded back
      for (const q of [z + Z + .05, z - Z]) for (const s of [1, -1]) for (let i = 0; i < 12; i++) { const t = i / 11 * 1.16; b.box('beam', x + s * (X * (1 - t)), h * t - .06, q, .11, .24, .11, { tint: [1.3, 1.2, 1.1] }); } b.box('beam', x, h - .02, z, .12, .12, d + .3, { tint: [1.3, 1.2, 1.1] });
      for (const s of [1, -1]) for (const q of [-.6, .6]) { for (let i = 0; i < 9; i++) { const t = i / 8; b.box('pale', x + s * (X * .62 + (X * .38 + .75) * t), h * .36 * (1 - t), z + q * d * .6, .13, .04, .04); } b.box('beam', x + s * (X + .78), 0, z + q * d * .6, .1, .24, .1); } // ropes and pegs
      b.box('tile', x - .5, .04, z - .1, .7, .14, 1.8, { tint: [1.2, 1, .9] }); b.box('pale', x - .5, .16, z - .75, .56, .14, .4);
    }); for (const q of [-.7, .1, .8]) this.round.push({ x: x - .6, z: z + q, r: .75 }, { x: x + .6, z: z + q, r: .75 });
  }
  // a lantern on a post. on: burning now. far: its light is seen even through the Dim. Returns { x, z, on, set(on) }
  lampPost(x, z, { on = false, tall = 1.5, power = 5, range = 7, far = false } = {}) {
    const b = this.b; b.whole(() => { b.shape('stone', cyl(.24, .32, .22, 6), x, 0, z); b.shape('iron', cyl(.05, .07, tall, 5), x, .2, z); b.box('brass', x, tall + .12, z, .34, .07, .34); b.shape('brass', cone(.3, .24, 4), x, tall + .52, z, { turn: Math.PI / 4 }); for (const [i, k] of [[1, -1], [-1, 1], [-1, -1]]) b.box('brass', x + i * .14, tall + .18, z + k * .14, .05, .36, .05); }); // no bar at the near corner: it would cut the dark glass in two, and that looks like a pair of angry eyes
    const kind = (m) => far ? m : patch(m, 'flat'), lit = kind(glow('#ffc25e', 2.4)), dead = kind(glow('#4e5a72', .7)), g = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, .2), dead); g.position.set(x, tall + .35, z); g.userData.own = [lit, dead]; /* materials of its own: they go with the place */ this.group.add(g); this.round.push({ x, z, r: .3 }); let l = null; const area = this;
    const o = { x, z, on: false, set(v) { o.on = v; g.material = v ? lit : dead; if (v && !l) { l = area.light({ x: x + .3, y: tall + .35, z: z + .3, color: '#ffb45e', power, range, flicker: .1 }); area.lit?.(l); } if (l) l.power = v ? power : 0; } }; if (on) o.set(true); return o;
  }
  finish() { this.b.mesh(this.group); return this; }
}
