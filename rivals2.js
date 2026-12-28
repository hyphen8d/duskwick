// The Choirmaster and his two apprentices. Their numbers are here, next to them, and end up in TUNE. What is said before and after is in singing.js.
import * as THREE from 'three';
import { Foe, TUNE } from './actors.js';
import { Ring } from './foes2.js';
import { Mark, Sprite } from './view.js';
import { CHOIR_SAY } from './words.js';
import { choirmaster, copycat, shush, shushTail } from './art/choir.js';
Object.assign(TUNE, {
  // wind and fast: seconds of warning, fast below half health. dark: how much of a blow gets through outside the light. stunAfter: damage in the light until he reels
  // ease: how much weaker each time the hero loses to them. deaf: seconds until a pipe can stun him again. split: seconds between two splits
  shush: { hp: 78, speed: 3.9, r: .42, wind: .72, fast: .56, rest: 1.1, stop: 1.6, dark: .4, stunAfter: 11, stun: 2.2, ease: .12, easeMax: .4, slam: 1.25, far: 1.7, dmg: 1, gloat: 1.1, circle: 4.2, deaf: 6 },
  copycat: { hp: 96, speed: 2.5, r: .5, wind: .95, fast: .75, rest: 1.2, stop: 2.2, dark: .4, stunAfter: 14, stun: 2.4, ease: .12, easeMax: .4, reach: 3, dmg: 1, split: 11, deaf: 6 },
  choir: { hp: 170, speed: 2.1, r: .7, wind: 1, fast: .78, rest: 1.15, stop: 2.9, dark: .3, stunAfter: 18, stun: 3, ease: .1, easeMax: .4, reach: 3.8, dmg: 2, ring: 8.5, ringSpeed: 5.2, ringDmg: 1, split: 13, below: .6, deaf: 8 },
});
const len = Math.hypot, turn = (a, b) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return d; };
const DARK = ['#8f7fe8', '#5a4bb0', '#c9c2ff'], WARM = ['#ffe7a8', '#ffc25e', '#fff6dc'], PUFF = ['#c9c2ff', '#8f7fe8', '#fff6dc'];

// a long shadow on the floor, drawn as a clear shape: a figure lying away from the light. Only the real one of three has it
const FIGURE = new THREE.ShapeGeometry(new THREE.Shape([[-.34, 0], [.34, 0], [.62, .5], [.42, 1.5], [.3, 2.1], [.4, 2.5], [.24, 3], [0, 3.15], [-.24, 3], [-.4, 2.5], [-.3, 2.1], [-.42, 1.5], [-.62, .5]].map(([x, y]) => new THREE.Vector2(x, y)))).rotateX(Math.PI / 2);
class Shade {
  constructor(scene, k) { this.o = new THREE.Mesh(FIGURE.clone(), new THREE.MeshBasicMaterial({ color: '#07040f', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); this.o.scale.set(k, 1, k); this.o.position.y = .045; this.o.renderOrder = 1; scene.add(this.o); }
  // from: where the light is. The shadow falls to the left or right on the screen, over lit floor, where neither the figure nor a wall hides it
  at(x, z, from, on, dt, A) { const m = this.o.material; m.opacity += ((on ? .82 : 0) - m.opacity) * Math.min(1, dt * 10); this.o.visible = m.opacity > .02; this.o.position.x = x; this.o.position.z = z; if (!from || !this.o.visible) return; const away = x - from.x > z - from.z ? 1 : -1, room = (b) => { let n = 0; for (let d = .5; d < 3.2 * this.o.scale.x; d += .4) { const u = x + Math.sin(b) * d, v = z + Math.cos(b) * d; if (A.solid(u, v)) break; if (!A.solid(u + 1, v + 1) && len(u - from.x, v - from.z) < 3.5) n++; } return n; }; let best = -9, to = 0; for (const side of [away, -away]) for (const down of [.35, 0, .8]) { const b = Math.PI / 4 + side * (Math.PI / 2 - down), v = room(b) - (side === away ? 0 : 1) - down; if (v > best) { best = v; to = b; } } let t = (to - this.o.rotation.y) % 6.2832; if (t > Math.PI) t -= 6.2832; if (t < -Math.PI) t += 6.2832; this.o.rotation.y += t * Math.min(1, dt * 8); }
  dispose() { this.o.removeFromParent(); this.o.geometry.dispose(); this.o.material.dispose(); }
}

export class Rival extends Foe {
  // fake: a copy made by of. It is gone after one blow
  constructor(G, id, sheet, x, z, of) {
    super(G, id, sheet, x, z); this.id = id; this.home = of ? of.home : { x, z }; this.sturdy = true; this.awake = true; this.fake = !!of; this.of = of || this; this.st = of ? 'idle' : 'wait'; this.taken = 0; this.deaf = 0; this.rest = 1; this.ease = Math.min(this.T.easeMax, (G.lost[id] || 0) * this.T.ease); this.hp = this.max = this.T.hp * (1 - this.ease); this.copies = [];
  }
  get half() { return this.of.hp < this.of.max * .5; }
  // the real one and its copies
  get crew() { return [this.of, ...this.of.copies].filter(f => !f.gone); }
  hurt(n, from) {
    const G = this.G, T = this.T; if (this.gone || this.st === 'wait') return false; if (this.fake) { this.pop(); return true; }
    const f = this.st === 'stun' ? 1.4 : this.lit ? 1 : T.dark; this.hp -= n * f; this.flash = f < 1 ? .4 : 1; G.sound(f < 1 ? 'hitShroud' : 'hit'); G.sparks.burst(this.x + (from.x - this.x) * .4, 1.1, this.z + (from.z - this.z) * .4, f < 1 ? 5 : 11, f < 1 ? DARK : WARM, { speed: 3 }); G.ui.boss(Math.max(0, this.hp / this.max)); if (f < 1) G.hint('shroud');
    if (this.hp <= 0) this.die(); else if (this.inLight && this.st !== 'stun') { this.taken += n; if (this.taken >= T.stunAfter) this.stun(T.stun); } return true;
  }
  pop() { if (this.gone) return; this.gone = this.dead = true; this.unmark(); const G = this.G; G.sound('pop'); G.sparks.burst(this.x, 1, this.z, 26, PUFF, { speed: 3.4, up: 2, g: -.6, life: .7 }); this.of.copies = this.of.copies.filter(f => f !== this); }
  popAll() { for (const f of [...this.copies]) f.pop(); }
  // an apprentice only drops to the ground: what happens then is a scene in singing.js
  die() { this.popAll(); if (this.id === 'choir' || this.great || this.id === 'way') { super.die(); return; } this.gone = true; this.unmark(); this.go('stun', 'stun'); this.G.died(this); }
  stun(s) { if (this.fake) { this.pop(); return; } if (this.gone || this.st === 'stun' || this.st === 'wait') return; const G = this.G, h = G.hero; this.taken = 0; this.unmark(); this.go('stun', 'stun'); this.stunFor = s; G.sound('stun'); G.view.shake(.25); if (h.hp < h.max) G.drop(this.x + (h.x - this.x) * .5, this.z + (h.z - this.z) * .5); }
  // the shield and a flare pop a copy. The real one only feels them while he is calling
  bashed() { if (this.fake) this.pop(); else if (this.st === 'call') this.stun(1.6); else this.G.sound('hitShroud'); }
  // the ring of a stone pipe
  rung() { if (this.fake) { this.pop(); return; } if (this.deaf > 0 || this.gone || this.st === 'wait') return; this.deaf = this.T.deaf; this.stun(this.T.stun); return true; }
  idle(k = 1) { this.go('idle', 'idle'); this.rest = (this.T.rest + Math.random() * .6) * k; }
  get winding() { return this.st.endsWith('_w'); }
  // one blow at a time from the whole crew
  turn() { return !this.crew.some(f => f !== this && f.st !== 'idle' && f.st !== 'stun'); }
  begin(m, x, z, mark) { this.look(x, z); this.go(m + '_w', m + '_w'); this.G.sound('wind', { pitch: .6 }); this.mark = mark; }
  // where the light on the floor comes from, for the shadow
  light() { const G = this.G, at = (o) => len(o.x - this.x, o.z - this.z), all = [G.lantern, G.glare, G.flame, ...(G.area.lamps || []).filter(l => l.on), ...(G.area.fires || [])].filter(Boolean); return all.sort((a, b) => at(a) - at(b))[0]; }
  // a free spot in the arena, near the wished one
  spot(x, z) { const A = this.G.area, o = { ...this.home, r: this.r }; A.move(o, x - o.x, z - o.z); for (let i = 0; i < 6 && (A.solid(o.x + 1.4, o.z + 1.4) || A.solid(o.x + .8, o.z + .8)); i++) A.move(o, -.3, -.3); /* not behind the rock in front */ return o; }
  // three figures appear behind and beside the hero, where all can be seen. Nobody can tell which one is real until light falls on them
  split(Kind, far) {
    const G = this.G, h = G.hero; this.popAll(); G.sound('pop', { pitch: .7 }); const a0 = -.75 * Math.PI, who = [this, new Kind(G, this.x, this.z, this), new Kind(G, this.x, this.z, this)]; this.copies = who.slice(1); G.foes.push(...this.copies);
    who.sort(() => Math.random() - .5).forEach((f, i) => { G.sparks.burst(f.x, 1, f.z, 12, PUFF, { speed: 3, up: 2, g: -.6, life: .6 }); const p = f.spot(h.x + Math.cos(a0 + (i - 1) * 1.75) * far, h.z + Math.sin(a0 + (i - 1) * 1.75) * far); f.x = p.x; f.z = p.z; f.kx = f.kz = 0; f.go('idle', 'idle'); f.rest = .7 + i * .7; G.sparks.burst(f.x, 1, f.z, 18, PUFF, { speed: 2.4, up: 2, g: -.6, life: .8 }); });
  }
  update(dt) {
    this.t += dt; this.shade(dt); if (this.gone && this.fake) return; this.s.u.uShroud.value *= .8; const G = this.G, h = this.toHero(); this.deaf -= dt; this.look2?.(dt, h);
    if (this.gone || this.st === 'wait' || G.busy) { if (!this.gone) this.s.play(this.st === 'stun' ? 'stun' : 'idle'); this.finish(dt); return; }
    if (this.st === 'stun') { if (this.t > this.stunFor) this.idle(.3); }
    else if (this.st === 'idle') { this.rest -= dt; this.think(dt, h); }
    else if (this.winding) { const W = (this.half ? this.T.fast : this.T.wind) * (1 + this.ease * .5); this.s.t = Math.min(.66, this.t / W * .66); if (this.mark) this.mark.fill = Math.min(1, this.t / W); if (this.t > W) { this.unmark(); const m = this.st.slice(0, -2); this.go(m, m); } }
    else this.act(dt, h); this.finish(dt);
  }
  finish(dt) { this.end(dt); }
  sweep(h) { const T = this.T, s = this.G.view.scene; this.begin('sweep', h.x, h.z); this.mark = new Mark(s, { r: T.reach, arc: 1.3 }).at(this.x, this.z, this.angle); }
  swung(h) { if (!this.did && this.t > .1) { this.did = true; this.G.sound('bossSweep'); if (h.l < this.T.reach + .2 && Math.abs(turn(this.angle, Math.atan2(h.z, h.x))) < 1.35) this.G.hero.hurt(this.fake ? 1 : this.T.dmg, this.x, this.z); } if (this.t > .55) this.idle(this.fake ? 1.5 : 1); }
}

// small, wrapped in scarves, and unseen outside the light, but for the loose end of one scarf
export class Shush extends Rival {
  constructor(G, x, z) { super(G, 'shush', shush, x, z); this.tail = new Sprite(shushTail, { shadow: false, glow: 1.5 }); G.view.scene.add(this.tail.obj); this.seen = 0; this.way = 1; }
  look2(dt) { const on = this.lit || this.st === 'wait' || this.st === 'stun' || this.gone || this.G.busy && this.G.fightOn !== 'shush'; this.seen += ((on ? 1 : 0) - this.seen) * Math.min(1, dt * 7); this.s.u.uFade.value = this.seen; }
  finish(dt) { this.end(dt); this.s.obj.castShadow &&= this.seen > .5; this.blob.o.visible &&= this.seen > .3; const T = this.tail; T.obj.visible = this.s.obj.visible && this.seen < .9 && !this.gone; T.dir = this.s.dir; T.flip = this.s.flip; T.play(this.s.name); T.t = this.s.t; T.show(); T.at(this.x, this.z, 0); if (!this.G.busy && this.seen < .4 && Math.random() < dt * 5) this.G.sparks.add({ x: this.x, y: .5, z: this.z, vy: .5, life: .6, color: '#e8a0c8', size: 1, bright: 1.2 }); }
  remove() { super.remove(); this.tail.dispose(); }
  think(dt, h) {
    const T = this.T, v = T.speed * (this.half ? 1.12 : 1); if (Math.random() < dt * .5) this.way *= -1;
    if (this.rest > 0) { const k = (h.l - T.circle) * .8; this.walk(dt, h.x / h.l * k - h.z / h.l * this.way, h.z / h.l * k + h.x / h.l * this.way, v * .75); this.s.face(h.x, h.z); return; }
    if (h.l > T.far + .5) { this.chase(dt, v * 1.25); return; } const d = Math.min(T.far, h.l); this.begin('slam', h.x, h.z); this.hitAt = { x: this.x + Math.cos(this.angle) * d, z: this.z + Math.sin(this.angle) * d }; this.mark = new Mark(this.G.view.scene, { r: T.slam }).at(this.hitAt.x, this.hitAt.z);
  }
  act(dt, h) {
    const G = this.G, T = this.T, p = this.hitAt; if (this.st === 'gloat') { if (this.t > T.gloat) this.vanish(); return; }
    if (!this.did && this.t > .08) { this.did = true; G.sound('bossSlam', { vol: .6, pitch: 1.6 }); G.view.shake(.16); G.sparks.burst(p.x, .1, p.z, 12, ['#b3adb4', '#e8a0c8', '#c6c1c5'], { speed: 3, up: 3, life: .6, bright: .9 }); this.got = len(G.hero.x - p.x, G.hero.z - p.z) < T.slam + .2 && G.hero.hurt(T.dmg, p.x, p.z); }
    if (this.t > .7) { if (this.got) { this.go('gloat', 'gloat'); G.sound('talk', { pitch: 1.9, vol: 1.4 }); } else this.vanish(); }
  }
  // below half health she slips to the other side of the hero, if no light holds her
  vanish() { const G = this.G, h = G.hero; if (this.half && !this.lit && Math.random() < .6) { const l = len(h.x - this.x, h.z - this.z) || 1, p = this.spot(h.x + (h.x - this.x) / l * 3.8, h.z + (h.z - this.z) / l * 3.8); G.sparks.burst(this.x, .8, this.z, 10, PUFF, { speed: 2, up: 2, life: .5 }); this.x = p.x; this.z = p.z; } this.idle(); }
}

// a mirror for a face. Splits into three, and only the real one has a shadow
class Many extends Rival {
  constructor(G, id, sheet, x, z, of, k) { super(G, id, sheet, x, z, of); this.shadow = new Shade(G.view.scene, k); this.splitIn = .6; }
  finish(dt) { this.end(dt); const many = this.of.copies.length > 0; if (many) { this.s.obj.castShadow = false; this.blob.o.visible = false; } this.shadow.at(this.x, this.z, this.light(), many && !this.fake && this.lit && !this.gone && this.s.obj.visible, dt, this.G.area); }
  remove() { super.remove(); this.shadow.dispose(); }
}
export class Copycat extends Many {
  constructor(G, x, z, of) { super(G, 'copycat', copycat, x, z, of, 1); }
  think(dt, h) {
    const T = this.T, G = this.G; if (!this.fake) { this.splitIn -= dt * (this.copies.length ? .6 : 1.4); if (this.splitIn < 0 && this.turn()) { this.splitIn = T.split; this.go('call', 'call'); G.sound('wind', { pitch: 1.6 }); return; } }
    if (this.rest <= 0 && h.l < T.reach - .1 && this.turn()) { this.sweep(h); return; } if (h.l > (this.rest > .5 ? T.stop + 1.2 : T.stop)) this.chase(dt, T.speed * (this.half ? 1.2 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  act(dt, h) { if (this.st === 'sweep') this.swung(h); else if (this.st === 'call' && this.t > .9) this.split(Copycat, 2.9); }
}

// the Dimkeeper of the forest. A wide sweep, a ring over the floor, and below half health a choir of three
export class Choirmaster extends Many {
  constructor(G, x, z, of) { super(G, 'choir', choirmaster, x, z, of, 1.25); this.rings = []; }
  shout(n) { const G = this.G; G.ui.count(CHOIR_SAY[n], this); G.sound('talk', { pitch: .45, vol: 1.6 }); this.quietIn = 1.1; }
  rung() { const got = super.rung(); if (got) { this.popAll(); this.shout('pipe'); } return got; }
  look2(dt) { if (this.quietIn > 0 && (this.quietIn -= dt) <= 0) this.G.ui.count(null); }
  finish(dt) { super.finish(dt); if (!this.G.busy) for (const r of this.rings) if ((r.t -= dt) <= 0 && !r.out) { r.out = true; this.ring(); } this.rings = this.rings.filter(r => !r.out); }
  remove() { super.remove(); if (!this.fake) this.G.ui.count(null); }
  ring() { const T = this.T, G = this.G; G.sound('drum', { pitch: .7 }); G.sound('bossSlam', { vol: .5, pitch: .8 }); G.view.shake(.25); G.bolts.push(new Ring(G, this.x, this.z, { r: T.ring, speed: T.ringSpeed, dmg: T.ringDmg })); G.hint('ring'); }
  think(dt, h) {
    const T = this.T; if (!this.fake && this.of.hp < this.max * T.below) { this.splitIn -= dt * (this.copies.length ? .5 : 1); if (this.splitIn < 0 && this.turn()) { this.splitIn = T.split; this.go('call', 'call'); this.shout('split'); return; } }
    if (this.rest <= 0 && this.turn()) { const m = h.l < T.reach - .2 && (this.fake || this.last !== 'sweep' || Math.random() < .5) ? 'sweep' : this.fake ? '' : h.l < T.ring - 1 ? 'ring' : ''; if (m) { this.last = m; if (m === 'sweep') this.sweep(h); else { this.begin('ring', h.x, h.z, new Mark(this.G.view.scene, { r: 1.5 }).at(this.x, this.z)); this.shout('ring'); } return; } }
    if (h.l > (this.rest > .5 ? T.stop + 1 : T.stop)) this.chase(dt, T.speed * (this.half ? 1.2 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  act(dt, h) {
    if (this.st === 'sweep') this.swung(h); else if (this.st === 'ring') { if (!this.did && this.t > .08) { this.did = true; this.ring(); if (this.half) this.rings.push({ t: .75 }); } if (this.t > .8) this.idle(1.1); }
    else if (this.st === 'call' && this.t > 1) this.split(Choirmaster, 3.4);
  }
}
export const RIVALS2 = { shush: Shush, copycat: Copycat, choir: Choirmaster };
