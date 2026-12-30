// What happens in Candlewood: its lamps, secrets and gate, and what the townspeople say about it. main.js asks here first (see ZONES),
// so the forest needs only a line or two over there. G is the game, A the area, W the forest's part of the saved game.
import { Dawn } from './dawn.js';
import { FIRST } from './first.js';
import { stalls } from './market.js';
import { holed } from './fold.js';
import { wood } from './wood.js';
import { singing } from './singing.js';
import { moving } from './stair.js';
import { hills, Roads } from './roads.js';
import { echoing } from './echoing.js';
import { MERE, Shore } from './shore.js';
import { Last, lanternNight } from './night.js';
import { cellars, tunnels, workshops } from './wright.js';
import { Sound } from './audio.js';
import { Home, hollow } from './home.js';
import { FOUND, GOALS, HINTS, SECRET, TALK, WOOD_FINDS } from './words.js';
import { remark } from './chat.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], TREES = ['path', 'stream', 'stage'], lit = (W) => TREES.filter(id => W.lamps.includes(id)).length;
// the sounds of the forest come back with its lamps. Never quite silent
const listen = (n) => { Sound.hush?.(n < 0 ? 0 : .8 - n * .8 / 3); Sound.layers?.(Math.max(0, n)); };

const forest = {
  build: wood, mood: { sky: '#6f93c8', ground: '#2c4048', hemi: .9, moon: '#a8d0ff', moonI: 1.15, lantern: 8, lanternR: 9.5 },
  enter(G, A) {
    const W = G.state.wood; listen(lit(W)); this.G = G; this.later = []; this.stood = {}; for (const l of A.lamps) if (!l.on) G.things.push({ x: l.x, z: l.z, r: 1.8, do: 'lamp', tall: 2.7, use: (o) => (l.id === 'island' ? this.plank(l, o) : this.wake(l, o)) });
    for (const s of A.signs) G.things.push({ x: s.x, z: s.z, r: 2.9, do: 'read', tall: 2.1, use: () => G.say(TALK[s.say]) }); for (const f of A.finds) if (!W.finds.includes(f.id)) G.secret({ x: f.x, z: f.z, r: 2, do: 'memory', tall: 1.6, use: (o) => this.find(f, o) });
    if (!W.found.includes('log')) G.secret({ x: A.log.x + 1.4, z: A.log.z + 1, r: 2.2, do: 'search', tall: 1.5, use: (o) => this.log(o) }); if (!W.heart) G.drops.push({ ...A.heartAt, big: true, of: W });
    G.things.push({ ...A.mouthAt, z: A.mouthAt.z + .5, r: 2, do: lit(W) > 2 ? 'enter' : 'memory', tall: 3.2, use: () => (lit(W) > 2 ? G.travel('hush') : G.say(this.shut(W))) });
    G.fill(A); if (Dawn.calm(G)) { if (!W.glass.includes('berry')) /* the coat that had it is gone */ G.secret({ x: A.line.x + .8, z: A.line.z + .6, r: 2, do: 'search', tall: 1.4, use: (o) => this.pocket(o) }); return; } if (!G.cleared.has('coats')) { this.coat = G.spawn('coat', A.line.x + .8, A.line.z); Object.assign(this.coat, { room: 'coats', hung: true, x: A.line.x + .8, z: A.line.z + .1 }); } for (const f of G.foes) if (f.room === 'stage') f.hung = true;
    if (!G.cleared.has('coffer')) { const p = A.coffers[Math.floor(Math.random() * A.coffers.length)]; G.spawn('coffer', p.x, p.z).room = 'coffer'; }
  },
  shut: (W) => (lit(W) ? TALK.mineShutSome : TALK.mineShut),
  arrive() { this.once('woodIn'); },
  // said once in the whole game. later: as soon as nobody is fighting
  once(n) { const G = this.G; if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; },
  after(n) { const G = this.G; if (G.shown.has(n) || !G.playing) return; G.shown.add(n); this.later.push(n); },
  first(kind) { if (kind === 'coffer') { if (!this.G.shown.has('coffer')) { this.G.shown.add('coffer'); this.G.ui.hint(TALK.coffer[0].t, 3); } } else if (this.once(kind) && kind === 'hollow') this.G.wait(1).then(() => this.G.hint('coatTip')); },
  coffer(got) { this.after(got ? 'cofferGot' : 'cofferLost'); },
  died(f) { if (f.kind === 'smudge') this.after('smudge'); if (f.room === 'coats') { this.G.shards(f.x, f.z, 6); this.G.wait(1).then(() => Home.glass(this.G, 'berry')); } },
  step(G, A, dt) {
    const h = G.hero, W = G.state.wood, near = (o, d) => len(o.x - h.x, o.z - h.z) < d, B = A.gate; if (B.rising) { B.up = Math.min(1, B.up + dt * .7); B.g.position.y = B.up * -2.7; }
    if (!G.state.wood.island) G.fireflies(A.lamps[3].x, A.lamps[3].z, 5, .8); if (!G.playing || G.busy) return; if (G.foes.some(f => f.kind === 'smudge' && f.awake && !f.gone)) G.hint('smudgeTip'); if (G.fighting) return; if (this.later.length) { G.say(TALK[this.later.shift()]); return; }
    const dark = (id) => A.lamps.some(l => l.id === id && !l.on); for (const [id, say, tip, by] of [['stream', 'streamLamp', HINTS.stream, near(A.bank, 3.5)], ['island', 'isle', HINTS.isleTip, near(A.heartAt, 8.5)]]) if (dark(id) && by) { this.once(say); this.stood[id] = (this.stood[id] || 0) + dt; if (this.stood[id] > 9) { this.stood[id] = -30; G.ui.hint(tip); } } if (dark('stage') && G.foes.some(f => f.room === 'stage' && !f.awake) && near({ x: 16, z: 37 }, 8.5)) this.once('stageLamp'); if (this.coat && !this.coat.awake && !this.coat.gone && near(A.line, 5.5)) this.once('coats'); if (lit(W) < 3 && near(A.mouthAt, 5) && !G.shown.has('mineShut')) { G.shown.add('mineShut'); G.say(this.shut(W)); }
  },
  glow(l) { const G = this.G; l.set(true); l.grown = 0; G.sound('lampLit'); G.sparks.burst(l.x, 2.2, l.z, 40, GOLD, { speed: 3.4, up: 2.6, g: 2, life: 1.2 }); },
  async wake(l, o) {
    const G = this.G, W = G.state.wood, A = G.area; if (G.fighting) return; G.gone(o); G.busy++; G.hero.look(l.x - G.hero.x, l.z - G.hero.z); G.hero.go('free'); W.lamps.push(l.id); G.save(true); G.ui.goal(null); this.glow(l); G.hero.heal(4); const n = lit(W); G.pan = { x: l.x, z: l.z }; await G.wait(1); if (l.string) l.string.visible = true; listen(n); G.sound('secret', { vol: .5 });
    for (let i = 0; i < 30; i++) G.sparks.add({ x: l.x + (Math.random() - .5) * 14, y: .5 + Math.random() * 2, z: l.z + (Math.random() - .5) * 14, vy: .4, life: 2 + Math.random() * 2, color: '#ffd27a', size: 2, bright: 1.6 }); await G.wait(1.3); G.pan = null; await G.say(TALK['treeLamp' + n].slice(0, 1)); A.gate.show(n - 1);
    G.spot = { x: A.mouthAt.x, z: A.mouthAt.z + 1, r: 7 }; /* the Dim lets him see it for a moment */ G.pan = { x: A.mouthAt.x, z: A.mouthAt.z + 2 }; await G.wait(1.5); A.gate.show(n); G.sound('plant'); G.sparks.burst(A.mouthAt.x + (n - 2) * 1.1, 2.8, 8.8, 16, GOLD, { speed: 2, up: 1.5, life: .8 }); await G.wait(.8); if (n > 2) { A.gate.rising = true; G.sound('gate'); G.view.shake(.3); await G.wait(1.5); A.gate.open(); const t = G.things.find(t => t.tall === 3.2); if (t) t.do = 'enter'; G.pan = null; await G.say(TALK.treeLamp3.slice(1)); } G.pan = G.spot = null; G.aims(); G.busy--;
  },
  // the lamp on the island drops its plank
  async plank(l, o) { const G = this.G, A = G.area, B = A.bridge; if (G.fighting) return; G.gone(o); G.busy++; G.state.wood.island = true; G.save(); this.glow(l); if (A.isleGlow) A.isleGlow.power = 0; G.pan = { x: B.x, z: B.z }; await G.wait(.9); B.falling = true; G.sound('gate', { vol: .6 }); await G.wait(1.7); B.open(); G.sound('bossSlam', { vol: .4 }); G.view.shake(.2); G.sparks.burst(B.x - 2, .1, B.z, 20, ['#9fdcd0', '#e8fff8'], { speed: 3, up: 2.4, life: .6 }); await G.wait(.6); G.pan = null; await G.say(TALK.island); G.busy--; },
  async log(o) { const G = this.G, W = G.state.wood; G.gone(o); G.busy++; W.found.push('log'); G.state.stone += 3; G.hero.look(-1, -.5); await G.reveal(o, SECRET.found, ''); G.earn(3, true); await G.say(TALK.log); G.busy--; },
  async find(f, o) { const G = this.G, W = G.state.wood, F = WOOD_FINDS[f.id]; G.gone(o); G.busy++; G.sound('memory'); W.finds.push(f.id); G.save(); await G.wait(.3); await G.reveal(f, F.name, FOUND(W.finds.length, 3, 'wood')); await G.say([{ who: null, title: F.name, t: F.t }, remark(G, F)]); if (W.finds.length > 2) G.ui.hint(HINTS.woodFinds, 4); G.busy--; },
  async pocket(o) { const G = this.G; G.gone(o); G.busy++; G.hero.look(o.x - G.hero.x, o.z - G.hero.z); await G.say(TALK.pocket); await Home.glass(G, 'berry'); G.busy--; },
  // where to wake after a fall
  rest(G, A, who) { const h = G.hero, on = A.lamps.filter(l => l.on && l.id !== 'island' && l.id !== 'stream'), l = on.find(l => l.id === who) || on.sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; return l ? { x: l.x + (l.id === 'stage' ? .2 : -1.5), z: l.z + 1.8, room: l.id === 'stage' ? 'stage' : 'first' } : { ...A.start, room: 'first' }; },
  goal: (S) => (S.wood.done ? Shore.goal(S) || (S.wood.sorrel ? null : GOALS.sorrel) : lit(S.wood) > 2 ? GOALS.hush : GOALS.treeLamps(lit(S.wood))),
};
export const ZONES = { ...FIRST, wood: forest, hush: singing, oak: hollow, moor: hills, stair: echoing, market: stalls, fold: holed, walls: moving, works: workshops, cooling: tunnels, under: cellars, night: lanternNight, ...MERE };

// ---- the town's side of it: the iron gate past the mill, and what people know
export const TOWN = {
  leave: (name) => { if (!['wood', 'hush', 'oak'].includes(name)) listen(-1); }, // the forest's sounds stop outside it
  // the lamp behind the bars. A flare is the only way to it
  gate(G, A) { if (G.state.wood.gate) return; const l = A.lamps[0]; G.things.push({ x: l.x, z: l.z, r: .5, do: 'lamp', tall: 2.4, use: async (o) => { G.gone(o); G.busy++; const W = G.state.wood; W.gate = W.met = true; G.save(); G.ui.goal(null); l.set(true); G.sound('lampLit'); G.sparks.burst(l.x, 2, l.z, 40, GOLD, { speed: 3.4, up: 2.6, g: 2, life: 1.2 }); G.pan = { x: A.farAt.x, z: A.farAt.z }; await G.wait(1.1); G.sound('gate'); G.view.shake(.25); for (let k = 0; k <= 1; k += .03) { A.farGate.swing(k); await G.wait(.03); } A.farGate.open(); G.things = G.things.filter(t => t.gate !== true); G.pan = null; await G.say(TALK.gateLit); G.aims(); G.busy--; } }); },
  first: (S) => Last.goal(S), // the last part of the story comes before every errand
  goal(S, shown) { const W = S.wood; const on = Shore.goal(S); return on ? on : !S.done || !shown.has('tam') && !shown.has('far') ? null : W.done ? (!shown.has('osricFirst') ? GOALS.bakery : !W.sorrel ? GOALS.sorrel : S.perrin < 3 ? GOALS.tamAsk : null) : W.gate ? forest.goal(S) : W.met ? GOALS.ironGate : GOALS.leonaWood; },
  // lines for whoever is asked, or null to let main.js go on. Each new thing is told once, before the usual talk
  talk(G, who, once) {
    const here = G.zone?.chat?.(G, who, once); if (here) return here;
    const S = G.state, W = S.wood;
    // a flame from an older mine that was played again goes home first, whatever else Leona has to say (bring() of each zone; the first zone's is ending() in main.js)
    if (who === 'keeper' && G.area.name === 'town') { if (S.bell) return null; if (W.flame) return [W.done ? TALK.leonaFlameAgain : TALK.leonaFlame, () => Home.bring(G)]; if (S.moor.flame) return [S.moor.done ? TALK.leonaRoadAgain : TALK.leonaRoadFlame, () => Roads.bring(G)]; if (S.mere.flame) return [S.mere.done ? TALK.leonaMereFlameAgain : TALK.leonaMereFlame, () => Shore.bring(G)]; }
    const last = Last.talk(G, who, once); if (last) return last; const home = Roads.talk(G, who, once) || Shore.talk(G, who, once) || Home.talk(G, who, once); if (home) return home; if (!S.done || S.bell || W.done) return null; const has = W.lamps.length || W.finds.length;
    if (who === 'keeper') { if (!W.met) { W.met = true; G.save(); return [TALK.leonaWood, () => G.aims()]; } if (G.shown.has('wrenAlone') && once('leonaWren')) return [TALK.leonaWren]; if (!W.gate) return [TALK.leonaWoodWait]; if (!S.bridge || G.shown.has('leonaHattie')) return [lit(W) > 2 ? TALK.leonaHushOn : TALK.leonaWoodOn]; }
    if (!W.met) return null; if (who === 'child') { if (once('wrenAlone')) return [TALK.wrenAlone]; if (W.gate && !W.finds.length && once('wrenWoodAsk')) return [TALK.wrenWoodAsk]; if (has && W.finds.length && once('wrenWood' + W.finds.length)) return [W.finds.length > 2 ? TALK.wrenWoodFull : TALK.wrenWoodSome]; }
    if (who === 'smith' && once('odoWood')) return [TALK.odoWood]; if (who === 'brother' && S.perrin === 3 && once('tamWood')) return [TALK.tamWood]; if (who === 'perrin' && once('perrinWood')) return [TALK.perrinWood]; return null;
  },
};
