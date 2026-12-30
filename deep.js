// What happens in the Sumps: lamps, gates and secrets, and the fights with the two apprentices and the Innkeeper. It plugs into main.js like the lake does (see shore.js).
import { Sound } from './audio.js';
import { Beam } from './beam.js';
import { RIVALS4 } from './rivals4.js';
import { sumps } from './sumps.js';
import { Tide } from './tide.js';
import { FOUND, GOALS, HINTS, MERE_CARDS, SUMPS_MEMORIES, TALK } from './words.js';
import { entrance } from './entrances.js';
import { remark } from './chat.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'];
const DOOR = { x: 52, z: 12.6 }; // outside, in front of the inn
const CAST = { latch: { before: 'latchIn', after: 'latchOut', who: 'dov', roar: 1.7 }, puddle: { before: 'puddleIn', after: 'puddleOut', who: 'bea', roar: 1.5 }, innkeeper: { before: 'innkeeperIn', after: 'innkeeperOut', roar: .7 } };

export const deep = {
  build: sumps, mood: { sky: '#7c9cb8', ground: '#33424c', hemi: 1.7, moon: '#8090ff', moonI: 0, lantern: 9, lanternR: 10, back: [.002, .005, .009] },
  enter(G, A) {
    const M = G.state.mere; this.G = G; G.things.push({ ...A.out, r: 1.7, do: 'leave', tall: 1.6, use: () => G.travel('mere', DOOR) });
    for (const l of A.lamps) if (!l.on) G.things.push({ x: l.x, z: l.z, r: 1.5, do: 'lamp', tall: 2.4, use: (o) => this.relight(l, o) });
    for (const m of A.memories) if (!M.memories.includes(m.id)) G.secret({ x: m.x, z: m.z, r: 1.8, do: 'memory', tall: 1.4, use: (o) => this.remember(m, o) });
    if (M.book) G.things.push({ ...A.book, z: A.book.z + .3, r: 1.5, do: 'read', tall: 1.7, use: () => G.say(TALK.guestBook.slice(1, 3)) });
    for (const id in CAST) if (id === 'innkeeper' ? !M.boss : !M.sparks.includes(id)) { const a = A.arenas[id], b = new RIVALS4[id](G, a.x, a.z - 1, a); G.rivals.push(b); G.foes.push(b); }
    for (const t of A.tangleAt) Beam.tangle(G, A, t); if (M.big) A.fires = A.bowls; M.sparks.forEach((id, i) => G.wisp(G.hero.x, 1.4, G.hero.z, M.big && A.bowls[i])); G.fill(A);
  },
  arrive() { this.once('sumpsIn'); },
  once(n) { const G = this.G; if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; },
  first(kind) { this.G.hint(kind); }, coffer() {}, strike(h, reach) { return Tide.strike(this.G, h, reach); },
  // ---- lamps and gates
  async relight(l, o) { const G = this.G, M = G.state.mere, h = G.hero, g = G.area.gates[l.id]; if (G.fighting) return; G.gone(o); G.busy++; h.look(l.x - h.x, l.z - h.z); h.go('free'); l.set(true); G.sound('lampLit'); G.sparks.burst(l.x, 1.9, l.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); h.heal(4); M.tunnels.push(l.id); G.save(true); await G.wait(.7); G.pan = { x: g.x, z: g.z }; await G.wait(.8); await G.raise(g); G.pan = null; await G.wait(.3); G.aims(); G.busy--; },
  async openBig() {
    const G = this.G, A = G.area, g = A.gates.big, M = G.state.mere; G.busy++; M.big = true; G.save(); G.hero.look(g.x - G.hero.x, g.z - G.hero.z); G.hero.go('free'); G.pan = { x: g.x, z: g.z + 1 }; G.sound('plant'); G.wisps.forEach((w, i) => { w.to = { x: A.bowls[i].x, y: 1.3, z: A.bowls[i].z }; }); await G.wait(1.6); G.sound('lampLit');
    for (const w of G.wisps) { w.l.power = 5; w.l.range = 6; G.sparks.burst(w.to.x, 1.5, w.to.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); } A.fires = A.bowls; await G.wait(.9); await G.raise(g); await G.say(TALK.mereGate); G.pan = null; await G.wait(.3); G.aims(); G.busy--;
  },
  async remember(m, o) { const G = this.G, M = G.state.mere, X = SUMPS_MEMORIES[m.id]; G.gone(o); G.busy++; G.sound('memory'); M.memories.push(m.id); G.save(); await G.wait(.3); await G.reveal(m, X.name, FOUND(M.memories.length, 3, 'sumps')); await G.say([{ who: null, title: X.name, t: X.t }, remark(G, X)]); if (M.memories.length > 2) G.ui.hint(HINTS.sumpsStars, 3); G.busy--; },
  step(G, A, dt) {
    Tide.step(G, A, dt); const h = G.hero, M = G.state.mere, near = (o, d) => len(o.x - h.x, o.z - h.z) < d; if (!A.crack.gone) G.fireflies(A.crackAt.x, A.crackAt.z, 9, 1.7); if (!G.playing || G.busy) return;
    if (!G.fightOn) for (const b of G.rivals) { const a = A.arenas[b.id]; if (len((h.x - a.x) / a.r, (h.z - a.z) / a.rz) < .8) { this.meet(b); return; } }
    if (G.fighting || G.fightOn) return; if (!M.big && M.sparks.length > 1 && near(A.gates.big, 4.6)) { this.openBig(); return; } if (!A.crack.gone && near(A.crackAt, 5) && A.near(A.crackAt, 7) && !G.shown.has('crack')) this.once('crackSeen');
  },
  // ---- the fights
  async meet(b) {
    const G = this.G, C = CAST[b.id], T = MERE_CARDS[b.id], big = b.id === 'innkeeper'; G.boss = b; G.fightOn = b.id; G.busy++; G.bar(G.area.arenas[b.id].gate); let shine;
    if (big) shine = await entrance(G, b, 'inn');
    else { Sound.music('rival'); G.pan = { x: b.x - 1, z: b.z - 1 }; shine = G.view.light({ x: b.x + .9, y: 3, z: b.z + .9, color: '#ffc06a', power: 9, range: 4 }); await G.wait(1); G.sound('bossRoar', { pitch: C.roar }); G.view.shake(.15); G.ui.text(T.name, T.t); await G.wait(2.6); G.ui.text(null); }
    await G.say(G.brief(b.id, TALK[C.before])); G.view.lights.delete(shine); G.pan = null; b.go('idle', 'idle'); b.rest = 1.2; G.ui.boss(1, b.id); G.aims(); G.busy--; G.hint(b.id);
  },
  async won(b) {
    const G = this.G, A = G.area, M = G.state.mere, C = CAST[b.id], big = b.id === 'innkeeper', a = A.arenas[b.id], R = { who: C.who, after: TALK[C.after] }; let freed; G.lost[b.id] = 0; G.busy++; G.stop(.25); G.ui.count(null); G.ui.goal(null); G.ui.boss(0); if (big) M.boss = M.flame = true; else M.sparks.push(b.id); G.owe(big ? 10 : 6); G.save(); G.sound(big ? 'bossFall' : 'stun'); G.view.shake(.5); Sound.music(null); Sound.danger(0);
    for (const d of a.doors || []) d.hot(0); if (a.pool) { if (a.pool.level > .2) G.sound('drain'); a.pool.to = 0; } for (const f of G.foes) if (f !== b && !f.gone && f.awake && f.st !== 'wait') f.die(); for (const o of G.bolts) o.dead = true; b.hidden = false; G.pan = { x: b.x, z: b.z };
    if (big) { await G.wait(2.2); G.ui.boss(null); G.kindle(b.x, .4, b.z); G.flame.to = { x: b.x, y: 2.1, z: b.z }; G.sound('memory'); await G.wait(.9); await G.say(G.won(R.after)); G.flame.to = null; G.sound('pickup'); if (!M.beam) { await G.wait(.8); G.sparks.burst(G.hero.x, 1.2, G.hero.z, 40, GOLD, { speed: 2.4, up: 2.4, g: .5, life: 1.2 }); G.sound('secret'); M.beam = true; G.save(); await G.say(TALK.beamGet); } if (!M.book) await this.book(); } else freed = await G.freed(b, R);
    G.pay(b.x, b.z); G.fightOn = false; b.remove(); G.foes = G.foes.filter(f => f !== b); G.rivals = G.rivals.filter(f => f !== b); G.boss = null; G.sparks.burst(b.x, .5, b.z, 24, GOLD, { speed: 2 }); G.hero.heal(20); if (!big) await G.say(G.won(M.sparks.length > 1 ? TALK.mereSpark2 : TALK.mereSpark1, M.sparks.length)); G.raise(a.gate); if (freed) { await G.wait(.5); G.leave(freed, A.out); G.pan = freed; await G.wait(2.4); }
    G.pan = null; G.aims(); Sound.music('sumps'); G.busy--; if (big) G.hint('beamTip');
  },
  // the guest book on its stand. Everybody sees this page
  async book() { const G = this.G, M = G.state.mere, B = G.area.book; const l = G.view.light({ x: B.x + .4, y: 2, z: B.z + .7, color: '#ffdf8a', power: 12, range: 5 }); G.pan = { x: B.x, z: B.z + .4 }; G.sound('memory'); for (let i = 0; i < 24; i++) G.sparks.add({ x: B.x + (Math.random() - .5), y: 1.1, z: B.z + (Math.random() - .5) * .6, vy: .6 + Math.random() * .6, life: 1.4, color: GOLD[i % 3], size: 2, bright: 1.7 }); await G.wait(1.3); await G.say(TALK.guestBook); M.book = true; G.save(); G.things.push({ ...B, z: B.z + .3, r: 1.5, do: 'read', tall: 1.7, use: () => G.say(TALK.guestBook.slice(1, 3)) }); G.view.lights.delete(l); G.pan = null; },
  // where to wake after a fall: by the big gate, by the lamp of the wing, or at the way in
  rest(G, A, who) {
    if (who === 'innkeeper') return { x: A.gates.big.x, z: A.gates.big.z + 3.2, room: 'cross' }; const h = G.hero, id = { latch: 'west', puddle: 'east' }[who] || who, l = A.lamps.filter(l => l.on && (!id || l.id === id)).sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; if (!l) return { ...A.start, room: 'hall' }; const m = A.plan.rooms.find(o => o.id === l.room), d = len(m.x - l.x, m.z - l.z) || 1; return { x: l.x + (m.x - l.x) / d, z: l.z + (m.z - l.z) / d, room: l.room };
  },
  goal(S) { const M = S.mere, n = M.sparks.length, G = this.G; return G?.fightOn && GOALS[G.fightOn] ? GOALS[G.fightOn] : M.boss ? null : !M.tunnels.includes('hall') ? GOALS.lamp : M.big ? GOALS.innkeeper : n < 2 ? GOALS.mereSparks(n) : GOALS.mereGate; },
};
