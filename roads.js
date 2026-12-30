// What happens on the Moor: its lamps, secrets and the mine's gate. And the town's side of it (Roads): the lost road, what people say about it,
// and the way home with the flame. It plugs into main.js like the forest does (see candle.js). M is the Moor's part of the saved game.
import { moor, NEEDED } from './moor.js';
import { Sound } from './audio.js';
import { Dawn, SIGHT, towers } from './dawn.js';
import { has } from './lightstep.js';
import { FOUND, GOALS, HINTS, MOOR_FINDS, PLACES, SECRET, TALK } from './words.js';
import { later, remark } from './chat.js';
import { Last } from './night.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], lit = (M) => NEEDED.filter(id => M.lamps.includes(id)).length;
// how far he can see: the fog rolls back with every lamp on the hills
const FOG = { first: 7.6, lamp: 1.4, speed: .5 }, sight = (M, S) => (M.done ? SIGHT[Math.max(3, towers(S))] : FOG.first + lit(M) * FOG.lamp);
const LEDGE = 10, JAR = { far: 14, many: 5 }; // wickstone on a ledge. How far the jar's fireflies notice something, and how many fly out in a second
export const free = (A, o, r = .5) => { for (let d = 0; d < 6; d += .4) for (let i = 0; i < 12; i++) { const x = o.x + Math.cos(i * .524) * d, z = o.z + Math.sin(i * .524) * d; if ([[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => !A.solid(x + a, z + b)) && !A.round.some(c => len(c.x - x, c.z - z) < c.r + r)) return { x, z }; } return { x: o.x, z: o.z }; };

// what every place of this zone does the same way
export const Common = {
  // said once in the whole game
  once(n) { const G = this.G; if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; },
  first(kind) { const G = this.G; if (kind === 'trip') { if (!G.shown.has('trip')) { G.shown.add('trip'); G.ui.hint(TALK.trip[0].t, 2); } return; } if (this.once(kind) && ['mislaid', 'march'].includes(kind)) G.wait(1).then(() => G.hint(kind + 'Tip')); },
  // one of three things lost here. T: its words
  async find(m, o, list, T, place, all) {
    const G = this.G, F = T[m.id]; G.gone(o); G.busy++; G.sound('memory'); list.push(m.id); G.save(); await G.wait(.3); await G.reveal(m, F.name, FOUND(list.length, 3, place)); await G.say([{ who: null, title: F.name, t: F.t }, remark(G, F)]); if (list.length > 2) await all(); G.busy--;
  },
};

export const hills = {
  ...Common, build: moor, mood: { sky: '#8c9cc0', ground: '#4a4a40', hemi: 1.05, moon: '#b8c8ff', moonI: 1.1, lantern: 8, lanternR: 9.5 },
  enter(G, A) {
    const M = G.state.moor; this.G = G; this.stood = 0; this.gust = 8; A.follow = sight(M, G.state); Sound.layers?.(lit(M)); const memory = (at, r, tall, use) => G.things.push({ x: at.x, z: at.z, r, do: 'memory', tall, use });
    for (const l of A.lamps) if (!l.on) G.things.push({ x: l.x, z: l.z, r: 1.8, do: 'lamp', tall: 2.7, use: (o) => this.wake(l, o) }); for (const s of A.signs) G.things.push({ x: s.x, z: s.z, r: 2.4, do: 'read', tall: 2.1, use: () => G.say(TALK[s.say]) });
    for (const f of A.finds) if (!M.finds.includes(f.id)) G.secret({ x: f.x, z: f.z, r: 2, do: 'memory', tall: 1.4, use: (o) => this.find(f, o, M.finds, MOOR_FINDS, 'moor', async () => G.ui.hint(HINTS.moorFinds, 4)) }); if (!M.heart) G.drops.push({ ...A.heartAt, big: true, of: M });
    G.things.push({ x: A.mouthAt.x, z: A.mouthAt.z + .6, r: 2, do: lit(M) > 2 ? 'enter' : 'memory', tall: 3.2, mouth: true, use: () => (lit(M) > 2 ? G.travel('stair') : G.say(this.shut(M))) }); if (!M.done) memory(A.block, 3, 1.8, () => G.say(TALK.southRoad));
    G.things.push({ x: A.fold.x, z: A.fold.z + .7, r: 1.7, do: 'enter', tall: 1.9, use: () => G.travel('fold') }); if (!M.dyer) this.sleeper = this.doze(G, A);
    if (towers(G.state) > 4) { Dawn.morning(G, A); return; } G.fill(A); if (!M.done && !G.cleared.has('stones')) { G.spawn('mislaid', A.ringGap.x, A.ringGap.z).room = 'stones'; G.spawn('mislaid', A.ring.x + 2.2, A.ring.z + 2.4).room = 'stones'; } if (!G.cleared.has('coffer')) { const p = A.coffers[Math.floor(Math.random() * A.coffers.length)]; G.spawn('coffer', p.x, p.z).room = 'coffer'; }
  },
  shut: (M) => (lit(M) ? TALK.moorShutSome : TALK.moorShut),
  arrive() { if (this.G.state.moor.flame) this.G.aims(); else if (this.G.area.name === 'moor') this.once('moorIn'); },
  coffer(got) { const G = this.G, n = got ? 'cofferGot' : 'cofferLost'; if (!G.shown.has(n)) { G.shown.add(n); G.ui.hint(TALK[n][0].t, 3); } },
  // ---- the dyer, asleep in the gorse
  doze(G, A) { const f = G.person({ who: 'dozing', ...A.dyerAt }), t = G.things.at(-1); t.do = 'wake'; t.tall = 1.6; t.r = 1.8; t.use = (o) => this.rouse(o); f.l = G.view.light({ x: f.x + .5, y: 1.4, z: f.z + .6, color: '#ffcf8a', power: 3, range: 4 }); return f; },
  async rouse(o) {
    const G = this.G, A = G.area, was = this.sleeper, M = G.state.moor; if (G.fighting) return; G.gone(o); G.busy++; M.dyer = true; G.save(); G.hero.look(was.x - G.hero.x, was.z - G.hero.z); G.hero.go('free'); await G.say(TALK.dyerFound.slice(0, 2)); G.view.lights.delete(was.l); was.s.dispose(); G.folk = G.folk.filter(f => f !== was);
    const f = G.person({ who: 'saffi', ...A.dyerAt }); G.sound('memory'); G.sparks.burst(f.x, .8, f.z, 24, GOLD, { speed: 1.6, up: 2.4, g: -.4, life: 1.1 }); await G.aside(f); await G.say(TALK.dyerFound.slice(2)); G.leave(f, A.start); G.pan = f; await G.wait(2.4); G.pan = null; this.sleeper = null; G.busy--;
  },
  step(G, A, dt) {
    const h = G.hero, M = G.state.moor, B = A.gate, near = (o, d) => len(o.x - h.x, o.z - h.z) < d, to = sight(M, G.state), T = A.tower; if (B.rising) { B.up = Math.min(1, B.up + dt * .7); B.g.position.y = B.up * -2.8; } A.follow += Math.sign(to - A.follow) * Math.min(Math.abs(to - A.follow), dt * FOG.speed);
    // the fog drifts by, thinner with every lamp
    if (Math.random() < dt * (M.done ? 1 : 9 - lit(M) * 2.4)) { const a = Math.random() * 6.28, r = A.follow * (.55 + Math.random() * .5); G.sparks.add({ x: h.x + Math.cos(a) * r, y: .3 + Math.random() * 1.6, z: h.z + Math.sin(a) * r, vx: .7, vz: .2, vy: .05, life: 3.4, color: '#a9b4c8', size: 3, bright: .5 }); } if ((this.gust -= dt) < 0) { this.gust = 14 + Math.random() * 16; G.sound('windGust', { vol: .5 }); }
    if (T && near(T, 16) && Math.random() < dt * 5) G.sparks.add({ x: T.x + Math.random() - .5, y: 7, z: T.z + Math.random() - .5, vy: .6, life: 1.6, color: '#ffd27a', size: 2, bright: 1.6 });
    if (!G.playing || G.busy || G.fighting) return; const dark = (id) => A.lamps.some(l => l.id === id && !l.on);
    if (dark('far') && near(A.bank, 4)) { this.once('farLamp'); if ((this.stood += dt) > 9) { this.stood = -30; G.ui.hint(HINTS.gully); } } if (!M.done && near(A.ring, 6.4) && G.foes.some(f => f.room === 'stones')) this.once('stones'); if (lit(M) < 3 && near(A.mouthAt, 5) && !G.shown.has('moorShut')) { G.shown.add('moorShut'); G.say(this.shut(M)); } if (!M.done && near(A.block, 4.4)) this.once('southRoad');
    if (!has(G)) { if (near(A.gaps[0].a, 3.6)) this.once('foldShut'); else if (!M.heart && near(A.gaps[1].a, 2.6)) this.once('ledge'); }
  },
  async wake(l, o) {
    const G = this.G, M = G.state.moor, A = G.area; if (G.fighting) return; G.gone(o); G.busy++; G.hero.look(l.x - G.hero.x, l.z - G.hero.z); G.hero.go('free'); M.lamps.push(l.id); G.save(true); G.ui.goal(null); l.set(true); l.grown = 0; G.sound('lampLit'); G.sparks.burst(l.x, 2.2, l.z, 40, GOLD, { speed: 3.4, up: 2.6, g: 2, life: 1.2 }); G.hero.heal(4);
    if (!NEEDED.includes(l.id)) { await G.wait(.8); G.aims(); G.busy--; return; } const n = lit(M); G.pan = { x: l.x, z: l.z }; await G.wait(.9); G.sound('fogLift'); Sound.layers?.(n); for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; G.sparks.add({ x: l.x + Math.cos(a) * 3, y: .4 + Math.random() * 1.8, z: l.z + Math.sin(a) * 3, vx: Math.cos(a) * 4, vz: Math.sin(a) * 4, life: 2.2, color: i % 3 ? '#c8d0e0' : '#ffd27a', size: 3, bright: 1 }); }
    await G.wait(1.7); G.pan = null; await G.say(TALK['moorLamp' + n].slice(0, 1)); A.gate.show(n - 1); G.spot = { x: A.mouthAt.x, z: A.mouthAt.z + 1, r: 7 }; G.pan = { x: A.mouthAt.x, z: A.mouthAt.z + 2 }; await G.wait(1.5); A.gate.show(n); G.sound('plant'); G.sparks.burst(A.mouthAt.x + (n - 2) * 1.1, 3.3, 9.2, 16, GOLD, { speed: 2, up: 1.5, life: .8 }); await G.wait(.8);
    if (n > 2) { A.gate.rising = true; G.sound('gate'); G.view.shake(.3); await G.wait(1.5); A.gate.open(); const t = G.things.find(t => t.mouth); if (t) t.do = 'enter'; await G.say(TALK.moorLamp3.slice(1)); } G.pan = G.spot = null; G.aims(); G.busy--;
  },
  // where to wake after a fall. Nobody wakes on the far side of the gully
  rest(G, A, who) { const h = G.hero, on = A.lamps.filter(l => l.on && l.id !== 'far'), l = on.find(l => l.id === who) || on.sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; return l ? { ...free(A, { x: l.x + .4, z: l.z + 1.7 }), room: l.id } : { ...A.start, room: 'first' }; },
  goal: (S) => Roads.goal(S),
};

// ---- the town's side of it
const GATE = { x: 22.5, z: 34.3 }; // where the shimmer is, in front of the fence at the south end of the square
export const Roads = {
  // which part of the story is next. shown: what has been said
  goal(S, shown) {
    const M = S.moor; if (!S.wood.done) return null; if (M.done) return shown && !shown.has('mathiasTells') ? GOALS.mathias : shown && !shown.has('marketTalk1') ? GOALS.market : null; if (!M.met) return GOALS.leonaRoads; return !M.found.includes('gate') ? GOALS.lostRoad : lit(M) > 2 ? GOALS.stairs : GOALS.hillLamps(lit(M));
  },
  // is it time for this road? Once he has been told of it, or has nothing else to do
  now(S) { return S.wood.done && (S.moor.met || S.wood.sorrel && S.perrin === 3); },
  enter(G, A) {
    const S = G.state, M = S.moor; this.spot = null; this.G = G; const L = A.ledge; if (L && !M.found.includes(L.id)) G.secret({ ...L, r: 1.9, do: 'take', tall: 1.4, use: (o) => this.ledge(o) }); if (A.name !== 'town') { if (A.name === 'wood' && M.done) { const t = A.finds.find(f => f.id === 'tree'); if (t) G.things.push({ x: t.x, z: t.z, r: 2, do: 'memory', tall: 1.8, use: () => { G.shown.add('nameTree'); G.say(later(G, TALK.nameTree)); } }); } return; } if (S.wood.done && !M.found.includes('gate')) this.spot = { ...GATE };
  },
  step(G, A, dt) {
    const P = this.spot, h = G.hero; if (G.playing && !G.busy && !G.fighting) { if (G.state.moor.bought.includes('jar')) this.jar(G, dt); if (A.ledge && !has(G) && !G.shown.has('ledge') && len(A.gaps[0].a.x - h.x, A.gaps[0].a.z - h.z) < 2.6) Common.once.call(this, 'ledge'); }
    if (A.name !== 'town' || !P) return; const d = len(P.x - h.x, P.z - h.z); if (d > 17) return; if (Math.random() < dt * 18) { const a = Math.random() * 6.283; G.sparks.add({ x: P.x + Math.cos(a) * 1.3, y: .1 + Math.random() * .4, z: P.z + .5 + Math.sin(a) * .3, vy: 1.3 + Math.random(), life: 1.2, color: ['#fff6dc', '#ffe08a', '#c9f0e8'][Math.floor(Math.random() * 3)], size: 2, bright: 2 }); }
    const L = G.lantern; if (!G.playing || G.busy) return; if (L && len(L.x - P.x, L.z - P.z) < L.r + .4) this.find(G, A); else if (d < 3.4) G.hint('truelight');
  },
  // wickstone that somebody hid across a stream, in places he has known since the start
  async ledge(o) { const G = this.G; G.gone(o); G.busy++; G.state.moor.found.push(o.id); G.state.stone += LEDGE; G.hero.look(o.x - G.hero.x, o.z - G.hero.z); await G.reveal(o, SECRET.found, ''); G.earn(LEDGE, true); await G.say(TALK.ledgeFound); G.busy--; },
  // the jar on his belt: fireflies drift out of it, towards something hidden
  jar(G, dt) {
    const h = G.hero; let best = null, near = JAR.far; for (const o of [...G.things.filter(o => o.shine), ...G.drops.filter(d => d.big)]) { const d = len(o.x - h.x, o.z - h.z); if (d < near && d > 1.6) { near = d; best = o; } }
    if (best && Math.random() < dt * JAR.many) { const x = (best.x - h.x) / near, z = (best.z - h.z) / near; G.sparks.add({ x: h.x + x * .4 + (Math.random() - .5) * .5, y: .7 + Math.random() * .5, z: h.z + z * .4 + (Math.random() - .5) * .5, vx: x * 2.4, vz: z * 2.4, vy: .15, life: 1.3, color: '#ffe08a', size: 3, bright: 2.2 }); }
  },
  // the fence was never there. Behind it is the road
  async find(G, A) {
    const M = G.state.moor, S = A.southGate; this.spot = null; G.busy++; M.found.push('gate'); M.met = true; G.save(); G.ui.goal(null); G.pan = { x: S.x, z: S.z + .6 }; await G.wait(.5); G.sound('secret'); G.sound('gate', { vol: .5 }); const l = G.view.light({ x: S.x, y: 1.8, z: S.z + 1, color: '#fff0c0', power: 0, range: 9 }); for (let k = 0; k <= 1; k += .04) { l.power = 18 * k; S.show(k); if (Math.random() < .6) G.sparks.burst(S.x + (Math.random() - .5) * 4, .4, S.z + Math.random() * 4, 4, GOLD, { speed: 1, up: 2, g: -.4, life: 1 }); await G.wait(.045); }
    S.open(); await G.wait(.6); await G.say(TALK.southGate); G.view.lights.delete(l); G.pan = null; G.aims(); G.busy--;
  },
  // what people say. null: nothing about roads
  talk(G, who, once) {
    const S = G.state, M = S.moor; if (!S.wood.done) return null; if (S.bell || S.wood.flame) return { gil: [TALK.gilAfter], nan: [TALK.nanAfter], hamish: [TALK.hamishAfter], sheep: [TALK.sheep], saffi: [TALK.dyerAfter], trainer: [TALK.mathiasAfter] }[who] || null; if (who === 'keeper' && M.flame) return [M.done ? TALK.leonaRoadAgain : TALK.leonaRoadFlame, () => this.bring(G)];
    if (who === 'saffi') return [once('dyerThanks') ? TALK.dyerThanks : TALK.dyerAfter]; if (who === 'gil') return [TALK.gilAfter]; if (who === 'nan') return [TALK.nanAfter]; if (who === 'hamish') return [TALK.hamishAfter]; if (who === 'sheep') { G.sound('sheep'); return [TALK.sheep]; }; if (who === 'trainer') return once('mathiasTells') ? [G.shown.has('logbook') ? TALK.mathiasTells : TALK.mathiasTells.slice(0, -1), () => { G.save(); G.aims(); }] : S.works.night && !G.shown.has('dad') /* the ending was played before this scene was made */ ? [TALK.dadLater, () => Last.dad(G, G.folk.find(f => f.who === 'trainer'))] : [TALK.mathiasAfter];
    if (who === 'hattie' && M.finds.includes('post') && once('postHome')) return [TALK.postHome]; if (who === 'keeper' && M.dyer && once('leonaDyer')) return [TALK.leonaDyer];
    if (M.done) { if (who === 'keeper') { if (G.shown.has('mathiasTells') && once('leonaBorn')) return [TALK.leonaBorn]; if (once('leonaMarket')) return [TALK.leonaMarket]; } if (who === 'hattie' && once('hattieNan')) return [TALK.hattieNan]; if (who === 'perrin' && once('perrinGil')) return [TALK.perrinGil]; if (who === 'smith' && once('odoRoadAfter')) return [TALK.odoRoadAfter]; }
    if (who === 'keeper' && !M.met && G.shown.has('osricFirst')) return [TALK.leonaRoads, () => { M.met = true; G.save(); G.aims(); }]; if (!M.met) return null;
    if (who === 'keeper' && !M.done) return [!M.found.includes('gate') ? TALK.leonaRoadsWait : lit(M) > 2 ? TALK.leonaStairOn : TALK.leonaMoorOn]; if (!M.found.includes('gate')) { const k = { perrin: 'perrinRoads', brother: 'tamRoads', hattie: 'hattieRoads', smith: 'odoRoads', child: 'wrenRoads' }[who]; if (k && !(who === 'brother' && S.perrin === 2) && once(k)) return [TALK[k]]; return null; }
    if (who === 'child' && G.shown.has('wrenDad')) { const n = M.finds.length; if (n > 2 && once('wrenMoorPaid')) return [TALK.wrenMoorFull, G.gift('child', 6)]; if (once('wrenMoor' + n)) return [n ? TALK.wrenMoorSome : TALK.wrenMoorAsk]; if (n > 2 && M.done && once('wrenMoorAfter')) return [TALK.wrenMoorAfter]; } return null;
  },
  // ---- the flame's way home
  async bring(G) {
    const M = G.state.moor, again = M.done > 0; let A = G.area; const flare = (T, y = T.y) => { G.sound('lampLit', { vol: 1.4 }); G.view.shake(.25); G.sparks.burst(T.x, y, T.z, 90, GOLD, { speed: 7, up: 3, g: 1.5, life: 1.8, drag: 1 }); };
    const cut = async (name, at, look) => { G.fadeTo = 1; await G.wait(1); G.enter(name, at); Sound.music('ending'); G.ui.goal(null); for (const f of G.foes.splice(0)) f.remove(); G.pan = look(G.area); G.view.focus.set(G.pan.x, .6, G.pan.z); return G.area; }, hide = () => { G.hero.s.obj.visible = G.hero.blob.o.visible = false; };
    G.busy++; G.ui.goal(null); Sound.music(null); G.pan = { ...A.great }; G.flame.to = { x: A.great.x, y: A.great.y + .3, z: A.great.z }; G.sound('plant'); await G.wait(1.7); A.great.surge = A.great.power = 1; flare(A.great); G.douse(); M.done++; Object.assign(M, { flame: false, boss: false, big: false, tunnels: [], sparks: [], seed: again ? M.seed : 0 }); G.save(); await G.wait(1.5); if (again) { Sound.music('town'); G.pan = null; G.aims(); G.busy--; return; }
    // the Moor: the guide's tower lights, and the fog is gone
    A = await cut('moor', { x: 36.4, z: 30 }, (A) => ({ x: A.tower.x, z: A.tower.z + 3 })); const T = A.tower; T.set(false); hide(); Dawn.dusk(G, A); A.follow = 5; G.spot = { x: T.x, z: T.z + 1, r: 5 }; G.kindle(T.x - 1, 2.4, T.z + 4); G.fadeTo = 0; await G.wait(1.2); G.flame.to = { x: T.x + T.at[0], y: T.at[1], z: T.z + T.at[2] }; G.sound('plant'); await G.wait(1.9); G.douse(); T.set(true); flare({ x: T.x, z: T.z }, T.at[1]); G.sound('fogLift'); await Dawn.sweep(G, A, [[T.x, T.z + 3.4], [35, 29.6], [29.6, 35], [25, 38.6]]); G.ui.text(TALK.moorBack); await G.wait(3.4); G.ui.text(null);
    // the Market Road: the first travellers in a very long time
    A = await cut('market', null, (A) => A.view); hide(); G.spot = { ...G.pan, r: 13 }; G.fadeTo = 0; await G.wait(.8); G.ui.text(PLACES.market); await G.wait(3.6); G.ui.text(null);
    // the square: who comes walking in from the south
    G.fadeTo = 1; await G.wait(1); G.spot = null; G.enter('town', { x: 24.6, z: 31.4 }); A = G.area; Sound.music('ending'); G.ui.goal(null); const who = (w) => G.folk.find(p => p.who === w), gil = who('gil'), M0 = who('trainer'), end = { x: M0.x, z: M0.z }; M0.x = 22.4; M0.z = 39.6; M0.s.at(M0.x, M0.z); G.pan = { x: gil.x - 1, z: gil.z + .4 }; G.view.focus.set(G.pan.x, .6, G.pan.z); G.fadeTo = 0; await G.wait(1.4); await G.say(G.state.perrin > 2 ? TALK.gilBack : TALK.gilAlone);
    G.pan = { x: end.x - .3, z: end.z + 1 }; await G.wait(1.2); for (const p of [{ x: 22.4, z: 34 }, end]) await this.walk(M0, p); M0.s.face(G.hero.x - M0.x, G.hero.z - M0.z); G.hero.look(M0.x - G.hero.x, M0.z - G.hero.z); await G.say(TALK.mathiasBack); G.pan = null; Sound.music('town'); G.aims(); G.save(); G.busy--;
  },
  async walk(f, to) { const G = this.G; for (let d = 9; d > .05;) { const x = to.x - f.x, z = to.z - f.z; d = len(x, z); const s = Math.min(d, .075); f.x += x / (d || 1) * s; f.z += z / (d || 1) * s; f.anim = 'walk'; f.s.face(x, z); f.s.at(f.x, f.z); await G.wait(.02); } f.anim = null; },
};
