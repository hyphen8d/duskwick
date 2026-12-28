// The creatures of the Mere: the Undertow, the Oarlock and the Clanger. Their numbers are here, next to them, and end up in TUNE.
import * as THREE from 'three';
import { Foe, TUNE } from './actors.js';
import { KINDS } from './foes2.js';
import { Mark, U } from './view.js';
import { clanger, oarlock, undertow } from './art/mere.js';
import { HINTS } from './words.js';
Object.assign(TUNE, {
  undertow: { hp: 15, speed: 1.9, r: .5, dmg: 1, near: 4.8, rest: 1.7, wind: .85, reach: 5.2, arc: .13, pull: 13, dry: 1.6 }, // it only moves in water. pull: how hard the line pulls. dry: how much a blow does once the water is gone
  oarlock: { hp: 17, speed: 1.8, r: .58, dmg: 1, near: 6.4, rest: 1.7, wind: .8, rush: 9.5, runs: .68, shut: .25, open: 4.6, wide: 1.5, crash: 2.4 }, // shut: how much of a blow gets through the hull. open: seconds on its back after a bash, crash: after it ran into a wall
  clanger: { hp: 9, speed: 2.7, r: .4, dmg: 0, rest: 1.9, wind: 1.5, again: 6.5, calls: 3, brings: 2, most: 6 }, // it never hits. calls: how often it rings at most, brings: how many come each time, most: none more than this many awake
});
const len = Math.hypot;

// a straight lane on the ground, for whatever rushes. fill: 0 to 1
export class Lane {
  constructor(scene, long, wide, color = '#ff5a6a') {
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { s: { value: new THREE.Vector2(long, wide) }, fill: { value: 0 }, col: { value: new THREE.Color(color) }, uTime: U.uTime }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 q; uniform vec2 s; uniform float fill, uTime; uniform vec3 col; void main(){ vec2 p = q * s; float e = min(min(p.x, s.x - p.x), min(p.y, s.y - p.y)); float k = e < .09 ? .9 : .1 + step(q.x, fill) * .34 + .12 * step(.7, fract((p.x - abs(p.y - s.y * .5)) * .7 - uTime * 1.6)); gl_FragColor = vec4(col, k); }' });
    const g = new THREE.PlaneGeometry(long, wide).rotateX(-Math.PI / 2).translate(long / 2, 0, 0); this.o = new THREE.Mesh(g, this.m); this.o.position.y = .05; this.o.renderOrder = 2; scene.add(this.o);
  }
  at(x, z, angle) { this.o.position.x = x; this.o.position.z = z; this.o.rotation.y = -angle; return this; }
  set fill(v) { this.m.uniforms.fill.value = v; }
  dispose() { this.o.removeFromParent(); this.o.geometry.dispose(); this.m.dispose(); }
}
// how far a straight way is free, up to most
export const reach = (A, x, z, a, most) => { let d = .4; while (d < most && !A.solid(x + Math.cos(a) * d, z + Math.sin(a) * d)) d += .2; return d; };

export class Undertow extends Foe {
  constructor(G, x, z) { super(G, 'undertow', undertow, x, z); }
  // it lies in the deepest place of its pool
  settle() { const P = this.pool = this.G.area.pools?.find(p => len((this.x - p.x) / p.rx, (this.z - p.z) / p.rz) < 1.3); if (!P) return; let best = P.depth(this.x, this.z); for (let i = 0; i < 30 && best > .35; i++) { const a = Math.random() * 6.283, r = Math.random() * .7, x = P.x + Math.cos(a) * r * P.rx, z = P.z + Math.sin(a) * r * P.rz, d = P.depth(x, z); if (d < best && !this.G.area.round.some(c => len(c.x - x, c.z - z) < c.r + this.r)) { best = d; this.x = x; this.z = z; } } }
  get wet() { return !!this.G.area.wet?.(this.x, this.z); }
  wake() { if (!this.awake) { super.wake(); this.G.zone?.first?.('undertow'); } }
  hurt(n, from, kick) { return super.hurt(this.st === 'dry' ? n * this.T.dry / (this.lit ? 1 : TUNE.dark) : n, from, this.st === 'dry' ? 1 : 0); }
  update(dt) {
    if (this.pool === undefined) this.settle(); super.update(dt); if (this.gone || this.G.busy) return; const wet = this.wet; if (!wet && ['idle', 'wind', 'hurt'].includes(this.st)) { this.unmark(); this.go('dry', 'dry'); } else if (this.st === 'dry') { this.s.play('dry'); if (wet) { this.go('idle', 'idle'); this.rest = .9; } }
    if (this.awake && wet && Math.random() < dt * 8) this.G.sparks.add({ x: this.x + (Math.random() - .5), y: .1, z: this.z + (Math.random() - .5), vy: .8, g: 2, life: .5, color: '#7fc4c8', size: 2, bright: .9 });
  }
  // a step that would leave the water isn't taken
  swim(dt, x, z, v) { const X = this.x, Z = this.z; this.walk(dt, x, z, v); if (!this.wet) { this.x = X; this.z = Z; } }
  think(dt, h) {
    const G = this.G, T = this.T, in_ = G.area.wet?.(G.hero.x, G.hero.z); if (in_ && h.l < T.near && this.rest <= 0 && G.mayAttack(this) && G.area.sees(this, G.hero)) { this.look(h.x, h.z); this.go('wind', 'wind'); G.sound('wind', { pitch: .8 }); this.mark = new Mark(G.view.scene, { r: T.reach, arc: T.arc }).at(this.x, this.z, this.angle); return; }
    if (h.l > (in_ ? 3 : 1.5) && h.l < 9) this.swim(dt, h.x, h.z, T.speed); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  windup() { const k = this.t / this.T.wind; this.mark.fill = Math.min(1, k); if (k > 1) { this.unmark(); this.go('atk', 'atk'); this.G.sound('swing', { pitch: .7 }); } }
  // the line flies out. Whoever stands in the water is dragged along
  act(dt, h) {
    const G = this.G, T = this.T, H = G.hero; if (!this.did && this.t > .06) { this.did = true; const c = Math.cos(this.angle), s = Math.sin(this.angle), along = h.x * c + h.z * s, side = Math.abs(h.z * c - h.x * s); for (let d = .6; d < T.reach; d += .5) G.sparks.burst(this.x + c * d, .2, this.z + s * d, 2, ['#bfe6e4', '#e8dcb8'], { speed: .8, up: 1.4, life: .35, bright: .9 }); if (along > 0 && along < T.reach + .2 && side < .3 + along * T.arc && G.area.wet?.(H.x, H.z) && H.hurt(T.dmg, H.x + h.x, H.z + h.z)) { H.kx = -h.x / h.l * T.pull; H.kz = -h.z / h.l * T.pull; G.sound('splash'); G.hint('undertow'); } }
    if (this.t > .6) { this.go('idle', 'idle'); this.rest = T.rest * (.8 + Math.random() * .6); }
  }
}

export class Oarlock extends Foe {
  constructor(G, x, z) { super(G, 'oarlock', oarlock, x, z); this.sturdy = true; }
  wake() { if (!this.awake) { super.wake(); this.G.zone?.first?.('oarlock'); } }
  hurt(n, from) {
    const G = this.G; if (this.gone) return false; if (this.st === 'open') return super.hurt(n * this.T.wide / (this.lit ? 1 : TUNE.dark), from, 0); G.sound('hull'); G.sparks.burst(this.x + (from.x - this.x) * .5, .8, this.z + (from.z - this.z) * .5, 6, ['#b8d0d0', '#7f98a8'], { speed: 3, life: .3 });
    if (G.t > (this.told || 0)) { this.knocks = (this.knocks || 0) + 1; if (this.knocks > 2) { this.knocks = 0; this.told = G.t + 9; G.ui.hint(HINTS.oarlock); } } return super.hurt(n * this.T.shut, from, 0);
  }
  stun() { this.bashed(); }
  bashed(s = this.T.open) { if (this.gone || this.st === 'open') return; this.wake(); this.unmark(); this.go('open', 'open'); this.lies = s; const G = this.G; G.sound('stun'); G.sound('hull', { pitch: .7 }); G.sparks.burst(this.x, .8, this.z, 14, ['#bc9060', '#ffe7a8', '#8296ea'], { speed: 3, up: 2.6 }); }
  update(dt) { super.update(dt); if (this.st === 'open' && !this.gone && !this.G.busy) { this.s.play('open'); if (this.t > this.lies) { this.go('idle', 'idle'); this.rest = .7; } } }
  think(dt, h) {
    const G = this.G, T = this.T; if (h.l < T.near && this.rest <= 0 && G.area.sees(this, G.hero) && G.mayAttack(this)) { this.look(h.x, h.z); this.go('wind', 'wind'); G.sound('wind', { pitch: .6 }); this.mark = new Lane(G.view.scene, Math.min(T.rush * T.runs, reach(G.area, this.x, this.z, this.angle, 9) + .3), 1.3).at(this.x, this.z, this.angle); return; }
    if (this.rest > .4 && h.l < 3.4) { this.walk(dt, -h.z * this.side - h.x * .3, h.x * this.side - h.z * .3, T.speed); this.s.face(h.x, h.z); } else this.chase(dt, T.speed);
  }
  windup() { const k = this.t / this.T.wind; this.mark.fill = Math.min(1, k); this.mark.at(this.x, this.z, this.angle); if (k > 1) { this.unmark(); this.go('atk', 'atk'); this.G.sound('roll', { pitch: .7 }); } }
  act(dt, h) {
    const G = this.G, T = this.T, x = this.x, z = this.z, v = T.rush * dt; G.area.move(this, Math.cos(this.angle) * v, Math.sin(this.angle) * v); if (Math.random() < dt * 30) G.sparks.burst(this.x, .1, this.z, 2, G.area.wet?.(this.x, this.z) ? ['#bfe6e4'] : ['#8a7a88'], { speed: 1.5, up: 1.6, life: .4, bright: .8 }); if (!this.did && h.l < 1) { this.did = true; G.hero.hurt(T.dmg, this.x, this.z); }
    if (this.t > .1 && len(this.x - x, this.z - z) < v * .3) { G.view.shake(.15); G.sound('bossSlam', { vol: .4, pitch: 1.5 }); this.bashed(T.crash); return; } if (this.t > T.runs) { this.go('idle', 'idle'); this.rest = T.rest * (.8 + Math.random() * .5); }
  }
}

export class Clanger extends Foe {
  constructor(G, x, z) { super(G, 'clanger', clanger, x, z); this.rung = 0; }
  wake() { if (!this.awake) { super.wake(); this.rest = this.T.rest; this.G.zone?.first?.('clanger'); } }
  hurt(n, from, kick) { if (this.st === 'wind') this.rest = 1.8; return super.hurt(n, from, kick); } // a blow stops it
  get crowd() { return this.G.foes.filter(f => !f.gone && f.awake && f !== this && f.st !== 'wait').length; }
  think(dt, h) {
    const G = this.G, T = this.T; if (this.rest <= 0 && this.rung < T.calls && this.crowd < T.most && G.foes.length < 60) { this.go('wind', 'wind'); G.sound('shipBell', { vol: .4, pitch: 1.4 }); this.mark = new Mark(G.view.scene, { r: 1.5, color: '#ffc85e' }).at(this.x, this.z); return; }
    if (h.l > 5.2) { this.s.play('idle'); this.s.face(h.x, h.z); return; } this.pick = (this.pick || 0) - dt; if (this.pick < 0) { this.pick = .3; let best = -1e9; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, d = reach(G.area, this.x, this.z, a, 3), v = len(this.x + Math.cos(a) * d - G.hero.x, this.z + Math.sin(a) * d - G.hero.z) + d * .7; if (v > best) { best = v; this.way = a; } } } this.walk(dt, Math.cos(this.way), Math.sin(this.way), T.speed);
  }
  windup() { const k = this.t / this.T.wind; this.mark.fill = Math.min(1, k); if (k > 1) { this.unmark(); this.go('atk', 'atk'); } }
  act() {
    const G = this.G, T = this.T; if (!this.did) { this.did = true; this.rung++; G.sound('shipBell'); G.view.shake(.12); G.sparks.burst(this.x, 1.4, this.z, 20, ['#ffe39a', '#d9a2ff'], { speed: 4, up: 1, life: .6 }); for (let i = 0; i < T.brings; i++) { const a = Math.random() * 6.28, d = Math.min(1.8, reach(G.area, this.x, this.z, a, 2) - .4), f = G.spawn('smudge', this.x + Math.cos(a) * d, this.z + Math.sin(a) * d, true); f.room = this.room; f.rest = 1; } }
    if (this.t > .7) { this.go('idle', 'idle'); this.rest = T.again; }
  }
}
Object.assign(KINDS, { undertow: Undertow, oarlock: Oarlock, clanger: Clanger });
