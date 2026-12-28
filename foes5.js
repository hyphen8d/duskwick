// The creatures of the Old Works: the Snuffling, which only wants to put lights out, and the Shardling, which breaks into smaller ones. Their numbers end up in TUNE.
import { Foe, TUNE } from './actors.js';
import { Mark } from './view.js';
import { shardBig, shardMid, shardSmall, snuffling } from './art/works.js';
Object.assign(TUNE, {
  snuff: { hp: 3, speed: 3.7, r: .3, dmg: 0, smells: 13, wind: .45, rest: 2.2 }, // smells: how far away a light may be. wind: seconds it takes to pinch one out
  shardling: { hp: 15, speed: 1.9, r: .55, dmg: 1, near: 2.5, rest: 1.7, wind: .65, reach: 2.5, arc: .42, rush: 7, into: 'shardlet' },
  shardlet: { hp: 7, speed: 2.7, r: .38, dmg: 1, near: 2, rest: 1.5, wind: .55, reach: 2, arc: .38, rush: 7, into: 'splinter' },
  splinter: { hp: 1, speed: 3.5, r: .24, dmg: 1, near: 1.6, rest: 1.4, wind: .5, reach: 1.6, arc: .34, rush: 6.5 },
});
const len = Math.hypot, GLASS = ['#7ccfd8', '#e0748a', '#f0b850', '#86cc98', '#ffffff'];

// It has no eyes for the hero, so it counts as no danger: awake stays false. A light draws it from far off
export class Snuffling extends Foe {
  constructor(G, x, z) { super(G, 'snuff', snuffling, x, z); this.small = true; this.home = { x, z }; this.way = Math.random() * 6.28; }
  wake() {}
  // the nearest light it can pinch out: the planted copy, or a lamp that doesn't burn for good
  get light() { const G = this.G, L = G.lantern, all = (G.area.lamps || []).filter(l => l.on && l.burn); if (L && !L.held) all.push(L); let best = null, d = this.T.smells; for (const l of all) { const e = len(l.x - this.x, l.z - this.z); if (e < d) { d = e; best = l; } } return best && { l: best, d }; }
  shade(dt) { super.shade(dt); const u = this.s.u.uShroud; u.value = Math.min(u.value, .35); } // its brass shines a little in the dark
  update(dt) {
    this.t += dt; this.shade(dt); const G = this.G, T = this.T; if (this.gone) { if (this.s.done) this.dead = true; this.end(dt); return; } if (G.busy && this.st !== 'hurt') { this.s.play('idle'); this.end(dt); return; }
    if (this.st === 'hurt') { if (this.t > .25) this.go('idle', 'idle'); this.end(dt); return; } if (this.st === 'stun') { if (this.t > this.stunFor) this.go('idle', 'idle'); this.end(dt); return; }
    const to = this.light, h = this.toHero(); if (to && h.l < 9) G.zone?.first?.('snuff');
    if (this.st === 'wind') { if (!to || to.d > 1.5) this.go('idle', 'idle'); else if (this.t > T.wind) { this.go('atk', 'atk'); G.sound('snuff'); G.sparks.burst(to.l.x, 1, to.l.z, 20, ['#8a86a8', '#ffc25e', '#5a5470'], { speed: 1.5, up: 2, g: -.5, life: .9 }); if (to.l === G.lantern) G.snuff(true); else { to.l.set(false); to.l.left = 0; } } }
    else if (this.st === 'atk') { if (this.t > .5) { this.go('idle', 'idle'); this.rest = T.rest; } }
    else if (to && (this.rest -= dt) <= 0) { if (to.d < 1.05) { this.look(to.l.x - this.x, to.l.z - this.z); this.go('wind', 'wind'); } else this.chase(dt, T.speed, to.l); }
    else { if (Math.random() < dt * .7) this.way = Math.random() * 6.28; const x = this.home.x - this.x, z = this.home.z - this.z, far = len(x, z) > 2.6; if (far || Math.sin(this.t * .7 + this.way) > .1) this.step(dt, far ? x : Math.cos(this.way), far ? z : Math.sin(this.way), T.speed * .32); else this.s.play('idle'); }
    this.end(dt);
  }
}

export class Shardling extends Foe {
  constructor(G, x, z, kind = 'shardling') { super(G, kind, kind === 'shardling' ? shardBig : (kind === 'shardlet' ? shardMid : shardSmall)[Math.floor(Math.random() * (kind === 'shardlet' ? 2 : 3))], x, z); this.small = kind !== 'shardling'; }
  wake() { if (!this.awake) { super.wake(); this.G.zone?.first?.('shard'); } }
  // it falls apart, and the pieces get up again
  die() { const G = this.G, into = this.T.into; G.sound('glass', { pitch: into ? .9 : 1.4, vol: into ? 1 : .6 }); G.sparks.burst(this.x, .6, this.z, into ? 22 : 12, GLASS, { speed: 3.4, up: 3, life: .7, size: 2, bright: 1.3 }); if (into && !this.whole) for (const s of [-1, 1]) { const a = this.angle + s * 1.5 + Math.random() * .4, f = G.spawn(into, this.x + Math.cos(a) * .35, this.z + Math.sin(a) * .35, true); f.room = this.room; f.push(Math.cos(a), Math.sin(a), 6); f.rest = .8 + Math.random(); } super.die(); }
  think(dt, h) {
    const T = this.T, G = this.G; if (h.l < T.near && this.rest <= 0 && G.mayAttack(this)) { this.look(h.x, h.z); this.go('wind', 'wind'); G.sound('wind', { pitch: this.small ? 1.6 : 1.1, vol: .7 }); this.mark = new Mark(G.view.scene, { r: T.reach, arc: T.arc }).at(this.x, this.z, this.angle); }
    else if (this.rest > 0 && h.l < 2.4) { const a = Math.atan2(-h.z, -h.x) + this.side; this.walk(dt, Math.cos(a) * (2.7 - h.l) - h.z / h.l * this.side, Math.sin(a) * (2.7 - h.l) + h.x / h.l * this.side, T.speed * .6); this.s.face(h.x, h.z); } else this.chase(dt, T.speed);
  }
  windup() { const W = this.T.wind; this.mark.fill = Math.min(1, this.t / W); this.mark.at(this.x, this.z, this.angle); if (this.t > W) { this.unmark(); this.go('atk', 'atk'); this.G.sound('swing', { pitch: 1.6, vol: .5 }); } }
  act(dt, h) { const T = this.T; if (this.t < .26) { this.G.area.move(this, Math.cos(this.angle) * T.rush * dt, Math.sin(this.angle) * T.rush * dt); if (!this.did && h.l < this.r + .5) { this.did = true; this.G.hero.hurt(T.dmg, this.x, this.z); } } if (this.t > .5) { this.go('idle', 'idle'); this.rest = T.rest * (.7 + Math.random() * .7); this.side *= Math.random() < .5 ? 1 : -1; } }
}
export const KINDS5 = { snuff: Snuffling, shardling: Shardling, shardlet: class extends Shardling { constructor(G, x, z) { super(G, x, z, 'shardlet'); } }, splinter: class extends Shardling { constructor(G, x, z) { super(G, x, z, 'splinter'); } } };
