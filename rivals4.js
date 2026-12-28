// The Innkeeper and the two apprentices. Their numbers are here, next to them, and end up in TUNE. What is said before and after is in deep.js.
// All three get at least as much health as those of the forest: see rivals2.js, whose Rival they build on.
import { TUNE } from './actors.js';
import { Lane, reach } from './foes4.js';
import { Ring } from './foes2.js';
import { Rival } from './rivals2.js';
import { Mark } from './view.js';
import { INN_SAY } from './words.js';
import { innkeeper, latch, puddle } from './art/inn.js';
Object.assign(TUNE, {
  // wind and fast: seconds of warning, fast below half health. dark: how much of a blow gets through outside the light. stunAfter: damage in the light until he reels
  // ease: how much weaker each time the hero loses to them
  latch: { hp: 86, speed: 3.2, r: .45, wind: .95, fast: .72, rest: 1, dark: .4, stunAfter: 14, stun: 2.2, ease: .12, easeMax: .4, rush: 14, dmg: 1, caught: 3.4, catches: 2.3, away: .7, knock: 1.1, tired: .8 }, // caught: seconds he hangs in a door. catches: how near a door a rush has to end. away: seconds behind the doors, knock: how long the next one rattles
  puddle: { hp: 104, speed: 2.4, r: .5, wind: .95, fast: .75, rest: 1.2, dark: .4, stunAfter: 14, stun: 2.3, ease: .12, easeMax: .4, slam: 1.5, far: 2.4, dmg: 1, flood: 13, dry: 5, swim: 4.4, wet: .15, scald: 2.6, again: 6 }, // flood, dry: how long the water stays up and down. wet: how much of a blow she feels under water. scald: seconds she reels when she lands in lantern light, again: until that can happen once more
  innkeeper: { hp: 188, speed: 2, r: .75, wind: 1, fast: .8, rest: 1.2, stop: 2.8, dark: .3, stunAfter: 20, stun: 2.8, ease: .1, easeMax: .4, reach: 3.7, dmg: 2, guests: 11, hot: 1.25, wave: 5.4, waveSpeed: 4.8, waveDmg: 1, through: 10, away: .8, door: 2.3, doorFast: 1.9, land: 2.9, bashed: 3.6, flood: 11, floods: 21 }, // guests: seconds between two rounds of doors, hot: how long they glow first. through: seconds until she goes round, door: how long hers glows. flood: how long the hall stays under water, floods: seconds from one to the next
});
const len = Math.hypot, WET = ['#bfe6e4', '#7fc4c8', '#e8fbf6'], GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], DUST = ['#8a7a88', '#b5a6b8'], pick = (l) => l[Math.floor(Math.random() * l.length)];

// one of the three. a: the arena, with its doors and its pool
class Host extends Rival {
  constructor(G, id, sheet, x, z, a) { super(G, id, sheet, x, z); this.a = a; }
  // behind a door nothing reaches them
  hurt(n, from) { return this.hidden ? false : super.hurt(n, from); }
  burn(n, c) { if (!this.hidden) super.burn(n, c); }
  door(o = this) { return [...this.a.doors].sort((p, q) => len(p.x - o.x, p.z - o.z) - len(q.x - o.x, q.z - o.z))[0]; }
  vanish(d) { this.unmark(); this.hidden = true; this.x = d.x; this.z = d.z; this.kx = this.kz = 0; this.G.sound('doorSlam'); this.G.view.shake(.16); this.G.sparks.burst(d.x, 1, d.z, 12, DUST, { speed: 2.4, up: 1.6, life: .5, bright: .8 }); }
  remove() { super.remove(); for (const d of this.a.doors || []) d.hot(0); }
}

// Latch rushes in a straight line, through one door and out of another. If his rush ends in a doorway, the door shuts on him
export class Latch extends Host {
  constructor(G, x, z, a) { super(G, 'latch', latch, x, z, a); this.runs = 0; }
  aim(h) { const G = this.G; this.begin('rush', h.x, h.z); G.sound('keys'); this.far = reach(G.area, this.x, this.z, this.angle, 16); this.mark = new Lane(G.view.scene, this.far + .2, 1.2).at(this.x, this.z, this.angle); }
  think(dt, h) { if (this.rest <= 0) { this.runs = this.half ? 2 : 1; this.aim(h); return; } const k = (h.l - 4.6) * .7; this.walk(dt, h.x / h.l * k - h.z / h.l * this.side, h.z / h.l * k + h.x / h.l * this.side, this.T.speed); this.s.face(h.x, h.z); }
  act(dt, h) {
    const G = this.G, T = this.T, A = G.area;
    if (this.st === 'rush') {
      const x = this.x, z = this.z, v = T.rush * dt; A.move(this, Math.cos(this.angle) * v, Math.sin(this.angle) * v); if (Math.random() < dt * 40) G.sparks.burst(this.x, .2, this.z, 2, DUST, { speed: 1.2, up: 1.4, life: .35, bright: .8 }); if (!this.did && h.l < .95) { this.did = true; G.hero.hurt(T.dmg, this.x - Math.cos(this.angle), this.z - Math.sin(this.angle)); }
      if (this.t * T.rush < this.far - .3 && !(this.t > .1 && len(this.x - x, this.z - z) < v * .25)) return; const d = this.door();
      if (len(d.x - this.x, d.z - this.z) < T.catches) { this.x = d.x; this.z = d.z; d.hot(0); G.sound('doorSlam'); G.sound('keys'); G.view.shake(.35); G.stop(.08); this.stun(T.caught); return; }
      G.sound('bossSlam', { vol: .4, pitch: 1.6 }); G.view.shake(.12); this.runs--; this.go('tired', 'idle'); return;
    }
    if (this.st === 'tired') { if (this.t > T.tired) { if (this.runs > 0) this.aim(h); else { this.go('leave', 'walk'); this.to = this.door(); } } return; }
    if (this.st === 'leave') { this.chase(dt, T.speed * 2.1, this.to); if (len(this.to.x - this.x, this.to.z - this.z) < .7 || this.t > 2.2) { this.vanish(this.to); this.go('away'); this.next = null; } return; }
    if (this.st === 'away') {
      if (!this.next && this.t > T.away) { const l = this.a.doors.filter(d => d !== this.to), n = this.next = pick(l.length ? l : this.a.doors); this.x = n.x; this.z = n.z; this.t = T.away; G.sound('keys'); } if (!this.next) return; const k = (this.t - T.away) / (T.knock * (this.half ? .8 : 1)); this.next.hot(Math.min(1, k * 1.5)); if (Math.random() < dt * 12) G.sparks.burst(this.next.x, .9, this.next.z, 1, GOLD, { speed: 1, up: 1, life: .5 });
      if (k > 1) { this.next.hot(0); this.hidden = false; G.sound('doorSlam', { pitch: 1.2 }); this.runs = this.half ? 2 : 1; this.aim(this.toHero()); }
    }
  }
}

// Puddle lets the water in. Under water she is quick and hardly feels a thing, but she has to come out to hit him
export class Puddle extends Host {
  constructor(G, x, z, a) { super(G, 'puddle', puddle, x, z, a); this.tide = 2; this.cool = 0; }
  get under() { return this.st === 'dive'; }
  hurt(n, from) { if (!this.under) return super.hurt(n, from); const T = this.T, G = this.G; this.hp -= n * T.wet; this.flash = .3; G.sound('splash', { vol: .6 }); G.sparks.burst(this.x, .2, this.z, 6, WET, { speed: 2, up: 2.4, life: .4 }); G.ui.boss(Math.max(0, this.hp / this.max)); if (this.hp <= 0) this.die(); return true; }
  look2(dt) { if (this.G.busy || this.gone || this.st === 'wait') return; const P = this.a.pool; this.cool -= dt; this.tide -= dt; if (this.tide < 0 && P.to) { P.to = 0; this.tide = this.T.dry; this.G.sound('drain'); } this.s.obj.castShadow &&= !this.under; }
  strikeAt(h) { const T = this.T, d = Math.min(T.far, h.l); this.begin('slam', h.x, h.z); this.hitAt = { x: this.x + h.x / h.l * d, z: this.z + h.z / h.l * d }; this.from = { x: this.x, z: this.z }; this.mark = new Mark(this.G.view.scene, { r: T.slam }).at(this.hitAt.x, this.hitAt.z); }
  think(dt, h) {
    const T = this.T, P = this.a.pool, G = this.G; if (this.tide < 0 && !P.to) { this.go('call', 'call'); G.sound('wind', { pitch: 1.5 }); return; }
    if (P.level > .5 && G.area.wet?.(this.x, this.z) && this.rest <= .4) { this.go('dive', 'dive'); G.sound('splash'); G.sparks.burst(this.x, .3, this.z, 20, WET, { speed: 2.6, up: 3.2, life: .6 }); return; }
    if (this.rest <= 0 && h.l < T.far + .6) { this.strikeAt(h); return; } if (h.l > 1.8) this.chase(dt, T.speed * (this.half ? 1.2 : 1) * (this.rest > 0 ? .7 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  act(dt, h) {
    const G = this.G, T = this.T, P = this.a.pool;
    if (this.st === 'call') { if (!this.did && this.t > .4) { this.did = true; P.to = 1; this.tide = T.flood; G.sound('flood'); G.view.shake(.2); for (let i = 0; i < 6; i++) P.bubble(G); } if (this.t > .8) this.idle(.6); return; }
    if (this.st === 'dive') {
      if (P.level < .4) { this.idle(.5); return; } const X = this.x, Z = this.z; if (h.l > 1.2) this.chase(dt, T.swim * (this.half ? 1.15 : 1)); this.s.play('dive'); if (!G.area.wet(this.x, this.z)) { this.x = X; this.z = Z; } if (Math.random() < dt * 16) G.sparks.add({ x: this.x + (Math.random() - .5), y: .1, z: this.z + (Math.random() - .5), vy: 1, g: 3, life: .4, color: WET[1], size: 2, bright: 1 });
      if (this.t > .9 && h.l < T.far) { G.sound('splash'); G.sparks.burst(this.x, .3, this.z, 18, WET, { speed: 2.6, up: 3.6, life: .6 }); this.strikeAt(h); } else if (this.t > 6) this.idle(.3); return;
    }
    const p = this.hitAt, k = Math.min(1, this.t / .12); if (!this.did) { this.x = this.from.x + (p.x - this.from.x) * k; this.z = this.from.z + (p.z - this.from.z) * k; } // slam: she lands where the mark was
    if (!this.did && k === 1) {
      this.did = true; G.area.move(this, .01, .01); G.sound('bossSlam', { vol: .6, pitch: 1.3 }); G.sound('splash'); G.view.shake(.2); G.sparks.burst(p.x, .1, p.z, 26, WET, { speed: 3.6, up: 3.4, life: .6 }); if (len(G.hero.x - p.x, G.hero.z - p.z) < T.slam + .15) G.hero.hurt(T.dmg, p.x, p.z); if (this.half) G.bolts.push(new Ring(G, p.x, p.z, { r: 4.4, speed: 4.4, dmg: 1, color: '#62d8e4' }));
      const L = G.lantern; if (L && len(L.x - this.x, L.z - this.z) < L.r && this.cool <= 0) { this.cool = T.again; G.sound('lampLit', { pitch: 1.6, vol: .6 }); G.sparks.burst(this.x, 1, this.z, 30, [...GOLD, '#ffffff'], { speed: 2, up: 3, g: -1, life: .9 }); this.stun(T.scald); return; }
    }
    if (this.t > .95) this.idle();
  }
}

// The Innkeeper has doors all round her hall. When they glow, somebody is coming
export class Innkeeper extends Host {
  constructor(G, x, z, a) { super(G, 'innkeeper', innkeeper, x, z, a); this.great = true; this.guests = 4; this.round = 9; this.floods = 1; this.glowing = []; }
  shout(n) { const G = this.G; G.ui.count(INN_SAY[n], this); G.sound('talk', { pitch: .5, vol: 1.6 }); this.quietIn = 1.3; }
  remove() { super.remove(); this.G.ui.count(null); }
  look2(dt) {
    if (this.quietIn > 0 && (this.quietIn -= dt) <= 0) this.G.ui.count(null); if (this.G.busy || this.gone || this.st === 'wait') return; const P = this.a.pool, T = this.T;
    if (P.to && (this.wetFor -= dt) < 0) { P.to = 0; this.G.sound('drain'); } if (this.st === 'stun') return; this.guests -= dt; this.round -= dt; if (this.half) this.floods -= dt; for (const o of this.glowing) { o.t += dt; o.d.hot(Math.min(1, o.t / T.hot)); if (o.t > T.hot) { o.done = true; o.d.hot(0); this.burst(o); } } this.glowing = this.glowing.filter(o => !o.done);
  }
  // water comes out of a door in a ring, or two guests do
  burst({ d, who }) {
    const G = this.G, T = this.T; G.sound('doorSlam'); if (who) { for (const s of [-.5, .5]) { const f = G.spawn('smudge', d.x + d.dz * s, d.z + d.dx * s, true); f.rest = .8; f.push(d.dx, d.dz, 6); } return; }
    G.sound('splash'); G.view.shake(.15); G.sparks.burst(d.x, .8, d.z, 26, WET, { speed: 4, up: 2.4, life: .7 }); G.bolts.push(new Ring(G, d.x, d.z, { r: T.wave, speed: T.waveSpeed, dmg: T.waveDmg, color: '#62d8e4' }));
  }
  stun(s) { super.stun(s); if (this.st === 'stun') { this.hidden = false; for (const o of this.glowing) o.d.hot(0); this.glowing = []; this.mine?.hot(0); } }
  // she only feels the shield while she stands behind her door
  bashed() { if (this.st !== 'door') { if (!this.hidden) this.G.sound('hitShroud'); return; } const d = this.mine, G = this.G; this.hidden = false; G.sound('doorSlam', { pitch: .8 }); G.sparks.burst(d.x, 1.2, d.z, 34, GOLD, { speed: 4, up: 2.6, life: .8 }); G.view.shake(.4); this.stun(this.T.bashed); this.round = this.T.through; }
  think(dt, h) {
    const T = this.T, G = this.G, P = this.a.pool;
    if (this.half && this.floods < 0 && !P.to) { this.floods = T.floods; this.go('call', 'call'); this.what = 'flood'; this.shout('flood'); return; }
    if (this.round < 0) { this.go('leave', 'walk'); this.to = this.door(); this.shout('through'); return; }
    if (this.guests < 0 && !this.glowing.length) { this.guests = T.guests * (this.half ? .85 : 1); this.go('call', 'call'); this.what = 'doors'; this.shout('doors'); return; }
    if (this.rest <= 0 && h.l < T.reach - .2) { this.sweep(h); return; } if (h.l > (this.rest > .5 ? T.stop + .8 : T.stop)) this.chase(dt, T.speed * (this.half ? 1.2 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
  }
  act(dt, h) {
    const G = this.G, T = this.T;
    if (this.st === 'sweep') { this.swung(h); return; }
    if (this.st === 'call') {
      if (!this.did && this.t > .5) { this.did = true; if (this.what === 'flood') { this.a.pool.to = 1; this.wetFor = T.flood; G.sound('flood'); G.view.shake(.25); } else { const l = [...this.a.doors].sort(() => Math.random() - .5).slice(0, this.half ? 3 : 2), few = G.foes.filter(f => !f.gone && f !== this && f.awake && f.st !== 'wait').length < 3; G.sound('keys'); this.glowing = l.map((d, i) => ({ d, t: -i * .35, who: few && i === 0 && Math.random() < .55 })); } } if (this.t > 1) this.idle(.8); return;
    }
    if (this.st === 'leave') { this.chase(dt, T.speed * 1.9, this.to); if (len(this.to.x - this.x, this.to.z - this.z) < 1 || this.t > 5) { this.vanish(this.to); this.go('away'); } return; }
    if (this.st === 'away') { if (this.t > T.away) { const l = this.a.doors.filter(d => d !== this.to && !this.glowing.some(o => o.d === d)).sort((p, q) => len(p.x - G.hero.x, p.z - G.hero.z) - len(q.x - G.hero.x, q.z - G.hero.z)), d = this.mine = l[Math.random() < .7 ? 0 : Math.min(1, l.length - 1)] || this.door(); this.x = d.x; this.z = d.z; this.go('door'); G.sound('keys'); this.wait = this.half ? T.doorFast : T.door; this.mark = new Mark(G.view.scene, { r: T.land }).at(d.x, d.z); } return; }
    if (this.st === 'door') { const k = this.t / this.wait; this.x = this.mine.x; this.z = this.mine.z; this.kx = this.kz = 0; this.mine.hot(Math.min(1, .25 + k)); this.mark.fill = Math.min(1, k); if (Math.random() < dt * 14) G.sparks.burst(this.mine.x, 1, this.mine.z, 1, GOLD, { speed: 1.4, up: 1.4, life: .5 }); if (k > 1) { this.unmark(); this.mine.hot(0); this.hidden = false; this.round = T.through + 3; this.look(h.x || .1, h.z || .1); this.go('out', 'out'); G.sound('doorSlam', { pitch: .7 }); } return; }
    if (!this.did && this.t > .1) { this.did = true; G.sound('bossSlam'); G.view.shake(.35); G.sparks.burst(this.x, .1, this.z, 26, DUST, { speed: 4, up: 2.6, life: .6, bright: .8 }); if (h.l < T.land + .2) G.hero.hurt(T.dmg, this.x, this.z); } if (this.t > .8) this.idle();
  }
}
export const RIVALS4 = { latch: Latch, puddle: Puddle, innkeeper: Innkeeper };
