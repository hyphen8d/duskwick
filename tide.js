// Shallow water that rises and falls. A pool fills its lowest places first and leaves the high stones dry. Nobody swims here: it comes up to his boots.
//   in the water    he is slow, and the copy of his lantern goes out
//   a big wheel     drains its pool for a while when he hits it
// To use it in a place: new Pool(A, {...}) for each pool, wheel(A, pool, x, z), and Tide.step(G, A, dt) in the zone's step.
import * as THREE from 'three';
import { Build, cyl } from './geo.js';
import { drift } from './tex.js';
import { patch } from './view.js';
const len = Math.hypot, FOAM = ['#bfe6e4', '#7fc4c8', '#e8fbf6'];
// low, high: seconds the water stays down and up. rate: how fast it moves, in levels a second. drained: seconds a wheel keeps it down. warn: how long it bubbles before it rises. wade: how much of his speed is left
export const TIDE = { low: 6, high: 8, rate: .4, drained: 15, warn: 1.4, wade: .58 };
const WATER = patch(new THREE.MeshLambertMaterial({ vertexColors: true, alphaTest: .5, emissive: '#0a222c', emissiveIntensity: .7 }), 'pool');

export class Pool {
  // stones: high places that stay dry, { x, z, r }. moves: does it rise and fall by itself? level: 0 is dry, 1 is as high as it gets
  constructor(A, { id, x, z, rx, rz, stones = [], level = 0, moves = true, seed = 1, flat = false }) {
    Object.assign(this, { A, id, x, z, rx, rz, stones, moves, seed, flat, level, to: level, t: seed % 5, hold: 0 }); (A.pools ||= []).push(this); A.wet ||= (a, b) => A.pools.some(p => p.wet(a, b));
    for (const s of stones) A.b.whole(() => A.b.shape(s.m || 'chalk', cyl(s.r, s.r + .12, .1, 11), s.x, 0, s.z, { wob: .08, tint: s.tint || [.92, .98, 1], turn: s.x }));
    const p = [], n = [], c = this.at = [], x0 = Math.floor(x - rx * 1.2), z0 = Math.floor(z - rz * 1.2); for (let j = 0; j < rz * 4.8 + 2; j++) for (let i = 0; i < rx * 4.8 + 2; i++) { const e = [[0, 1], [1, 1], [1, 0], [0, 0]].map(([a, b]) => [x0 + (i + a) / 2, z0 + (j + b) / 2]); if (e.every(([a, b]) => this.depth(a, b) > 1.1) || A.solid(x0 + i / 2 + .25, z0 + j / 2 + .25)) continue; for (const k of [0, 1, 2, 0, 2, 3]) { const [a, b] = e[k]; p.push(a, .025, b); n.push(0, 1, 0); c.push(this.depth(a, b)); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', this.col = new THREE.Float32BufferAttribute(new Float32Array(c.length * 4), 4)); this.mesh = new THREE.Mesh(g, WATER); this.mesh.receiveShadow = true; A.group.add(this.mesh); this.draw();
  }
  // how high the water has to be before it covers this spot
  depth(x, z) { const e = ((x - this.x) / this.rx) ** 2 + ((z - this.z) / this.rz) ** 2; let d = .1 + drift(x * .5, z * .5, this.seed) * .5 + Math.max(0, e - .6) * 2.4; for (const s of this.stones) d = Math.max(d, 1.05 + (s.r - len(x - s.x, z - s.z)) * 1.6); return d; }
  wet(x, z) { return this.level > .12 && Math.abs(x - this.x) < this.rx * 1.3 && Math.abs(z - this.z) < this.rz * 1.3 && this.depth(x, z) < this.level; }
  draw() { const a = this.col.array; this.at.forEach((d, i) => { const k = this.level - d, foam = k < .07, deep = Math.min(1, k * 1.6); a.set(foam ? [.3, .46, .48] : [.075 - deep * .03, .18 - deep * .06, .22 - deep * .06], i * 4); a[i * 4 + 3] = this.level < .1 ? 0 : Math.max(0, Math.min(1, .5 + k * 5)); }); this.col.needsUpdate = true; this.mesh.visible = this.level > .1; this.drawn = this.level; }
  drain(s = TIDE.drained) { this.hold = s; }
  step(G, dt) {
    const h = G.hero, near = len(h.x - this.x, h.z - this.z) < this.rx + 9, T = TIDE; this.hold = Math.max(0, this.hold - dt);
    if (this.moves && !this.hold) { this.t += dt; const u = this.t % (T.low + T.high), up = u > T.low; if (up !== this.up) { this.up = up; if (near && len(h.x - this.x, h.z - this.z) < this.rx + 3) G.sound(up ? 'flood' : 'drain', { vol: .7 }); } this.to = up ? 1 : 0; if (!up && u > T.low - T.warn && near && Math.random() < dt * 30) this.bubble(G); }
    const to = this.hold > 0 ? 0 : this.to; this.level += Math.sign(to - this.level) * Math.min(Math.abs(to - this.level), T.rate * dt); if (near && Math.abs(this.level - (this.drawn ?? -1)) > .008 || Math.abs(this.level - this.drawn) > .2) this.draw();
    if (near && this.level > .3 && Math.random() < dt * 14) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()), x = this.x + Math.cos(a) * r * this.rx, z = this.z + Math.sin(a) * r * this.rz; if (this.wet(x, z)) G.sparks.add({ x, y: .06, z, vx: .15, vz: -.15, life: .9, color: FOAM[1], size: 2, bright: .7 }); }
  }
  // it comes up from below: bubbles where it is lowest
  bubble(G) { for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283, r = Math.random() * .8, x = this.x + Math.cos(a) * r * this.rx, z = this.z + Math.sin(a) * r * this.rz; if (this.depth(x, z) < .4) { G.sparks.add({ x, y: .1, z, vy: 1.2, g: 3, life: .5, color: FOAM[i % 3], size: 2, bright: .9 }); return; } } }
}
// a big iron wheel on a stone foot, turned to the camera
export function wheel(A, pool, x, z) {
  A.b.whole(() => { A.b.shape('stone', cyl(.42, .55, .3, 8), x, 0, z); A.b.box('iron', x, .25, z, .22, .9, .22, { turn: Math.PI / 4 }); }); const g = new THREE.Group(), q = new Build(); q.whole(() => { q.shape('brass', new THREE.TorusGeometry(.62, .09, 5, 14), 0, 0, 0, { low: .8, tint: [1.15, .75, .6] }); for (let i = 0; i < 3; i++) q.shape('iron', new THREE.BoxGeometry(1.2, .09, .09).rotateZ(i * Math.PI / 3), 0, 0, 0, { tint: [1.5, 1.2, 1.1] }); q.shape('brass', new THREE.CylinderGeometry(.16, .16, .2, 8).rotateX(Math.PI / 2), 0, 0, .04); }); q.mesh(g);
  g.position.set(x + .22, 1.2, z + .22); g.rotation.order = 'YXZ'; g.rotation.y = Math.PI / 4; A.group.add(g); A.round.push({ x, z, r: .55 }); const w = { x, z, pool, g, v: 0 }; (A.wheels ||= []).push(w); A.ticks.push((dt) => { if (w.v > .01) { g.rotation.z -= w.v * dt; w.v *= Math.exp(-dt * .9); } }); return w;
}
export const Tide = {
  step(G, A, dt) {
    for (const p of A.pools || []) p.step(G, dt); const h = G.hero, L = G.lantern; if (L && !L.over && !L.fly && A.wet?.(L.x, L.z)) { G.sparks.burst(L.x, .2, L.z, 26, FOAM, { speed: 2.6, up: 3, life: .6, bright: 1 }); G.sound('splash'); G.snuff(); G.hint('lampWet'); }
    if (G.playing && !G.busy && A.wet?.(h.x, h.z)) { const at = A.pools.find(p => p.wet(h.x, h.z)); G.hint(A.wheels?.some(w => w.pool === at) ? 'wheelTip' : 'wade'); if (h.st === 'roll' && Math.random() < dt * 40) G.sparks.burst(h.x, .1, h.z, 3, FOAM, { speed: 1.6, up: 2.4, life: .4, bright: .9 }); }
  },
  // a blow, or the shield, sets a wheel going
  strike(G, h, reach) { let n = 0; for (const w of G.area.wheels || []) { const x = w.x - h.x, z = w.z - h.z, l = len(x, z); if (l > reach + .6 || l > 1.1 && Math.cos(Math.atan2(z, x) - h.angle) < .2) continue; n++; if (w.v > 3) continue; w.v = 9; w.pool.drain(); G.sound('wheel'); G.sound('drain'); G.view.shake(.12); G.sparks.burst(w.x + .3, 1.2, w.z + .3, 12, ['#ffe39a', '#dba650', '#bfe6e4'], { speed: 2.6, up: 2, life: .5 }); G.zone?.drained?.(G, w); } return n; },
};
