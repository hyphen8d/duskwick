// The quests of Candlewood's people, once they are home. They plug into quests.js, which knows who is asked what, and keeps the menu. Progress: see there.
//   play     Bram: show him the moves he calls out, on the Little Stage     -> hats, from the trunk beside him
//   bees     Sorrel: lead her bees home with the planted lantern            -> honey at her stall, which fills the hearts
import * as THREE from 'three';
import { Build, glow } from './geo.js';
import { Sprite } from './view.js';
import { TUNE } from './actors.js';
import { cutout } from './art/favours.js';
import { CALLS, HATS, HINTS, MENU, TALK } from './words.js';
import { later } from './chat.js';
Object.assign(TUNE, {
  bees: { speed: 4.4, sees: 9.5, home: 5.2 }, // sees: how far off they notice the lantern
  play: { late: 3.2, quick: 6 }, // seconds for a move in the second act, and how many there are
});
export const GIVERS = { bram: 'play', sorrel: 'bees' };
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'];
const STAGE = { x0: 13, x1: 18, z0: 33, z1: 35, up: .5, hero: { x: 14.9, z: 34.1 }, prop: { x: 16.7, z: 33.7 }, bram: { x: 18.9, z: 36.4 }, call: { x: 15.5, z: 33.4 } }, MOVES = { attack: 'atk', roll: 'roll', bash: 'bash', lantern: 'plant', flare: 'flare' };
const SWARM = { x: 48.5, z: 30.2 }, HIVES = { x: 68.8, z: 29.6 }, STALL = { x: 70.6, z: 30.6 };
const free = (A, o, gap = .5) => { for (let r = 0; r < 6; r += .4) for (let i = 0; i < 16; i++) { const x = o.x + Math.cos(i * .393) * r, z = o.z + Math.sin(i * .393) * r; if ([[0, 0], [gap, 0], [-gap, 0], [0, gap], [0, -gap]].every(([a, b]) => !A.solid(x + a, z + b)) && !A.round.some(c => len(c.x - x, c.z - z) < c.r + gap)) return { x, z }; } return { x: o.x, z: o.z }; };

export const Favours = {
  set(G, q, n) { const S = G.state; S.quests[q] = n; S.quests.last = q; G.save(n > 1); G.aims(); },
  once(G, n) { if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; },
  // may they ask yet? Whoever has something more urgent to say says that first
  open(S, q, shown) { const W = S.wood; return W.done > 0 && (q === 'play' || W.sorrel && !!shown?.has('sorrelPaid')); },
  // what they say, or null for their usual words.
  talk(G, who, open) {
    const q = GIVERS[who], n = G.state.quests[q];
    if (open) return [TALK[q + 'Ask'], () => { this.set(G, q, 1); G.hint('quests'); if (q === 'play') this.goAhead(G); if (q === 'bees' && G.area.name === 'wood') this.swarm(G, G.area); }];
    if (n === 1) return q === 'play' && G.area.name === 'wood' ? [TALK.playStart, () => this.curtain(G)] : [TALK[q + 'Wait']];
    if (n === 2) return [TALK[q + 'Thanks'], () => this.reward(G, q)]; return n > 2 && TALK[q + 'After'] ? [TALK[q + 'After']] : null;
  },
  reward(G, q) { const h = G.hero; this.set(G, q, 3); G.sound('secret'); G.sparks.burst(h.x, 1, h.z, 34, GOLD, { speed: 2.6, up: 2.6, g: 1.5, life: 1 }); if (q === 'bees') this.honey(G, G.area); },
  // ---- every place, each time it is entered
  enter(G, A) {
    const Q = G.state.quests; this.prop?.dispose(); this.bees = this.show = this.prop = null;
    if (A.name === 'wood') { if (Q.play === 1) { const k = STAGE; G.foes = G.foes.filter(f => f.room !== 'stage' || f.remove()); G.person({ who: 'bram', ...k.bram }); A.round.push({ ...k.bram, r: .4 }); this.prop = new Sprite(cutout); this.prop.at(k.prop.x, k.prop.z, k.up); G.view.scene.add(this.prop.obj); } if (Q.bees === 1) this.swarm(G, A); if (Q.bees > 2) this.honey(G, A); }
    if (A.name === 'town') { this.at = null; if (Q.play === 1) this.away(G, 'bram'); if (Q.play > 2) this.trunk(G, A); }
  },
  // someone isn't in the square now
  away(G, who) { const f = G.folk.find(p => p.who === who); if (!f) return; f.s.dispose(); G.folk = G.folk.filter(p => p !== f); this.clear(G, f); },
  clear(G, f) { G.things = G.things.filter(t => t.do !== 'talk' || t.x !== f.x || t.z !== f.z); G.area.round = G.area.round.filter(c => len(c.x - f.x, c.z - f.z) > .1); G.area.nav = null; },
  goAhead(G) { const f = G.folk.find(p => p.who === 'bram'); if (!f || G.area.name !== 'town') return; this.clear(G, f); G.leave(f, { x: 34, z: 27.4 }); },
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
    const A = G.area, h = G.hero, k = STAGE; this.show = null; G.busy++; G.ui.count(null); this.set(G, 'play', 3); G.sound('secret'); for (let i = 0; i < 5; i++) { G.sparks.burst(13.4 + i * 1.1, 3, 34 + (i % 2), 30, ['#d8694e', '#ffd27a', '#74ac55', '#fff6dc'], { speed: 3.4, up: 2.4, g: 1.6, life: 1.5 }); await G.wait(.22); } await G.say(later(G, TALK.playOut)); G.fadeTo = 1; await G.wait(.8); G.snuff(true); this.boards(A, false); h.y = 0; const at = free(A, { x: 16.6, z: 36.6 }); h.x = at.x; h.z = at.z; h.go('free'); G.view.lights.delete(this.light); G.pan = null; G.fadeTo = 0; await G.wait(.7); G.busy--; this.hats(G);
  },
  trunk(G, A) { const at = free(A, { x: 30.6, z: 28.6 }, .6), g = new THREE.Group(), b = new Build(); b.whole(() => { b.box('plank', 0, 0, 0, 1.25, .55, .75, { tint: [1.2, .75, .7] }); for (const x of [-.45, .45]) b.box('brass', x, 0, 0, .1, .57, .79); b.box('plank', 0, .5, -.42, 1.25, .75, .12, { tint: [1.2, .75, .7], lean: 0 }); b.box('plank', -.25, .55, .05, .5, .14, .4, { tint: [1.3, .5, .45] }); b.box('brass', .3, .55, 0, .36, .22, .34, { turn: .4, tint: [1.4, 1.3, .8] }); }); b.mesh(g); g.children.forEach((m, i) => { if (i) m.castShadow = false; }); g.position.set(at.x, 0, at.z); g.rotation.y = Math.PI / 4; A.group.add(g); A.round.push({ ...at, r: .62 }); A.nav = null; G.things.push({ x: at.x, z: at.z, r: 1.4, do: 'hat', tall: 1.7, use: () => this.hats(G) }); },
  // every hat he has. Nell's hook (errands.js) opens this too
  hats(G) {
    const S = G.state, d = document.createElement('div'), h = document.createElement('h2'), close = () => { G.paused = false; G.ui.close(); G.save(); }; h.textContent = G.area.name === 'town' ? HATS.title : HATS.hook; d.className = 'btns glass'; G.paused = true;
    for (const [k, c] of [['', '#7a4334'], ['brim', '#8a5038'], ['miner', '#c2d2da'], ['crown', '#f4bc48'], ['fisher', '#c8b478'], ['captain', '#2c4a78']].filter(([k]) => !k || (k === 'captain' ? G.shown.has('ilseHat') : S.quests[k === 'fisher' ? 'fish' : 'play'] > 2))) { const b = G.ui.button(HATS[k || 'own'], () => { S.hat = k; close(); G.hero.dress(); G.sound('secret', { vol: .6 }); G.sparks.burst(G.hero.x, 1.8, G.hero.z, 24, GOLD, { speed: 2, up: 2, life: .8 }); }, S.hat === k ? '' : 'quiet'), i = document.createElement('i'); i.style.background = c; b.prepend(i); d.append(b); } G.ui.open('hats', h, d, G.ui.button(MENU.done, close, 'quiet'));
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
    if (this.prop) { this.prop.step(dt); } if (this.bees) this.fly(G, dt); if (this.show) this.rehearse(G, dt);
  },
};
