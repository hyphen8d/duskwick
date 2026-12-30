// The Waymaster and her two apprentices. Their numbers are here, next to them, and end up in TUNE. What is said before and after is in echoing.js.
import { TUNE } from './actors.js';
import { Build } from './geo.js';
import { Lane } from './foes3.js';
import { Rival } from './rivals2.js';
import { Mark } from './view.js';
import * as THREE from 'three';
import { deadend, waymaster, wrongway } from './art/moor.js';
import { WAY_SAY } from './words.js';
Object.assign(TUNE, {
  // wind and fast: seconds of warning, fast below half health. dark, stunAfter, stun, ease: as for the Choirmaster's people in rivals2.js
  // wrong: every: seconds between two runs. gone: seconds out of sight. dash: how fast he comes back in. steps: how near he has to be to see the footprints without a lantern there. dazzle: seconds he is stunned when he runs into the light
  wrong: { hp: 96, speed: 3.6, r: .45, wind: .7, fast: .55, rest: .8, stop: 1.8, dark: .4, stunAfter: 13, stun: 2.2, ease: .12, easeMax: .4, reach: 2.8, dmg: 1, every: 7, gone: 1.9, dash: 10, far: 8, steps: 3.4, dazzle: 3 },
  // dead: box: seconds the walls stay up. every: seconds between two boxes. charge: how fast she runs, hit: seconds she is stunned when she meets a wall
  dead: { hp: 122, speed: 2.1, r: .7, wind: .95, fast: .76, rest: .95, stop: 2.4, dark: .4, stunAfter: 18, stun: 2.4, ease: .12, easeMax: .4, reach: 3, dmg: 1, box: 5, every: 8, charge: 10.5, far: 14, hit: 3.4, bump: 2 },
  // way: calm: seconds she waits after sending a wall. slab: how long a sliding wall is, slide: how fast, slabDmg: what it does. wall: seconds of warning before one. broken: seconds she is stunned when a wall breaks on the light. below: share of health from which she walks through walls, step: seconds between two of those
  way: { hp: 230, speed: 2.5, r: .7, wind: .92, fast: .72, rest: .85, stop: 2.8, dark: .3, stunAfter: 26, stun: 2.6, calm: .6, ease: .1, easeMax: .4, reach: 3.8, dmg: 2, slab: 5, slide: 6.2, slabDmg: 1, wall: 1.4, broken: 3, below: .6, step: 7, gone: 1.1 },
});
const len = Math.hypot, turn = (a, b) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return d; };
const DUST = ['#8a8598', '#5b5768', '#b0aabb'], GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], SHUT = [1.15, 1.1, 1.2];
export const block = (G, w, h, d) => { const b = new Build(), g = new THREE.Group(); b.whole(() => { b.box('cobble', 0, 0, 0, w, h, d, { tint: SHUT }); b.box('stone', 0, h, 0, w + .1, .18, d + .12, { tint: [1.3, 1.25, 1.3] }); b.box('stone', 0, h * .3, 0, w + .02, .14, d + .06, { tint: [1.3, 1.25, 1.3] }); }); b.mesh(g); G.view.scene.add(g); return g; };
const unblock = (g) => { g.traverse(o => o.geometry?.dispose()); g.removeFromParent(); };

// ---- he runs out through one doorway and in again through another. In the light his footprints show which
const STEPS = 7;
export class Wrongway extends Rival {
  constructor(G, x, z) { super(G, 'wrong', wrongway, x, z); this.runIn = 4; this.prints = null; }
  get doors() { return this.G.area.arenas.wrong.doors; }
  remove() { super.remove(); this.wipe(); }
  wipe() { if (this.prints) { this.prints.forEach(m => { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }); this.prints = null; } }
  // footprints that come out of a doorway, towards the middle
  step(D) { this.wipe(); const a = this.G.area.arenas.wrong, t = Math.atan2(a.z - D.z, a.x - D.x); this.prints = Array.from({ length: STEPS }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.42, .2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd070').multiplyScalar(1.8), transparent: true, opacity: 0, depthWrite: false })), s = i % 2 ? .2 : -.2; m.position.set(D.x + Math.cos(t) * (.3 + i * .42) - Math.sin(t) * s, .06, D.z + Math.sin(t) * (.3 + i * .42) + Math.cos(t) * s); m.rotation.y = -t; m.renderOrder = 2; this.G.view.scene.add(m); return m; }); }
  think(dt, h) {
    const T = this.T; this.runIn -= dt; if (this.runIn < 0) { this.out = [...this.doors].sort((a, b) => len(a.x - this.x, a.z - this.z) - len(b.x - this.x, b.z - this.z))[0]; this.go('flee', 'gloat'); this.G.sound('talk', { pitch: 1.5, vol: 1.3 }); return; }
    if (this.rest <= 0 && h.l < T.reach - .2) { this.sweep(h); return; } if (h.l > T.stop) this.chase(dt, T.speed * (this.half ? 1.15 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  act(dt, h) {
    const T = this.T, G = this.G; if (this.st === 'sweep') { this.swung(h); return; }
    if (this.st === 'flee') { // to the doorway, and through it
      if (this.t < .5) return; const x = this.out.x - this.x, z = this.out.z - this.z, d = len(x, z); this.look(x, z); this.s.play('walk'); G.area.move(this, x / (d || 1) * T.speed * 1.9 * dt, z / (d || 1) * T.speed * 1.9 * dt); if (d > .7 && this.t < 3) return;
      this.hidden = true; G.sound('creak'); G.sparks.burst(this.x, .7, this.z, 14, DUST, { speed: 2, up: 2, life: .5 }); const others = this.doors.filter(o => o !== this.out); this.next = others[Math.floor(Math.random() * others.length)]; this.x = this.next.x; this.z = this.next.z; this.step(this.next); this.go('gone', 'idle'); return; }
    if (this.st === 'gone') { const lit = G.litAt(this.next.x, this.next.z), near = len(G.hero.x - this.next.x, G.hero.z - this.next.z) < T.steps; this.prints?.forEach((m, i) => { m.material.opacity += ((lit || near ? (this.t * 5 > i ? 1 : 0) : 0) - m.material.opacity) * Math.min(1, dt * 9); }); if (lit) G.hint('wrongLit');
      if (this.t > T.gone * (this.half ? .8 : 1) && !this.mark) { this.look(h.x, h.z); this.mark = new Lane(G.view.scene, T.far, 1.2).at(this.x, this.z, this.angle); G.sound('wind', { pitch: 1.3 }); this.t0 = this.t; } if (this.mark) { const k = (this.t - this.t0) / .7; this.mark.fill = Math.min(1, k); if (k >= 1) { this.unmark(); this.hidden = false; this.wipe(); this.go('dash', 'walk'); G.sound('swoop'); this.runIn = T.every; if (G.litAt(this.x, this.z)) { this.stun(T.dazzle); G.sparks.burst(this.x, 1.2, this.z, 26, GOLD, { speed: 3.4, up: 2, life: .8 }); } } } return; }
    if (this.st === 'dash') { const hit = G.area.move(this, Math.cos(this.angle) * T.dash * dt, Math.sin(this.angle) * T.dash * dt); if (!this.did && h.l < .95) { this.did = true; G.hero.hurt(T.dmg, this.x, this.z); } if (this.t > T.far / T.dash || hit && this.t > .3) this.idle(.6); }
  }
  hurt(n, from) { return this.hidden ? false : super.hurt(n, from); }
  burn(n, c) { if (!this.hidden) super.burn(n, c); } // the burning line of a jump is no way round it
  stun(s) { if (this.hidden) return; super.stun(s); }
}

// ---- a wall that comes out of the floor and stays a while. Light doesn't hold it, but her head breaks it
class Box {
  constructor(G, cells) { this.G = G; this.cells = cells.filter(([x, z]) => !G.area.solid(x, z)); this.y = -2.2; this.t = 0; const xs = cells.map(c => c[0]), zs = cells.map(c => c[1]), x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, z0 = Math.min(...zs), z1 = Math.max(...zs) + 1; this.x = (x0 + x1) / 2; this.z = (z0 + z1) / 2; const g = block(G, x1 - x0 - .06, 1.7, z1 - z0 - .06); g.position.set(this.x, this.y, this.z); this.s = { obj: g }; this.solid = false; }
  near(x, z, r) { return this.solid && this.cells.some(([i, j]) => Math.abs(x - i - .5) < .5 + r && Math.abs(z - j - .5) < .5 + r); }
  set(v) { this.solid = v; for (const [x, z] of this.cells) this.G.area.set(x, z, v ? 1 : 0); }
  update(dt) { this.t += dt; const G = this.G, T = TUNE.dead; if (!this.down && !this.solid && this.t > .12) { const who = [G.hero, ...G.foes.filter(f => !f.gone)]; this.cells = this.cells.filter(([i, j]) => !who.some(o => Math.abs(o.x - i - .5) < .55 + o.r && Math.abs(o.z - j - .5) < .55 + o.r)); if (this.cells.length) this.set(true); else this.down = true; } if (this.t > T.box) this.fall(); this.y += ((this.down ? -2.2 : 0) - this.y) * Math.min(1, dt * 12); this.s.obj.position.y = this.y; if (this.down && this.y < -2) { this.dead = true; this.remove(); } }
  fall() { if (this.down) return; this.down = true; if (this.solid) this.set(false); }
  smash() { this.fall(); this.y = -2.1; this.G.sound('wallBreak'); this.G.sparks.burst(this.x, .8, this.z, 34, DUST, { speed: 4, up: 3.4, life: .8, size: 3, bright: .9 }); }
  remove() { if (this.solid) this.set(false); unblock(this.s.obj); }
}
export class DeadEnd extends Rival {
  constructor(G, x, z) { super(G, 'dead', deadend, x, z); this.boxIn = 2; this.boxes = []; }
  think(dt, h) {
    const T = this.T; this.boxIn -= dt; if (this.boxIn < 0 && h.l > 2.2 && h.l < 9 && this.G.area.sees(this, this.G.hero)) { this.begin('raise', h.x, h.z); this.plan(); return; }
    if (this.rest <= 0 && h.l < T.reach - .2) { this.sweep(h); return; } if (h.l > T.stop) this.chase(dt, T.speed * (this.half ? 1.25 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  // three walls round him. The side that looks to her stays open
  plan() {
    const G = this.G, H = G.hero, x = Math.floor(H.x), z = Math.floor(H.z), dx = this.x - H.x, dz = this.z - H.z, side = Math.abs(dx) > Math.abs(dz), s = side ? Math.sign(dx) || 1 : Math.sign(dz) || 1, P = (u, v) => (side ? [x + u * s, z + v] : [x + v, z + u * s]); this.cage = [[-2, -1, 0, 1, 2].map(v => P(-3, v)), [-2, -1, 0, 1].map(u => P(u, 3)), [-2, -1, 0, 1].map(u => P(u, -3))]; this.marks = this.cage.map(c => { const xs = c.map(o => o[0]), zs = c.map(o => o[1]), a = Math.min(...xs), b = Math.max(...xs) + 1, e = Math.min(...zs), f = Math.max(...zs) + 1, w = b - a > f - e; return w ? new Lane(G.view.scene, b - a, 1, '#c9a0ff').at(a, e + .5, 0) : new Lane(G.view.scene, f - e, 1, '#c9a0ff').at(a + .5, e, Math.PI / 2); }); G.sound('rumble', { vol: .6 });
  }
  unmark() { super.unmark(); for (const m of this.marks || []) m.dispose(); this.marks = null; }
  update(dt) { super.update(dt); if (this.marks && this.st === 'raise_w') for (const m of this.marks) m.fill = Math.min(1, this.t / this.T.wind); }
  act(dt, h) {
    const T = this.T, G = this.G; if (this.st === 'sweep') { this.swung(h); return; }
    if (this.st === 'raise') { if (!this.did && this.t > .1) { this.did = true; G.sound('wallMove'); G.view.shake(.3); this.boxes = this.cage.map(c => new Box(G, c)); G.bolts.push(...this.boxes); } if (this.t > .45) { this.begin('charge', h.x, h.z, new Lane(G.view.scene, Math.min(T.far, h.l + 5), 1.5).at(this.x, this.z, Math.atan2(h.z, h.x))); G.hint('dead'); } return; }
    if (this.st === 'charge') {
      const x = this.x, z = this.z, cx = Math.cos(this.angle), cz = Math.sin(this.angle), v = T.charge * dt; G.area.move(this, cx * v, cz * v); const gone = (this.x - x) * cx + (this.z - z) * cz; if (!this.did && h.l < this.r + .5 && G.hero.hurt(T.bump, this.x, this.z)) this.did = true; if (Math.random() < dt * 30) G.sparks.add({ x: this.x, y: .1, z: this.z, vy: 1.5, vx: -cx * 2, vz: -cz * 2, life: .5, color: DUST[0], size: 3, bright: .9 });
      if (gone < v * .4 && this.t > .12) { const w = this.boxes.find(b => b.near(this.x + cx * .5, this.z + cz * .5, this.r + .25)); for (const b of this.boxes) if (b === w) b.smash(); else b.fall(); this.boxIn = T.every; G.sound('bossSlam'); G.view.shake(.5); this.stun(T.hit); return; } if (this.t > T.far / T.charge) { for (const b of this.boxes) b.fall(); this.boxIn = T.every; this.idle(); }
    }
  }
  remove() { this.unmark(); super.remove(); }
}

// ---- a whole wall that slides across the hall. The planted light breaks it. It never pins anybody down: it passes over him, and that hurts once
export class Slab {
  // from x, z along angle a, for far steps
  constructor(G, x, z, a, far, of) { Object.assign(this, { G, x, z, a, far, of, gone: 0, y: -2.3, t: 0 }); const g = block(G, .9, 1.9, of.T.slab); g.rotation.y = -a; this.s = { obj: g }; this.place(); }
  place() { this.s.obj.position.set(this.x, this.y, this.z); }
  // how far along and how far to the side of the wall something is
  off(o) { const x = o.x - this.x, z = o.z - this.z, c = Math.cos(this.a), s = Math.sin(this.a); return [x * c + z * s, -x * s + z * c]; }
  update(dt) {
    const G = this.G, T = this.of.T; this.t += dt; if (G.busy) return; if (this.sink || this.of.gone) { this.y -= dt * 7; this.place(); if (this.y < -2.2) { this.dead = true; this.remove(); } return; }
    if (this.y < 0) { this.y = Math.min(0, this.y + dt * 9); this.place(); return; } const v = T.slide * dt; this.x += Math.cos(this.a) * v; this.z += Math.sin(this.a) * v; this.gone += v; this.place(); if (Math.random() < dt * 40) { const u = (Math.random() - .5) * T.slab; G.sparks.add({ x: this.x - Math.sin(this.a) * u, y: .1, z: this.z + Math.cos(this.a) * u, vy: 1.4, life: .5, color: DUST[Math.floor(Math.random() * 3)], size: 3, bright: 1 }); }
    const L = G.lantern; if (L) { const [u, w] = this.off(L); if (u > -.4 && u < 1.1 && Math.abs(w) < T.slab / 2 + .4) { this.smash(); return; } }
    if (!this.hit) { const [u, w] = this.off(G.hero); if (Math.abs(u) < .45 + G.hero.r && Math.abs(w) < T.slab / 2 + G.hero.r * .6 && G.hero.hurt(T.slabDmg, this.x - Math.cos(this.a), this.z - Math.sin(this.a))) this.hit = true; } if (this.gone > this.far) this.sink = true;
  }
  smash() { const G = this.G; G.sound('wallBreak'); G.view.shake(.45); G.stop(.08); for (let i = -2; i <= 2; i++) G.sparks.burst(this.x - Math.sin(this.a) * i, 1, this.z + Math.cos(this.a) * i, 16, [...DUST, ...GOLD], { speed: 4.6, up: 3.4, life: .9, size: 3, bright: 1.2 }); this.dead = true; this.remove(); this.of.broke(); }
  remove() { if (this.off_) return; this.off_ = true; unblock(this.s.obj); }
}
export class Waymaster extends Rival {
  constructor(G, x, z) { super(G, 'way', waymaster, x, z); this.stepIn = 1; this.lanes = null; }
  shout(n) { const G = this.G; G.ui.count(WAY_SAY[n], this); G.sound('talk', { pitch: .6, vol: 1.5 }); this.quietIn = 1.2; }
  look2(dt) { if (this.quietIn > 0 && (this.quietIn -= dt) <= 0) this.G.ui.count(null); }
  remove() { this.unmark(); super.remove(); this.G.ui.count(null); }
  unmark() { super.unmark(); for (const l of this.lanes || []) l.mark.dispose(); this.lanes = null; }
  hurt(n, from) { return this.hidden ? false : super.hurt(n, from); }
  burn(n, c) { if (!this.hidden) super.burn(n, c); } // the burning line of a jump is no way round it
  bashed() { if (!this.hidden) super.bashed(); }
  broke() { if (this.hidden || this.gone) return; this.shout('broke'); if (this.st === 'stun') { this.stunFor = Math.max(this.stunFor, this.t + 1.5); return; } this.stun(this.T.broken); }
  // where a wall sets out so that it comes past him: from the edge of the hall, along one of the four ways
  lane(n) { const A = this.G.area, a = A.arenas.way, H = this.G.hero, way = (n + Math.floor(Math.random() * 2) * 2) % 4 * Math.PI / 2, c = Math.round(Math.cos(way)), s = Math.round(Math.sin(way)), aim = (n > 1 ? (Math.random() - .5) * 5 : 0), o = { x: H.x - s * aim, z: H.z + c * aim }, end = (k) => { let d = 0; while (d < 24 && !A.solid(o.x + c * k * (d + .5), o.z + s * k * (d + .5))) d += .5; return d; }, back = end(-1), on = end(1); return { x: o.x - c * back, z: o.z - s * back, a: way, far: back + on - .4 }; }
  point() { const G = this.G, T = this.T, n = this.half ? 2 : 1, first = Math.floor(Math.random() * 2); this.begin('point', G.hero.x - this.x, G.hero.z - this.z); this.shout('point'); this.lanes = Array.from({ length: n }, (_, i) => { const l = this.lane(first + i); l.mark = new Lane(G.view.scene, l.far, T.slab).at(l.x, l.z, l.a); return l; }); this.sent = this.lanes; G.sound('rumble', { vol: .7 }); G.hint('way'); }
  think(dt, h) {
    const T = this.T; if (this.half) { this.stepIn -= dt; if (this.stepIn < 0) { this.go('step', 'step'); this.shout('step'); this.G.sound('wallMove', { pitch: 1.3 }); return; } }
    if (this.rest <= 0) { if (h.l < T.reach - .2 && (this.last !== 'sweep' || Math.random() < .35)) { this.last = 'sweep'; this.sweep(h); return; } if (this.last !== 'point' || h.l > T.reach) { this.last = 'point'; this.point(); return; } this.last = ''; }
    if (h.l > (this.rest > .5 ? T.stop + 1 : T.stop)) this.chase(dt, T.speed * (this.half ? 1.15 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  update(dt) { // a wall gives more warning than a blow does
    if (this.st === 'point_w' && this.lanes) { const W = this.T.wall * (this.half ? .85 : 1) * (1 + this.ease), k = Math.min(1, this.t / W); for (const l of this.lanes) l.mark.fill = k; if (k < 1) { const w = this.half ? this.T.fast : this.T.wind, t = this.t; this.t = Math.min(this.t, w * .9); super.update(dt); if (this.st === 'point_w') this.t = t + dt; return; } } super.update(dt);
  }
  act(dt, h) {
    const T = this.T, G = this.G; if (this.st === 'sweep') { this.swung(h); return; }
    if (this.st === 'point') { if (!this.did) { this.did = true; } if (this.t > .5) this.idle(T.calm); return; }
    if (this.st === 'step') { if (this.t > .55 && !this.hidden) { this.hidden = true; G.sparks.burst(this.x, 1.4, this.z, 26, DUST, { speed: 2.4, up: 2, life: .7, size: 3 }); const a = G.area.arenas.way, b = Math.atan2(this.z - a.z, this.x - a.x) + Math.PI + (Math.random() - .5), p = this.spot(a.x + Math.cos(b) * a.r * .72, a.z + Math.sin(b) * a.rz * .62); this.x = p.x; this.z = p.z; this.mark = new Mark(G.view.scene, { r: 1.5 }).at(p.x, p.z); }
      if (this.hidden) { if (this.mark) this.mark.fill = Math.min(1, (this.t - .55) / T.gone); if (this.t > .55 + T.gone) { this.hidden = false; this.unmark(); this.stepIn = T.step; G.sound('wallMove'); G.view.shake(.25); G.sparks.burst(this.x, 1.4, this.z, 30, DUST, { speed: 3, up: 2.4, life: .7, size: 3 }); if (h.l < 1.7) G.hero.hurt(1, this.x, this.z); this.idle(.35); } } }
  }
  // the walls set out as the staff comes down
  go(st, anim) { if (st === 'point' && this.sent) { const G = this.G; for (const l of this.sent) G.bolts.push(new Slab(G, l.x, l.z, l.a, l.far, this)); G.sound('wallMove'); G.view.shake(.2); this.sent = null; } super.go(st, anim); }
}
export const RIVALS3 = { wrong: Wrongway, dead: DeadEnd, way: Waymaster };
