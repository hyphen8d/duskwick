// The quests of the last three zones, two in each. They plug into quests.js, which knows who is asked what, and keeps the menu. Progress: see there.
//   echo     Posy: hit the guide bells that her echo sits on, in the Echo Stair   -> it calls out where something is still hidden
//   flour    Saffi: follow the coloured hoofprints over the Moor                  -> a patchwork cloak, and a goat by the mill. (The name is from an older quest)
//   dough    Dov: bash the air out of the dough in front of the inn               -> Osric's bread fills all hearts (home.js)
//   fish     Nell: fish from the jetty, with the lantern and the sword            -> a hat, on the hook beside her
//   lamps    Kit: light four lanterns in the Old Works and hold them              -> the planted lantern reaches further (plant in main.js)
//   plates   Aldous: put a brass plate on three great lanterns                    -> one more glass for the lantern (home.js)
import * as THREE from 'three';
import { Area } from './area.js';
import { Build, cyl, glow } from './geo.js';
import { Mark, Sprite, patch } from './view.js';
import { Foe, TUNE } from './actors.js';
import { Home } from './home.js';
import { Favours } from './favours.js';
import { blob, dough, echo } from './art/favours.js';
import { catches } from './art/errands.js';
import { DOUGH_CARD, ECHO, HINTS, TALK } from './words.js';
Object.assign(TUNE, {
  // size: from 3 down to nothing, one for each bash. The smaller it is, the more often it leaps in a row. r and wide: for each size, how big it is and how wide it lands. leash: how far the hero may go before it settles down again
  dough: { hp: 1, speed: 1.8, r: .9, rs: [.5, .55, .75, .95], wide: [1, 1.2, 1.6, 2], dmg: 2, rest: 1.15, wind: .66, air: .45, flop: 1.4, lumps: 5, leash: 12 },
  blob: { hp: 1, speed: 1.8, r: .28, dmg: 0, daze: 1.5 }, // daze: seconds until a lump starts to roll back
  echo: { hits: 4, stays: 5, less: .35 }, // hits: after the first bell. stays: seconds on one bell while he stands near it, and how much less after each hit
  fish: { speed: 2.6, air: 1.05, quick: .9, big: 3 }, // air: seconds a catch is up in the air, quick: the big one. big: how often that one has to be hit
  yard: { far: 13 }, // how far he may go from the four lanterns
});
export const ERRANDS = { posy: 'echo', saffi: 'flour', dov: 'dough', nell: 'fish', kit: 'lamps', aldous: 'plates' };
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], FLOUR = ['#fff4d6', '#f4dcae', '#dfbd8a'], SIZES = ['flat', 'tiny', 'mid', 'big'], DYES = ['#ff80a8', '#6ab4ff', '#ffe04a', '#8ae07a'], FOAM = ['#bfe6e4', '#7fc4c8', '#e8fbf6'];
const DOORSTEP = { x: 51.4, z: 15 }, JETTY = { x0: 13.4, x1: 19, z: 26, water: 29.5 }, HOOK = { x: 18.4, z: 25.6 }, YARD = { x: 58, z: 13 };
const POSTS = [[56.6, 8.8], [62, 12.6], [55.6, 15.8], [61.6, 16.8]], WAVES = [['snuff', 'snuff'], ['snuff', 'snuff', 'shardlet', 'shardlet'], ['snuff', 'snuff', 'snuff', 'shardling']];
const PLATES = { town: (A) => ({ x: A.great.x, z: A.great.z, r: .92, y: 1.5 }), moor: (A) => ({ x: A.tower.x, z: A.tower.z, r: 1.72, y: 1.3 }), mere: (A) => ({ x: A.tower.x, z: A.tower.z, r: 1.9, y: 1.4 }) };
// the nearest free floor to a spot
const free = (A, o, gap = .5) => { for (let r = 0; r < 6; r += .4) for (let i = 0; i < 16; i++) { const x = o.x + Math.cos(i * .393) * r, z = o.z + Math.sin(i * .393) * r; if ([[0, 0], [gap, 0], [-gap, 0], [0, gap], [0, -gap]].every(([a, b]) => !A.solid(x + a, z + b)) && !A.round.some(c => len(c.x - x, c.z - z) < c.r + gap)) return { x, z }; } return { x: o.x, z: o.z }; };
// hoofprints along a way, two by two. All of them are one mesh
const PRINT = new THREE.BoxGeometry(.13, .02, .2);
function prints(A, way) {
  const list = []; let gone = 0; for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], d = len(b.x - a.x, b.z - a.z); for (; gone < d; gone += .55) { const t = gone / (d || 1), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, turn = Math.atan2(b.x - a.x, b.z - a.z), s = list.length % 4 < 2 ? .17 : -.17; list.push([x + Math.cos(turn) * s, z - Math.sin(turn) * s, turn]); } gone -= d; }
  if (!list.length) return; const m = new THREE.InstancedMesh(PRINT.clone(), patch(glow('#ffffff', 1.1), 'flat'), list.length), o = new THREE.Object3D(), c = new THREE.Color(); m.frustumCulled = false; list.forEach(([x, z, turn], i) => { o.position.set(x, .04, z); o.rotation.y = turn; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(DYES[Math.floor(i / 4) % 4])); }); A.group.add(m);
}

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
    if (!this.size) { this.awake = false; this.go('flat', 'flat'); Errands.kneaded(G, this); return; } this.go('flop', was + '_o'); const a0 = Math.random() * 6.28, wave = { grown: false }, n = Math.max(2, this.T.lumps - (G.lost.dough || 0)); /* fewer after each loss */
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

export const Errands = {
  set: Favours.set, once: Favours.once,
  // may they ask yet? Whoever has something more urgent to say says that first
  open(S, q, shown) {
    const W = S.works, has = (n) => !!shown?.has(n); return q === 'echo' ? S.moor.done > 0 && S.wood.sorrel : q === 'flour' ? S.moor.done > 0 && has('dyerThanks') : q === 'dough' ? S.mere.done > 0 : q === 'fish' ? S.mere.done > 0 && S.mere.nell : q === 'lamps' ? W.done > 0 || W.sparks.includes('shade') : W.done > 0 && W.night && has('aldousMap');
  },
  // what they say, or null for their usual words
  talk(G, who, open, once) {
    const q = ERRANDS[who], n = G.state.quests[q], A = G.area; if (who === 'nell' && A.name !== 'mere') return null;
    if (open) return [TALK[q + 'Ask'], () => { this.set(G, q, 1); G.hint('quests'); if (q === 'flour') this.trail(G, A); if (q === 'dough') this.rise(G, A); if (q === 'fish') this.angle(G, A); if (q === 'plates') this.brass(G, A); }];
    if (n === 1) return [TALK[q + 'Wait']]; if (n === 2) return [TALK[q + 'Thanks'], () => this.reward(G, q)]; return n > 2 && TALK[q + 'After'] && once(q + 'After') ? [TALK[q + 'After']] : null;
  },
  reward(G, q) { const h = G.hero; this.set(G, q, 3); G.sound('secret'); G.sparks.burst(h.x, 1, h.z, 34, GOLD, { speed: 2.6, up: 2.6, g: 1.5, life: 1 }); if (q === 'echo') G.shards(h.x, h.z, 6); if (q === 'plates') Home.glass(G, 'five'); },
  // ---- every place, each time it is entered
  enter(G, A) {
    const Q = G.state.quests; this.echo?.s.dispose(); this.catch?.shade.dispose(); this.catch?.s.dispose(); this.dough = this.echo = this.listen = this.goat = this.catch = this.yard = null; if (A.name === 'works') G.zone.flareInFight = false;
    if (Q.echo > 2 && A.wild && !['road', 'oak'].includes(A.name)) this.listen = 2.5; if (A.name === 'stair' && Q.echo === 1) this.haunt(G, A);
    if (Q.flour === 1) this.trail(G, A);
    if (A.name === 'mere') { if (Q.dough === 1) this.rise(G, A); if (Q.fish === 1) this.angle(G, A); this.hang(G, A); }
    if (A.name === 'works' && Q.lamps) this.posts(G, A); if (Q.plates && PLATES[A.name]) this.brass(G, A);
  },
  // nobody else waits in these rooms while there is something to do there
  empty(G, ...rooms) { G.foes = G.foes.filter(f => !rooms.includes(f.room) || f.remove()); },
  fell(G) { if (this.dough?.met) G.lost.dough = (G.lost.dough || 0) + 1; },
  // main.js asks at every blow
  strike(G, h, reach) { return (this.echo ? this.ring(G, h, reach) : 0) + (this.catch ? this.swing(G, h) : 0); },

  // ---- the echo. on: the bell it sits on. It starts in the first room, and flees to a room next door with every hit
  haunt(G, A) {
    const top = A.chambers.filter(r => r.r === 2).sort((a, b) => Math.abs(a.x - A.start.x) - Math.abs(b.x - A.start.x))[0], b = new Build(), bells = [{ id: 'hall', x: A.start.x, z: A.start.z - 1, next: [top.id] }, ...A.chambers.map(r => ({ id: r.id, x: r.x, z: r.z, next: A.chambers.filter(o => Math.abs(o.c - r.c) + Math.abs(o.r - r.r) === 1).map(o => o.id) }))];
    const clear = (p) => ![...A.memories, A.logbook].some(m => len(m.x - p.x, m.z - p.z) < 1.8);
    b.whole(() => { for (const o of bells) { const p = [[-1, -1.6], [1.2, -1.6], [-1.8, .6], [0, -.4], [1.6, 1]].map(([x, z]) => free(A, { x: o.x + x, z: o.z + z }, .7)).find(clear) || free(A, o, .7); Object.assign(o, p, { rest: 0 }); for (const s of [-.5, .5]) b.box('beam', o.x + s, 0, o.z, .14, 1.75, .14, { tint: [1.35, 1.25, 1.1] }); b.box('beam', o.x, 1.7, o.z, 1.3, .15, .2, { tint: [1.35, 1.25, 1.1] }); b.shape('brass', cyl(.13, .34, .5, 10), o.x, 1.02, o.z, { tint: [1.2, 1.1, .9] }); b.shape('brass', cyl(.07, .07, .14, 6), o.x, .92, o.z); A.round.push({ x: o.x, z: o.z, r: .45 }); } }); b.mesh(A.group); A.nav = null;
    const on = bells[0], s = new Sprite(echo, { shadow: false }); G.view.scene.add(s.obj); this.echo = { s, bells, on, was: null, hits: -1, t: 0, x: on.x, z: on.z, y: 2.4, l: G.view.light({ x: on.x, y: 2.4, z: on.z, color: '#ffd27a', power: 7, range: 5 }) };
  },
  ring(G, h, reach) {
    const E = this.echo; let n = 0; for (const b of E.bells) { const x = b.x - h.x, z = b.z - h.z, l = len(x, z); if (b.rest > 0 || l > reach + .6 || l > .95 && Math.cos(Math.atan2(z, x) - h.angle) < .2) continue; n++; b.rest = .5; G.sound('pipe', { pitch: 1.7, vol: .7 }); G.sparks.burst(b.x, 1.3, b.z, 14, GOLD, { speed: 2.4, up: 2, life: .6 }); if (b !== E.on || G.busy || E.got) continue;
      G.sparks.burst(b.x, 2.4, b.z, 30, GOLD, { speed: 3.4, up: 2.4, life: 1 }); G.sound('secret', { vol: .5, pitch: 1.3 }); if (++E.hits >= TUNE.echo.hits) { this.caught(G); continue; } this.flit(G); if (!E.hits) this.once(G, 'echoRuns'); } return n;
  },
  // to a bell next door, and not straight back if there is another way
  flit(G) { const E = this.echo, all = E.bells.filter(b => E.on.next.includes(b.id)), to = all.filter(b => b !== E.was); E.was = E.on; E.on = (to.length ? to : all)[Math.floor(Math.random() * (to.length || all.length))]; E.t = 0; E.flee = .8; E.s.play('hop', true); G.sound('memory', { pitch: 1.5 + Math.random() * .4, vol: .7 }); },
  async caught(G) { const E = this.echo, h = G.hero; G.busy++; this.set(G, 'echo', 2); E.got = true; await G.wait(.9); await G.say(TALK.echoGot); G.sound('pickup'); G.sparks.burst(h.x, 1.4, h.z, 30, GOLD, { speed: 2.4, up: 2.4 }); G.view.lights.delete(E.l); E.s.dispose(); this.echo = null; h.heal(4); G.busy--; },
  float(G, A, dt) {
    const E = this.echo, h = G.hero, T = TUNE.echo, near = len(E.on.x - h.x, E.on.z - h.z), to = E.got ? { x: h.x + .7, z: h.z - .7, y: 1.3 } : { x: E.on.x, z: E.on.z, y: 2 }; for (const b of E.bells) b.rest -= dt;
    if (E.flee > 0) { E.flee -= dt; E.y += dt * 1.6; const d = len(to.x - E.x, to.z - E.z) || 1; E.x += (to.x - E.x) / d * dt * 5; E.z += (to.z - E.z) / d * dt * 5; } else { const k = 1 - Math.exp(-dt * 5); for (const a of ['x', 'y', 'z']) E[a] += (to[a] - E[a]) * k; } E.s.at(E.x, E.z, E.y + Math.sin(G.t * 5) * .08); E.s.step(dt); if (E.s.name === 'hop' && E.s.t > .4) E.s.play('idle'); Object.assign(E.l, { x: E.x, y: E.y, z: E.z });
    if (Math.random() < dt * 8) G.sparks.add({ x: E.x + (Math.random() - .5) * .8, y: E.y + .4, z: E.z + (Math.random() - .5) * .5, vy: .8, life: .9, color: GOLD[Math.floor(Math.random() * 3)], size: 2, bright: 1.7 }); if (!G.playing || G.busy || E.got) return;
    // it calls, and a few sparks fly from him the way it went
    if ((E.call = (E.call || 0) - dt) < 0) { E.call = 1.7; G.sound('memory', { pitch: 1.9, vol: Math.max(.12, .5 * (1 - near / 16)) }); if (near > 4 && !G.fighting) E.way = A.route(h, E.on).slice(0, 9).map((p, i) => ({ ...p, t: i * .06 })); }
    for (const p of E.way || []) if (p.t >= 0 && (p.t -= dt) < 0) for (let i = 0; i < 3; i++) G.sparks.add({ x: p.x + (Math.random() - .5) * .3, y: .5 + i * .15, z: p.z + (Math.random() - .5) * .3, vy: .5, life: .8, color: GOLD[i], size: 2, bright: 2 });
    if (!G.fighting && near < 4.5 && E.hits >= 0 && (E.t += dt) > T.stays - E.hits * T.less) this.flit(G);
  },
  // from then on it tells him, a moment after he comes into a place, whether anything is still hidden there
  hidden(G, A) { return G.things.some(t => t.shine) || !!Home.spot || !!A.crack && !A.crack.gone || G.drops.some(d => d.big); },

  // ---- the hoofprints: where they lead in each place, and what there is at the end
  trail(G, A) {
    const S = G.state, n = S.trail, go = (a, b, via = []) => { const way = [a, ...via, b]; prints(A, [a, ...way.slice(1).flatMap((to, i) => [...A.route(way[i], to), to])]); };
    if (A.name === 'town') go({ x: 47.6, z: 33.2 }, { x: 22.5, z: 37.6 }, [{ x: 36, z: 28.4 }, { x: 25, z: 30.4 }, { x: 22.5, z: 33 }]); // along the road, never where his light finds no way
    if (A.name === 'moor' && !n) { const at = free(A, { x: 13, z: 62.4 }, .5); go(A.start, at, [{ x: 21, z: 23 }, { x: 33, z: 30.4 }, { x: 20.6, z: 47 }]); this.crumbs(A, at); G.secret({ ...at, r: 1.9, do: 'memory', tall: 1.4, use: (o) => this.clue(G, o) }); }
    if (A.name === 'moor' && n) this.east(A, go);
    if (A.name === 'fold') { const at = free(A, { x: 24, z: 10 }, .5); go({ x: 7, z: 14 }, { x: 11, z: 9.6 }); go({ x: 18.8, z: 9.4 }, at); const f = G.person({ who: 'dyed', ...at }); G.things.pop(); G.view.light({ x: at.x + .6, y: 1.5, z: at.z + .6, color: '#ffd0a0', power: 5, range: 5 }); this.goat = { f, ...at }; if (n < 2) { S.trail = 2; G.save(); } }
  },
  east(A, go) { const [a, b] = [A.gaps[0].a, A.gaps[0].b]; go({ x: 13, z: 61.4 }, a, [{ x: 20.6, z: 47 }, { x: 33, z: 31.6 }, { x: 46, z: 41 }, { x: 57, z: 46.6 }]); go(b, { x: A.fold.x, z: A.fold.z + .8 }); },
  // what is left of the flowers: a chewed sack, and petals all round it
  crumbs(A, { x, z }) { const g = new THREE.Group(), b = new Build(); b.whole(() => { b.box('cloth', 0, 0, 0, .7, .42, .5, { turn: .5, tint: [1.6, 1.3, .9] }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .4 + (i % 5) * .2; b.box('pale', Math.cos(a) * r, .01, Math.sin(a) * r, .1, .04, .1, { turn: a, tint: [2.6, 2, .4] }); } }); b.mesh(g); g.position.set(x, 0, z); A.group.add(g); },
  async clue(G, o) { const S = G.state, A = G.area; if (G.fighting) return; G.gone(o); G.busy++; G.hero.look(o.x - G.hero.x, o.z - G.hero.z); G.hero.go('free'); G.sparks.burst(o.x, .4, o.z, 24, DYES, { speed: 1.6, up: 2, g: 1.5, life: .9 }); G.sound('memory'); S.trail = 1; this.set(G, 'flour', 1); await G.wait(.4); await G.say(TALK.flourGorse); this.trail(G, A); G.busy--; },
  // he has jumped the crack: they come out of the dark
  ambush(G, A) { const g = this.goat; g.met = true; ['stray', 'stray', 'kite'].forEach((k, i) => { const a = i * 2.1 + .6, p = free(A, { x: g.x - 1 + Math.cos(a) * 2, z: g.z - 1 + Math.sin(a) * 1.8 }, .4); G.spawn(k, p.x, p.z, true).room = 'goat'; }); G.sound('wind'); this.once(G, 'goatHelp'); },
  async found(G) {
    const { f, x, z } = this.goat, S = G.state, A = G.area, [a, b] = [A.gaps[0].a, A.gaps[0].b]; this.goat = null; G.busy++; G.hero.go('free'); S.trail = 3; this.set(G, 'flour', 2); G.pan = { x, z }; await G.aside(f); G.sound('secret'); await G.say(TALK.goatFound); G.sparks.burst(x, .8, z, 40, DYES, { speed: 2.6, up: 2.4, g: 2, life: 1 }); await G.wait(.3); G.pan = f;
    f.anim = 'walk'; for (const p of [...A.route(f, b), b]) for (let d = 9; d > .05;) { const u = p.x - f.x, v = p.z - f.z; d = len(u, v); const s = Math.min(d, .09); f.x += u / (d || 1) * s; f.z += v / (d || 1) * s; f.s.face(u, v); f.s.at(f.x, f.z); await G.wait(.02); }
    G.sound('sheep', { pitch: 1.2 }); await G.wait(.4); G.sound('swing'); for (let k = 0; k < 1; k += .03) { f.x = b.x + (a.x - b.x) * k; f.z = b.z + (a.z - b.z) * k; f.s.face(a.x - b.x, a.z - b.z); f.s.at(f.x, f.z, Math.sin(k * Math.PI) * 2.2); await G.wait(.02); } Object.assign(f, a); f.s.at(a.x, a.z, 0); f.anim = null; G.sound('stepStone'); G.sparks.burst(a.x, .1, a.z, 14, DYES, { speed: 2, up: 1.6, life: .6 }); await G.wait(.3); G.leave(f, A.out); await G.wait(1.6); G.pan = null; G.hero.heal(4); G.aims(); G.busy--;
  },

  // ---- the dough
  rise(G, A) { this.empty(G, 'square', 'street'); const at = free(A, DOORSTEP, 1), D = this.dough = new Dough(G, at.x, at.z); G.foes.push(D); },
  async meet(G) { const D = this.dough; D.met = true; G.busy++; G.pan = { x: D.x - .6, z: D.z - .6 }; G.hero.look(D.x - G.hero.x, D.z - G.hero.z); G.hero.go('free'); await G.wait(.8); D.s.play('big_j', true); G.sound('bossRoar', { pitch: 1.7, vol: .6 }); G.ui.text(DOUGH_CARD.name, DOUGH_CARD.t); await G.wait(2.4); G.ui.text(null); await G.say(TALK.doughIn); G.pan = null; D.start(); G.ui.boss(1, 'dough'); G.busy--; G.hint('doughTip'); },
  async kneaded(G, D) { this.dough = null; G.busy++; G.cleared.add('square'); this.set(G, 'dough', 2); G.stop(.12); for (const f of G.foes) if (f.kind === 'blob' && !f.gone) f.die(); G.pan = { x: D.x, z: D.z }; await G.wait(1); G.ui.boss(null); await G.say(TALK.doughOut); G.sparks.burst(D.x, .4, D.z, 30, FLOUR, { speed: 2, up: 2.4 }); G.sound('pickup'); D.gone = D.dead = true; G.hero.heal(20); G.pan = null; G.busy--; },
  // ---- fishing. shade: the shadow under the water. st: away, come, nibble, leap, flee, or land with the hero. n: how many he has caught
  angle(G, A) { this.empty(G, 'first'); const s = new Sprite(catches, { shadow: false }), shade = new Mark(G.view.scene, { r: 1, color: '#04101a' }); shade.m.uniforms.soft.value = 2; shade.o.scale.set(1, 1, .55); shade.alpha = 0; s.obj.visible = false; G.view.scene.add(s.obj); this.catch = { s, shade, st: 'away', t: 0, n: 0, hits: 0, miss: 0, x: 15, z: 33, wait: 1 }; },
  lure(G) { const L = G.lantern; return L && !L.held && L.z > JETTY.z && L.x > JETTY.x0 - 2 && L.x < 23 ? { x: Math.max(JETTY.x0, Math.min(JETTY.x1, L.x)), z: JETTY.water } : null; },
  bite(G, dt) {
    const F = this.catch, T = TUNE.fish, h = G.hero, to = this.lure(G), go = (st) => { F.st = st; F.t = 0; }, drops = (n, up) => { G.sparks.burst(F.x, .1, F.z, n, FOAM, { speed: up * .8, up, g: 6, life: .6, size: 2 }); }, big = F.n > 1; F.t += dt; const swim = (x, z, v) => { const u = x - F.x, w = z - F.z, d = len(u, w), s = Math.min(d, v * dt); if (d > .01) { F.x += u / d * s; F.z += w / d * s; } return d < .1; };
    F.shade.o.scale.set(big ? 1.5 : .8, 1, big ? .8 : .45); F.shade.at(F.x, F.z); let a = 0;
    if (F.st === 'away') { a = .2; swim(16 + Math.sin(G.t * .4) * 3, 33.4, 1); if (to && F.t > F.wait && !G.busy) go('come'); if (!to && G.playing && !G.busy && !G.fighting && h.z > 25 && h.x > 12 && h.x < 22 && F.t > 5) G.hint('fishLight'); }
    else if (F.st === 'flee') { a = .5 * Math.max(0, 1 - F.t); swim(F.x + 1, 36, 7); if (F.t > 1) { F.wait = 1.2; go('away'); } }
    else if (F.st === 'come') { a = .7; if (!to) { F.wait = 1; go('away'); } else if (swim(to.x, to.z, T.speed)) { F.nibs = 2 + Math.floor(Math.random() * 3); F.next = .5; go('nibble'); } if (Math.random() < dt * 9) drops(1, 1); }
    else if (F.st === 'nibble') {
      a = .8; /* it stays, even when the lantern goes out by now */ if ((F.next -= dt) < 0) { if (F.nibs-- > 0) { F.next = .5 + Math.random() * .5; drops(7, 1.6); G.sound('stepWater', { pitch: 1.2 }); } else { go('leap'); F.s.play(['boot', 'kettle', 'fish'][F.n], true); F.s.obj.visible = true; F.at = { x: F.x, z: F.z }; drops(big ? 50 : 26, 4.4); G.sound('splash'); if (big) G.view.shake(.15); } }
    } else if (F.st === 'leap') { const all = big ? T.quick : T.air, k = Math.min(1, F.t / all); F.x = F.at.x; F.z = F.at.z - Math.sin(k * Math.PI) * .7; F.up = Math.sin(k * Math.PI) * (big ? 2.1 : 1.7); if (k >= 1) { F.s.obj.visible = false; drops(20, 3); G.sound('splash', { vol: .6 }); if (++F.miss % 2 === 0) G.ui.hint(HINTS.fishMissed); F.nibs = 1 + Math.floor(Math.random() * 3); F.next = .7; go('nibble'); } }
    F.a = (F.a || 0) + (a - (F.a || 0)) * Math.min(1, dt * 4); F.shade.alpha = F.a; if (F.s.obj.visible) { F.s.at(F.x, F.z, F.up || 0); F.s.step(dt); }
  },
  // a blow by the water: it hits what is in the air, and scares what is below
  swing(G, h) {
    const F = this.catch, d = len(F.x - h.x, F.z - h.z); if (G.busy || G.fighting || F.st === 'land') return 0;
    if (F.st === 'leap' && F.t > .08 && d < 3.4) { F.miss = 0; G.sound('hit'); G.stop(.08); G.sparks.burst(F.x, 1.2, F.z, 26, ['#ffffff', ...FOAM], { speed: 3.4, up: 2.6, life: .7 }); if (F.n > 1 && ++F.hits < TUNE.fish.big) { G.sound('splash'); G.view.shake(.2); F.s.obj.visible = false; F.nibs = 1 + Math.floor(Math.random() * 2); F.next = .8; F.st = 'nibble'; F.t = 0; G.hint('fishAgain'); return 1; } this.land(G); return 1; }
    if ((F.st === 'come' && d < 4 || F.st === 'nibble') && d < 5) { F.st = 'flee'; F.t = 0; G.sound('splash', { vol: .5 }); G.sparks.burst(F.x, .1, F.z, 14, FOAM, { speed: 2, up: 2, g: 6, life: .5 }); G.ui.hint(HINTS.fishScared); } return 0;
  },
  async land(G) {
    const F = this.catch, h = G.hero, n = F.n, from = { x: F.x, z: F.z, y: F.up || 1 }, to = free(G.area, { x: Math.max(13.5, Math.min(19, h.x + 1.3)), z: 26.6 }, .3); F.st = 'land'; G.busy++; h.go('free'); for (let k = 0; k <= 1; k += .05) { F.x = from.x + (to.x - from.x) * k; F.z = from.z + (to.z - from.z) * k; F.up = from.y * (1 - k) + Math.sin(k * Math.PI) * 1.2; await G.wait(.02); } F.up = 0; G.sound(n === 1 ? 'coins' : 'stepWood'); G.view.shake(n > 1 ? .3 : .06); G.sparks.burst(F.x, .1, F.z, 14, FOAM, { speed: 2, up: 1.6, life: .5 }); h.look(F.x - h.x, F.z - h.z); await G.wait(.5); F.n++;
    if (n < 2) { await G.say(TALK['fish' + n]); F.s.obj.visible = false; F.a = 0; Object.assign(F, { x: 15, z: 34, st: 'away', t: 0, wait: 1.2 }); G.busy--; return; }
    G.sound('secret'); await G.say(TALK.fishGot); const a = { x: F.x, z: F.z }; for (let k = 0; k <= 1; k += .04) { F.x = a.x; F.z = a.z + (31 - a.z) * k; F.up = Math.sin(k * Math.PI) * 1.8; await G.wait(.02); } G.sound('splash'); G.view.shake(.2); G.sparks.burst(a.x, .1, 31, 60, FOAM, { speed: 4, up: 4.6, g: 6, life: .8 }); F.s.dispose(); F.shade.dispose(); this.catch = null; await G.wait(.6); await G.say(TALK.fishThanks); G.owe(6); this.reward(G, 'fish'); G.pay(h.x, h.z); this.hang(G, G.area); G.busy--;
  },
  // a post with a hat on it
  // his hats hang by the jetty once he has one from the Mere: Nell's, or the one from Ilse
  hang(G, A) { if (!A.hung && (G.state.quests.fish > 2 || G.shown.has('ilseHat'))) { A.hung = true; this.hook(G, A); } },
  hook(G, A) { const at = free(A, HOOK, .4), g = new THREE.Group(), b = new Build(); b.whole(() => { b.box('beam', 0, 0, 0, .16, 1.7, .16, { tint: [1.3, 1.15, 1] }); b.box('beam', .16, 1.42, .16, .4, .08, .08, { turn: -.785 }); b.shape('cloth', cyl(.36, .4, .08, 12), .22, 1.42, .22, { tint: [2, 1.8, 1] }); b.shape('cloth', cyl(.2, .24, .24, 10), .22, 1.5, .22, { tint: [2, 1.8, 1] }); }); b.mesh(g); g.position.set(at.x, 0, at.z); A.group.add(g); A.round.push({ ...at, r: .2 }); A.nav = null; G.things.push({ ...at, r: 1.4, do: 'hat', tall: 2, use: () => Favours.hats(G) }); },

  // ---- four lanterns in the first yard. P.n: which wave, -1 while they aren't all lit
  posts(G, A) {
    const done = G.state.quests.lamps > 1, X = new Area(1, 1); X.lit = A.lit; this.empty(G, 'first'); G.cleared.add('first'); const list = POSTS.map(([x, z], i) => { const p = free(A, { x, z }, .6), l = X.lampPost(p.x, p.z, { tall: 1.2, power: 7, range: 7 }), set = l.set, t = { x: p.x, z: p.z, r: 1.8, do: 'lamp', tall: 2.1, use: () => this.kindle(G, l) }; A.round.push({ ...p, r: .3 }); return Object.assign(l, { id: 'post' + i, burn: !done, pool: 5, set(v) { set(v); l.grown = 0; G.things = G.things.filter(o => o !== t); if (!v) G.things.push(t); } }); });
    X.finish(); A.group.add(X.group); A.nav = null; for (const l of list) { l.set(done); A.lamps.push(l); } if (!done) { this.yard = { list, n: -1, t: 0, out: false }; G.zone.flareInFight = true; }
  },
  kindle(G, l) { const h = G.hero; if (l.on || G.busy) return; h.look(l.x - h.x, l.z - h.z); l.set(true); G.near = null; G.ui.use(null); G.sound('lampLit'); G.sparks.burst(l.x, 1.7, l.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); },
  clear(G) { for (const f of G.foes) if (f.room === 'party' && !f.gone) f.die(); },
  guard(G, A, dt) {
    const P = this.yard, on = P.list.filter(l => l.on).length, left = G.foes.some(f => f.room === 'party' && !f.gone); if (len(G.hero.x - YARD.x, G.hero.z - YARD.z) > TUNE.yard.far) { if (P.n >= 0) { P.n = -1; for (const l of P.list) l.set(false); for (const f of G.foes) if (f.room === 'party') f.gone = f.dead = true; G.sound('lanternOut'); G.ui.hint(HINTS.lampsOut); } return; }
    if (P.n < 0) { if (on === 4) { P.n = 0; P.t = 1.2; P.out = false; this.once(G, 'lampsLit'); } return; }
    if (!on) { P.n = -1; this.clear(G); G.sound('lanternOut'); G.ui.hint(HINTS.lampsOut); return; } if (on < 4) G.hint('lampsRelit');
    if (P.out) { if (left || on < 4) return; P.out = false; P.t = 1.6; G.sound('clear'); G.hero.heal(2); for (const l of P.list) G.sparks.burst(l.x, 1.8, l.z, 16, GOLD, { speed: 2, up: 2, life: .9 }); if (++P.n >= WAVES.length) this.held(G); return; }
    if ((P.t -= dt) > 0) return; const W = WAVES[P.n], a0 = Math.random() * 6.28; W.forEach((k, i) => { const a = a0 + i / W.length * 6.28, p = free(A, { x: YARD.x + 1 + Math.cos(a) * 5.4, z: YARD.z + Math.sin(a) * 4 }, .4), f = G.spawn(k, p.x, p.z, k !== 'snuff'); f.room = 'party'; if (k === 'snuff') { f.rest = .6 + i * .5; G.sparks.burst(p.x, .4, p.z, 14, ['#8f7fe8', '#5a4bb0'], { speed: 1.5, up: 2.5, g: 0, life: .7 }); } }); G.sound('wind'); P.out = true;
  },
  async held(G) { const P = this.yard; this.yard = null; G.zone.flareInFight = false; G.busy++; for (const l of P.list) l.burn = false; this.set(G, 'lamps', 2); G.pan = { ...YARD }; await G.wait(.8); for (const l of P.list) { G.sparks.burst(l.x, 1.8, l.z, 40, GOLD, { speed: 3.4, up: 3, g: 1.6, life: 1.4 }); G.sound('lampLit', { vol: .5, pitch: 1.1 }); await G.wait(.3); } await G.say(TALK.lampsHeld); G.pan = null; G.busy--; },

  // ---- the brass plates, on the side of each great lantern that he can see
  brass(G, A) {
    const id = A.name, S = G.state, p = PLATES[id]?.(A), k = Math.SQRT1_2; if (!p || id !== 'town' && !A.tower) return; const g = new THREE.Group(), b = new Build(), at = free(A, { x: p.x + 1.8, z: p.z + 1.8 }, .35); b.whole(() => { b.box('brass', 0, 0, 0, .86, .5, .07, { tint: [1.5, 1.35, 1] }); for (const y of [.12, .24, .36]) b.box('top', 0, y, .02, .6 - (y > .3 ? .2 : 0), .04, .06, { tint: [1.2, .9, .8] }); }); b.mesh(g); g.position.set(p.x + p.r * k, p.y, p.z + p.r * k); g.rotation.y = Math.PI / 4; A.group.add(g);
    const read = () => G.things.push({ ...at, r: 1.4, do: 'read', tall: 2, use: () => G.say(TALK['plate_' + id]) }); if (S.plates.includes(id)) return read(); g.visible = false; if (S.quests.plates !== 1) return; const l = G.view.light({ x: at.x, y: 1.8, z: at.z, color: '#ffe0a0', power: 5, range: 4 });
    G.things.push({ ...at, r: 1.7, do: 'plate', tall: 2, use: async (o) => { if (G.fighting) return; const h = G.hero; G.gone(o); G.busy++; S.plates.push(id); const last = Object.keys(PLATES).every(n => S.plates.includes(n)); this.set(G, 'plates', last ? 2 : 1); h.look(p.x - h.x, p.z - h.z); h.go('free'); for (let i = 0; i < 3; i++) { G.sound('anvil', { pitch: 1.2 + i * .1, vol: .7 }); G.sparks.burst(g.position.x, p.y + .3, g.position.z, 10, GOLD, { speed: 2, up: 1.4, life: .5 }); if (i === 1) g.visible = true; await G.wait(.4); } G.view.lights.delete(l); G.sound('secret', { vol: .6 }); await G.say([...TALK['plate_' + id], ...(last ? TALK.platesUp : [])]); read(); G.busy--; } });
  },

  // ---- once a step
  step(G, A, dt) {
    if (this.echo) this.float(G, A, dt); if (this.catch) this.bite(G, dt); const g = this.goat, h = G.hero; if (g && !g.f.path && Math.random() < dt * 6) G.sparks.add({ x: g.x + Math.random() - .5, y: .9, z: g.z + Math.random() - .5, vy: .3, life: 1, color: DYES[Math.floor(Math.random() * 4)], size: 2 }); if (!G.playing || G.busy) return;
    const D = this.dough; if (D && !D.awake && D.st === 'sleep' && len(h.x - D.x, h.z - D.z) < 5.4 && A.sees(h, D)) { if (D.met) { D.start(); G.ui.boss(1, 'dough'); } else this.meet(G); }
    if (g) { if (!g.met) { if (!this.once(G, 'flourCave') && h.x > 17.5) this.ambush(G, A); } else if (!G.fighting && !G.foes.some(f => f.room === 'goat' && !f.gone) && len(h.x - g.x, h.z - g.z) < 3.2) this.found(G); } if (this.yard) this.guard(G, A, dt);
    if (this.listen !== null && !G.fighting && (this.listen -= dt) < 0) { this.listen = null; const some = this.hidden(G, A), key = 'echoNone' + A.name; if (some || !G.shown.has(key)) { if (!some) G.shown.add(key); G.sound('memory', { pitch: 1.6 }); G.ui.hint(some ? ECHO.some : ECHO.none, 4); } }
  },
};
