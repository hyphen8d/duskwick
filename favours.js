// The quests of Candlewood's people, once they are home. They plug into quests.js, which knows who is asked what, and keeps the menu. Progress: see there.
//   dough    Osric: bash the air out of the dough in the Flour Cellar       -> his bread fills all hearts (home.js)
//   echo     Posy: hit the stone pipe that her echo hides in, in the Hush   -> it calls out where something is still hidden
//   play     Bram: show him the moves he calls out, on the Little Stage     -> hats, from the trunk beside him
//   bees     Sorrel: lead her bees home with the planted lantern            -> honey at her stall, which fills the hearts
import * as THREE from 'three';
import { Build, glow } from './geo.js';
import { Mark, Sprite } from './view.js';
import { Foe, TUNE } from './actors.js';
import { Home } from './home.js';
import { blob, cutout, dough, echo } from './art/favours.js';
import { CALLS, DOUGH_CARD, ECHO, HATS, HINTS, MENU, TALK } from './words.js';
Object.assign(TUNE, {
  // size: from 3 down to nothing, one for each bash. The smaller it is, the more often it leaps in a row. r and wide: for each size, how big it is and how wide it lands. leash: how far the hero may go before it settles down again
  dough: { hp: 1, speed: 1.7, r: .9, rs: [.5, .55, .75, .95], wide: [1, 1.2, 1.6, 2], dmg: 1, rest: 1.2, wind: .68, air: .45, flop: 1.4, lumps: 4, leash: 12 },
  blob: { hp: 1, speed: 1.7, r: .28, dmg: 0, daze: 1.5 }, // daze: seconds until a lump starts to roll back
  echo: { hits: 3, stays: 2.6, less: .35 }, // stays: seconds on one pipe, and how much less after each hit
  bees: { speed: 4.4, sees: 9.5, home: 5.2 }, // sees: how far off they notice the lantern
  play: { late: 3.2, quick: 6 }, // seconds for a move in the second act, and how many there are
});
export const GIVERS = { osric: 'dough', posy: 'echo', bram: 'play', sorrel: 'bees' };
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], FLOUR = ['#fff4d6', '#f4dcae', '#dfbd8a'], SIZES = ['flat', 'tiny', 'mid', 'big'];
const STAGE = { x0: 13, x1: 18, z0: 33, z1: 35, up: .5, hero: { x: 14.9, z: 34.1 }, prop: { x: 16.7, z: 33.7 }, bram: { x: 18.9, z: 36.4 }, call: { x: 15.5, z: 33.4 } }, MOVES = { attack: 'atk', roll: 'roll', bash: 'bash', lantern: 'plant', flare: 'flare' };
const SWARM = { x: 48.5, z: 30.2 }, HIVES = { x: 68.8, z: 29.6 }, STALL = { x: 70.6, z: 30.6 };
const free = (A, o, gap = .5) => { for (let r = 0; r < 6; r += .4) for (let i = 0; i < 16; i++) { const x = o.x + Math.cos(i * .393) * r, z = o.z + Math.sin(i * .393) * r; if ([[0, 0], [gap, 0], [-gap, 0], [0, gap], [0, -gap]].every(([a, b]) => !A.solid(x + a, z + b)) && !A.round.some(c => len(c.x - x, c.z - z) < c.r + gap)) return { x, z }; } return { x: o.x, z: o.z }; };

// ---- the dough. Blades bounce off. Each bash knocks some air out, and lumps fly off that roll back to it: one that arrives makes it rise again
export class Dough extends Foe {
  constructor(G, x, z) { super(G, 'dough', dough, x, z); this.id = 'dough'; this.sturdy = true; this.home = { x, z }; this.size = 3; const play = this.s.play; this.s.play = (n, again) => play.call(this.s, n === 'idle' || n === 'walk' ? this.pic : n, again); /* it only has one walk for each size */ this.go('sleep', 'big'); }
  get pic() { return SIZES[this.size]; }
  shade(dt) { super.shade(dt); this.s.u.uShroud.value *= .8; }
  wake() {} burn() {}
  start() { this.awake = true; this.hops = 1; this.calm(1); }
  calm(rest = this.T.rest) { this.go('idle', this.pic); this.rest = rest * (.8 + Math.random() * .4); }
  resize(n) { this.size = n; this.r = this.T.rs[n]; this.blob.dispose(); this.blob = new Mark(this.G.view.scene, { r: this.r * 1.15, color: '#000000' }); this.blob.m.uniforms.soft.value = 2; this.blob.alpha = .38; if (n) this.G.ui.boss(n / 3); }
  settle() { this.awake = false; this.unmark(); this.y = 0; this.x = this.home.x; this.z = this.home.z; this.resize(3); this.go('sleep', 'big'); for (const f of this.G.foes) if (f.kind === 'blob') f.gone = f.dead = true; this.G.ui.boss(null); }
  hurt(n, from) {
    const G = this.G; if (this.st === 'sleep' || this.st === 'flat') return false; this.flash = .3; G.sound('bash', { pitch: .55, vol: .6 }); G.sparks.burst(this.x + (from.x - this.x) * .6, .9, this.z + (from.z - this.z) * .6, 6, FLOUR, { speed: 2, up: 1.6 }); if (from === G.hero) G.hero.push(from.x - this.x, from.z - this.z, 5);
    if (G.t > (this.told || 0) && (this.knocks = (this.knocks || 0) + 1) > 2) { this.knocks = 0; this.told = G.t + 12; G.ui.hint(HINTS.doughTip); } return true;
  }
  stun() { this.bashed(); }
  bashed() {
    const G = this.G; if (!this.awake || this.st === 'flop' || this.st === 'flat') return; const was = this.pic; this.unmark(); this.y = 0; G.sound('bossSlam', { vol: .6, pitch: 1.5 }); G.sound('bash', { pitch: .6 }); G.view.shake(.25); G.sparks.burst(this.x, 1, this.z, 36, FLOUR, { speed: 4, up: 3, life: .8 }); this.resize(this.size - 1);
    if (!this.size) { this.awake = false; this.go('flat', 'flat'); Favours.kneaded(G, this); return; } this.go('flop', was + '_o'); const a0 = Math.random() * 6.28, wave = { grown: false }, n = Math.max(2, this.T.lumps - (G.lost.dough || 0)); /* fewer after each loss */
    for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28, b = new Lump(G, this.x + Math.cos(a) * .6, this.z + Math.sin(a) * .6, this, wave); G.area.move(b, .01, .01); b.push(Math.cos(a), Math.sin(a), 13); G.foes.push(b); }
  }
  rise() { if (this.st === 'flat' || !this.awake) return; if (this.size < 3) { this.resize(this.size + 1); if (this.st === 'idle') this.s.play(this.pic, true); } this.G.sound('plant', { pitch: .6 }); this.G.sparks.burst(this.x, 1, this.z, 16, FLOUR, { speed: 1.6, up: 2.4, life: .7 }); }
  update(dt) {
    this.t += dt; this.shade(dt); const G = this.G, T = this.T, h = this.toHero(); if (G.busy || this.st === 'sleep' || this.st === 'flat') { if (this.st === 'sleep') this.s.play('big'); this.end(dt); return; }
    if (len(G.hero.x - this.home.x, G.hero.z - this.home.z) > T.leash) { this.settle(); this.end(dt); return; }
    if (this.st === 'flop') { if (this.t > T.flop) { this.hops = 4 - this.size; this.calm(.15); } }
    else if (this.st === 'idle') { this.rest -= dt; if (h.l > this.r + .7) { const y = Math.abs(Math.sin(this.t * 6)); this.chase(dt, T.speed * (1.3 - this.size * .1) * (.4 + y)); } this.s.play(this.pic); this.s.face(h.x, h.z);
      if (this.rest <= 0 && h.l < 6 && G.area.sees(this, G.hero)) { this.at = { x: G.hero.x, z: G.hero.z }; this.from = { x: this.x, z: this.z }; this.go('wind', this.pic + '_w'); this.mark = new Mark(G.view.scene, { r: T.wide[this.size] }).at(this.at.x, this.at.z); G.sound('wind', { pitch: .5 }); } }
    else if (this.st === 'wind') { this.mark.fill = Math.min(1, this.t / (T.wind + T.air)); if (this.t > T.wind) this.go('leap', this.pic + '_j'); }
    else if (this.st === 'leap') {
      const k = Math.min(1, this.t / T.air); this.y = Math.sin(k * Math.PI) * 1.9; this.mark.fill = (T.wind + this.t) / (T.wind + T.air); G.area.move(this, this.from.x + (this.at.x - this.from.x) * k - this.x, this.from.z + (this.at.z - this.from.z) * k - this.z);
      if (k >= 1) { this.y = 0; this.unmark(); G.sound('bossSlam', { vol: .6, pitch: 1.2 }); G.view.shake(.25); G.sparks.burst(this.x, .1, this.z, 22, FLOUR, { speed: 4, up: 2, life: .6 }); if (len(G.hero.x - this.x, G.hero.z - this.z) < T.wide[this.size] + .2) G.hero.hurt(T.dmg, this.x, this.z); this.calm(--this.hops > 0 ? .15 : T.rest); }
    } this.end(dt);
  }
}
class Lump extends Foe {
  constructor(G, x, z, from, wave) { super(G, 'blob', blob, x, z); this.small = true; this.from = from; this.wave = wave; this.awake = true; this.go('stun', 'hurt'); }
  shade(dt) { super.shade(dt); this.s.u.uShroud.value *= .8; } wake() {} stun() { if (!this.gone) this.die(); }
  hurt() { if (this.gone) return false; this.G.sound('hit'); this.die(); return true; }
  update(dt) {
    this.t += dt; this.shade(dt); if (this.gone) { if (this.s.done) this.dead = true; this.end(dt); return; } if (this.G.busy) { this.end(dt); return; } if (this.st === 'stun') { if (this.t > this.T.daze) this.go('roll', 'walk'); this.end(dt); return; }
    const D = this.from; this.chase(dt, this.T.speed, { x: D.x, z: D.z, kind: 'dough' }); if (len(D.x - this.x, D.z - this.z) < D.r + .45) { this.gone = this.dead = true; if (!this.wave.grown) { this.wave.grown = true; D.rise(); } } this.end(dt);
  }
}

export const Favours = {
  set(G, q, n) { const S = G.state; S.quests[q] = n; S.quests.last = q; G.save(n > 1); G.aims(); },
  once(G, n) { if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; },
  // may they ask yet? Whoever has something more urgent to say says that first
  open(S, q, shown) { const W = S.wood; return W.done > 0 && (q === 'dough' ? !!shown?.has('osricFirst') : q === 'play' ? true : W.sorrel && (q === 'echo' || !!shown?.has('sorrelPaid'))); },
  // what they say, or null for their usual words. Osric never lets him go without a loaf
  talk(G, who, open) {
    const q = GIVERS[who], n = G.state.quests[q], bread = () => { if (who === 'osric') Home.bread(G); };
    if (open) return [TALK[q + 'Ask'], () => { bread(); this.set(G, q, 1); G.hint('quests'); if (q === 'play') this.goAhead(G); if (q === 'bees' && G.area.name === 'wood') this.swarm(G, G.area); }];
    if (n === 1) return q === 'play' && G.area.name === 'wood' ? [TALK.playStart, () => this.curtain(G)] : [TALK[q + 'Wait'], bread];
    if (n === 2) return [TALK[q + 'Thanks'], () => { bread(); this.reward(G, q); }]; return n > 2 && TALK[q + 'After'] ? [TALK[q + 'After']] : null;
  },
  reward(G, q) { const h = G.hero; this.set(G, q, 3); G.sound('secret'); G.sparks.burst(h.x, 1, h.z, 34, GOLD, { speed: 2.6, up: 2.6, g: 1.5, life: 1 }); if (q === 'echo') G.shards(h.x, h.z, 6); if (q === 'bees') this.honey(G, G.area); },
  // ---- every place, each time it is entered
  enter(G, A) {
    const Q = G.state.quests; this.echo?.s.dispose(); this.prop?.dispose(); this.dough = this.echo = this.bees = this.show = this.prop = this.listen = null;
    if (A.name === 'cellar' && Q.dough === 1) { G.foes = G.foes.filter(f => f.room !== 'stones' || f.remove()); const at = free(A, { x: 25.5, z: 20.4 }, 1), D = this.dough = new Dough(G, at.x, at.z); G.foes.push(D); }
    if (A.name === 'hush' && Q.echo === 1) this.haunt(G, A); if (Q.echo > 2 && A.wild && !['road', 'oak'].includes(A.name)) this.listen = 2.5;
    if (A.name === 'wood') { if (Q.play === 1) { const k = STAGE; G.foes = G.foes.filter(f => f.room !== 'stage' || f.remove()); G.person({ who: 'bram', ...k.bram }); A.round.push({ ...k.bram, r: .4 }); this.prop = new Sprite(cutout); this.prop.at(k.prop.x, k.prop.z, k.up); G.view.scene.add(this.prop.obj); } if (Q.bees === 1) this.swarm(G, A); if (Q.bees > 2) this.honey(G, A); }
    if (A.name === 'town') { this.at = null; if (Q.play === 1) this.away(G, 'bram'); if (Q.play > 2) this.trunk(G, A); }
  },
  // someone isn't in the square now
  away(G, who) { const f = G.folk.find(p => p.who === who); if (!f) return; f.s.dispose(); G.folk = G.folk.filter(p => p !== f); this.clear(G, f); },
  clear(G, f) { G.things = G.things.filter(t => t.do !== 'talk' || t.x !== f.x || t.z !== f.z); G.area.round = G.area.round.filter(c => len(c.x - f.x, c.z - f.z) > .1); G.area.nav = null; },
  goAhead(G) { const f = G.folk.find(p => p.who === 'bram'); if (!f || G.area.name !== 'town') return; this.clear(G, f); G.leave(f, { x: 34, z: 27.4 }); },
  // ---- the dough
  fell(G) { if (this.dough?.met) G.lost.dough = (G.lost.dough || 0) + 1; },
  async meet(G) { const D = this.dough; D.met = true; G.busy++; G.pan = { x: D.x - .6, z: D.z - .6 }; G.hero.look(D.x - G.hero.x, D.z - G.hero.z); G.hero.go('free'); await G.wait(.8); D.s.play('big_j', true); G.sound('bossRoar', { pitch: 1.7, vol: .6 }); G.ui.text(DOUGH_CARD.name, DOUGH_CARD.t); await G.wait(2.4); G.ui.text(null); await G.say(TALK.doughIn); G.pan = null; D.start(); G.ui.boss(1, 'dough'); G.busy--; G.hint('doughTip'); },
  async kneaded(G, D) { this.dough = null; G.busy++; G.cleared.add('stones'); this.set(G, 'dough', 2); G.stop(.12); for (const f of G.foes) if (f.kind === 'blob' && !f.gone) f.die(); G.pan = { x: D.x, z: D.z }; await G.wait(1); G.ui.boss(null); await G.say(TALK.doughOut); G.sparks.burst(D.x, .4, D.z, 30, FLOUR, { speed: 2, up: 2.4 }); G.sound('pickup'); D.gone = D.dead = true; G.hero.heal(20); G.pan = null; G.busy--; },
  // ---- the echo. on: the pipe it sits on. It starts at the first pipe, and once it has fled from there it stays with the three
  haunt(G, A) { const far = G.shown.has('echoRuns'), on = far ? A.trio[1] : A.pipes.find(p => p.room === 'hall'), s = new Sprite(echo, { shadow: false }); G.view.scene.add(s.obj); this.echo = { s, on, far, hits: 0, t: 0, x: on.x, z: on.z, y: 2.4, l: G.view.light({ x: on.x, y: 2.4, z: on.z, color: '#ffd27a', power: 6, range: 4.5 }) }; },
  hop(G, A) { const E = this.echo, to = A.trio.filter(p => p !== E.on); E.on = to[Math.floor(Math.random() * to.length)]; E.t = 0; E.s.play('hop', true); G.sound('memory', { pitch: 1.5 + Math.random() * .4, vol: .7 }); },
  // singing.js tells of every pipe that was struck
  rang(G, p) {
    const E = this.echo; if (!E || G.state.quests.echo !== 1) return; if (E.far && p.room === 'trio') p.rest = Math.min(p.rest, .9); if (p !== E.on || G.busy) return; G.sparks.burst(p.x, 2.4, p.z, 30, GOLD, { speed: 3.4, up: 2.4, life: 1 }); G.sound('secret', { vol: .5, pitch: 1.3 });
    if (!E.far) { E.far = true; E.on = G.area.trio[1]; E.flee = 1.4; this.once(G, 'echoRuns'); G.save(); } else if (++E.hits >= TUNE.echo.hits) this.caught(G); else this.hop(G, G.area);
  },
  async caught(G) { const E = this.echo, h = G.hero; G.busy++; this.set(G, 'echo', 2); E.got = true; await G.wait(.9); await G.say(TALK.echoGot); G.sound('pickup'); G.sparks.burst(h.x, 1.4, h.z, 30, GOLD, { speed: 2.4, up: 2.4 }); G.view.lights.delete(E.l); E.s.dispose(); this.echo = null; h.heal(4); G.busy--; },
  float(G, A, dt) {
    const E = this.echo, h = G.hero, T = TUNE.echo, near = len(E.on.x - h.x, E.on.z - h.z); let to = { x: E.on.x, z: E.on.z, y: E.on.room === 'trio' ? 2.55 : 2.35 }; if (E.got) to = { x: h.x + .7, z: h.z - .7, y: 1.3 };
    if (E.flee > 0) { E.flee -= dt; E.y += dt * 4; E.x += (to.x - E.x) * dt * .6; E.z += (to.z - E.z) * dt * .6; } else { const k = 1 - Math.exp(-dt * 9); for (const a of ['x', 'y', 'z']) E[a] += (to[a] - E[a]) * k; } E.s.at(E.x, E.z, E.y + Math.sin(G.t * 5) * .08); E.s.step(dt); if (E.s.name === 'hop' && E.s.t > .4) E.s.play('idle'); Object.assign(E.l, { x: E.x, y: E.y, z: E.z });
    if (Math.random() < dt * 8) G.sparks.add({ x: E.x + (Math.random() - .5) * .8, y: E.y + .4, z: E.z + (Math.random() - .5) * .5, vy: .8, life: .9, color: GOLD[Math.floor(Math.random() * 3)], size: 2, bright: 1.7 }); if (!G.playing || G.busy || E.got) return;
    E.ring = (E.ring || 0) - dt; if (near < 9 && E.ring < 0) { E.ring = 1.8; G.sound('memory', { pitch: 1.9, vol: .5 * (1 - near / 10) }); }
    if (E.far && len(A.trioAt.x - h.x, A.trioAt.z - h.z) < 3.6) { if (this.once(G, 'echoTrio')) return; if ((E.t += dt) > T.stays - E.hits * T.less) this.hop(G, A); }
  },
  // from then on it tells him, a moment after he comes into a place, whether anything is still hidden there
  hidden(G, A) { return G.things.some(t => t.shine) || !!Home.spot || !!A.crack && !A.crack.gone || G.drops.some(d => d.big); },
  // ---- the rehearsal. The Little Stage opens up for it, and closes behind him again
  boards(A, open) { const { x0, x1, z0, z1 } = STAGE; if (open) { this.was = []; for (let z = z0 - 1; z <= z1; z++) for (let x = x0 - 1; x <= x1; x++) { this.was.push([x, z, A.grid[z * A.w + x]]); A.set(x, z, x >= x0 && x < x1 && z >= z0 && z < z1 ? 0 : 1); } } else for (const o of this.was) A.set(...o); },
  async curtain(G) {
    const A = G.area, h = G.hero, k = STAGE; if (G.fighting) return; G.busy++; G.snuff(true); G.fadeTo = 1; await G.wait(.8); this.boards(A, true); Object.assign(h, { ...k.hero, y: k.up }); h.go('free'); h.look(1, .2); G.pan = { x: 15.6, z: 35 }; G.view.focus.set(15.6, .6, 35); G.fadeTo = 0; await G.wait(.9); G.sound('lampLit', { vol: .6 }); this.light = G.view.light({ x: 15.6, y: 3.4, z: 35.4, color: '#ffd89a', power: 16, range: 8 });
    const all = Object.keys(MOVES), quick = []; while (quick.length < TUNE.play.quick) { const m = all[Math.floor(Math.random() * all.length)]; if (m !== quick.at(-1)) quick.push(m); } this.show = { list: [...all, ...quick], first: all.length, n: 0, gap: .5, t: 0, was: h.st }; G.busy--;
  },
  rehearse(G, dt) {
    const P = this.show, h = G.hero, k = STAGE, call = (t) => G.ui.count(t, k.call); for (const r in h.rest) h.rest[r] = 0; h.y = k.up; if (this.up > 0 && (this.up -= dt) <= 0) this.prop.play('rise', true); const L = G.lantern; if (L && !L.raised) { L.raised = true; for (const o of L.o.children) o.position.y += k.up; } if (G.busy) return;
    const st = h.st, began = st !== P.was || st === 'atk' && h.combo !== P.combo ? st : null; P.was = st; P.combo = h.combo; if (P.gap > 0) { P.gap -= dt; if (P.gap <= 0) { if (P.n === P.list.length) { this.bow(G); return; } if (P.n === P.first && !P.two) { P.two = true; call(null); G.say(TALK.playTwo); P.gap = .4; return; } P.t = 0; call(CALLS[P.list[P.n]]); G.sound('ui', { pitch: 1.2 }); } return; }
    const want = P.list[P.n]; P.t += dt; if (began === MOVES[want]) { P.n++; P.gap = P.n > P.first ? .8 : 1.2; call(CALLS.good[P.n % 4]); G.sound('clear', { vol: .6 }); G.sparks.burst(h.x, 1.8, h.z, 22, GOLD, { speed: 2.6, up: 2.4, life: .9 }); if (['attack', 'bash', 'flare'].includes(want)) { this.prop.play('fall', true); this.up = .9; G.sound('stepWood'); } return; }
    if (P.t > (P.n < P.first ? 6 : TUNE.play.late)) { if (P.n < P.first) { P.t = 0; call(CALLS[want]); } else { call(CALLS.late); P.gap = .9; } }
  },
  async bow(G) {
    const A = G.area, h = G.hero, k = STAGE; this.show = null; G.busy++; G.ui.count(null); this.set(G, 'play', 3); G.sound('secret'); for (let i = 0; i < 5; i++) { G.sparks.burst(13.4 + i * 1.1, 3, 34 + (i % 2), 30, ['#d8694e', '#ffd27a', '#74ac55', '#fff6dc'], { speed: 3.4, up: 2.4, g: 1.6, life: 1.5 }); await G.wait(.22); } await G.say(TALK.playOut); G.fadeTo = 1; await G.wait(.8); G.snuff(true); this.boards(A, false); h.y = 0; const at = free(A, { x: 16.6, z: 36.6 }); h.x = at.x; h.z = at.z; h.go('free'); G.view.lights.delete(this.light); G.pan = null; G.fadeTo = 0; await G.wait(.7); G.busy--; this.hats(G);
  },
  trunk(G, A) { const at = free(A, { x: 28.3, z: 29.3 }, .6), g = new THREE.Group(), b = new Build(); b.whole(() => { b.box('plank', 0, 0, 0, 1.25, .55, .75, { tint: [1.2, .75, .7] }); for (const x of [-.45, .45]) b.box('brass', x, 0, 0, .1, .57, .79); b.box('plank', 0, .5, -.42, 1.25, .75, .12, { tint: [1.2, .75, .7], lean: 0 }); b.box('tile', -.25, .55, .05, .5, .14, .4, { tint: [1.3, 1, .9] }); b.box('brass', .3, .55, 0, .36, .22, .34, { turn: .4, tint: [1.4, 1.3, .8] }); }); b.mesh(g); g.position.set(at.x, 0, at.z); g.rotation.y = Math.PI / 4; A.group.add(g); A.round.push({ ...at, r: .62 }); A.nav = null; G.things.push({ x: at.x, z: at.z, r: 1.7, do: 'hat', tall: 1.7, use: () => this.hats(G) }); },
  hats(G) {
    const S = G.state, d = document.createElement('div'), h = document.createElement('h2'), close = () => { G.paused = false; G.ui.close(); G.save(); }; h.textContent = HATS.title; d.className = 'btns glass'; G.paused = true;
    for (const [k, c] of [['', '#7a4334'], ['brim', '#8a5038'], ['miner', '#c2d2da'], ['crown', '#f4bc48']]) { const b = G.ui.button(HATS[k || 'own'], () => { S.hat = k; close(); G.hero.dress(); G.sound('secret', { vol: .6 }); G.sparks.burst(G.hero.x, 1.8, G.hero.z, 24, GOLD, { speed: 2, up: 2, life: .8 }); }, S.hat === k ? '' : 'quiet'), i = document.createElement('i'); i.style.background = c; b.prepend(i); d.append(b); } G.ui.open('hats', h, d, G.ui.button(MENU.done, close, 'quiet'));
  },
  // ---- the bees. They fly to the planted lantern, and wait where they are when it goes out. at: where they got to, kept until he goes back to town
  swarm(G, A) { const at = this.at ||= { ...SWARM }, m = new THREE.InstancedMesh(new THREE.BoxGeometry(.1, .09, .1), glow('#ffd25a', 1.7), 24); m.frustumCulled = false; A.group.add(m); this.bees = { at, m, k: 1, seed: Array.from({ length: 24 }, (_, i) => [i * 2.4, .5 + (i * 7 % 10) / 14, .7 + (i * 3 % 8) / 6]), l: G.view.light({ x: at.x, y: 1.4, z: at.z, color: '#ffc25e', power: 6, range: 5 }) }; },
  fly(G, dt) {
    const B = this.bees, p = B.at, L = G.lantern, T = TUNE.bees, h = G.hero, M = this.M ||= new THREE.Matrix4(); let to = B.home ? HIVES : L && len(L.x - p.x, L.z - p.z) < T.sees ? L : null; if (to) { const x = to.x - p.x, z = to.z - p.z, d = len(x, z), v = Math.min(d, T.speed * dt); if (d > .1) { p.x += x / d * v; p.z += z / d * v; } } if (B.home) B.k = Math.max(0, B.k - dt * .5);
    B.seed.forEach(([a, r, y], i) => { const v = 2.2 + (i % 5) * .5, w = r * (.4 + B.k * .9); B.m.setMatrixAt(i, M.makeTranslation(p.x + Math.sin(G.t * v + a) * w, y + Math.sin(G.t * 3 + a) * .2, p.z + Math.cos(G.t * v * .9 + a) * w)); }); B.m.instanceMatrix.needsUpdate = true; B.l.x = p.x; B.l.z = p.z; const near = len(p.x - h.x, p.z - h.z); B.hum = (B.hum || 0) - dt; if (near < 9 && B.hum < 0) { B.hum = .55; G.sound('coins', { pitch: .5, vol: .12 * (1 - near / 10) }); }
    if (!G.playing || G.busy || B.home) return; if (near < 7.5 && !G.fighting) { if (!this.once(G, 'beesSeen') && !to) G.hint('beesTip'); } if (len(HIVES.x - p.x, HIVES.z - p.z) < T.home) this.hived(G);
  },
  async hived(G) { const B = this.bees; B.home = true; G.busy++; this.set(G, 'bees', 2); G.pan = { x: HIVES.x + .5, z: HIVES.z + 1 }; G.sound('secret'); await G.wait(1.8); G.sparks.burst(HIVES.x, 1, HIVES.z, 34, GOLD, { speed: 2.4, up: 2.4, life: 1 }); await G.wait(.4); B.m.visible = false; G.view.lights.delete(B.l); this.bees = this.at = null; await G.say(TALK.beesHome); G.pan = null; G.busy--; },
  honey(G, A) { G.foes = G.foes.filter(f => f.room !== 'stall' || f.remove()); G.view.light({ x: 71.4, y: 2, z: 30.4, color: '#ffc06a', power: 7, range: 6 }); G.things.push({ ...STALL, r: 1.6, do: 'honey', tall: 2, use: () => { const h = G.hero; if (G.fighting) return; G.sound('pickup'); if (h.hp < h.max) { h.heal(h.max); G.sound('heart'); G.save(true); } else G.ui.hint(HINTS.teaFull, 2.5); } }); },
  // ---- once a step
  step(G, A, dt) {
    if (this.prop) { this.prop.step(dt); } if (this.echo) this.float(G, A, dt); if (this.bees) this.fly(G, dt); if (this.show) this.rehearse(G, dt); if (!G.playing || G.busy) return;
    const D = this.dough, h = G.hero; if (D && !D.awake && D.st === 'sleep' && len(h.x - D.x, h.z - D.z) < 5.4 && A.sees(h, D)) { if (D.met) { D.start(); G.ui.boss(1, 'dough'); } else this.meet(G); }
    if (this.listen !== null && !G.fighting && (this.listen -= dt) < 0) { this.listen = null; const some = this.hidden(G, A), key = 'echoNone' + A.name; if (some || !G.shown.has(key)) { if (!some) G.shown.add(key); G.sound('memory', { pitch: 1.6 }); G.ui.hint(some ? ECHO.some : ECHO.none, 4); } }
  },
};
