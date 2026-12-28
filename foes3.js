// The creatures of the open hills: the Mislaid, the Bootmarch and the Kitetail. Their numbers are here, next to them, and end up in TUNE.
import * as THREE from 'three';
import { Foe, TUNE } from './actors.js';
import { boots1, boots2, boots3, kitetail, mislaid } from './art/moor.js';
Object.assign(TUNE, {
  mislaid: { hp: 10, speed: 3.5, r: .4, dmg: 1, near: 1.7, rest: 1, wind: .4, reach: 1.9, look: .3 }, // look: how far round he has to turn to catch it. Smaller is wider
  march: { hp: 5, speed: 2.2, r: .3, dmg: 1, near: 5, rest: 1.5, wind: .8, charge: 5.4, far: 7.5, pairs: 4, gap: .85, trip: 2.4 }, // charge: how fast they march at him, far: how far. trip: seconds on the floor after a bash
  kite: { hp: 8, speed: 2.7, r: .4, dmg: 1, near: 6, rest: 1.6, wind: .75, swoop: 11, far: 6.4, stuck: 1.9, high: 1.5 }, // stuck: seconds in the ground after a swoop
});
const len = Math.hypot, turn = (a, b) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return d; };

// a strip on the floor that shows where something will come along in a straight line. fill runs 0 to 1. It starts at x, z
const PLANE = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(.5, 0, 0);
export class Lane {
  constructor(scene, long, wide, color = '#ff5a6a') { this.long = long; const m = (a) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: a, depthWrite: false }); this.o = new THREE.Group(); this.back = new THREE.Mesh(PLANE, m(.22)); this.front = new THREE.Mesh(PLANE, m(.42)); this.o.add(this.back, this.front); this.back.scale.set(long, 1, wide); this.front.scale.set(.01, 1, wide); this.front.position.y = .01; for (const s of [-1, 1]) { const e = new THREE.Mesh(PLANE, m(.9)); e.scale.set(long, 1, .09); e.position.z = s * (wide / 2 - .045); e.position.y = .02; this.o.add(e); } this.o.position.y = .05; for (const c of this.o.children) c.renderOrder = 2; scene.add(this.o); }
  at(x, z, angle = 0) { this.o.position.x = x; this.o.position.z = z; this.o.rotation.y = -angle; return this; }
  get fill() { return this.full || 0; } set fill(v) { this.full = v; this.front.scale.x = Math.max(.01, this.long * v); }
  set alpha(v) { this.o.visible = v > .02; }
  dispose() { this.o.removeFromParent(); for (const c of this.o.children) c.material.dispose(); }
}

// a crooked signpost. It only moves while nobody looks at it
export class Mislaid extends Foe {
  constructor(G, x, z) { super(G, 'mislaid', mislaid, x, z); }
  // does he look this way?
  get caught() { const h = this.G.hero; return Math.cos(turn(h.angle, Math.atan2(this.z - h.z, this.x - h.x))) > this.T.look && this.G.area.sees(this, h); }
  wake() { if (!this.awake) { super.wake(); this.G.zone?.first?.('mislaid'); } }
  think(dt, h) {
    const seen = this.caught; if (seen !== this.was) { this.was = seen; if (!seen && h.l < 9) this.G.sound('creak', { vol: .5 }); }
    if (seen) { this.s.play('still'); return; } if (h.l < this.T.near && this.rest <= 0) { this.look(h.x, h.z); this.go('wind', 'wind'); this.G.sound('wind', { pitch: .8 }); return; } if (h.l > 1.1) this.chase(dt, this.T.speed); else this.s.play('idle');
  }
  windup(dt, h) { if (this.caught && this.t < this.T.wind * .7) { this.go('idle', 'still'); this.rest = .5; return; } if (this.t > this.T.wind) { this.look(h.x, h.z); this.go('atk', 'atk'); this.G.sound('swing', { pitch: .8 }); } }
  act(dt, h) { if (!this.did && this.t > .1) { this.did = true; if (h.l < this.T.reach) this.G.hero.hurt(this.T.dmg, this.x, this.z); } if (this.t > .5) { this.go('idle', 'idle'); this.rest = this.T.rest * (.8 + Math.random() * .6); } }
}

// lost boots in single file. The front pair leads, and each of the others steps where the one before it stepped
export class Boots extends Foe {
  constructor(G, x, z, front) {
    super(G, 'march', [boots1, boots2, boots3][Math.floor(Math.random() * 3)], x, z); this.front = front || null; this.trail = []; this.s.t = Math.random();
    if (!front) { let last = this; for (let i = 1; i < this.T.pairs; i++) { const b = new Boots(G, x + (Math.random() - .5) * .6, z - i * .5, last); b.small = true; G.area.move(b, .01, .01); G.foes.push(b); last = b; b.line = this; } }
  }
  get lead() { let f = this.front; while (f?.gone) f = f.front; return f; }
  wake() { if (this.awake) return; super.wake(); for (const f of this.G.foes) if (f.kind === 'march' && !f.awake && len(f.x - this.x, f.z - this.z) < 5) f.wake(); this.G.zone?.first?.('march'); }
  // the shield stops the front pair, and everyone behind falls over it
  stun(s) { super.stun(s); if (this.lead) return; let i = 0; for (const f of this.G.foes) if (f.kind === 'march' && f !== this && !f.gone && f.st !== 'stun' && f.lead && len(f.x - this.x, f.z - this.z) < 5) { i++; Foe.prototype.stun.call(f, this.T.trip); f.push(Math.random() - .5, Math.random() - .5, 4); } if (i) this.G.zone?.first?.('trip'); }
  touch(h) { if (h.l < this.r + .42 && this.G.hero.hurt(this.T.dmg, this.x, this.z)) this.bit = this.G.t; }
  update(dt) { super.update(dt); if (this.gone) return; const T = this.trail, q = T[0]; if (!q || len(q.x - this.x, q.z - this.z) > .12) { T.unshift({ x: this.x, z: this.z }); if (T.length > 20) T.pop(); } }
  think(dt, h) {
    const L = this.lead; if (L) { // where the pair in front was a moment ago
      const T = L.trail, n = T[Math.min(T.length - 1, Math.round(this.T.gap / .12))] || L, d = len(n.x - this.x, n.z - this.z); if (d > 4) this.chase(dt, this.T.speed * 1.6); else if (d > .15) { this.look(n.x - this.x, n.z - this.z); const v = Math.min(d * 9, this.T.charge * 1.15) * dt; this.G.area.move(this, (n.x - this.x) / d * v, (n.z - this.z) / d * v); this.s.play('walk'); } else this.s.play('idle'); if (L.st === 'atk' || L.st === 'idle' && L.charged > this.G.t) this.touch(h); return;
    }
    if (h.l < this.T.near && this.rest <= 0 && this.G.area.sees(this, this.G.hero) && this.G.mayAttack(this)) { this.look(h.x, h.z); this.go('wind', 'wind'); this.G.sound('boots'); this.mark = new Lane(this.G.view.scene, this.T.far, 1).at(this.x, this.z, this.angle); } else if (h.l > 2.6) this.chase(dt, this.T.speed); else { this.walk(dt, -h.z * this.side, h.x * this.side, this.T.speed); }
  }
  windup() { this.mark.fill = Math.min(1, this.t / this.T.wind); if (this.t > this.T.wind) { this.unmark(); this.go('atk', 'walk'); this.G.sound('boots'); } }
  act(dt, h) { const T = this.T, hit = this.G.area.move(this, Math.cos(this.angle) * T.charge * dt, Math.sin(this.angle) * T.charge * dt); this.touch(h); if (this.t > T.far / T.charge || hit && this.t > .25) { this.go('idle', 'idle'); this.charged = this.G.t + 1; this.rest = T.rest * (.8 + Math.random() * .6); } }
}

// a torn kite with scraps of a map for a tail. It hangs in the air, swoops in a line, and sticks in the ground
export class Kite extends Foe {
  constructor(G, x, z) { super(G, 'kite', kitetail, x, z); this.y = this.T.high; this.s.t = Math.random(); }
  wake() { if (!this.awake) { super.wake(); this.G.zone?.first?.('kite'); } }
  stun(s) { super.stun(s); this.fell = true; }
  update(dt) { const up = this.st === 'idle' || this.st === 'wind' || this.st === 'hurt' ? this.T.high + Math.sin(this.G.t * 2 + this.x) * .15 : this.st === 'atk' ? .35 : .05; if (this.st === 'stuck' && !this.gone && !this.G.busy) { this.s.play('stuck'); if (this.t > this.T.stuck) { this.go('idle', 'idle'); this.rest = this.T.rest * (.8 + Math.random() * .7); } } this.y += (up - this.y) * Math.min(1, dt * (this.st === 'atk' ? 14 : 5)); super.update(dt); }
  hurt(n, from, kick) { const stuck = this.st === 'stuck', t = this.t, got = super.hurt(n, from, kick); if (stuck && !this.gone && this.st === 'hurt') { this.go('stuck', 'stuck'); this.t = t; } return got; }
  think(dt, h) {
    const sees = this.G.area.sees(this, this.G.hero); if (h.l < this.T.near && h.l > 1.6 && sees && this.rest <= 0 && this.G.mayAttack(this)) { this.look(h.x, h.z); this.go('wind', 'wind'); this.G.sound('wind', { pitch: 1.4 }); this.mark = new Lane(this.G.view.scene, this.T.far, 1.1).at(this.x, this.z, this.angle); return; }
    if (h.l > 5 || !sees) this.chase(dt, this.T.speed); else { const k = h.l < 3.6 ? -.9 : 0; this.walk(dt, h.x * k - h.z * this.side, h.z * k + h.x * this.side, this.T.speed * .7); this.s.face(h.x, h.z); this.s.play('idle'); if (Math.random() < dt * .4) this.side *= -1; }
  }
  windup() { this.mark.fill = Math.min(1, this.t / this.T.wind); if (this.t > this.T.wind) { this.unmark(); this.go('atk', 'atk'); this.G.sound('swoop'); } }
  act(dt, h) { const T = this.T, hit = this.G.area.move(this, Math.cos(this.angle) * T.swoop * dt, Math.sin(this.angle) * T.swoop * dt); if (!this.did && h.l < .85) { this.did = true; this.G.hero.hurt(T.dmg, this.x, this.z); } if (this.t > T.far / T.swoop || hit && this.t > .15) { this.go('stuck', 'stuck'); this.G.sound('bash', { pitch: 1.3, vol: .4 }); this.G.sparks.burst(this.x, .2, this.z, 10, ['#8a7a4a', '#c9b070', '#6a7a4a'], { speed: 2, up: 2, life: .5, bright: .8 }); } }
}
export const KINDS3 = { mislaid: Mislaid, march: Boots, kite: Kite };
