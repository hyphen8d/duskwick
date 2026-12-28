// The creatures of Candlewood: Smudges, the Hollowcoat, the Humdrum and the Coffer. Their numbers are here, next to them, and end up in TUNE.
import * as THREE from 'three';
import { Foe, TUNE } from './actors.js';
import { glow } from './geo.js';
import { KINDS3 } from './foes3.js';
import { HINTS } from './words.js';
import { Mark, patch } from './view.js';
import { hollowcoat, humdrum, coffer, smudge, smudge2, smudge3 } from './art/hush.js';
Object.assign(TUNE, {
  smudge: { hp: 1, speed: 3.3, r: .26, dmg: 1, near: 1.7, rest: 1.5 }, // one blow each, even in the dark
  coat: { hp: 18, speed: 1.35, r: .6, dmg: 2, near: 2.2, rest: 1.4, wind: 1, reach: 2.6, arc: .8, shut: .3, open: 5.2, wide: 1.5, daze: 3.2, holds: 2 }, // shut: how much of a blow gets through a closed coat. open: seconds it stays open, wide: how much a blow does then, in the dark too. daze: how long its Smudges sit there. holds: Smudges inside
  drum: { hp: 13, speed: 1.7, r: .48, dmg: 1, near: 4.6, rest: 2.2, wind: .8, ring: 6, ringSpeed: 4.6 },
  coffer: { hp: 2, speed: 3.95, r: .34, dmg: 0, sees: 6, runs: 9, holds: 8 }, // runs: seconds until it digs itself in
});
const len = Math.hypot, turn = (a, b) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return d; };

// a ring that spreads over the floor. Roll through it as it arrives
const CHIP = new THREE.BoxGeometry(1, 1, 1), AT = new THREE.Object3D();
export class Ring {
  constructor(G, x, z, { r = 6, speed = 4.6, dmg = 1, color = '#b06cff', hits = 'hero', touch = null } = {}) {
    Object.assign(this, { G, x, z, far: r, speed, dmg, hits, touch, r: .5, done: new Set() }); this.n = Math.ceil(r * 9); const o = new THREE.InstancedMesh(CHIP, patch(glow(color, 1.9), 'flat'), this.n); o.frustumCulled = false; G.view.scene.add(o); this.s = { obj: o }; this.l = G.view.light({ x, y: 1, z, color, power: 5, range: 6 }); this.draw();
  }
  draw() { const k = 1 - this.r / this.far, A = this.G.area; for (let i = 0; i < this.n; i++) { const a = i / this.n * 6.2832, x = this.x + Math.cos(a) * this.r, z = this.z + Math.sin(a) * this.r; AT.position.set(x, .08 + .1 * k, z); AT.rotation.y = -a; const s = A.solid(x, z) ? 0 : 1; AT.scale.set((.16 + .14 * k) * s, (.1 + .22 * k) * s, .26 * s); AT.updateMatrix(); this.s.obj.setMatrixAt(i, AT.matrix); } this.s.obj.instanceMatrix.needsUpdate = true; }
  update(dt) {
    const G = this.G, h = G.hero; this.r += this.speed * dt; this.l.power = 5 * Math.max(0, 1 - this.r / this.far); this.draw();
    if (this.hits === 'hero') { if (!this.done.has(h) && Math.abs(len(h.x - this.x, h.z - this.z) - this.r) < .3) { if (h.st === 'roll' || h.st === 'bash') this.done.add(h); else if (G.area.sees(this, h) && h.hurt(this.dmg, this.x, this.z)) this.done.add(h); } }
    else for (const f of G.foes) if (!f.gone && f.st !== 'wait' && !this.done.has(f) && len(f.x - this.x, f.z - this.z) < this.r + f.r) { this.done.add(f); this.touch(f); }
    if (this.r > this.far) { this.dead = true; this.remove(); }
  }
  remove() { this.G.view.lights.delete(this.l); this.s.obj.removeFromParent(); this.s.obj.material.dispose(); this.s.obj.dispose(); }
}

export class Smudge extends Foe {
  constructor(G, x, z) { super(G, 'smudge', [smudge, smudge2, smudge3][Math.floor(Math.random() * 3)], x, z); this.small = true; this.s.t = Math.random() * 2; }
  think(dt, h) {
    if (h.l < this.T.near && this.rest <= 0 && this.G.mayAttack(this)) { this.look(h.x, h.z); this.go('wind', 'wind'); this.G.sound('smudge'); this.mark = new Mark(this.G.view.scene, { r: 1.7, arc: .34 }).at(this.x, this.z, this.angle); }
    else if (this.rest > 0 && h.l < 2.1) { const a = Math.atan2(-h.z, -h.x) + this.side * 1.1; this.walk(dt, Math.cos(a) * (2.4 - h.l) - h.z / h.l * this.side, Math.sin(a) * (2.4 - h.l) + h.x / h.l * this.side, this.T.speed * .55); this.s.face(h.x, h.z); } else this.chase(dt, this.T.speed);
  }
  windup() { this.mark.fill = Math.min(1, this.t / .5); this.mark.at(this.x, this.z, this.angle); if (this.t > .5) { this.unmark(); this.go('atk', 'atk'); } }
  act(dt, h) { if (this.t < .22) { this.G.area.move(this, Math.cos(this.angle) * 6.5 * dt, Math.sin(this.angle) * 6.5 * dt); if (!this.did && h.l < .7) { this.did = true; this.G.hero.hurt(this.T.dmg, this.x, this.z); } } if (this.t > .5) { this.go('idle', 'idle'); this.rest = this.T.rest * (.7 + Math.random()); } }
}

// a coat with nobody in it. Closed, blows hardly get through. A bash or a flare opens it: then it is helpless, and its Smudges fall out
export class Hollowcoat extends Foe {
  constructor(G, x, z) { super(G, 'coat', hollowcoat, x, z); this.sturdy = true; this.holds = this.T.holds; }
  // hung: it hangs quite still, like a real coat, until the hero is close or hits it
  update(dt) { if (this.hung && !this.awake) { this.shade(dt); const h = this.toHero(); this.s.play('idle'); this.s.dir = 'f'; if (h.l > 2.6 || this.G.busy) { this.s.t = 0; this.end(dt); return; } this.wake(); } super.update(dt); if (this.st === 'open' && !this.gone && !this.G.busy) { const a = this.t * 5, k = Math.floor(this.t * 16); if (k !== this.ring) { this.ring = k; for (const b of [0, 2.1, 4.2]) this.G.sparks.add({ x: this.x + Math.cos(a + b) * .62, y: 2.25, z: this.z + Math.sin(a + b) * .62, life: .2, color: '#ffe27a', size: 2, bright: 2 }); } if (this.t > this.T.open) { this.go('idle', 'idle'); this.rest = .5; } } }
  wake() { if (this.awake) return; super.wake(); this.G.sound('bossRoar', { pitch: 1.6, vol: .5 }); this.G.zone?.first?.('hollow'); }
  burn(n, c) { super.burn(this.st === 'open' ? n : n * this.T.shut, c); } // a shut coat shrugs off the burning line as it does a blade
  hurt(n, from, kick) {
    const G = this.G; if (this.st === 'open') return super.hurt(n * this.T.wide / (this.lit ? 1 : TUNE.dark), from, 0);
    if (!this.gone && G.t > (this.told || 0)) { this.knocks = (this.knocks || 0) + 1; if (this.knocks > 2) { this.knocks = 0; this.told = G.t + 9; G.ui.hint(HINTS.coatTip); } } return super.hurt(n * this.T.shut, from, 0);
  }
  stun() { this.bashed(); }
  bashed() { if (this.gone || this.st === 'open') return; this.wake(); this.unmark(); this.go('open', 'open'); this.s.dir = 'f'; const G = this.G; G.sound('stun'); G.sparks.burst(this.x, 1, this.z, 16, ['#c08a58', '#8f7fe8', '#ffe7a8'], { speed: 3, up: 2.4 }); for (; this.holds > 0; this.holds--) { const a = this.holds * 2.6 + Math.random(), s = G.spawn('smudge', this.x + Math.cos(a) * .5, this.z + Math.sin(a) * .5, true); s.push(Math.cos(a), Math.sin(a), 9); s.go('stun', 'hurt'); s.stunFor = this.T.daze; s.rest = 1; } }
  think(dt, h) { if (h.l < this.T.near && this.rest <= 0) { this.look(h.x, h.z); this.go('wind', 'wind'); this.G.sound('wind', { pitch: .7 }); this.mark = new Mark(this.G.view.scene, { r: this.T.reach, arc: this.T.arc }).at(this.x, this.z, this.angle); } else if (h.l > 1.5) this.chase(dt, this.T.speed); else { this.s.play('idle'); this.s.face(h.x, h.z); } }
  windup() { const W = this.T.wind; this.mark.fill = Math.min(1, this.t / W); if (this.t > W) { this.unmark(); this.go('atk', 'atk'); this.G.sound('swing3', { pitch: .8 }); } }
  act(dt, h) { if (!this.did && this.t > .1) { this.did = true; const G = this.G; G.sound('bossSlam', { vol: .5, pitch: 1.3 }); G.view.shake(.2); G.sparks.burst(this.x + Math.cos(this.angle) * 1.5, .1, this.z + Math.sin(this.angle) * 1.5, 12, ['#8a7a88', '#b5a6b8'], { speed: 3, up: 2, life: .5, bright: .8 }); if (h.l < this.T.reach + .2 && Math.abs(turn(this.angle, Math.atan2(h.z, h.x))) < this.T.arc + .1) G.hero.hurt(this.T.dmg, this.x, this.z); } if (this.t > .7) { this.go('idle', 'idle'); this.rest = this.T.rest * (.8 + Math.random() * .5); } }
}

export class Humdrum extends Foe {
  constructor(G, x, z) { super(G, 'drum', humdrum, x, z); }
  wake() { if (!this.awake) { super.wake(); this.G.zone?.first?.('drum'); } }
  think(dt, h) { if (h.l < this.T.near && this.rest <= 0 && this.G.area.sees(this, this.G.hero) && this.G.mayAttack(this)) { this.look(h.x, h.z); this.go('wind', 'wind'); this.G.sound('wind', { pitch: .5 }); this.mark = new Mark(this.G.view.scene, { r: 1.1, color: '#b06cff' }).at(this.x, this.z); } else if (h.l > 2.8) this.chase(dt, this.T.speed); else { this.walk(dt, -h.z * this.side, h.x * this.side, this.T.speed * .6); this.s.face(h.x, h.z); } }
  windup() { const W = this.T.wind; this.mark.fill = Math.min(1, this.t / W); if (this.t > W) { this.unmark(); this.go('atk', 'atk'); } }
  act() { const G = this.G, T = this.T; if (!this.did && this.t > .1) { this.did = true; G.sound('drum'); G.sound('bossSlam', { vol: .45, pitch: 1.6 }); G.view.shake(.2); G.bolts.push(new Ring(G, this.x, this.z, { r: T.ring, speed: T.ringSpeed, dmg: T.dmg })); } if (this.t > .5) { this.go('idle', 'idle'); this.rest = T.rest * (.8 + Math.random() * .5); } }
}

// it never fights. It sees the hero, jumps, and runs until it is caught or has dug itself in. It counts as no danger, so awake stays false
export class Coffer extends Foe {
  constructor(G, x, z) { super(G, 'coffer', coffer, x, z); this.small = true; this.left = this.T.runs; }
  shade(dt) { super.shade(dt); const u = this.s.u.uShroud; u.value = Math.min(u.value, .2); } // its gold shines in the dark too
  wake() { if (this.st === 'idle') { this.go('wind', 'wind'); this.G.sound('coins'); this.G.zone?.first?.('coffer'); } }
  hurt(n, from, kick) { if (this.gone) return false; this.wake(); this.hp -= n * (this.lit ? 1 : TUNE.dark); this.flash = 1; this.push(this.x - from.x, this.z - from.z, 5); this.G.sound('hit'); this.G.sparks.burst(this.x, .6, this.z, 12, ['#ffe7a8', '#ffb04a'], { speed: 3 }); if (this.hp <= 0) { this.die(); this.G.shards(this.x, this.z, this.T.holds); this.G.zone?.coffer?.(true); } return true; }
  stun() { this.hurt(4, this.G.hero); }
  update(dt) {
    this.t += dt; this.shade(dt); const G = this.G, h = this.toHero(); if (this.gone) { if (this.s.done) this.dead = true; this.end(dt); return; } if (G.busy) { this.s.play('idle'); this.end(dt); return; }
    if (this.st === 'idle') { this.s.play('idle'); if (h.l < this.T.sees && G.area.sees(this, G.hero)) this.wake(); }
    else if (this.st === 'wind') { this.s.face(h.x, h.z); if (this.t > .5) this.go('run', 'walk'); }
    else if (this.st === 'run') {
      this.left -= dt; this.pickT = (this.pickT || 0) - dt; if (this.pickT < 0) { this.pickT = .22; let best = -1e9; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, x = Math.cos(a), z = Math.sin(a); let free = 0; while (free < 3.6 && !G.area.solid(this.x + x * (free + .5), this.z + z * (free + .5))) free += .5; const px = this.x + x * free * .7, pz = this.z + z * free * .7, v = len(px - G.hero.x, pz - G.hero.z) + free * .9 + (this.dx ?? 0) * x * .8 + (this.dz ?? 0) * z * .8; if (v > best) { best = v; this.to = [x, z]; } } [this.dx, this.dz] = this.to; }
      G.area.move(this, this.dx * this.T.speed * dt, this.dz * this.T.speed * dt); this.s.face(this.dx, this.dz); this.s.play('walk'); if (Math.random() < dt * 5) G.sparks.add({ x: this.x, y: .5, z: this.z, vy: 2, vx: Math.random() - .5, vz: Math.random() - .5, g: 6, life: .8, color: '#ffc25e', size: 2, bright: 1.6 }); this.jing = (this.jing || 0) - dt; if (this.jing < 0) { this.jing = .5; G.sound('coins', { vol: .6 }); } if (this.left < 0) { this.go('dig', 'atk'); G.sound('bash', { pitch: .8, vol: .6 }); }
    } else if (this.st === 'dig' && this.t > .5) { this.gone = this.dead = true; G.cleared.add('coffer'); G.zone?.coffer?.(false); } this.end(dt);
  }
}
export const KINDS = { smudge: Smudge, coat: Hollowcoat, drum: Humdrum, coffer: Coffer, ...KINDS3 };
