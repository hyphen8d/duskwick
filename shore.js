// What happens at the Mere: its lamps and the water they let down, the cave under the boathouse, the harbour that comes back and its ferry, and what the townspeople know about it.
// It plugs into main.js like the forest does (see candle.js). M is the Mere's part of the saved game.
import { Sound } from './audio.js';
import { Beam } from './beam.js';
import { Quay } from './street.js';
import { cave } from './boathouse.js';
import { deep } from './deep.js';
import { Errands } from './errands.js';
import './foes4.js';
import { mere } from './mere.js';
import { Tide } from './tide.js';
import { FOUND, GOALS, HATS, HINTS, MENU, MERE_FINDS, PLACES, RIDE, TALK } from './words.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], FOAM = ['#bfe6e4', '#7fc4c8', '#e8fbf6'], LAMPS = ['jetty', 'boats', 'pier'], lit = (M) => LAMPS.filter(id => M.lamps.includes(id)).length;
const LAND = { town: { x: 52, z: 27.4 }, cartway: { x: 31, z: 13 }, wood: { x: 53.4, z: 74.6 }, mere: { x: 66.4, z: 29 } }; // where the ferry lets him off
const ROOTS = { cartway: { id: 'cartway', x: 25.6, z: 38.4, r: 1.6, prize: { x: 27.6, z: 39 }, n: 8 }, wood: { id: 'wood', x: 61.2, z: 13.2, r: 1.7, prize: { x: 60.4, z: 15 }, n: 8 } };

const lake = {
  build: mere, mood: { sky: '#7f9cc0', ground: '#2c3c46', hemi: 1.05, moon: '#b4d4f4', moonI: 1.2, lantern: 8, lanternR: 9.5 },
  enter(G, A) {
    const M = G.state.mere; this.G = G; this.later = []; this.stood = 0; Sound.layers?.(lit(M)); for (const l of A.lights) l.was = l.power; this.nodes = A.nodes; A.nodes = []; for (const s of A.stages) if (s.up) this.stock(s.n); Quay.lay(G, A);
    for (const s of A.signs) G.things.push({ x: s.x, z: s.z, r: 2.4, do: 'read', tall: 2.1, use: () => G.say(TALK[s.say]) }); if (M.done) { for (const p of this.people(M)) { G.person(p); A.round.push({ x: p.x, z: p.z, r: .4 }); } G.things.push({ ...A.ferryAt, z: A.ferryAt.z - .6, r: 1.9, do: 'ride', tall: 2.2, use: () => this.ride(G) }); } else if (M.nell) { const p = { who: 'nell', x: 21.4, z: 27.2 }; G.person(p); A.round.push({ x: p.x, z: p.z, r: .4 }); }
  },
  people: (M) => [{ who: 'ilse', x: 64.8, z: 28 }, { who: 'dov', x: 52.6, z: 11.4 }, { who: 'bea', x: 70.8, z: 27 }, ...(M.nell ? [{ who: 'nell', x: 21.4, z: 27.2 }] : [])],
  // what can be used, found and fought on a stage, once it is out of the water
  stock(n) {
    const G = this.G, A = G.area, M = G.state.mere, on = (o) => (o.stage || 0) === n; for (const l of A.lamps) if (on(l) && !l.on) G.things.push({ x: l.x, z: l.z, r: 1.9, do: 'lamp', tall: 2.9, use: (o) => this.wake(l, o) });
    for (const o of this.nodes) if (on(o)) A.nodes.push(o); for (const f of A.finds) if (on(f) && !M.finds.includes(f.id)) G.secret({ x: f.x, z: f.z, r: 2, do: 'memory', tall: 1.5, use: (o) => this.find(f, o) });
    if (n === 1) { const s = A.steps; G.things.push({ x: s.x, z: s.z, r: 1.6, do: 'enter', tall: 2, use: () => G.travel('boathouse') }); } if (n === 3) { G.things.push({ ...A.mouthAt, z: A.mouthAt.z + .4, r: 1.8, do: 'enter', tall: 2.6, use: () => G.travel('sumps') }); if (!M.heart) { const d = { ...A.heartAt, big: true, of: M }; G.drops.push(d); if (G.playing && !d.s) G.dress(d); } }
    for (const t of A.tangleAt) if (on(t)) Beam.tangle(G, A, t); G.fill({ rooms: A.rooms.filter(on) });
  },
  // a lamp on a stage that is still under water can't be reached by a flare either
  canFlare(l) { return this.G.area.stages[l.stage].up && l.id !== 'pier'; /* he has to cross over to that one */ },
  arrive() { this.once('mereIn'); },
  once(n) { const G = this.G; if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; },
  first(kind) { this.G.hint(kind); }, coffer() {}, strike(h, reach) { return Tide.strike(this.G, h, reach); },
  async wake(l, o) {
    const G = this.G, M = G.state.mere, A = G.area, n = l.stage + 1, s = A.stages[n]; if (G.fighting) return; G.gone(o); G.busy++; G.hero.look(l.x - G.hero.x, l.z - G.hero.z); G.hero.go('free'); M.lamps.push(l.id); G.save(true); G.ui.goal(null); l.set(true); l.grown = 0; G.sound('lampLit'); G.sparks.burst(l.x, 2.4, l.z, 40, GOLD, { speed: 3.4, up: 2.6, g: 2, life: 1.2 }); G.hero.heal(4); G.pan = { x: l.x, z: l.z }; await G.wait(1.3);
    G.spot = { ...s.at, r: 9 }; G.pan = { ...s.at }; await G.wait(1.1); await this.rise(s); Sound.layers?.(lit(M)); G.sound('secret', { vol: .5 }); await G.wait(.7); await G.say(TALK['lakeLamp' + n]); G.pan = G.spot = null; this.stock(n); G.aims(); G.busy--;
  },
  // the water goes down, and what lies there comes up out of it
  async rise(s, t = 3) { const G = this.G; G.sound('drain'); for (let k = 0; k < 1; k += .012 / t * 1.4) { s.rise(k * k * (3 - 2 * k)); G.view.shake(.06); for (let i = 0; i < 3; i++) { const a = Math.random() * 6.283, r = Math.random() * 9; G.sparks.add({ x: s.at.x + Math.cos(a) * r, y: .1, z: s.at.z + Math.sin(a) * r * .8, vy: 1.4, g: 3, life: .8, color: FOAM[i], size: 2, bright: .9 }); } await G.wait(.016); } s.open(); },
  async find(f, o) { const G = this.G, M = G.state.mere, F = MERE_FINDS[f.id]; G.gone(o); G.busy++; G.sound('memory'); M.finds.push(f.id); G.save(); await G.wait(.3); await G.reveal(f, F.name, FOUND(M.finds.length, 3, 'mere')); await G.say([{ who: null, title: F.name, t: F.t }, { who: 'warden', t: F.say }]); if (M.finds.length > 2) G.ui.hint(HINTS.mereFinds, 4); G.busy--; },
  step(G, A, dt) {
    Tide.step(G, A, dt); Quay.step(G, A); const h = G.hero, M = G.state.mere, near = (o, d) => len(o.x - h.x, o.z - h.z) < d; if (!M.nell && A.stages[1].up) G.fireflies(A.steps.x, A.steps.z + .3, 6, 1); if (!G.playing || G.busy || G.fighting) return;
    if (A.stages[1].up && !M.nell && near(A.steps, 5)) this.once('stepsSeen'); if (A.stages[2].up && lit(M) < 3 && near(A.landing, 4)) this.once('pier');
  },
  rest(G, A, who) { const h = G.hero, on = A.lamps.filter(l => l.on), l = on.find(l => l.id === who) || on.sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; if (l?.id === 'pier') return { x: A.landing.x - 1.6, z: A.landing.z, room: 'corner' }; /* on this side of the gap */ return l ? { x: l.x - 1.4, z: l.z + (l.id === 'boats' ? 1.8 : .9), room: { jetty: 'first', boats: 'flats' }[l.id] } : { ...A.start, room: 'first' }; },
  goal: (S) => (S.mere.done ? null : lit(S.mere) > 2 ? GOALS.sumps : GOALS.lakeLamps(lit(S.mere))),
  // ---- Ilse's ferry goes to every place he has been
  ride(G) {
    if (G.fighting) return; const S = G.state, here = G.area.name, close = () => { G.paused = false; G.ui.close(); }, d = document.createElement('div'), h = document.createElement('h2'); d.className = 'btns glass'; h.textContent = RIDE; G.paused = true;
    for (const [to, name, ok] of [['town', PLACES.mill, true], ['cartway', PLACES.cartway, true], ['wood', PLACES.wood, S.wood.gate], ['moor', PLACES.moor, S.moor.found.includes('gate')], ['mere', PLACES.harbour, true]]) if (to !== here && ok) d.append(G.ui.button(name, () => { close(); G.sound('splash'); if (here !== 'town') G.cleared.clear(); G.travel(to, LAND[to] && { ...LAND[to] }); })); G.ui.open('ride', h, d, G.ui.button(MENU.back, close, 'quiet'));
  },
};

// ---- the small cave under the boathouse
const under = {
  build: cave, mood: { sky: '#7f9cc0', ground: '#2c3444', hemi: 1.3, moon: '#8090ff', moonI: 0, lantern: 8, lanternR: 9.5, back: [.004, .006, .012] },
  enter(G, A) { this.G = G; G.things.push({ ...A.out, r: 1.6, do: 'leave', tall: 1.6, use: () => G.travel('mere', { x: 14.8, z: 45.4 }) }); if (!G.state.mere.nell) { G.person({ who: 'nell', ...A.nellAt }); A.round.push({ ...A.nellAt, r: .4 }); } },
  arrive() {}, first() {}, step(G, A, dt) { Tide.step(G, A, dt); }, rest: (G, A) => ({ ...A.start, room: 'boathouse' }), goal: (S) => lake.goal(S),
};
export const MERE = { mere: lake, boathouse: under, sumps: deep };

// ---- the town's side of it, and the flame's way home
export const Shore = {
  // a new set of tunnels for every trip, until the tower burns
  seed(S, name, from) { if (name === 'mere' && from !== 'sumps' && from !== 'boathouse' && !(S.mere.done && S.mere.seed)) S.mere.seed = 1 + Math.floor(Math.random() * 1e6); },
  // black roots in the older places, from the day he hears of the Mere. Each holds wickstone
  roots(G, A) { const T = G.state.mere.met && ROOTS[A.name]; if (T) Beam.tangle(G, A, T); },
  goal(S) { const M = S.mere; return M.flame ? GOALS.mereFlame : S.moor.done && !M.done ? (M.met ? GOALS.mereRoad : GOALS.leonaMere) : null; },
  talk(G, who, once) {
    const S = G.state, M = S.mere; if (who === 'ilse') return Quay.all(S) && once('ilseHat') ? [TALK.ilseHat, () => this.captain(G)] : [TALK.ilseAfter, () => lake.ride(G)]; if (who === 'dov') return [TALK.dovAfter]; if (who === 'bea') return [TALK.beaAfter]; if (who === 'nell') return G.area.name === 'boathouse' ? [TALK.nellFound, () => this.wakeNell(G)] : [TALK.nellAfter];
    if (who === 'keeper' && M.flame) return [M.done ? TALK.leonaMereFlameAgain : TALK.leonaMereFlame, () => this.bring(G)]; if (!S.moor.done) return null;
    if (!M.done) { if (who === 'keeper') { if (!M.met) { M.met = true; G.save(); return [TALK.leonaMere, () => G.aims()]; } return [!M.lamps.length ? TALK.leonaMereWait : lit(M) > 2 ? TALK.leonaSumpsOn : TALK.leonaMereOn]; } if (who === 'smith' && once('odoAnchors')) return [TALK.odoAnchors]; }
    else if (who === 'smith' && once('odoAnchorsAfter')) return [TALK.odoAnchorsAfter]; if (who === 'child' && (M.done || M.finds.length)) { if (M.finds.length > 2) { if (once('wrenMerePaid')) return [TALK.wrenMereAll, () => { const f = G.folk.find(p => p.who === 'child'); G.shards(f.x, f.z + .6, 6); G.save(); }]; } else if (once('wrenMere')) return [TALK.wrenMere]; } return null;
  },
  // every lamp of the harbor burns: her old hat is his. It goes on his head at once, and hangs with the others after that (favours.js)
  async captain(G) { const h = G.hero; G.busy++; G.state.hat = 'captain'; G.save(); h.dress(); G.sound('secret'); G.sparks.burst(h.x, 1.8, h.z, 40, GOLD, { speed: 2.6, up: 2.6, g: 1.5, life: 1 }); Errands.hang(G, G.area); G.ui.text(HATS.captain, HATS.where); await G.wait(3); G.ui.text(null); G.busy--; },
  async wakeNell(G) { const M = G.state.mere, A = G.area, f = G.folk.find(p => p.who === 'nell'); if (!f || M.nell) return; G.busy++; M.nell = true; G.save(); G.sound('secret'); await G.say(TALK.nellOut); G.shards(f.x, f.z + .5, 10); A.round = A.round.filter(c => len(c.x - f.x, c.z - f.z) > .1); A.nav = null; G.leave(f, A.out); await G.wait(2.6); G.busy--; },
  async bring(G) {
    const M = G.state.mere, again = M.done > 0; let A = G.area; const flare = (T, y = T.y) => { G.sound('lampLit', { vol: 1.4 }); G.view.shake(.25); G.sparks.burst(T.x, y, T.z, 90, GOLD, { speed: 7, up: 3, g: 1.5, life: 1.8, drag: 1 }); };
    G.busy++; G.ui.goal(null); Sound.music(null); G.pan = { ...A.great }; G.flame.to = { x: A.great.x, y: A.great.y + .3, z: A.great.z }; G.sound('plant'); await G.wait(1.7); A.great.surge = A.great.power = 1; flare(A.great); G.douse();
    M.done++; Object.assign(M, { flame: false, boss: false, big: false, tunnels: [], sparks: [], seed: again ? M.seed : 0 }); G.save(); await G.wait(1.5); if (again) { Sound.music('town'); G.pan = null; G.aims(); G.busy--; return; }
    // the harbour comes up out of the lake, and its tower lights
    G.fadeTo = 1; await G.wait(1); G.enter('mere', { x: 60, z: 28.6 }); Sound.music(null); Sound.layers?.(3); G.ui.goal(null); A = G.area; const T = A.tower, h = G.hero, s = A.stages[4]; T.set(false); s.rise(0); for (const f of G.foes.splice(0)) f.remove(); for (const p of G.folk) p.s.obj.visible = false; h.s.obj.visible = h.blob.o.visible = false; G.kindle(58, 2.4, 28); G.flame.to = { x: 58, y: 3, z: 28 }; G.spot = { x: 64, z: 27, r: 8 }; G.pan = { x: 64, z: 27 }; G.view.focus.set(64, .6, 27); G.fadeTo = 0; await G.wait(1.6);
    await lake.rise(s, 3.4); G.view.shake(.2); await G.wait(.5); G.flame.to = { x: T.x, y: T.y, z: T.z }; G.sound('plant'); G.pan = { x: T.x - 1.5, z: T.z + 2 }; await G.wait(2.2); G.douse(); T.set(true); flare(T); Sound.music('ending'); for (let k = 0; k < 1; k += .025) { G.spot.r = 8 + k * 12; await G.wait(.05); } G.pan = { x: 54, z: 14 }; await G.wait(1.8); G.ui.text(TALK.harbourBack); await G.wait(3.4); G.ui.text(null);
    const I = G.folk.find(p => p.who === 'ilse'); G.pan = { x: I.x - .4, z: I.z + .4 }; await G.wait(1.1); for (const p of G.folk) { p.s.obj.visible = true; p.s.u.uFade.value = 0; } h.x = I.x - 2; h.z = I.z + 1; h.s.obj.visible = h.blob.o.visible = true; h.look(1, -.4); G.sound('memory'); await G.fadeIn(I.s, 0, 1); for (const p of G.folk) p.s.u.uFade.value = 1; await G.say(TALK.ilseBack); G.fadeTo = 1; await G.wait(1); G.spot = null;
    G.enter('town', { x: 22.4, z: 29.8 }); Sound.music('town'); G.ui.goal(null); const L = G.folk.find(p => p.who === 'keeper'); G.pan = { x: L.x - .3, z: L.z + .5 }; G.view.focus.set(L.x, .6, L.z); G.fadeTo = 0; await G.wait(1); G.hero.look(L.x - G.hero.x, L.z - G.hero.z); await G.say(TALK.leonaMereAfter); G.pan = null; G.aims(); G.save(); G.busy--;
  },
};
