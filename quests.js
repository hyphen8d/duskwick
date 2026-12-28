// The townspeople's quests: small things to do in places he has been to before. All of it is here, main.js only asks at a few points.
//   state.quests   for each: 0 not asked yet, 1 under way, 2 done, but they don't know yet, 3 told and rewarded. last: the one he took on last
//   state.trail    how far he has followed the hoofprints: 0 cellar, 1 Mill Row, 2 the Cartway. cloak: the colour he wears, '' = his own
//   lunch    Ada and Joss: beat the Grumble in Penny Cut         -> one more heart
//   wheel    Perrin: catch the runaway wheel in the cart yard    -> his cart, to ride
//   flour    Tam: follow the hoofprints from place to place      -> colours for the cloak, and a goat by the mill
//   meadow   Hattie: light the meadow and hold it                -> it stays lit, with tea that fills the hearts
// The four of Candlewood's people are in favours.js. They use the same list, menu and saved numbers.
// To add one: a key here and in NEW (save.js), its words in QUESTS (words.js), a giver in ASKS, and what happens out there in enter and step.
import * as THREE from 'three';
import { Build, cyl, glow } from './geo.js';
import { patch, Mark } from './view.js';
import { Foe, TUNE } from './actors.js';
import { Favours, GIVERS } from './favours.js';
import { grumble, wheel } from './art/quests.js';
import { CLOAKS, HINTS, MENU, NAMES, PLACES, QUESTS, GRUMBLE_CARD, RIDE, TALK } from './words.js';
Object.assign(TUNE, {
  // roll: how fast, how far, and seconds of warning. leap: seconds of warning, in the air, and how wide it lands. dizzy: seconds it sits there after rolling into a wall. leash: how far it goes from its sleeping place
  grumble: { hp: 84, speed: 1.9, r: .95, dmg: 2, dark: .4, rest: 1, roll: { wind: .95, fast: .75, speed: 9.5, far: 9 }, leap: { wind: .55, air: .55, r: 2 }, dizzy: 3.2, leash: 12 },
  wheel: { hp: 3, speed: 4.75, r: .4, dmg: 0, sees: 5.5, runs: 3.6, tired: 1.5, down: 1 }, // hp: how often it has to be hit, whatever with. runs: seconds until it is out of breath, tired: until it goes on, down: after a blow
});
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], DUST = ['#8a7a88', '#b5a6b8', '#6a5a78'];
const ASKS = { hattie: 'meadow', ada: 'lunch', joss: 'lunch', perrin: 'wheel', brother: 'flour', ...GIVERS }, FIRST = ['meadow', 'lunch', 'flour', 'wheel'], ORDER = [...FIRST, ...Object.values(GIVERS)];
// Perrin and Tam only have time for anything else once Perrin is back
// A flame on its way home comes first, whichever it is
const carried = (S) => S.bell || S.wood.flame || S.moor.flame || S.mere.flame || S.works.flame, ready = (S) => S.done > 0 && !carried(S), open = (S, q, shown) => ready(S) && S.quests[q] === 0 && (!FIRST.includes(q) ? Favours.open(S, q, shown) : q === 'meadow' || q === 'lunch' || S.perrin > 2);
// the nearest free floor to a spot
function free(A, o, gap = .7) { for (let r = 0; r < 6; r += .4) for (let i = 0; i < 16; i++) { const x = o.x + Math.cos(i * .393) * r, z = o.z + Math.sin(i * .393) * r; if ([[0, 0], [gap, 0], [-gap, 0], [0, gap], [0, -gap]].every(([a, b]) => !A.solid(x + a, z + b)) && !A.round.some(c => len(c.x - x, c.z - z) < c.r + gap)) return { x, z }; } return { x: o.x, z: o.z }; }

// ---- the Grumble. It rolls at him, and is helpless once it has rolled into a wall. Up close it leaps
export class Grumble extends Foe {
  constructor(G, x, z) { super(G, 'grumble', grumble, x, z); this.id = 'grumble'; this.sturdy = true; this.home = { x, z }; this.st = 'wait'; this.ease = Math.min(.45, (G.lost.grumble || 0) * .15); this.hp = this.max = this.T.hp * (1 - this.ease); }
  wake() { this.awake = true; }
  hurt(n, from) {
    const G = this.G; if (this.gone || this.st === 'wait') return false; const f = this.st === 'stun' ? 1.5 : this.lit ? 1 : this.T.dark; this.hp -= n * f; this.flash = f < 1 ? .4 : 1; G.sound(f < 1 ? 'hitShroud' : 'hit'); G.sparks.burst(this.x + (from.x - this.x) * .5, 1, this.z + (from.z - this.z) * .5, 10, f < 1 ? ['#8f7fe8', '#5a4bb0'] : GOLD, { speed: 3 }); G.ui.boss(Math.max(0, this.hp / this.max)); if (f < 1) G.hint('shroud');
    if (this.hp <= 0) this.die(); return true;
  }
  stun(s = this.T.dizzy) { if (this.gone || this.st === 'stun' || this.st === 'wait') return; const G = this.G; this.y = 0; this.unmark(); this.go('stun', 'stun'); this.stunFor = s; G.sound('stun'); G.view.shake(.35); if (G.hero.hp < G.hero.max && Math.random() < .5) G.drop(this.x + (G.hero.x - this.x) * .6, this.z + (G.hero.z - this.z) * .6); }
  bashed() { if (this.st === 'roll') this.stun(); else this.G.sound('hitShroud'); }
  idle(rest = this.T.rest) { this.go('idle', 'idle'); this.rest = rest * (.8 + Math.random() * .5); }
  update(dt) {
    this.t += dt; this.shade(dt); this.s.u.uShroud.value *= .8; const G = this.G, T = this.T, h = this.toHero(), half = this.hp < this.max * .5; if (this.gone) { if (this.s.done) this.dead = true; this.end(dt); return; }
    if (G.busy || this.st === 'wait') { if (this.st !== 'stun') this.s.play('idle'); this.end(dt); return; }
    if (this.st === 'stun') { if (Math.random() < dt * 12) G.sparks.add({ x: this.x + (Math.random() - .5) * 1.6, y: 2.4, z: this.z + (Math.random() - .5), vy: .5, life: .5, color: '#ffe7a8', size: 2 }); if (this.t > this.stunFor) this.idle(.3); }
    else if (this.st === 'idle') {
      const far = len(G.hero.x - this.home.x, G.hero.z - this.home.z) > T.leash; this.rest -= dt; if (far) { const x = this.home.x - this.x, z = this.home.z - this.z; if (len(x, z) > 1) this.chase(dt, T.speed * 1.5, { ...this.home, kind: 'home' }); else { this.s.play('idle'); this.hp = Math.min(this.max, this.hp + dt * 4); } return this.end(dt); }
      if (h.l > 1.7) this.chase(dt, T.speed * (half ? 1.3 : 1)); else { this.s.play('idle'); this.s.face(h.x, h.z); }
      if (this.rest <= 0 && G.area.sees(this, G.hero)) { this.look(h.x, h.z); if (h.l > 2.8 || Math.random() < .45) { this.go('roll_w', 'roll_w'); this.mark = new Mark(G.view.scene, { r: 7, arc: .2 }).at(this.x, this.z, this.angle); G.sound('bossRoar', { pitch: 1.5, vol: .5 }); } else { this.at = { x: G.hero.x, z: G.hero.z }; this.from = { x: this.x, z: this.z }; this.go('jump_w', 'jump_w'); this.mark = new Mark(G.view.scene, { r: T.leap.r }).at(this.at.x, this.at.z); G.sound('wind', { pitch: .5 }); } }
    } else if (this.st === 'roll_w') { const W = (half ? T.roll.fast : T.roll.wind) * (1 + this.ease * .5); this.mark.fill = Math.min(1, this.t / W); if (this.t > W) { this.unmark(); this.go('roll', 'roll'); this.left = T.roll.far; G.sound('swing3', { pitch: .6 }); } }
    else if (this.st === 'roll') {
      const v = T.roll.speed * dt, x = this.x, z = this.z; G.area.move(this, Math.cos(this.angle) * v, Math.sin(this.angle) * v); this.left -= v; if (Math.random() < .6) G.sparks.burst(this.x, .1, this.z, 2, DUST, { speed: 1.5, up: 1.4, life: .4, bright: .8 }); this.rumble = (this.rumble || 0) - dt; if (this.rumble < 0) { this.rumble = .16; G.sound('stepStone', { pitch: .5 }); G.view.shake(.1); }
      if (!this.did && len(G.hero.x - this.x, G.hero.z - this.z) < this.r + .5 && G.hero.hurt(T.dmg, this.x, this.z)) this.did = true;
      if (this.t > .08 && len(this.x - x, this.z - z) < v * .45) { G.sound('bossSlam'); G.sparks.burst(this.x + Math.cos(this.angle), .4, this.z + Math.sin(this.angle), 30, DUST, { speed: 5, up: 3, life: .7, bright: .9 }); this.stun(); } else if (this.left <= 0) this.idle(half ? .5 : T.rest);
    } else if (this.st === 'jump_w') { const all = T.leap.wind + T.leap.air; this.mark.fill = Math.min(1, this.t / all); if (this.t > T.leap.wind) this.go('jump', 'jump'); }
    else if (this.st === 'jump') {
      const k = Math.min(1, this.t / T.leap.air); this.y = Math.sin(k * Math.PI) * 2.2; this.mark.fill = (T.leap.wind + this.t) / (T.leap.wind + T.leap.air); G.area.move(this, this.from.x + (this.at.x - this.from.x) * k - this.x, this.from.z + (this.at.z - this.from.z) * k - this.z);
      if (k >= 1) { this.y = 0; this.unmark(); G.sound('bossSlam'); G.view.shake(.45); G.sparks.burst(this.x, .1, this.z, 26, DUST, { speed: 5, up: 3, life: .6, bright: .9 }); if (len(G.hero.x - this.x, G.hero.z - this.z) < T.leap.r + .2) G.hero.hurt(T.dmg, this.x, this.z); this.idle(half ? .6 : T.rest); }
    }
    this.end(dt);
  }
}

// ---- the runaway wheel. It never fights, and counts as no danger, so awake stays false. It can't get away for good: it runs out of breath
export class Runaway extends Foe {
  constructor(G, x, z) { super(G, 'wheel', wheel, x, z); this.small = true; this.home = { x, z }; this.pickT = 0; this.sturdy = true; }
  shade(dt) { super.shade(dt); const u = this.s.u.uShroud; u.value = Math.min(u.value, .2); }
  wake() { if (this.st === 'idle' || this.st === 'tired') { this.go('run', 'walk'); this.G.sound('coins', { pitch: .6 }); } }
  burn() {}
  bashed() { this.hurt(1, this.G.hero); } stun() { this.bashed(); }
  hurt(n, from) {
    const G = this.G; if (this.gone || this.st === 'hurt' || this.st === 'down') return false; this.hp--; this.flash = 1; this.push(this.x - from.x, this.z - from.z, 7); G.sound('bash', { pitch: 1.3 }); G.sparks.burst(this.x, .6, this.z, 14, ['#dcae74', '#b07c4e', '#ffe7a8'], { speed: 3, up: 2.6 });
    if (this.hp > 0) this.go('hurt', 'hurt'); else { this.go('down', 'still'); Quests.caught(G, this); } return true;
  }
  update(dt) {
    this.t += dt; this.shade(dt); const G = this.G, T = this.T, h = this.toHero(); if (G.busy || this.st === 'down') { if (this.st !== 'down') this.s.play('idle'); this.end(dt); return; }
    if (this.st === 'idle') { this.s.play('idle'); if (h.l < T.sees && !G.fighting && G.area.sees(this, G.hero)) { this.wake(); Quests.once(G, 'wheelRuns'); } }
    else if (this.st === 'hurt') { if (this.t > T.down) this.go('run', 'walk'); }
    else if (this.st === 'tired') { this.s.play('idle'); if (Math.random() < dt * 8) G.sparks.add({ x: this.x + (Math.random() - .5) * .8, y: 1.4, z: this.z, vy: .8, life: .5, color: '#c9e4ff', size: 2 }); if (this.t > T.tired) this.go(h.l < 9 ? 'run' : 'idle', 'walk'); }
    else if (this.st === 'run') {
      // the way with the most room, away from him, and not too far from where it lives
      this.pickT -= dt; if (this.pickT < 0) { this.pickT = .2; let best = -1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, x = Math.cos(a), z = Math.sin(a); let room = 0; while (room < 3.6 && !G.area.solid(this.x + x * (room + .5), this.z + z * (room + .5)) && !G.area.round.some(c => len(c.x - this.x - x * (room + .5), c.z - this.z - z * (room + .5)) < c.r + .3)) room += .5; const px = this.x + x * room * .7, pz = this.z + z * room * .7, v = len(px - G.hero.x, pz - G.hero.z) + room * .9 + ((this.dx ?? 0) * x + (this.dz ?? 0) * z) * .8 - Math.max(0, len(px - this.home.x, pz - this.home.z) - 13) * 2; if (v > best) { best = v; this.to = [x, z]; } } [this.dx, this.dz] = this.to; }
      const v = T.speed * (1 + (T.hp - this.hp) * .06); G.area.move(this, this.dx * v * dt, this.dz * v * dt); this.s.face(this.dx, this.dz); if (Math.random() < dt * 14) G.sparks.add({ x: this.x, y: .1, z: this.z, vy: 1, life: .4, color: '#8a7a68', size: 2, bright: .8 }); this.jing = (this.jing || 0) - dt; if (this.jing < 0) { this.jing = .28; G.sound('stepWood', { vol: .7, pitch: 1.4 }); } if (this.t > T.runs) this.go('tired', 'idle');
    } this.end(dt);
  }
}

// ---- things to look at
// floury hoofprints along a way, two by two. All of them are one mesh
const PRINT = new THREE.BoxGeometry(.13, .02, .2);
function prints(A, way) {
  const list = []; let gone = 0; for (let i = 1; i < way.length; i++) { const a = way[i - 1], b = way[i], d = len(b.x - a.x, b.z - a.z); for (; gone < d; gone += .55) { const t = gone / (d || 1), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, turn = Math.atan2(b.x - a.x, b.z - a.z), s = list.length % 4 < 2 ? .17 : -.17; list.push([x + Math.cos(turn) * s, z - Math.sin(turn) * s, turn]); } gone -= d; }
  if (!list.length) return; const m = new THREE.InstancedMesh(PRINT.clone(), patch(glow('#fff4dc', 1.15), 'flat'), list.length), o = new THREE.Object3D(); m.frustumCulled = false; list.forEach(([x, z, turn], i) => { o.position.set(x, .04, z); o.rotation.y = turn; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); A.group.add(m); return m;
}
// Perrin's cart, with its load of straw. bare: a wheel is missing, so it leans on a log
function cart(A, { x, z }, turn, bare) {
  const g = new THREE.Group(), b = new Build(), W = [1.2, 1.1, 1], box = (m, X, y, Z, w, h, d, tint = W) => b.box(m, X, y, Z, w, h, d, { tint }); b.whole(() => {
    box('plank', 0, .5, 0, 2.2, .12, 1.25); for (const s of [-1, 1]) box('plank', 0, .62, s * .6, 2.2, .45, .09, [1.05, .6, .45]); box('plank', -1.05, .62, 0, .09, .45, 1.25, [1.05, .6, .45]); for (const s of [-1, 1]) box('beam', 1.75, .5, s * .3, 1.4, .1, .1); box('plank', .75, .95, 0, .4, .1, 1.1); for (const s of [-1, 1]) box('beam', .75, .6, s * .4, .1, .36, .1);
    b.shape('pale', new THREE.IcosahedronGeometry(.5, 1), -.4, .75, 0, { scale: [1.2, .5, 1], wob: .1, tint: [1.5, 1.3, .9] }); box('brass', 1, 1, .62, .12, .7, .06); // where the bell hangs
    for (const [X, Z] of [[-.65, .74], [.65, .74], [-.65, -.74], [.65, -.74]]) { if (bare && X > 0 && Z > 0) { b.shape('bark', cyl(.2, .22, .42, 7), X, 0, Z); continue; } b.shape('beam', new THREE.CylinderGeometry(.46, .46, .1, 12).rotateX(Math.PI / 2), X, .46, Z, { tint: W }); b.shape('top', new THREE.CylinderGeometry(.34, .34, .12, 12).rotateX(Math.PI / 2), X, .46, Z, { tint: [2, 1.8, 1.8] }); for (const t of [[.7, .07], [.07, .7]]) b.shape('beam', new THREE.BoxGeometry(t[0], t[1], .15), X, .46, Z, { tint: [1.5, 1.35, 1.2] }); }
  }); b.mesh(g); const bell = new THREE.Mesh(new THREE.ConeGeometry(.12, .18, 7), glow('#ffc25e', 1.3)); bell.position.set(1, 1.6, .7); g.add(bell); g.position.set(x, 0, z); g.rotation.y = turn; if (bare) g.rotation.x = .06; A.group.add(g); for (const u of [-.8, 0, .8]) A.round.push({ x: x + Math.cos(turn) * u, z: z - Math.sin(turn) * u, r: .75 }); A.nav = null; return g;
}
const RIDES = { town: { at: { x: 51.6, z: 29.6 }, out: { x: 52, z: 27.4 }, turn: .1 }, cartway: { at: { x: 28.4, z: 11.4 }, out: { x: 31, z: 13 }, turn: .9 }, wood: { at: { x: 11.9, z: 63.5 }, out: { x: 9.5, z: 65.6 }, turn: .2 }, mere: { at: { x: 6.1, z: 9.6 }, out: { x: 8.6, z: 11 }, turn: .3 } };

// the little lanterns of the party meadow hang where cartway.js has strung them. They burn string by string
const POLES = [[9, 20.6], [12.4, 14.8], [17.4, 17], [15.4, 22]], TABLE = { x: 12.6, z: 17.2 }, HUES = ['#ff8a5a', '#ffd27a', '#a4e07c'], WAVES = [['s', 's'], ['s', 'm', 's'], ['s', 's', 's', 'm']], KIND = { s: 'stray', m: 'moth' }, MEADOW = 11;
function strings(A) {
  return POLES.map(([x, z], i) => { const g = new THREE.Group(), [u, v] = POLES[(i + 1) % 4], LANTERN = new THREE.BoxGeometry(.24, .28, .24); for (let k = 1; k < 7; k++) { const t = k / 7, m = new THREE.Mesh(LANTERN, glow(HUES[k % 3], 1.35)); m.position.set(x + (u - x) * t, 2.4 - Math.sin(t * Math.PI) * .5 - .04, z + (v - z) * t); g.add(m); } g.visible = false; A.group.add(g); let l = null; return { x: (x + u) / 2, z: (z + v) / 2, set(on) { g.visible = on; if (on && !l) { l = A.light({ x: (x + u) / 2, y: 2, z: (z + v) / 2, color: '#ffc27a', power: 3.5, range: 6, flicker: .04 }); A.lit?.(l); } if (l) l.power = on ? 3.5 : 0; } }; });
}

export const Quests = {
  once(G, n) { if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; },
  // ---- what the menu and the top of the screen say
  words(S, q) { const Q = QUESTS[q], n = S.quests[q]; return { name: Q.name, top: n === 2 ? Q.back : Q.name, t: n > 2 ? Q.done : n > 1 ? Q.tell : q === 'flour' ? Q.t[S.trail] : Q.t }; },
  list(S) { return ORDER.filter(q => S.quests[q] > 0).sort((a, b) => (S.quests[a] > 2) - (S.quests[b] > 2)).map(q => ({ ...this.words(S, q), done: S.quests[q] > 2 })); },
  // the one he took on last, or any other that isn't finished
  now(S) { const on = (q) => S.quests[q] === 1 || S.quests[q] === 2, q = on(S.quests.last) ? S.quests.last : ORDER.find(on); return q && !carried(S) ? this.words(S, q) : null; },
  set: Favours.set,
  // ---- every place, each time it is entered
  enter(G, A) {
    const S = G.state, Q = S.quests; this.spot = this.party = this.wayTo = null; Favours.enter(G, A);
    if (A.name === 'cave' && Q.lunch === 1) { const c = A.plan.rooms.find(r => r.id === 'cross'); G.foes = G.foes.filter(f => f.room !== 'cross' || f.remove()); const B = new Grumble(G, c.x, c.z); A.move(B, .01, .01); G.foes.push(B); this.beast = { B, x: c.x, z: c.z }; } else this.beast = null;
    const R = RIDES[A.name]; if (R && (A.name === 'town' ? S.done && S.perrin > 2 : Q.wheel > 2)) { cart(A, R.at, R.turn, Q.wheel < 3); if (Q.wheel > 2) G.things.push({ ...R.at, r: 2.1, do: 'ride', tall: 2.2, use: () => this.ride(G) }); }
    if (A.name === 'cartway') { if (Q.wheel === 1) { const p = free(A, { x: 49.5, z: 53.6 }); G.foes.push(new Runaway(G, p.x, p.z)); } this.meadow(G, A); }
    if (Q.flour === 1) this.trail(G, A); if (A.name !== 'town') return;
    if (Q.flour > 1) { const p = { who: 'goat', ...free(A, { x: 60.6, z: 26.4 }, .5) }; G.person(p); A.round.push({ x: p.x, z: p.z, r: .45 }); } if (Q.flour > 2 || G.state.moor.dyer) this.dyes(G, A);
  },
  dyes(G, A) { G.things.push({ x: 47, z: 34.9, r: 2, do: 'dye', tall: 1.8, use: () => this.dye(G) }); },
  // ---- the hoofprints: where they lead in each place, and what there is at the end
  trail(G, A) {
    const S = G.state, n = S.trail, go = (a, b, then, via = []) => { const way = [a, ...via, b]; prints(A, [a, ...way.slice(1).flatMap((to, i) => [...A.route(way[i], to), to])]); if (then) { this.wayTo = b; G.secret({ ...b, r: 1.9, do: 'memory', tall: 1.4, use: then }); } };
    if (A.name === 'town' && n === 0) go({ x: 57, z: 25 }, { x: 59.4, z: 20.4 });
    if (A.name === 'cellar' && n === 0) go({ x: 6.4, z: 23.4 }, free(A, { x: 7.2, z: 11.8 }, .5), (o) => this.clue(G, o, 'flourSack'));
    if (A.name === 'town' && n === 1) go({ x: 59.4, z: 20.9 }, free(A, { x: 56.6, z: 33 }, .4), (o) => this.clue(G, o, 'flourCrow'));
    if (A.name === 'town' && n === 2) go({ x: 56.4, z: 31 }, { x: 22.5, z: 7 }, null, [{ x: 50, z: 28 }, { x: 36, z: 28 }, { x: 25, z: 21.5 }, { x: 22.5, z: 14 }]); // along the road, never where his light finds no way
    if (A.name === 'cartway' && n === 2) { const at = free(A, { x: 9.6, z: 47.6 }, .55); go({ x: 31, z: 69 }, at); this.cloth(A, at); const f = G.person({ who: 'floury', ...at }); G.things.pop(); for (let i = 0; i < 3; i++) { const a = i * 2.1 + .6, s = G.spawn('stray', at.x + Math.cos(a) * 1.7, at.z + Math.sin(a) * 1.5); s.room = 'goat'; } this.goat = { f, ...at }; } else this.goat = null;
  },
  // her bed: a heap of dyed cloth
  cloth(A, { x, z }) { const g = new THREE.Group(), b = new Build(); b.whole(() => [['#a8383a', 0, 0, 1.5, .3], ['#c08a2c', -.5, .35, .9, -.5], ['#3f7d3a', .5, .3, 1, .8], ['#257070', .1, -.4, .9, 1.4]].forEach(([c, X, Z, w, turn], i) => b.box('pale', X, .02 + i * .035, Z, w, .07, w * .62, { turn, tint: new THREE.Color(c).multiplyScalar(2.6).toArray() }))); b.mesh(g); g.position.set(x, 0, z); A.group.add(g); },
  async clue(G, o, say) { const S = G.state; if (G.fighting) return; G.gone(o); this.wayTo = null; G.busy++; G.hero.look(o.x - G.hero.x, o.z - G.hero.z); G.hero.go('free'); G.sparks.burst(o.x, .4, o.z, 24, ['#ffffff', '#fff4dc', '#dcd8d2'], { speed: 1.6, up: 2, g: 1.5, life: .9 }); G.sound('memory'); S.trail++; this.set(G, 'flour', 1); await G.wait(.4); await G.say(TALK[say]); if (S.trail === 2) this.trail(G, G.area); G.busy--; },
  async found(G) {
    const { f, x, z } = this.goat, S = G.state; this.goat = null; G.busy++; G.hero.go('free'); S.trail = 3; this.set(G, 'flour', 2); G.pan = { x, z }; await G.aside(f); G.sound('secret'); await G.say(TALK.goatFound); G.sparks.burst(x, .8, z, 40, ['#ffffff', '#fff4dc'], { speed: 2.6, up: 2.4, g: 2, life: 1 }); await G.wait(.3); G.leave(f, { x: 31, z: 70 }); G.pan = f; await G.wait(2.4); G.pan = null; G.hero.heal(4); G.aims(); G.busy--;
  },
  // ---- the meadow
  meadow(G, A) {
    const Q = G.state.quests; if (!Q.meadow) return; const L = strings(A), lamp = { x: TABLE.x, z: TABLE.z, on: false, pool: 5, id: 'meadow', set() {} }, l = A.light({ x: 13.6, y: 1.5, z: 18, color: '#ffc25e', power: 0, range: 8 }); G.view.light(l);
    const jar = new THREE.Mesh(new THREE.BoxGeometry(.26, .36, .26), glow('#2c3040', .8)), bright = glow('#ffd27a', 1.8), dull = jar.material; jar.position.set(13.4, .92, 18); A.group.add(jar); A.lamps.push(lamp);
    const P = this.party = { L, lamp, l, n: -1, t: 0, on(k) { lamp.on = k > 0; lamp.pool = 4 + k * 1.4; l.power = k ? 5 : 0; jar.material = k ? bright : dull; A.fires = k ? [{ x: 13.6, z: 18 }, ...L.slice(0, k - 1)] : []; L.forEach((s, i) => s.set(i < k - 1)); } };
    if (Q.meadow === 1) { G.things.push(P.thing = { x: 13.6, z: 18, r: 2.3, do: 'lamp', tall: 1.9, use: (o) => this.light(G, o) }); return; }
    P.on(5); G.foes = G.foes.filter(f => f.room !== 'meadow' || f.remove()); if (Q.meadow > 2) { G.things.push({ x: 13.6, z: 18, r: 2.3, do: 'drink', tall: 1.9, use: () => this.tea(G) }); const pot = new THREE.Mesh(new THREE.SphereGeometry(.17, 8, 6), glow('#d0685a', .9)); pot.position.set(14.3, .86, 17.8); A.group.add(pot); A.pot2 = { x: 14.3, z: 17.8 }; }
  },
  async light(G, o) { const P = this.party; if (G.fighting) return; G.gone(o); G.busy++; G.hero.look(o.x - G.hero.x, o.z - G.hero.z); G.hero.go('free'); P.on(1); P.lamp.grown = 0; G.sound('lampLit'); G.sparks.burst(13.4, 1.1, 18, 30, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); await G.wait(.8); await G.say(TALK.meadowLit); P.n = 0; P.t = 1; P.out = false; G.busy--; },
  defend(G, A, dt) {
    const P = this.party, h = G.hero; if (!P || P.n < 0) return; if (len(h.x - 13, h.z - 18.5) > MEADOW) { P.n = -1; P.on(0); for (const f of G.foes) if (f.room === 'party') f.gone = f.dead = true; G.things.push(P.thing); G.sound('lanternOut'); G.ui.hint(HINTS.meadowOut); return; }
    if (P.out) { if (G.foes.some(f => f.room === 'party' && !f.gone)) return; P.out = false; P.n++; P.t = 1.6; const k = P.n > 2 ? 5 : P.n + 1; P.on(k); G.sound('lampLit'); G.sound('secret', { vol: .5 }); for (const s of P.L.slice(k > 4 ? 2 : k - 2, k - 1)) G.sparks.burst(s.x, 2, s.z, 40, HUES, { speed: 3.4, up: 2, g: 1.4, life: 1.2 }); h.heal(2); if (P.n > 2) this.held(G); return; }
    if ((P.t -= dt) > 0) return; const W = WAVES[P.n], a0 = Math.random() * 6.28; W.forEach((k, i) => { const a = a0 + i / W.length * 6.28, p = free(A, { x: 13 + Math.cos(a) * 4.6, z: 18.5 + Math.sin(a) * 3.8 }, .4); G.spawn(KIND[k], p.x, p.z, true).room = 'party'; }); G.sound('wind'); P.out = true;
  },
  async held(G) { const P = this.party; P.n = -1; G.busy++; this.set(G, 'meadow', 2); G.pan = { x: 13, z: 18 }; await G.wait(1); for (let i = 0; i < 5; i++) { G.sparks.burst(9 + i * 2, 3, 15 + (i * 7 % 5), 40, HUES, { speed: 4, up: 3, g: 1.6, life: 1.6 }); G.sound('lampLit', { vol: .4, pitch: 1.2 + i * .1 }); await G.wait(.3); } await G.say(TALK.meadowHeld); G.pan = null; G.busy--; },
  async tea(G) { const h = G.hero; if (G.fighting) return; G.sound('pickup'); if (h.hp < h.max) { h.heal(h.max); G.sound('heart'); G.save(true); } else G.ui.hint(HINTS.teaFull, 2.5); },
  // ---- the Grumble's cave
  async meet(G) { const { B } = this.beast; this.beast.met = true; G.busy++; G.pan = { x: B.x - .6, z: B.z - .6 }; G.hero.look(B.x - G.hero.x, B.z - G.hero.z); G.hero.go('free'); await G.wait(.7); G.sound('bossRoar', { pitch: 1.2 }); G.view.shake(.3); G.ui.text(GRUMBLE_CARD.name, GRUMBLE_CARD.t); await G.wait(2.4); G.ui.text(null); await G.say(TALK.grumbleIn); G.pan = null; B.awake = true; B.idle(1.2); G.ui.boss(B.hp / B.max, 'grumble'); G.busy--; G.hint('grumble'); },
  // main.js asks when anything dies. true: it was ours, and all is done
  died(G, f) { if (f.kind !== 'grumble') return false; G.shards(f.x, f.z, 8); G.cleared.add('cross'); G.lost.grumble = 0; this.beast = null; this.beaten(G, f); return true; },
  async beaten(G, f) { G.busy++; this.set(G, 'lunch', 2); G.sound('bossFall', { pitch: 1.3 }); G.stop(.2); G.view.shake(.5); G.pan = { x: f.x, z: f.z }; for (const o of G.foes) if (o !== f && !o.gone && o.awake && !o.sturdy) o.die(); await G.wait(1.4); G.ui.boss(null); await G.say(TALK.grumbleOut); G.pan = null; G.hero.heal(20); G.busy--; },
  // he fell. The next try is a little easier
  fell(G) { Favours.fell(G); if (this.beast?.met) G.lost.grumble = (G.lost.grumble || 0) + 1; },
  // ---- the wheel
  async caught(G, f) { G.busy++; this.set(G, 'wheel', 2); G.pan = { x: f.x, z: f.z }; G.sound('secret'); await G.wait(.9); await G.say(TALK.wheelGot); G.sparks.burst(f.x, .4, f.z, 24, GOLD, { speed: 2, up: 2 }); f.gone = f.dead = true; G.pan = null; G.busy--; },
  // where to? He rides with Perrin, straight there
  ride(G) {
    if (G.fighting) return; const S = G.state, here = G.area.name, el = (t, x) => { const e = document.createElement(t); e.textContent = x; return e; }, close = () => { G.paused = false; G.ui.close(); }, d = document.createElement('div'); d.className = 'btns glass'; G.paused = true;
    for (const [to, name, ok] of [['town', PLACES.mill, true], ['cartway', PLACES.cave, true], ['wood', PLACES.wood, S.wood.gate], ['mere', PLACES.mere, S.mere.lamps.length > 0 || S.mere.done > 0]]) if (to !== here && ok) d.append(G.ui.button(name, () => { close(); G.sound('coins'); if (here !== 'town') G.cleared.clear(); G.travel(to, { ...RIDES[to].out }); }));
    G.ui.open('ride', el('h2', RIDE), d, G.ui.button(MENU.back, close, 'quiet'));
  },
  // ---- colours for his cloak, at the dye pots
  dye(G) {
    const S = G.state, d = document.createElement('div'), h = document.createElement('h2'), close = () => { G.paused = false; G.ui.close(); G.save(); }; h.textContent = CLOAKS.title; d.className = 'btns glass'; G.paused = true;
    for (const [k, c] of [['', '#257070'], ['red', '#a8383a'], ['green', '#3f7d3a'], ['gold', '#c08a2c'], ...(S.moor.dyer ? [['plum', '#7a4a90'], ['blue', '#4a76a8'], ['gorse', '#dcb820']] : [])]) { const b = G.ui.button(CLOAKS[k || 'own'], () => { S.cloak = k; close(); G.hero.dress(); G.sound('secret', { vol: .6 }); G.sparks.burst(G.hero.x, 1, G.hero.z, 30, [c, '#fff6dc'], { speed: 2.2, up: 2.4, life: .9 }); }, S.cloak === k ? '' : 'quiet'), i = document.createElement('i'); i.style.background = c; b.prepend(i); d.append(b); } G.ui.open('cloaks', h, d, G.ui.button(MENU.done, close, 'quiet'));
  },
  // ---- once a step
  step(G, A, dt) {
    Favours.step(G, A, dt);
    const S = G.state, h = G.hero; if (this.goat && this.goat.f.path === undefined && Math.random() < dt * 6) G.sparks.add({ x: this.goat.x + Math.random() - .5, y: .9, z: this.goat.z + Math.random() - .5, vy: .3, life: 1, color: '#ffffff', size: 2 }); if (A.pot2 && Math.random() < dt * 5) G.sparks.add({ x: A.pot2.x, y: 1.1, z: A.pot2.z, vy: .8, vx: .1, life: 1.4, color: '#e8e4f0', size: 2, bright: .8 }); if (!G.playing || G.busy) return;
    if (this.beast) { const b = this.beast, B = b.B, d = len(h.x - b.x, h.z - b.z); if (!b.met && d < 5.6 && A.sees(h, B)) this.meet(G); else if (b.met) { const on = d < TUNE.grumble.leash; if (on !== b.on) { b.on = on; G.ui.boss(on ? B.hp / B.max : null, 'grumble'); } } }
    if (A.name === 'cartway') this.defend(G, A, dt);
    if (this.goat && !G.fighting) { const g = this.goat, d = len(h.x - g.x, h.z - g.z), foes = G.foes.some(f => f.room === 'goat' && !f.gone); if (foes && d < 7.5) this.once(G, 'goatHelp'); else if (!foes && d < 3.2) this.found(G); }
    if (A.name === 'town' || A.name === 'wood') for (const f of G.folk) { const q = ASKS[f.who]; if (q && !G.fighting && open(S, q, G.shown) && !G.shown.has('call' + q) && len(f.x - h.x, f.z - h.z) < 6.5) { G.shown.add('call' + q); G.ui.hint(`${NAMES[f.who]}: ${QUESTS[q].call}`, 4); } }
  },
  // ---- in town. first: only what can't wait, such as good news. Otherwise new requests, and how things stand
  talk(G, who, once, first) {
    const S = G.state, q = ASKS[who], Q = S.quests; if (who === 'goat') return [TALK.goat]; if (!ready(S) || G.area.name === 'night' || S.mere.done && !S.works.met) return null; if (GIVERS[who]) return first ? Favours.talk(G, who, open(S, q, G.shown)) : null;
    if (who === 'keeper') return first ? null : FIRST.filter(k => open(S, k)).length > 1 && S.perrin > 2 && once('leonaHelp') ? [TALK.leonaHelp] : Object.values(GIVERS).every(k => open(S, k, G.shown)) && once('leonaHelpWood') ? [TALK.leonaHelpWood] : null; if (!q) return null;
    if (Q[q] === 2) return [TALK[q + 'Thanks'], () => this.reward(G, q, who)]; if (first) return null;
    if (open(S, q)) return [TALK[q + 'Ask'], () => { this.set(G, q, 1); G.hint('quests'); if (q === 'flour') this.trail(G, G.area); }];
    if (Q[q] === 1) return [TALK[q + 'Wait']]; if (who === 'ada' || who === 'joss') return [TALK[who + 'After']]; return Q[q] > 2 && once(q + 'After') ? [TALK[q + 'After']] : null;
  },
  async reward(G, q, who) {
    const f = G.folk.find(p => p.who === who), h = G.hero, S = G.state; G.busy++;
    if (q === 'wheel') { G.fadeTo = 1; await G.wait(1); G.sound('anvil'); await G.wait(.4); G.sound('anvil', { pitch: 1.1 }); this.set(G, q, 3); G.enter('town', { x: h.x, z: h.z }); G.fadeTo = 0; await G.wait(.8); G.pan = { ...RIDES.town.at }; G.sound('secret'); await G.wait(.8); await G.say(S.wood.gate ? TALK.wheelDoneWood : TALK.wheelDone); G.pan = null; }
    else { this.set(G, q, 3); G.sound('secret'); if (q === 'lunch') { h.max += 2; h.heal(h.max); G.ui.hint(HINTS.heart); } if (q === 'flour' && !S.moor.dyer) this.dyes(G, G.area); if (q === 'meadow') G.shards(f.x, f.z + .6, 6); G.sparks.burst(h.x, 1, h.z, 34, GOLD, { speed: 2.6, up: 2.6, g: 1.5, life: 1 }); } G.busy--;
  },
};
