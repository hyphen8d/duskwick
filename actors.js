// Everyone who moves and fights: the Warden, the creatures, the Foreman and his two apprentices. All numbers to tune are at the top.
import { Sprite, Mark, UP, RIGHT } from './view.js';
import { Input } from './input.js';
import { wardenOf } from './art/warden.js';
import * as Gear from './gear.js';
import * as Light from './lightstep.js';
import { Street } from './street.js';
import { TIDE } from './tide.js';
import { gloam, moth, snuffer, nip, tally, bolt } from './art/creatures.js';
import { COUNT, EAST_COUNT } from './words.js';
export const TUNE = {
  hero: { speed: 4.3, boots: 1.08, hp: 10, roll: 8.2, rollRest: .3, safe: 1, atk: [{ n: 'atk1', at: .12, end: .27, dmg: 2, reach: 1.75, arc: 1.25 }, { n: 'atk2', at: .12, end: .27, dmg: 2, reach: 1.75, arc: 1.25 }, { n: 'atk3', at: .21, end: .42, dmg: 4, reach: 1.95, arc: 1.05 }], bash: { rest: 4, dmg: 1, reach: 1.9, arc: 1, stun: 1.6 }, lantern: { rest: 11, last: 9, r: 3.7 }, flare: { rest: 7, speed: 17, far: 8, r: 3.4, stun: 2.4, glow: 1.6, seek: 13 } }, // seek: how far away a dark lamp can still draw it in
  // Odo's work. cost: wickstone for each step, and from the second on it also takes a sunstone. sword, shield, lantern: what each of the first two steps adds (blow, seconds of stun, reach of the light). The third adds nothing of the kind, so the big fights stay as hard as they are
  // The rest is what each step can do (gear.js). big: for apprentices and Dimkeepers. mirror and call.rest: seconds before it works again. side: how far the outer waves turn off. daze and nova: seconds of stun, only for the small ones
  gear: { cost: [8, 16, 40], sword: .25, shield: .5, lantern: .6, clean: .7, wave: { dmg: 2, big: 1, far: 4.6, speed: 12, r: .95, side: .5 }, shine: { last: 4, big: 1.5 }, shove: { r: 2.8, push: 9, daze: 1.8 }, nova: { r: 4.2, stun: 2.4 }, mirror: 1.2, burn: { dmg: 1, big: .25, every: 1.2 }, call: { rest: 3, speed: 15 } },
  stray: { hp: 7, speed: 3.1, r: .38, dmg: 1, near: 2.2, rest: 1.1 }, moth: { hp: 5, speed: 2.4, r: .34, dmg: 1, near: 5.2, rest: 2.1 },
  // the ones who put out lamps. wind and fast: seconds of warning, fast below half health. reach: how far a sweep goes, slam: how wide a slam is (0: doesn't do it), far: how far off it lands, stop: how close they come
  // hunts: goes for the planted lantern 'always', or once 'angry'. gloat: seconds of laughing after putting it out. call: counts creatures in. ease: how much weaker each time the hero loses to them
  // chain: how likely a second blow follows at once (more: below half health), up to most in a row. Each still shows where it lands first. shock: below this much health a slam runs on along the ground in more places
  boss: { hp: 120, speed: 2.1, r: .75, dmg: 2, sweep: 1, wind: 1, fast: .82, rest: 1.05, dark: .3, stunAfter: 14, stun: 3.5, chain: .3, more: .55, most: 1, shock: .7, relight: 2.5, ease: .1, easeMax: .4, reach: 3.5, slam: 1.75, far: 3.2, stop: 2.6, hunts: 'angry', gloat: 0, call: { below: .85, chance: .45, beat: .8, stun: 2.4 } },
  west: { hp: 47, speed: 3.6, r: .45, dmg: 1, sweep: 0, wind: .85, fast: .7, rest: .6, dark: .5, stunAfter: 10, stun: 2.1, chain: .4, more: .7, most: 2, shock: 0, relight: 1.5, ease: .15, easeMax: .45, reach: 0, slam: 1.2, far: 2.2, stop: 1.8, hunts: 'always', gloat: 1.8, call: null },
  east: { hp: 70, speed: 1.75, r: .65, dmg: 1, sweep: 1, wind: 1.1, fast: .88, rest: 1.05, dark: .4, stunAfter: 16, stun: 2.6, chain: .4, more: .65, most: 1, shock: 0, relight: 2.5, ease: .15, easeMax: .45, reach: 3.1, slam: 0, far: 0, stop: 2.2, hunts: '', gloat: 0, call: { below: 1.1, chance: .8, beat: .88, stun: 3 } },
  stroll: { on: true, wait: [4, 11], rest: [2, 5], far: [1.6, 2.8], speed: 1.5, near: 2.6 }, // the townspeople's short walks (stroll.js): seconds between and at the turn, how far they go, how close the hero is when they stop
  dark: .5, // how much of a blow gets through outside the light
};
const STEP = { dirt: 'stepDirt', grass: 'stepGrass', moss: 'stepGrass', plank: 'stepWood' }; // every other ground: stepStone
const DARK = ['#8f7fe8', '#5a4bb0', '#c9c2ff'], WARM = ['#ffe7a8', '#ffc25e', '#fff6dc'], len = Math.hypot, turnTo = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

class Actor {
  constructor(G, sh, x, z, r) { this.G = G; this.x = x; this.z = z; this.r = r; this.kx = this.kz = 0; this.s = new Sprite(sh); this.s.at(x, z); G.view.scene.add(this.s.obj); this.blob = new Mark(G.view.scene, { r: r * 1.15, color: '#000000' }); this.blob.m.uniforms.soft.value = 2; this.blob.alpha = .38; this.angle = 0; this.flash = 0; }
  push(x, z, f) { const l = len(x, z) || 1; this.kx += x / l * f; this.kz += z / l * f; }
  slide(dt) { const k = Math.exp(-9 * dt); if (Math.abs(this.kx) + Math.abs(this.kz) > .02) this.G.area.move(this, this.kx * dt, this.kz * dt); this.kx *= k; this.kz *= k; }
  look(x, z) { this.angle = Math.atan2(z, x); this.s.face(x, z); }
  end(dt) { this.slide(dt); this.flash = Math.max(0, this.flash - dt * 7); this.s.mat.emissiveIntensity = this.s.name === 'hurt' ? .45 : 1.4; this.s.u.uFlash.value = this.s.name === 'hurt' ? 0 : this.flash * .3; this.s.step(dt); this.s.at(this.x, this.z, this.y || 0); this.blob.at(this.x, this.z); }
  remove() { this.s.dispose(); this.blob.dispose(); this.mark?.dispose(); this.mark = null; }
}

// how he looks by now, and his face in the speech box and the journal along with him
const looks = (G) => { const S = G.state; G.ui.dressed(S.cloak, S.hat); return wardenOf(S.gear, S.cloak, S.hat, S.moor.bought.includes('boots')); };
export class Hero extends Actor {
  constructor(G, x, z) { super(G, looks(G), x, z, .34); this.s.obj.castShadow = false; this.max = TUNE.hero.hp + (G.state.heart ? 2 : 0) + (G.state.wood.heart ? 2 : 0) + (G.state.moor?.heart ? 2 : 0) + (G.state.mere.heart ? 2 : 0) + (G.state.works.heart ? 2 : 0) + (G.state.quests.lunch > 2 ? 2 : 0) + (Street.all(G.state) ? 2 : 0); this.hp = this.max; this.st = 'free'; this.t = 0; this.combo = 0; this.safe = 0; this.rest = { roll: 0, bash: 0, lantern: 0, flare: 0, mirror: 0, call: 0, leap: 0 }; this.stepT = 0; this.look(UP.x, UP.z); }
  go(st, anim) { if (this.st === 'leap' && st !== 'leap') this.s.obj.visible = this.blob.o.visible = true; /* a talk may cut a jump short: he is hidden during it (lightstep.js) */ this.st = st; this.t = 0; this.did = false; if (anim) this.s.play(anim, true); }
  dir() { const m = Input.move; return m.x || m.y ? { x: RIGHT.x * m.x + UP.x * m.y, z: RIGHT.z * m.x + UP.z * m.y } : null; }
  // Odo has made something better: he shows it from now on
  dress() { const was = this.s, s = this.s = new Sprite(looks(this.G)); s.dir = was.dir; s.flip = was.flip; s.obj.castShadow = false; s.obj.visible = was.obj.visible; s.at(this.x, this.z); this.G.view.scene.add(s.obj); was.dispose(); }
  // the mouse decides where a blow goes. Without one: the way you push, bent towards the nearest creature
  aim() {
    const G = this.G; if (Input.mode === 'keys' && Input.aim) { const g = G.view.toGround(Input.aim.x, Input.aim.y); if (len(g.x - this.x, g.z - this.z) > .3) this.look(g.x - this.x, g.z - this.z); return; }
    const d = this.dir(); if (d) this.look(d.x, d.z); let best = null, score = 3.4; for (const f of G.foes) if (!f.gone) { const a = f.x - this.x, b = f.z - this.z, l = len(a, b) - f.r, off = Math.abs(turnTo(this.angle, Math.atan2(b, a))), s = l + off * .8 - (f.st === 'open' ? 1.6 : 0); if (l < 2.9 && s < score) { score = s; best = [a, b]; } } if (best) this.look(...best);
  }
  update(dt) {
    const G = this.G, H = TUNE.hero, d = this.led || (G.busy ? null : this.dir()); this.t += dt; this.safe -= dt; for (const k in this.rest) this.rest[k] = Math.max(0, this.rest[k] - dt); const take = (n) => !G.busy && Input.take(n);
    if (this.st === 'fall') { this.end(dt); return; }
    Light.step(G, this, dt, Input.down('lantern')); if (this.st === 'free' || (this.st === 'atk' && this.did)) {
      if (!this.rest.roll && take('roll')) { /* in this order, so a press a moment too early waits for the rest to end */ if (d) this.look(d.x, d.z); this.go('roll', 'roll'); this.safe = .3; G.sound('roll'); }
      else if (take('bash') && !this.rest.bash) { this.aim(); this.hits = null; this.go('bash', 'bash'); this.rest.bash = H.bash.rest; this.safe = .25; G.sound('swing', { pitch: .7 }); }
      else if (G.state.flare && take('flare') && !this.rest.flare) { this.aim(); this.go('flare', 'plant'); this.rest.flare = H.flare.rest; }
      else if (take('lantern')) { if (!this.rest.lantern) this.go('plant', 'plant'); else Light.press(G, this); }
    }
    if (this.st === 'free') {
      if (take('attack')) this.swing(0);
      else if (d) { this.look(d.x, d.z); const wet = G.area.wet?.(this.x, this.z), go = H.speed * (this.G.state.moor.bought.includes('boots') ? H.boots : 1) * (wet ? TIDE.wade : 1), v = go * Math.min(1, len(d.x, d.z)); G.area.tread(this, d.x * go * dt, d.z * go * dt, dt); this.s.play('walk'); this.stepT -= dt * v; if (this.stepT < 0) { this.stepT = 1.35; const on = G.area.under(this.x, this.z); this.foot = !this.foot; G.sound(wet ? 'stepWater' : STEP[on] || 'stepStone', { vol: .8, pitch: this.foot ? 1.05 : .95 }); if (wet) G.sparks.burst(this.x, .1, this.z, 4, ['#bfe6e4', '#7fc4c8'], { speed: 1.2, up: 1.6, life: .35, size: 2, bright: .9 }); else if (on === 'dirt') G.sparks.burst(this.x, .08, this.z, 2, ['#6b5a48'], { speed: .5, up: .5, life: .3, size: 1, bright: .5 }); } }
      else this.s.play('idle');
    } else if (this.st === 'atk') {
      const a = H.atk[this.combo]; if (this.t < a.at) G.area.move(this, Math.cos(this.angle) * 3 * dt, Math.sin(this.angle) * 3 * dt); if (!this.did && this.t >= a.at) { this.did = true; G.sound(this.combo === 2 ? 'swing3' : 'swing'); if (G.strike(this, a.reach, a.arc, a.dmg, this.combo === 2 ? 6 : 3.4)) G.stop(this.combo === 2 ? .09 : .045); if (this.combo === 2) { Gear.wave(G, this); G.view.shake(.16); G.sparks.burst(this.x + Math.cos(this.angle) * 1.3, .1, this.z + Math.sin(this.angle) * 1.3, 9, ['#8a7a68', '#b5a68e'], { speed: 2, up: 1.6, life: .4, bright: .8 }); } }
      if (this.t > a.end - .06 && this.combo < 2 && take('attack')) this.swing(this.combo + 1); else if (this.t > a.end + (this.combo === 2 ? .06 : .1) || (this.t > a.end && d)) this.go('free');
    } else if (this.st === 'roll') { G.area.move(this, Math.cos(this.angle) * H.roll * dt * (1.15 - this.t * 1.3), Math.sin(this.angle) * H.roll * dt * (1.15 - this.t * 1.3)); if (this.t > .37) { this.go('free'); this.rest.roll = H.rollRest; } }
    else if (this.st === 'bash') { if (this.t < .24) G.area.move(this, Math.cos(this.angle) * 6.5 * dt, Math.sin(this.angle) * 6.5 * dt); if (this.t > .1 && this.t < .26) G.bash(this, H.bash); if (this.t > .36) { this.go('free'); this.hits = null; } }
    else if (this.st === 'flare') { if (!this.did && this.t > .14) { this.did = true; G.flare(this); } if (this.t > .34) this.go('free'); }
    else if (this.st === 'plant') { if (!this.did && this.t > .4) { this.did = true; this.rest.lantern = H.lantern.rest; G.plant(this.x + Math.cos(this.angle) * .7, this.z + Math.sin(this.angle) * .7); } if (this.t > .5) this.go('free'); }
    else if (this.st === 'hurt' && this.t > .2) this.go('free');
    this.s.u.uFade.value = this.safe > 0 && this.st !== 'roll' && this.st !== 'bash' && Math.floor(this.safe * 14) % 2 ? .45 : 1; this.end(dt);
  }
  swing(n) { this.aim(); this.combo = n; this.go('atk', TUNE.hero.atk[n].n); }
  hurt(n, x, z) {
    if (this.safe > 0 || this.st === 'fall' || this.G.busy) return false; const G = this.G; this.hp = Math.max(0, this.hp - n); this.safe = TUNE.hero.safe; this.flash = 1; this.push(this.x - x, this.z - z, 6); G.sound('hurt'); G.view.shake(.3); G.stop(.07); G.redness = 1; G.sparks.burst(this.x, .8, this.z, 8, WARM, { speed: 2.4 }); G.ui.hearts(this.hp, this.max);
    if (this.hp <= 0 && G.lifted()) return true; if (this.hp <= 0) { this.go('fall', 'fall'); this.s.u.uFade.value = 1; G.fall(); } else if (this.st !== 'plant') this.go('hurt', 'hurt'); return true;
  }
  heal(n) { const was = this.hp, G = this.G; this.hp = Math.min(this.max, this.hp + n); if (this.hp > was && G.playing) { G.ui.gain(was, this, G.view.toPage(this.x, 1.6, this.z)); G.sparks.burst(this.x, .9, this.z, 18, ['#ff5468', '#ffb0b8', '#fff0d8'], { speed: 1.6, up: 2.6, g: .6, life: .9 }); } else G.ui.hearts(this.hp, this.max); }
}

export class Foe extends Actor {
  constructor(G, kind, sh, x, z) { super(G, sh, x, z, TUNE[kind].r); this.kind = kind; this.T = TUNE[kind]; this.hp = this.max = this.T.hp; this.st = 'idle'; this.t = Math.random(); this.rest = .5 + Math.random(); this.side = Math.random() < .5 ? -1 : 1; this.awake = false; this.lit = false; }
  go(st, anim) { this.st = st; this.t = 0; this.did = false; if (anim) this.s.play(anim, true); }
  hurt(n, from, kick = 3) {
    const G = this.G; if (this.gone) return false; this.wake(); const f = this.lit ? 1 : TUNE.dark; this.hp -= n * f; this.flash = 1; this.push(this.x - from.x, this.z - from.z, kick * (this.lit ? 1 : .6)); G.sound(this.lit ? 'hit' : 'hitShroud'); G.sparks.burst(this.x, .6 + (this.y || 0), this.z, this.lit ? 10 : 5, this.lit ? WARM : DARK, { speed: 3 }); if (!this.lit) G.hint('shroud');
    if (this.hp <= 0) this.die(); else if (!this.sturdy && this.st !== 'stun') { this.unmark(); if (this.st !== 'atk') this.go('hurt', 'hurt'); } return true;
  }
  stun(s) { if (this.gone) return; this.wake(); this.unmark(); this.go('stun', 'hurt'); this.stunFor = s; this.G.sound('stun'); }
  unmark() { this.mark?.dispose(); this.mark = null; }
  // the hot light of a planted lantern: it hurts a little, and doesn't interrupt
  burn(n, colors) { if (this.G.falling) return; this.wake(); this.hp -= n; this.flash = .6; this.G.sound('hit', { vol: .35, pitch: 1.5 }); this.G.sparks.burst(this.x, .5, this.z, 9, colors, { speed: 1.4, up: 2.4, g: -1, life: .6 }); if (this.id) this.G.ui.boss(Math.max(0, this.hp / this.max)); if (this.hp <= 0) this.die(); }
  wake() { if (!this.awake) { this.awake = true; for (const f of this.G.foes) if (f.room === this.room && f.room) f.awake = true; } }
  die() { const G = this.G; this.gone = true; this.unmark(); this.go('die', 'die'); G.sound('dieFoe'); G.sparks.burst(this.x, .5, this.z, 16, [...DARK, '#ffe7a8'], { speed: 1.6, up: 2.6, g: -1.5, life: .9 }); G.died(this); }
  // below 0 the shroud turns around: the creature glows warm
  shade(dt) { const F = this.G.view.focus, far = len(this.x - F.x, this.z - F.z); this.s.obj.visible = this.blob.o.visible = !this.hidden && far < 21; this.s.obj.castShadow = far < 10; /* one shadow costs up to seven draws */  this.inLight = this.G.litAt(this.x, this.z); this.shine = Math.max(0, (this.shine || 0) - dt); this.hot = Math.max(0, (this.hot || 0) - dt); this.lit = this.inLight || this.shine > 0; if (this.shine > 0 && !this.gone && Math.random() < dt * 22) this.G.sparks.add({ x: this.x + (Math.random() - .5) * .9, y: .3 + Math.random() * .8, z: this.z + (Math.random() - .5) * .9, vy: .8, life: .5, color: '#ffe08a', size: 2, bright: 1.7 }); const u = this.s.u.uShroud; u.value += ((this.shine > 0 && !this.gone ? -3 : this.lit || this.gone ? 0 : .75) - u.value) * Math.min(1, dt * 8); }
  walk(dt, x, z, v) { const l = len(x, z); if (l < .01) return; const slow = this.lit ? .72 : 1; let ax = x / l, az = z / l; for (const f of this.G.foes) if (f !== this && !f.gone) { const dx = this.x - f.x, dz = this.z - f.z, q = len(dx, dz); if (q < 1.1 && q > .01) { ax += dx / q * (1.1 - q) * 1.4; az += dz / q * (1.1 - q) * 1.4; } } this.look(x, z); this.G.area.move(this, ax * v * slow * dt, az * v * slow * dt); this.s.play('walk'); }
  toHero() { const h = this.G.hero, x = h.x - this.x, z = h.z - this.z; return { x, z, l: len(x, z) }; }
  // after the hero, or another goal such as the planted lantern (kind: its name), round whatever is in the way
  chase(dt, v, goal = this.G.hero) { const w = this.G.area.hunt(this, goal, this.G.t); if (w) this.step(dt, w[0], w[1], v); else this.s.play('idle'); }
  // walks. When it gets nowhere for a moment, shut in between props or held up by them, it steps past what holds it
  step(dt, x, z, v) {
    this.walk(dt, x, z, v); if (this.loose) { this.loose = Math.max(.001, this.loose - dt); if (this.loose < .01 && !this.G.area.round.some(c => len(this.x - c.x, this.z - c.z) < this.r + c.r - .02)) { this.loose = 0; this.held = null; } return; }
    const H = this.held ||= { x: this.x, z: this.z, t: 0 }; if ((H.t += dt) < .7) return; if (len(this.x - H.x, this.z - H.z) < v * .1) { this.loose = .5; this.next = null; } this.held = null;
  }
  update(dt) {
    this.t += dt; this.shade(dt); const h = this.toHero(), G = this.G;
    if (this.gone) { if (this.s.done) { this.dead = true; } this.end(dt); return; }
    if (G.busy && this.st !== 'hurt') { this.s.play('idle'); this.end(dt); return; }
    if (!this.awake) { if (h.l < 5.5 && G.area.sees(this, G.hero)) { this.wake(); G.sound('wind', { vol: .6 }); } this.s.play('idle'); this.end(dt); return; }
    if (this.st === 'hurt' && this.t > .22) this.go('idle', 'idle'); if (this.st === 'stun') { this.s.t = Math.min(this.s.t, .15); if (Math.random() < dt * 9) G.sparks.add({ x: this.x + (Math.random() - .5) * .7, y: 1.1, z: this.z + (Math.random() - .5) * .7, vy: .5, life: .4, color: '#ffe7a8', size: 2 }); if (this.t > this.stunFor) this.go('idle', 'idle'); }
    if (this.st === 'idle') { this.rest -= dt; this.think(dt, h); } else if (this.st === 'wind') this.windup(dt, h); else if (this.st === 'atk') this.act(dt, h); this.end(dt);
  }
}

export class Stray extends Foe {
  constructor(G, x, z) { super(G, 'stray', gloam, x, z); }
  think(dt, h) {
    if (h.l < this.T.near && this.rest <= 0 && this.G.mayAttack(this)) { this.look(h.x, h.z); this.go('wind', 'wind'); this.G.sound('wind'); this.mark = new Mark(this.G.view.scene, { r: 2.7, arc: .3 }).at(this.x, this.z, this.angle); }
    else if (this.rest > 0 && h.l < 2.6) { const a = Math.atan2(-h.z, -h.x) + this.side * .9; this.walk(dt, Math.cos(a) * (3 - h.l) + -h.z / h.l * this.side, Math.sin(a) * (3 - h.l) + h.x / h.l * this.side, this.T.speed * .6); this.s.face(h.x, h.z); } else this.chase(dt, this.T.speed);
  }
  windup() { this.mark.fill = Math.min(1, this.t / .5); this.mark.at(this.x, this.z, this.angle); if (this.t > .5) { this.unmark(); this.go('atk', 'atk'); this.G.sound('swing', { pitch: 1.4, vol: .6 }); } }
  act(dt, h) { if (this.t < .26) { this.G.area.move(this, Math.cos(this.angle) * 9.5 * dt, Math.sin(this.angle) * 9.5 * dt); if (!this.did && h.l < .85) { this.did = true; this.G.hero.hurt(this.T.dmg, this.x, this.z); } } if (this.t > .45) { this.go('idle', 'idle'); this.rest = this.T.rest * (.7 + Math.random() * .8); this.side *= Math.random() < .5 ? 1 : -1; } }
}
export class Gutterwing extends Foe {
  constructor(G, x, z) { super(G, 'moth', moth, x, z); }
  think(dt, h) {
    const sees = this.G.area.sees(this, this.G.hero); if (h.l < 6.2 && sees && this.rest <= 0 && this.G.mayAttack(this)) { this.look(h.x, h.z); this.go('wind', 'wind'); this.G.sound('wind', { pitch: 1.5 }); return; }
    if (h.l < 3.4 && sees) { this.walk(dt, -h.x - h.z * this.side * .7, -h.z + h.x * this.side * .7, this.T.speed); this.s.face(h.x, h.z); } else if (h.l > 5 || !sees) this.chase(dt, this.T.speed); else { this.walk(dt, -h.z * this.side, h.x * this.side, this.T.speed * .5); this.s.face(h.x, h.z); if (Math.random() < dt * .5) this.side *= -1; }
  }
  windup(dt, h) { this.look(h.x, h.z); if (this.t > .55) this.go('atk', 'atk'); }
  act(dt, h) { if (!this.did && this.t > .08) { this.did = true; this.G.sound('bolt'); this.G.bolts.push(new Bolt(this.G, this.x, this.z, Math.atan2(h.z, h.x))); } if (this.t > .3) { this.go('idle', 'idle'); this.rest = this.T.rest * (.8 + Math.random() * .6); } }
}
export class Bolt {
  constructor(G, x, z, a) { this.G = G; this.x = x + Math.cos(a) * .5; this.z = z + Math.sin(a) * .5; this.vx = Math.cos(a) * 5.2; this.vz = Math.sin(a) * 5.2; this.t = 0; this.s = new Sprite(bolt, { glow: 1.8, shadow: false }); G.view.scene.add(this.s.obj); this.l = G.view.light({ x, y: .8, z, color: '#a070ff', power: 2.4, range: 3.5 }); }
  update(dt) {
    const G = this.G, h = G.hero; this.t += dt; this.x += this.vx * dt; this.z += this.vz * dt; this.l.x = this.x; this.l.z = this.z; this.s.step(dt); this.s.at(this.x, this.z, .5); if (Math.random() < dt * 40) G.sparks.add({ x: this.x, y: .8, z: this.z, vy: .3, life: .35, color: '#a884ff', size: 2 });
    if (len(h.x - this.x, h.z - this.z) < .55 && h.st !== 'roll') { if (h.st === 'bash' || Gear.mirror(G, this)) { this.vx *= -1.6; this.vz *= -1.6; this.back = true; G.sound('bash'); this.x += this.vx * dt * 3; this.z += this.vz * dt * 3; } else { h.hurt(1, this.x, this.z); this.dead = true; } } if (this.back) for (const f of G.foes) if (!f.gone && len(f.x - this.x, f.z - this.z) < .7) { f.hurt(4, this); this.dead = true; }
    if (this.t > 3 || G.area.solid(this.x, this.z)) this.dead = true; if (this.dead) { G.sparks.burst(this.x, .8, this.z, 8, DARK, { speed: 2 }); this.remove(); }
  }
  remove() { this.s.dispose(); this.G.view.lights.delete(this.l); }
}

export class Boss extends Foe {
  constructor(G, id, x, z) { super(G, id, { boss: snuffer, west: nip, east: tally }[id], x, z); this.id = id; this.home = { x, z }; this.words = id === 'east' ? EAST_COUNT : COUNT; this.sturdy = true; this.rest = 1; this.taken = 0; this.calls = 0; this.last = ''; this.awake = true; this.st = 'wait'; this.angry = this.T.hunts === 'always'; this.ease = Math.min(this.T.easeMax, (G.lost[id] || 0) * this.T.ease); this.hp = this.max = this.T.hp * (1 - this.ease); }
  hurt(n, from) {
    const G = this.G, T = this.T; if (this.gone || this.st === 'wait') return false; const f = this.st === 'stun' ? 1.4 : this.lit ? 1 : T.dark; this.hp -= n * f; this.flash = f < 1 ? .4 : 1; G.sound(f < 1 ? 'hitShroud' : 'hit'); G.sparks.burst(this.x + (from.x - this.x) * .4, 1.1, this.z + (from.z - this.z) * .4, f < 1 ? 5 : 11, f < 1 ? DARK : WARM, { speed: 3 }); G.ui.boss(Math.max(0, this.hp / this.max)); if (f < 1) G.hint('shroud');
    if (this.hp <= 0) { this.die(); return true; } if (this.inLight && this.st !== 'stun') { this.taken += n; if (this.taken >= T.stunAfter) this.stun(T.stun); } return true;
  }
  // an apprentice only drops to the ground: what happens then is a scene in main.js
  die() { this.calm(); if (this.id === 'boss') { super.die(); return; } this.gone = true; this.unmark(); this.go('stun', 'stun'); this.G.died(this); }
  stun(s) { if (this.gone || this.st === 'stun' || this.st === 'wait') return; this.taken = 0; this.unmark(); this.G.ui.count(null); this.go('stun', 'stun'); this.stunFor = s; this.G.sound('stun'); this.G.view.shake(.25); if (this.G.hero.hp < this.G.hero.max) this.G.drop(this.x + (this.G.hero.x - this.x) * .5, this.z + (this.G.hero.z - this.z) * .5); }
  bashed() { if (this.st === 'call') this.stun(this.T.call.stun); else this.G.sound('hitShroud'); }
  idle() { this.go('idle', 'idle'); this.rest = this.T.rest + Math.random() * .6; this.row = 0; }
  // after a blow: sometimes the next one follows at once
  after() { const T = this.T; if ((this.row || 0) < T.most && Math.random() < (this.hp < this.max * .5 ? T.more : T.chain) * (1 - this.ease)) { const n = (this.row || 0) + 1; this.idle(); this.row = n; this.rest = .12; } else this.idle(); }
  // a slam that runs on: more places in a line, each marked before the ground bursts there
  shock() { for (const k of [1, 2]) { const d = Math.hypot(this.hitAt.x - this.x, this.hitAt.z - this.z) + k * 2.5, x = this.x + Math.cos(this.angle) * d, z = this.z + Math.sin(this.angle) * d; if (this.G.area.solid(x, z)) break; (this.shocks ||= []).push({ x, z, t: 0, at: .3 + k * .4, mark: new Mark(this.G.view.scene, { r: 1.25 }).at(x, z) }); } }
  shaking(dt) { const G = this.G; for (const o of this.shocks || []) { o.t += dt; o.mark.fill = Math.min(1, o.t / o.at); if (o.t < o.at) continue; o.mark.dispose(); o.gone = true; G.sound('bossSlam', { vol: .6, pitch: 1.3 }); G.view.shake(.2); G.sparks.burst(o.x, .1, o.z, 16, ['#8a7a88', '#b5a6b8', '#6a5a78'], { speed: 3.5, up: 3, life: .6, bright: .9 }); if (len(G.hero.x - o.x, G.hero.z - o.z) < 1.35) G.hero.hurt(1, o.x, o.z); } if (this.shocks) this.shocks = this.shocks.filter(o => !o.gone); }
  calm() { for (const o of this.shocks || []) o.mark.dispose(); this.shocks = null; }
  remove() { this.calm(); super.remove(); }
  // what to do next, with the hero h away and the planted lantern (or the hero) l away
  choose(h, l, hunt) {
    const T = this.T, C = T.call, G = this.G, near = T.slam ? T.far + T.slam - .35 : T.reach - .1; let m = hunt && l < T.far + .4 ? 'slam' : h.l > near ? '' : !T.slam ? 'sweep' : T.reach && h.l < T.reach - .1 && Math.random() < .55 ? 'sweep' : 'slam';
    if (C && this.last !== 'call' && this.hp < this.max * C.below && Math.random() < C.chance && G.foes.filter(f => f !== this && !f.gone && f.st !== 'wait' && f.awake).length < 2) m = 'call';
    if (m === this.last && m !== 'call' && T.slam && T.reach && Math.random() < .6) m = m === 'slam' && h.l < T.reach - .1 ? 'sweep' : m; return m;
  }
  update(dt) {
    this.t += dt; this.shade(dt); this.s.u.uShroud.value *= .8; const G = this.G, T = this.T, h = this.toHero(), out = G.lantern, half = this.hp < this.max * .5;
    if (this.gone || this.st === 'wait' || G.busy) { if (!this.gone) this.s.play(this.st === 'stun' ? 'stun' : 'idle'); this.end(dt); return; }
    this.shaking(dt); if (this.gone) return;
    if (this.st === 'stun') { if (this.t > this.stunFor) { this.go('idle', 'idle'); this.rest = .3; if (T.hunts) this.angry = true; } }
    else if (this.st === 'gloat') { if (this.t > T.gloat) this.idle(); }
    else if (this.st === 'idle') {
      this.rest -= dt; const hunt = out && this.angry, goal = hunt ? { x: out.x - this.x, z: out.z - this.z } : h, l = len(goal.x, goal.z); if (l > T.stop) this.chase(dt, T.speed * (half ? 1.25 : 1), hunt ? { x: out.x, z: out.z, kind: 'lantern' } : G.hero); else { this.s.play('idle'); this.s.face(h.x, h.z); }
      if (this.rest <= 0) { const m = this.choose(h, l, hunt); if (!m) return this.end(dt); this.last = m; const at = m === 'slam' && hunt && l < T.far + .4 ? goal : h; this.look(at.x, at.z);
        if (m === 'call') { this.go('call', 'call'); this.n = -1; this.calls++; G.sound('bossRoar', { vol: .7 }); } else { this.go(m + '_w', m + '_w'); G.sound('wind', { pitch: .6 }); const s = G.view.scene, d = Math.min(T.far, Math.max(T.far * .5, len(at.x, at.z))); this.hitAt = { x: this.x + Math.cos(this.angle) * d, z: this.z + Math.sin(this.angle) * d }; this.mark = m === 'sweep' ? new Mark(s, { r: T.reach, arc: 1.35 }).at(this.x, this.z, this.angle) : new Mark(s, { r: T.slam }).at(this.hitAt.x, this.hitAt.z); } }
    } else if (this.st.endsWith('_w')) { const W = (half ? T.fast : T.wind) * (1 + this.ease * .5); this.s.t = Math.min(.66, this.t / W * .66); this.mark.fill = Math.min(1, this.t / W); if (this.t > W) { this.unmark(); const m = this.st.slice(0, -2); this.go(m, m); G.sound(m === 'sweep' ? 'bossSweep' : 'swing3'); } }
    else if (this.st === 'sweep') { if (!this.did && this.t > .1) { this.did = true; if (h.l < T.reach + .25 && Math.abs(turnTo(this.angle, Math.atan2(h.z, h.x))) < 1.4) G.hero.hurt(T.sweep, this.x, this.z); } if (this.t > .55) this.after(); }
    else if (this.st === 'slam') { if (!this.did && this.t > .08) this.land(out); if (this.t > .85) { if (this.won) { this.won = false; this.go('gloat', 'call'); G.sound('talk', { pitch: 1.9, vol: 1.6 }); } else this.after(); } }
    else if (this.st === 'call') { const beat = Math.max(.42, T.call.beat - this.calls * .1), n = Math.floor(this.t / beat); this.s.t = Math.min(this.s.t, .55); if (n !== this.n) { this.n = n; if (n < 4) { G.ui.count(this.words[n], this); G.sound('talk', { pitch: .5, vol: 1.6 }); G.view.shake(.1); } else { G.ui.count(null); const a = Math.random() * 6.28; for (const o of this.id === 'east' && half ? [0, 2.1, 4.2] : [0, 2.4]) G.spawn(this.calls % 2 || o ? 'stray' : 'moth', this.home.x + Math.cos(a + o) * 3.6, this.home.z + Math.sin(a + o) * 3, true); this.go('idle', 'idle'); this.rest = 1.2; } } }
    this.end(dt);
  }
  // the slam comes down: on the hero, or on the planted lantern, which goes out
  land(out) { this.did = true; if (this.hp < this.max * this.T.shock) this.shock(); const G = this.G, T = this.T, p = this.hitAt, big = T.slam > 1.5, near = (o, r) => len(o.x - p.x, o.z - p.z) < r; G.sound('bossSlam', { vol: big ? 1 : .6, pitch: big ? 1 : 1.5 }); G.view.shake(big ? .45 : .18); G.sparks.burst(p.x, .1, p.z, big ? 26 : 12, ['#8a7a88', '#b5a6b8', '#6a5a78'], { speed: big ? 5 : 3, up: 3, life: .6, bright: .9 }); if (near(G.hero, T.slam + .2)) G.hero.hurt(T.dmg, p.x, p.z); if (out && near(out, this.angry ? T.slam + .15 : 1.1)) { G.snuff(); G.hero.rest.lantern = Math.min(G.hero.rest.lantern, T.relight); this.won = T.gloat > 0; if (T.hunts !== 'always') this.angry = false; } }
}
