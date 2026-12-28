// The Lampwright and his two apprentices. Their numbers are here, next to them, and end up in TUNE. What is said before and after is in wright.js, and the middle of the last fight in together.js.
import * as THREE from 'three';
import { Bolt, TUNE } from './actors.js';
import { Ring } from './foes2.js';
import { Build, glow } from './geo.js';
import { Rival } from './rivals2.js';
import { Mark, patch } from './view.js';
import { HINTS, WRIGHT_SAY } from './words.js';
import { lampwright, prism, shade } from './art/wright.js';
Object.assign(TUNE, {
  // wind, fast, dark, stunAfter, ease, deaf: as in rivals2.js. steal: seconds until he goes for the lantern again. carry: how long he runs about with it
  shade: { hp: 104, speed: 3.5, r: .44, wind: .72, fast: .54, rest: 1, stop: 1.7, dark: .4, stunAfter: 15, stun: 2.2, ease: .12, easeMax: .4, reach: 2.5, dmg: 1, deaf: 6, dash: 6, steal: 7, carry: 6, runs: 4.1, daze: 3.4, far: 7.5 },
  // slides: how much of a blow gets through while no mirror shines on her. shone: seconds she can be hurt then
  prism: { hp: 140, speed: 2.1, r: .55, wind: .8, fast: .64, rest: .9, stop: 3.4, dark: .4, stunAfter: 1e9, stun: 2.9, ease: .12, easeMax: .4, reach: 2.9, dmg: 1, deaf: 6, slides: .12, rain: 1.05 },
  // below: at this much health the lights go out. weak: how much slower he is after that. again: how often the next trick follows at once, from his second phase on
  wright: { hp: 265, speed: 2.1, r: .7, wind: .95, fast: .78, rest: .95, stop: 2.9, dark: .25, stunAfter: 24, stun: 2.4, ease: .1, easeMax: .4, reach: 3.6, dmg: 2, deaf: 8, below: .45, weak: 1, again: .35, step: 1.9, run: 5, ring: 8.5, ringSpeed: 5.2, wall: 4.4, door: 13 },
});
const len = Math.hypot, turn = (a, b) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return d; };
const GLASS = ['#7ccfd8', '#e0748a', '#f0b850', '#86cc98', '#ffffff'], DUST = ['#8a7a88', '#b5a6b8', '#6a5a78'];

// a marked place where something comes down a moment later
class Burst {
  constructor(G, x, z, at, { r = 1.25, dmg = 1, glass = false } = {}) { Object.assign(this, { G, x, z, at, r, dmg, glass, t: 0 }); this.mark = new Mark(G.view.scene, { r }).at(x, z); this.s = { obj: this.mark.o }; if (glass) { this.o = new THREE.Mesh(new THREE.OctahedronGeometry(.3, 0), patch(glow(GLASS[Math.floor(Math.random() * 4)], 1.1), 'flat')); this.o.scale.y = 1.8; G.view.scene.add(this.o); this.o.position.set(x, 9, z); } }
  update(dt) {
    const G = this.G, h = G.hero; if (G.busy) return; this.t += dt; const k = Math.min(1, this.t / this.at); this.mark.fill = k; if (this.o) { this.o.position.y = .4 + 8 * (1 - k * k); this.o.rotation.y += dt * 9; } if (k < 1) return;
    this.dead = true; G.sound(this.glass ? 'glass' : 'bossSlam', { vol: .6, pitch: this.glass ? 1.1 : 1.3 }); G.view.shake(.16); G.sparks.burst(this.x, .2, this.z, 16, this.glass ? GLASS : DUST, { speed: 3.5, up: 3, life: .6, bright: this.glass ? 1.4 : .9 }); if (len(h.x - this.x, h.z - this.z) < this.r + .1) h.hurt(this.dmg, this.x, this.z); this.remove();
  }
  remove() { this.mark.dispose(); this.o?.removeFromParent(); this.o?.geometry.dispose(); }
}
// a piece of wall that slides across the hall. Light in its way breaks it
class Wall {
  constructor(G, a, x, z, far, speed) {
    Object.assign(this, { G, x, z, a, left: far, speed, up: 0, wide: 2.3 }); const g = new THREE.Group(), b = new Build(); b.whole(() => { for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) b.box('brick', 0, r * .42, -1.84 + i * .92 + (r % 2) * .16, .6, .4, .88, { tint: [1.5, 1.1, 1.5] }); }); b.mesh(g); g.rotation.y = -a; G.view.scene.add(g); this.s = { obj: g }; this.l = G.view.light({ x, y: 1, z, color: '#b06cff', power: 5, range: 5 }); this.set();
  }
  set() { this.s.obj.position.set(this.x, -1.8 + 1.8 * this.up, this.z); this.l.x = this.x; this.l.z = this.z; }
  // how far a spot is in front of the wall, and to its side
  on(o) { const x = o.x - this.x, z = o.z - this.z, c = Math.cos(this.a), s = Math.sin(this.a); return { u: x * c + z * s, v: Math.abs(z * c - x * s) }; }
  update(dt) {
    const G = this.G, h = G.hero, L = G.lantern; if (G.busy) return; if (this.up < 1) { this.up = Math.min(1, this.up + dt * 1.6); G.sparks.burst(this.x - Math.sin(this.a) * (Math.random() - .5) * 4, .1, this.z + Math.cos(this.a) * (Math.random() - .5) * 4, 2, DUST, { speed: 1, up: 1.5, life: .5, bright: .8 }); this.set(); return; }
    const v = this.speed * dt; this.x += Math.cos(this.a) * v; this.z += Math.sin(this.a) * v; this.left -= v; this.set(); if (Math.random() < dt * 30) G.sparks.burst(this.x, .1, this.z, 1, DUST, { speed: 2, up: 1.4, life: .5, bright: .8 });
    if (L && !L.held) { const p = this.on(L); if (Math.abs(p.u) < .7 && p.v < this.wide) { this.break(true); return; } } const p = this.on(h); if (!this.hit && Math.abs(p.u) < .62 && p.v < this.wide + .2 && h.st !== 'roll') { this.hit = true; h.hurt(1, this.x - Math.cos(this.a), this.z - Math.sin(this.a)); h.push(Math.cos(this.a), Math.sin(this.a), 6); }
    if (this.left <= 0) this.break(false);
  }
  break(lit) { const G = this.G; this.dead = true; G.sound('bash', { pitch: .7 }); for (let i = -2; i <= 2; i++) G.sparks.burst(this.x - Math.sin(this.a) * i * .9, .8, this.z + Math.cos(this.a) * i * .9, 9, lit ? ['#ffe7a8', '#ffc25e', '#b5a6b8'] : DUST, { speed: 3.4, up: 3, life: .7, size: 3, bright: lit ? 1.5 : .8 }); this.remove(); if (lit && G.boss?.id === 'wright') G.boss.stun(1.8); }
  remove() { this.G.view.lights.delete(this.l); this.s.obj.traverse(m => m.geometry?.dispose()); this.s.obj.removeFromParent(); }
}
// a glowing door at the edge of the hall. Things come out of it until somebody shuts it with a bash
class Door {
  constructor(G, x, z, life) {
    Object.assign(this, { G, x, z, life, t: 0, next: 1.2, n: 0 }); const g = new THREE.Group(), b = new Build(); b.whole(() => { for (const s of [-1, 1]) b.box('beam', s * .75, 0, 0, .24, 2.1, .3, { tint: [1.6, 1.2, .9] }); b.box('beam', 0, 2.05, 0, 1.8, .26, .34, { tint: [1.6, 1.2, .9] }); }); b.mesh(g); const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.05), glow('#ffb45e', 1.5)); pane.position.y = 1.03; g.add(pane); g.position.set(x, 0, z); g.rotation.y = Math.PI / 4; G.view.scene.add(g); this.s = { obj: g }; this.l = G.view.light({ x: x + .7, y: 1.2, z: z + .7, color: '#ffb45e', power: 9, range: 6 }); G.sparks.burst(x, 1, z, 26, ['#ffe7a8', '#ffc25e'], { speed: 2.4, up: 2, life: .7 });
  }
  update(dt) {
    const G = this.G, h = G.hero; if (G.busy) return; this.t += dt; if (h.st === 'bash' && len(h.x - this.x, h.z - this.z) < 2 || G.glare && G.glare.t > .1 && len(G.glare.x - this.x, G.glare.z - this.z) < 1.8) { this.shut(true); return; } if (this.t > this.life || G.boss?.gone) { this.shut(false); return; }
    if ((this.next -= dt) < 0 && this.n < 3) { this.next = 3.4; const live = G.foes.filter(f => f !== G.boss && !f.gone && f.st !== 'wait' && len(f.x - this.x, f.z - this.z) < 14).length; if (live < 3) { this.n++; const f = G.spawn(Math.random() < .5 ? 'stray' : 'splinter', this.x + .5, this.z + .7, true); f.small = true; } }
  }
  shut(hit) { const G = this.G; this.dead = true; G.sound(hit ? 'bash' : 'gate', { vol: hit ? 1 : .4, pitch: .8 }); G.sparks.burst(this.x, 1, this.z, 24, ['#ffe7a8', '#c08a58', '#8a5a38'], { speed: 3, up: 2.6, life: .7, size: 3 }); this.remove(); }
  remove() { this.G.view.lights.delete(this.l); this.s.obj.traverse(m => m.geometry?.dispose()); this.s.obj.removeFromParent(); }
}

// ---- small and quick, and he can't see a light without putting it away
export class Shade extends Rival {
  constructor(G, x, z) { super(G, 'shade', shade, x, z); this.greed = 2; this.way = 1; }
  get mine() { const L = this.G.lantern; return L && L.held === this ? L : null; }
  drop() { const L = this.mine; this.greed = this.T.steal; if (!L) return; L.held = null; L.t = Math.max(L.t, 4); const p = { x: this.x, z: this.z, r: .3 }; this.G.area.move(p, Math.cos(this.angle) * .6, Math.sin(this.angle) * .6); this.put(L, p.x, p.z); }
  put(L, x, z) { L.x = L.l.x = L.o.position.x = x; L.z = L.l.z = L.o.position.z = z; L.mark.at(x, z); }
  bashed() { if (this.gone || this.st === 'wait') return; if (this.mine) { this.G.sound('bash'); this.drop(); this.stun(this.T.daze); } else if (this.st === 'dash') this.stun(1.4); else super.bashed(); }
  stun(s) { this.drop(); super.stun(s); } die() { this.drop(); super.die(); } remove() { this.drop(); super.remove(); }
  think(dt, h) {
    const T = this.T, G = this.G, L = G.lantern; this.greed -= dt; if (Math.random() < dt * .5) this.way *= -1;
    if (L && !L.held && !L.over && this.greed <= 0) { this.go('dash', 'walk'); G.sound('talk', { pitch: 1.8, vol: 1.2 }); G.ui.count(WRIGHT_SAY.steal, this); this.quietIn = .9; return; }
    if (this.rest <= 0) { if (h.l < T.reach) { this.begin('swipe', h.x, h.z); this.mark = new Mark(G.view.scene, { r: T.reach, arc: 1 }).at(this.x, this.z, this.angle); return; } if (h.l < T.far && h.l > 3 && G.area.sees(this, G.hero)) { this.begin('throw', h.x, h.z, null); return; } }
    if (this.rest > 0 && h.l < 5) { const k = (h.l - 3.6) * .8; this.walk(dt, h.x / h.l * k - h.z / h.l * this.way, h.z / h.l * k + h.x / h.l * this.way, T.speed * .7); this.s.face(h.x, h.z); } else this.chase(dt, T.speed);
  }
  look2(dt) { if (this.quietIn > 0 && (this.quietIn -= dt) <= 0) this.G.ui.count(null); }
  act(dt, h) {
    const T = this.T, G = this.G, L = G.lantern;
    if (this.st === 'dash') { if (!L || L.held) { this.idle(.4); return; } if (len(L.x - this.x, L.z - this.z) < .9) { L.held = this; this.go('carry', 'carry'); G.sound('steal'); G.sparks.burst(L.x, .8, L.z, 16, ['#ffe7a8', '#ffc25e'], { speed: 2, up: 2, life: .6 }); G.hint('shadeTip'); } else { this.chase(dt, T.dash, { x: L.x, z: L.z, kind: 'lantern' }); this.s.play('walk'); if (this.t > 5) this.idle(); } return; }
    if (this.st === 'carry') {
      if (!this.mine) { this.idle(.4); return; } L.t += dt; if (Math.random() < dt * .6) this.way *= -1; const a = this.home, x = a.x - this.x, z = a.z - this.z, k = Math.max(0, len(x, z) - 2.6) * .7, d = h.l || 1; this.walk(dt, -h.x / d * Math.max(0, 4.4 - h.l) + x * k * .5 - h.z / d * this.way, -h.z / d * Math.max(0, 4.4 - h.l) + z * k * .5 + h.x / d * this.way, T.runs * (this.half ? 1.12 : 1)); this.s.play('carry'); this.put(L, this.x, this.z);
      if (this.t > T.carry) { G.snuff(); G.sound('snuff'); this.greed = T.steal; this.idle(.2); } return;
    }
    if (this.st === 'swipe') { if (!this.did && this.t > .1) { this.did = true; G.sound('bossSweep', { pitch: 1.5, vol: .7 }); if (h.l < T.reach + .2 && Math.abs(turn(this.angle, Math.atan2(h.z, h.x))) < 1.05) G.hero.hurt(T.dmg, this.x, this.z); } if (this.t > .45) this.idle(this.half && Math.random() < .4 ? .2 : 1); return; }
    if (!this.did && this.t > .1) { this.did = true; G.sound('bolt'); for (const o of this.half ? [-.32, 0, .32] : [0]) G.bolts.push(new Bolt(G, this.x, this.z, this.angle + o)); } if (this.t > .5) this.idle();
  }
}

// ---- light and blades slide off her glass, until a mirror throws all of it back at once
export class Prism extends Rival {
  constructor(G, x, z) { super(G, 'prism', prism, x, z); this.turnT = 0; }
  shade(dt) { super.shade(dt); this.lit = this.inLight = false; const u = this.s.u.uShroud; u.value = Math.min(u.value, .5); }
  hurt(n, from) {
    const G = this.G; if (this.gone || this.st === 'wait') return false; if (this.st === 'stun') return super.hurt(n, from); this.hp = Math.max(1, this.hp - n * this.T.slides); this.flash = .3; G.sound('glass', { pitch: 1.7, vol: .5 }); G.sparks.burst(this.x + (from.x - this.x) * .4, 1.1, this.z + (from.z - this.z) * .4, 6, GLASS, { speed: 3 }); G.ui.boss(this.hp / this.max); this.knocks = (this.knocks || 0) + 1; if (this.knocks > 5 && G.t > (this.told || 0)) { this.knocks = 0; this.told = G.t + 14; G.ui.hint(HINTS.prismTip); } return true;
  }
  burn(n, c) { if (this.st === 'stun') super.burn(n, c); } rung() {} bashed() { this.G.sound('glass', { pitch: 1.5, vol: .6 }); }
  shone() { if (this.gone || this.st === 'wait') return; const G = this.G; if (this.st === 'stun') { this.stunFor = Math.min(this.stunFor + 1.2, this.t + this.T.stun); return; } this.taken = 0; super.stun(this.T.stun * (1 + this.ease)); this.shine = this.stunFor; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; G.sparks.burst(this.x + Math.cos(a) * .4, 1.2, this.z + Math.sin(a) * .4, 2, GLASS, { speed: 4, up: 1.5, g: 1, life: .8, bright: 1.8 }); } }
  think(dt, h) {
    const T = this.T, G = this.G; if (this.rest <= 0) { const m = h.l < T.reach - .2 ? 'sweep' : this.last === 'rain' ? 'fan' : 'rain'; this.last = m; if (m === 'sweep') { this.sweep(h); return; } if (m === 'fan') { this.begin('fan', h.x, h.z, new Mark(G.view.scene, { r: 5.5, arc: .62 }).at(this.x, this.z, Math.atan2(h.z, h.x))); return; } this.begin('rain', h.x, h.z, null); return; }
    if (h.l > T.stop) this.chase(dt, T.speed * (this.half ? 1.2 : 1)); else { this.walk(dt, -h.z * this.side, h.x * this.side, T.speed * .55); this.s.face(h.x, h.z); }
  }
  act(dt, h) {
    const T = this.T, G = this.G; if (this.st === 'sweep') { this.swung(h); return; }
    if (!this.did && this.t > .1) { this.did = true; if (this.st === 'fan') { G.sound('glass', { pitch: 1.3 }); const n = this.half ? 5 : 3; for (let i = 0; i < n; i++) G.bolts.push(new Bolt(G, this.x, this.z, this.angle + (i - (n - 1) / 2) * (this.half ? .26 : .36))); } else { G.sound('mirror', { pitch: .8 }); const q = G.hero, n = this.half ? 6 : 4; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = i ? 1.2 + Math.random() * 2.4 : 0, x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; if (!G.area.solid(x, z)) G.bolts.push(new Burst(G, x, z, T.rain * (this.half ? .85 : 1) + i * .16, { r: 1.15, glass: true })); } } }
    if (this.t > .7) this.idle();
  }
}

// ---- the last Dimkeeper. He knows what the other four do (and see together.js)
export class Lampwright extends Rival {
  constructor(G, x, z) { super(G, 'wright', lampwright, x, z); this.turnOf = 0; this.end3 = false; this.chain = []; }
  get half() { return !this.end3 && this.hp < this.max * .72; }
  shout(n) { const G = this.G; G.ui.count(WRIGHT_SAY[n], this); G.sound('talk', { pitch: .5, vol: 1.6 }); this.quietIn = 1.5; }
  look2(dt) { if (this.quietIn > 0 && (this.quietIn -= dt) <= 0) this.G.ui.count(null); }
  hurt(n, from) { const T = this.T; if (this.end3 || this.gone || this.st === 'wait') return super.hurt(n, from); const low = this.max * T.below; if (this.hp > low && this.hp - n * 1.4 <= low) { this.hp = low; this.G.ui.boss(T.below); this.flash = 1; this.G.zone.darken(this); return true; } return super.hurt(n, from); }
  burn(n, c) { if (this.end3 || this.hp - n > this.max * this.T.below) super.burn(n, c); }
  remove() { super.remove(); this.G.ui.count(null); }
  idle(k = 1) { this.quick = !this.quick && (this.half || this.end3) && Math.random() < this.T.again; super.idle(k * (this.end3 ? this.T.weak : 1) * (this.quick ? .25 : 1)); }
  think(dt, h) {
    const T = this.T, G = this.G, order = this.end3 ? ['slam', 'ring', 'rain'] : ['slam', 'ring', 'wall', 'door', ...(this.half ? ['rain'] : [])];
    if (this.rest <= 0) {
      if (h.l < T.reach - .3 && this.last !== 'sweep') { this.last = 'sweep'; this.sweep(h); return; } const m = order[this.turnOf++ % order.length]; this.last = m; this.trick = m; if (m === 'door' && G.bolts.some(b => b instanceof Door)) { this.rest = .1; return; } this.shout(m); this.look(h.x, h.z); const s = G.view.scene;
      if (m === 'slam') { const x = this.x + Math.cos(this.angle) * 2, z = this.z + Math.sin(this.angle) * 2; this.begin('slam', h.x, h.z, new Mark(s, { r: 1.5 }).at(x, z)); this.hitAt = { x, z }; } else if (m === 'ring') this.begin('slam', h.x, h.z, new Mark(s, { r: 1.5 }).at(this.x, this.z)); else if (m === 'wall') this.begin('point', h.x, h.z, null); else if (m === 'rain') this.begin('point', h.x, h.z, null); else { this.go('call', 'call'); G.sound('wind', { pitch: .6 }); } return;
    }
    if (h.l > (this.rest > .5 ? T.stop + 1.2 : T.stop)) this.chase(dt, T.speed * (this.end3 ? .85 : this.half ? 1.2 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  // the hall is wide: things start a little inside its edge
  edge(a, k = .78) { const o = this.G.area.arenas.wright; return { x: o.x + Math.cos(a) * o.r * k, z: o.z + Math.sin(a) * o.rz * k }; }
  act(dt, h) {
    const T = this.T, G = this.G, q = G.hero; if (this.st === 'sweep') { this.swung(h); return; }
    if (!this.did && this.t > (this.st === 'call' ? .7 : .1)) {
      this.did = true; const m = this.trick;
      if (m === 'slam') { const p = this.hitAt; G.sound('bossSlam'); G.view.shake(.4); G.sparks.burst(p.x, .1, p.z, 26, DUST, { speed: 5, up: 3, life: .6, bright: .9 }); if (len(q.x - p.x, q.z - p.z) < 1.7) q.hurt(T.dmg, p.x, p.z); for (const o of this.half ? [-.42, .42] : [0]) for (let k = 1; k <= T.run; k++) { const x = p.x + Math.cos(this.angle + o) * k * T.step, z = p.z + Math.sin(this.angle + o) * k * T.step; if (G.area.solid(x, z)) break; G.bolts.push(new Burst(G, x, z, .25 + k * .3)); } }
      else if (m === 'ring') { G.sound('drum', { pitch: .7 }); G.sound('bossSlam', { vol: .5, pitch: .8 }); G.view.shake(.25); const ring = () => { if (!this.gone && this.st !== 'wait' && !G.busy) G.bolts.push(new Ring(G, this.x, this.z, { r: T.ring, speed: T.ringSpeed })); }; ring(); if (this.half) this.chain.push({ t: .8, f: ring }); }
      else if (m === 'wall') { const n = this.half ? 2 : 1; for (let i = 0; i < n; i++) { const a = Math.round(this.angle / 1.5708) * 1.5708 + i * 1.5708, o = G.area.arenas.wright, far = Math.abs(Math.cos(a)) > .5 ? o.r * 1.5 : o.rz * 1.5, side = Math.abs(Math.cos(a)) > .5, x = side ? o.x - Math.cos(a) * o.r * .75 : Math.max(o.x - o.r * .5, Math.min(o.x + o.r * .5, q.x)), z = side ? Math.max(o.z - o.rz * .4, Math.min(o.z + o.rz * .4, q.z)) : o.z - Math.sin(a) * o.rz * .75, go = () => G.bolts.push(new Wall(G, a, x, z, far, T.wall)); G.sound('gate', { vol: .6, pitch: .8 }); if (i) this.chain.push({ t: 1.1, f: go }); else go(); } G.hint('slideTip'); }
      else if (m === 'door') { for (const a of this.half ? [-2.6, -.55] : [Math.random() < .5 ? -2.6 : -.55]) { const p = this.edge(a, .72); G.bolts.push(new Door(G, p.x, p.z, T.door)); } G.sound('secret', { pitch: .7, vol: .6 }); G.hint('doorTip'); }
      else { G.sound('mirror', { pitch: .8 }); for (let i = 0; i < (this.end3 ? 4 : 6); i++) { const a = Math.random() * 6.28, d = i ? 1.3 + Math.random() * 2.6 : 0, x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; if (!G.area.solid(x, z)) G.bolts.push(new Burst(G, x, z, 1.15 + i * .16, { r: 1.2, glass: true })); } }
    }
    if (this.t > (this.st === 'call' ? 1.1 : .8)) this.idle();
  }
  finish(dt) { super.finish(dt); if (this.gone || this.G.busy) return; for (const c of this.chain) if ((c.t -= dt) <= 0) { c.done = true; c.f(); } this.chain = this.chain.filter(c => !c.done); }
}
export const RIVALS5 = { shade: Shade, prism: Prism, wright: Lampwright };
