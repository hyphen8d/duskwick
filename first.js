// The first zone: the Old Road, the Cartway, the Flour Cellar and Penny Cut. Each plugs into main.js like Candlewood's places do (ZONES in candle.js):
// build (the map), mood (its light), enter, arrive, step, goal and rest (where to wake after a fall), and for some: light (the edge of the Dim there),
// won (its big fight is over), earned (a piece of wickstone was picked up), canFlare and flared (what a flare may light, and what happens then).
// G is the game, A the area. What happens in the town itself is in main.js.
import { U } from './view.js';
import { road as oldRoad } from './places.js';
import { BRIDGE, cartway as cartwayMap } from './cartway.js';
import { cave as mineMap } from './mine.js';
import { cellar as cellarMap } from './cellar.js';
import { Boss, TUNE } from './actors.js';
import { Sound } from './audio.js';
import { BOSS_CARD, EAST_CARD, WEST_CARD, FINDS, FOUND, GOALS, HINTS, MEMORIES, TALK } from './words.js';
import { entrance } from './entrances.js';
import { later, remark } from './chat.js';
const len = Math.hypot;
// said once in the whole game, as he arrives
const tell = (G, n, k = n) => { if (!k || G.shown.has(n)) return false; G.shown.add(n); G.say(TALK[k]); return true; };

// ==== the Old Road
// a lamp on the Old Road. It does nothing but shine, until the Dim takes it back
function kindleLamp(G, l, o) { G.gone(o); G.hero.look(l.x - G.hero.x, l.z - G.hero.z); l.set(true); l.grown = 0; G.sound('lampLit'); G.sparks.burst(l.x, 1.9, l.z, 26, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 2.6, up: 2.4, g: 2, life: 1 }); }
// the light runs a little ahead along the road. Off the road, or far back the way you came, there is only the Dim
function onRoad(G, dt) {
  const A = G.area, h = G.hero, S = A.safe, W = A.road, near = h.z < 25, z = W.lit ? Math.max(14.5, h.z - (near ? 5 : 2.2)) : W.from - .8, k = 1 - Math.exp(-dt * 2.2), to = W.lit ? (near ? 6.5 : 4.8) : 3; S.z += (z - S.z) * k; S.x += (W.at(z) - S.x) * k; S.r += (to - S.r) * k; U.uSafe.value.set(S.x, S.z, S.r + Math.sin(G.t * .9) * .25, 4); G.dark = near ? 0 : .45; for (const l of A.lamps) if (l.on && h.z < l.z - 8.5) { l.set(false); G.sound('lanternOut', { vol: .7 }); G.sparks.burst(l.x, 1.8, l.z, 10, ['#8a8598', '#5b5768'], { speed: .8, up: 1.4, g: -1, life: .9, bright: .7 }); } G.pools(G.lampPools(dt)); if (G.busy || G.arriving) return;
  W.seen = Math.min(W.seen, h.z); const off = Math.abs(h.x - W.at(h.z)); if (off > 3.6 || h.z > W.seen + 6 || h.z > W.from + 2) { if (W.last) { h.x = W.last.x; h.z = W.last.z; } if ((G.dimT || 0) < G.t) { G.dimT = G.t + 6; G.ui.hint(HINTS.dim, 2.5); } } else W.last = { x: h.x, z: h.z };
  if (h.z < W.shut && !W.closed) { W.closed = true; G.sound('lanternOut'); G.say(TALK.roadClosed); } if (h.z < W.end) G.arrive();
}
const road = {
  build: oldRoad, mood: { sky: '#7484c8', ground: '#40344c', hemi: .75, moon: '#a9b8ff', moonI: 1, lantern: 8, lanternR: 9 }, apart: true, // apart: it has a goal of its own whatever the story says, and nobody's errands
  enter(G, A) { G.things.push({ ...A.signAt, r: 2.6, do: 'read', tall: 1.9, use: () => G.say(TALK.roadSign) }); for (const l of A.lamps) G.things.push({ x: l.x, z: l.z, r: 1.7, do: 'lamp', tall: 2.4, use: (o) => kindleLamp(G, l, o) }); },
  goal: () => GOALS.road, rest: () => null, step() {}, light: (G, A, dt) => onRoad(G, dt),
};

// ==== the Cartway
// ---- the Cartway: signs, old carts, things for Wren's map, and the bridge that waits for its lamp
function layCartway(G, A) {
  const S = G.state; G.things.push({ ...A.mouthAt, r: 1.8, do: 'enter', tall: 2.4, use: () => G.travel('cave') }); for (const s of A.signs) G.things.push({ x: s.x, z: s.z, r: 2.9, do: 'read', tall: 2.1, use: () => G.say(TALK[s.say]) });
  for (const c of A.carts) if (!c.gone) G.things.push({ x: c.x, z: c.z, r: 2, do: 'search', tall: 1.8, use: (o) => search(G, c, o) }); for (const f of A.finds) if (!S.finds.includes(f.id)) G.secret({ x: f.x, z: f.z, r: 2, do: 'memory', tall: 1.4, use: (o) => find(G, f, o) });
  if (!S.bridge) { const l = A.lamps[0]; G.things.push({ x: l.x, z: l.z, r: 1.7, do: 'lamp', tall: 2.8, use: (o) => lowerBridge(G, l, o) }); } G.fill(A);
}
async function search(G, c, o) { G.gone(o); G.busy++; const S = G.state; G.hero.look(c.x - G.hero.x, c.z - G.hero.z); G.hero.go('free'); await G.wait(.25); c.empty(); S.carts.push(c.id); G.sparks.burst(c.x, 1, c.z, 20, ['#ffe7a8', '#ffb04a', '#fff6dc'], { speed: 2, up: 2.4, g: 2, life: .9 }); G.earn(c.n); await G.wait(.6); if (S.carts.length === 1) await G.say(TALK.stoneFirst); if (!S.bridge && S.stone >= BRIDGE && S.stone - c.n < BRIDGE) await G.say(TALK.stoneAll); G.aims(); G.busy--; }
async function find(G, f, o) { G.gone(o); G.busy++; G.sound('memory'); G.sparks.burst(f.x, .6, f.z, 20, ['#c9e4ff', '#ffe7a8'], { speed: 1.4, up: 2, g: -.5, life: 1.2 }); const F = FINDS[f.id], S = G.state; S.finds.push(f.id); G.save(); await G.wait(.4); await G.reveal(f, F.name, FOUND(S.finds.length, 3, 'cartway')); await G.say([{ who: null, title: F.name, t: F.t }, remark(G, F)]); if (S.finds.length > 2) G.ui.hint(HINTS.finds, 4); G.busy--; }
// the lamp takes its wickstone, the Dim draws back, and the bridge keeper is sitting there. She lets the bridge down
async function lowerBridge(G, l, o) {
  const S = G.state, A = G.area, K = A.keeperAt, B = A.bridge; if (G.fighting) return; if (S.stone < BRIDGE) return G.say(S.stone ? TALK.bridgeMore : TALK.bridgeUp);
  G.gone(o); G.busy++; G.hero.look(l.x - G.hero.x, l.z - G.hero.z); G.hero.go('free'); S.stone -= BRIDGE; S.bridge = true; G.save(true); G.ui.goal(null); G.ui.stones(S.stone, true, true); l.set(true); l.grown = 0; G.sound('lampLit'); G.sparks.burst(l.x, 2.3, l.z, 40, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 3.4, up: 2.6, g: 2, life: 1.2 }); await G.wait(1.6); G.pan = { x: (K.x + l.x) / 2, z: K.z - 1 };
  const f = G.person({ who: 'hattie', ...K }); G.things.pop(); G.sound('memory'); await G.fadeIn(f.s, 0, 1); await G.say(TALK.hattieBack); G.sound('gate'); G.pan = { x: B.x, z: B.z + 1 }; B.falling = true; await G.wait(1.7); B.open(); G.sound('bossSlam', { vol: .5 }); G.view.shake(.3); G.sparks.burst(B.x, .1, 31.4, 20, ['#8a7a68', '#b5a68e'], { speed: 3, up: 2, life: .6, bright: .8 }); await G.wait(.6); await G.say(TALK.bridgeDown); G.pan = { x: (K.x + l.x) / 2, z: K.z - 1 }; await G.say(TALK.hattieHome); G.leave(f, { x: 31, z: 70 }); G.pan = f; await G.wait(2.4); G.pan = null; G.hero.heal(20); G.aims(); G.busy--;
}
// he thinks of the blacksmith, hears about the bridge, and learns that carts can be searched
function alongCartway(G, A) {
  const h = G.hero, l = A.lamps[0];
  // on the way up to the mine with enough wickstone for something better: he thinks of the blacksmith, once
  const m = A.mouthAt, steps = Object.values(G.state.gear).map(n => TUNE.gear.cost[n] ?? Infinity); if (!G.busy && !G.fighting && !G.shown.has('odoAdvice') && len(m.x - h.x, m.z - h.z) < 7 && Math.sin(h.angle) < 0 && G.state.stone >= Math.min(...steps)) { G.shown.add('odoAdvice'); G.save(); G.say(['odofalse', 'odotrue', 'odoCall', 'odoShop'].some(k => G.shown.has(k)) ? TALK.odoAdvice : TALK.odoAdviceNew); }
  if (G.busy) return; if (!G.state.bridge && !G.shown.has('bridge') && !G.fighting && len(l.x - h.x, l.z - h.z) < 4.5) { G.shown.add('bridge'); if (G.state.stone < BRIDGE) G.say(TALK.bridgeUp).then(() => G.aims()); } if (A.carts.some(o => !o.gone && len(o.x - h.x, o.z - h.z) < 4.5)) G.hint('cart');
}
const wild = {
  build: cartwayMap, mood: { sky: '#7484c8', ground: '#40344c', hemi: .85, moon: '#a9b8ff', moonI: 1.1, lantern: 8, lanternR: 9.5 },
  enter(G, A) { this.G = G; layCartway(G, A); }, arrive() { tell(this.G, 'cartwayIn'); }, along: (G, A) => alongCartway(G, A), step() {},
  goal(s) { const G = this.G; return s.bridge ? GOALS.goOn : s.stone >= BRIDGE ? GOALS.bridgeLamp : G.shown.has('bridge') || s.stone ? GOALS.bridge(s.stone) : GOALS.go; },
  // beside the bridge lamp once it burns. Before that: back in the town
  rest(G, A, who) { const h = G.hero, l = A.lamps.filter(l => l.on && (!who || l.id === who)).sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; return l ? { x: l.x - 1.4, z: l.z + 1.4, room: 'path' } : null; },
  earned(G) { if (G.state.bridge) return; if (G.state.stone === BRIDGE && !G.busy) G.say(TALK.stoneAll); G.aims(); },
  canFlare: () => false, // the bridge lamp wants wickstone
};

// ==== the Flour Cellar under the mill. Perrin the carter sits behind a floor that fell in, by a lamp only a flare can reach
function layCellar(G, A) {
  const S = G.state; G.things.push({ ...A.out, r: 1.6, do: 'leave', tall: 1.8, use: () => G.travel('town', { x: A.back.x, z: A.back.z }) }); if (!S.carts.includes('cellar')) G.things.push({ ...A.cartAt, r: 2.2, do: 'search', tall: 1.7, use: (o) => searchCellar(G, A.cartAt, o) });
  if (S.perrin < 2) { G.person({ who: 'perrin', ...A.perrinAt }); G.things.pop(); } G.fill(A);
}
async function searchCellar(G, c, o) { G.gone(o); G.busy++; G.hero.look(c.x - G.hero.x, c.z - G.hero.z); G.state.carts.push('cellar'); G.state.stone += 5; G.sparks.burst(c.x, .8, c.z, 20, ['#ffe7a8', '#ffb04a', '#fff6dc'], { speed: 2, up: 2.4, g: 2, life: .9 }); await G.say(TALK.cellarCart); G.earn(5, true); G.busy--; }
async function rescue(G, l) {
  const S = G.state, A = G.area, B = A.bridge, f = G.folk[0]; G.busy++; G.hero.go('free'); G.ui.goal(null); G.pan = { x: l.x - 2, z: l.z + 1 }; S.perrin = 2; G.save(); await G.wait(1.2); G.sound('gate'); G.pan = { x: B.x + 1, z: B.z }; B.falling = true; await G.wait(1.6); B.open(); G.sound('bossSlam', { vol: .5 }); G.view.shake(.3); G.sparks.burst(B.x, .1, B.z + 3, 20, ['#d8cfc0', '#b5a68e'], { speed: 3, up: 2, life: .6, bright: .8 }); await G.wait(.6);
  G.pan = { x: f.x + 1, z: f.z + 2 }; await G.say(TALK.perrinOut); G.leave(f, A.out); G.pan = f; await G.wait(2.6); G.pan = null; G.aims(); G.busy--;
}
const store = {
  build: (S) => cellarMap({ ...S, perrin: S.perrin > 1 }), mood: { sky: '#7a78a8', ground: '#3c2c34', hemi: 1.9, moon: '#8090ff', moonI: 0, lantern: 9, lanternR: 10, back: [.0035, .002, .008] },
  enter(G, A) { this.G = G; layCellar(G, A); },
  step(G, A) { const h = G.hero; if (!G.busy && G.state.perrin < 2 && !G.fighting && len(h.x - A.flareAt.x, h.z - A.flareAt.z) < 4.5) { if (!G.shown.has('perrin')) { G.shown.add('perrin'); if (!G.state.perrin) G.state.perrin = 1; G.pan = { x: (h.x + A.perrinAt.x) / 2, z: A.perrinAt.z + 4.5 }; G.say(TALK.perrinFound).then(() => { G.pan = null; G.aims(); }); } else G.hint('flare'); } },
  goal(s) { return s.perrin > 1 ? null : this.G.shown.has('perrin') ? GOALS.perrinLight : GOALS.perrin; }, rest: (G, A) => ({ ...A.start, room: 'store' }),
  // the lamp across the hole burns for a flare, also in the middle of a fight, until Perrin is out
  canFlare(l) { return this.G.state.perrin < 2; }, flareInFight: true, flared(G, l) { l.set(true); G.sound('lampLit'); rescue(G, l); },
};

// ==== Penny Cut
// who puts out lamps down there: the name card, and what is said before and after. who: the person behind an apprentice's disguise
const RIVALS = { west: { card: WEST_CARD, before: TALK.westIn, after: TALK.westOut, who: 'ada' }, east: { card: EAST_CARD, before: TALK.eastIn, after: TALK.eastOut, who: 'joss' }, boss: { card: BOSS_CARD, before: TALK.bossIn, after: TALK.bossOut } };
async function relight(G, l, o) { if (G.fighting) return; G.gone(o); G.busy++; G.hero.look(l.x - G.hero.x, l.z - G.hero.z); G.hero.go('free'); l.set(true); G.sound('lampLit'); G.sparks.burst(l.x, 1.9, l.z, 26, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 2.6, up: 2.4, g: 2, life: 1 }); G.hero.heal(4); G.state.lamps.push(l.id); G.save(true); const g = G.area.gates[l.id]; await G.wait(.7); G.pan = { x: g.x, z: g.z }; await G.wait(.8); await G.raise(g); G.pan = null; await G.wait(.3); if (!G.shown.has('lamp1')) { G.shown.add('lamp1'); await G.say(TALK.lamp1); } G.aims(); G.busy--; }
// both sparks fly into their bowls, and the big gate opens
async function openBig(G) { const A = G.area, g = A.gates.big; G.busy++; G.state.gate = true; G.save(); G.hero.look(g.x - G.hero.x, g.z - G.hero.z); G.hero.go('free'); G.pan = { x: g.x, z: g.z + 1 }; G.sound('plant'); G.wisps.forEach((w, i) => { w.to = { x: A.bowls[i].x, y: 1.3, z: A.bowls[i].z }; }); await G.wait(1.6); G.sound('lampLit'); for (const w of G.wisps) { w.l.power = 5; w.l.range = 6; G.sparks.burst(w.to.x, 1.5, w.to.z, 26, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 2.6, up: 2.4, g: 2, life: 1 }); } A.fires = A.bowls; await G.wait(.9); await G.raise(g); await G.say(TALK.lampGate); G.pan = null; await G.wait(.3); G.aims(); G.busy--; }
async function remember(G, m, o) { G.gone(o); G.busy++; G.sound('memory'); G.sparks.burst(m.x, .6, m.z, 20, ['#c9e4ff', '#ffe7a8'], { speed: 1.4, up: 2, g: -.5, life: 1.2 }); const M = MEMORIES[m.id]; G.state.memories.push(m.id); G.save(); await G.wait(.4); await G.reveal(m, M.name, FOUND(G.state.memories.length, 3, 'cave')); await G.say([{ who: null, title: M.name, t: M.t }, remark(G, M)]); if (G.state.memories.length === 3) await G.say(later(G, TALK.allMemories)); G.ui.hint(G.state.memories.length >= 3 ? HINTS.stars : HINTS.memory, 3); G.busy--; }
// ---- the apprentices and the Foreman. b: which of them
async function meet(G, b) {
  const R = RIVALS[b.id], big = b.id === 'boss'; G.boss = b; G.fightOn = b.id; G.busy++; G.bar(G.area.arenas[b.id].gate); let shine;
  if (big) shine = await entrance(G, b, 'boss');
  else { Sound.music('rival'); G.pan = { x: b.x - 1, z: b.z - 1 }; shine = G.view.light({ x: b.x + .9, y: 3, z: b.z + .9, color: '#ffc06a', power: 9, range: 4 }); await G.wait(1); G.sound('bossRoar', { pitch: { west: 1.9, east: .8 }[b.id] }); G.view.shake(.15); G.ui.text(R.card.name, R.card.t); await G.wait(2.6); G.ui.text(null); }
  await G.say(G.brief(b.id, R.before)); G.view.lights.delete(shine); G.pan = null; b.st = 'idle'; b.rest = 1.2; G.ui.boss(1, b.id); G.aims(); G.busy--; if (!big) G.hint(b.id);
}
async function won(G) {
  let freed; const b = G.boss, S = G.state, R = RIVALS[b.id], big = b.id === 'boss'; G.lost[b.id] = 0; G.busy++; G.stop(.25); G.ui.count(null); G.ui.goal(null); G.ui.boss(0); if (big) S.boss = S.bell = true; else S.sparks.push(b.id); G.owe(big ? 8 : 5); G.save(); G.sound(big ? 'bossFall' : 'stun'); G.view.shake(.5); Sound.music(null); Sound.danger(0); for (const f of G.foes) if (f !== b && !f.gone && f.awake && f.st !== 'wait') f.die(); for (const o of G.bolts) o.dead = true; G.pan = { x: b.x, z: b.z };
  if (big) { await G.wait(2.2); G.ui.boss(null); G.kindle(b.x, .4, b.z); G.flame.to = { x: b.x, y: 2.1, z: b.z }; G.sound('memory'); await G.wait(.9); await G.say(G.won(R.after)); G.flame.to = null; G.sound('pickup'); if (!S.flare) { await G.wait(.8); G.sparks.burst(G.hero.x, 1.2, G.hero.z, 40, ['#fff6dc', '#ffe7a8', '#ffc25e'], { speed: 2.4, up: 2.4, g: .5, life: 1.2 }); G.sound('secret'); S.flare = true; G.save(); G.ui.learned(true); await G.say(TALK.flareGet); G.wait(1.5).then(() => G.hint('flare')); } } else freed = await G.freed(b, R);
  G.pay(b.x, b.z); G.fightOn = false; b.remove(); G.foes = G.foes.filter(f => f !== b); G.rivals = G.rivals.filter(f => f !== b); G.boss = null; G.sparks.burst(b.x, .5, b.z, 24, ['#ffe7a8', '#ffc25e'], { speed: 2 }); G.hero.heal(20); if (!big) await G.say(G.won(S.sparks.length > 1 ? TALK.spark2 : TALK.spark1, S.sparks.length)); G.raise(G.area.arenas[b.id].gate); if (freed) { await G.wait(.5); G.leave(freed, G.area.out); G.pan = freed; await G.wait(2.4); } G.pan = null; G.aims(); Sound.music('cave'); G.busy--;
}
const mine = {
  build: mineMap, mood: { sky: '#6470b0', ground: '#32283c', hemi: 1.9, moon: '#8090ff', moonI: 0, lantern: 9, lanternR: 10, back: [.0035, .002, .008] },
  enter(G, A) {
    const S = G.state, p = G.hero; this.G = G; G.things.push({ ...A.out, r: 1.7, do: 'leave', tall: 1.6, use: () => G.travel('cartway', { x: 30.5, z: 10.8 }) }); for (const l of A.lamps) if (!l.on) G.things.push({ x: l.x, z: l.z, r: 1.5, do: 'lamp', tall: 2.4, use: (o) => relight(G, l, o) });
    for (const m of A.memories) if (!S.memories.includes(m.id)) G.secret({ x: m.x, z: m.z, r: 1.8, do: 'memory', tall: 1.2, use: (o) => remember(G, m, o) }); G.drops = S.heart ? [] : [{ ...A.heartAt, big: true }]; for (const id of ['west', 'east', 'boss']) if (id === 'boss' ? !S.boss : !S.sparks.includes(id)) { const a = A.arenas[id], B = new Boss(G, id, a.x, a.z - (id === 'boss' ? 1 : 0)); G.rivals.push(B); G.foes.push(B); }
    if (S.gate) A.fires = A.bowls; S.sparks.forEach((id, i) => G.wisp(p.x, 1.4, p.z, S.gate && A.bowls[i])); G.fill(A);
  },
  arrive() { const G = this.G; if (!G.state.lamps.length) tell(G, 'caveIn') || tell(G, G.news); else tell(G, G.news); G.news = null; },
  // whoever waits in an arena comes out when he walks in, and the big gate opens for both sparks
  step(G, A) { const h = G.hero; if (G.fightOn || G.busy) return; for (const b of G.rivals) { const a = A.arenas[b.id]; if (len((h.x - a.x) / a.r, (h.z - a.z) / a.rz) < .8) { meet(G, b); break; } } const g = A.gates.big; if (!G.state.gate && G.state.sparks.length > 1 && !G.fighting && len(g.x - h.x, g.z - h.z) < 4.6) openBig(G); },
  goal(s) { const n = s.sparks.length, G = this.G, lunch = s.done ? s.quests.lunch : 0; return G.fightOn ? GOALS[G.fightOn] : lunch === 2 ? GOALS.lunchBack : !s.lamps.includes('hall') ? GOALS.lamp : lunch === 1 ? GOALS.lunch : s.gate ? GOALS.boss : n < 2 ? GOALS.sparks(n) : GOALS.gate; },
  // where to wake after a fall, with that room empty: by the big gate, by the apprentice's lamp, or by the nearest lit lamp. None lit yet: before the mine
  rest(G, A, who) { const h = G.hero, r = A.plan.rooms, g = A.gates.big; if (who === 'boss') return { x: g.x, z: g.z + 3.2, room: 'cross' }; const l = A.lamps.filter(l => l.on && (!who || l.id === who)).sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; if (!l) return { name: 'cartway', x: 30.5, z: 11, room: 'hill' }; const m = r.find(o => o.id === l.room), d = len(m.x - l.x, m.z - l.z) || 1; return { x: l.x + (m.x - l.x) / d, z: l.z + (m.z - l.z) / d, room: l.room }; },
  won() { return won(this.G); },
};

export const FIRST = { road, cartway: wild, cellar: store, cave: mine };
