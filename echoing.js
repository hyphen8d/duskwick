// What happens in the Echo Stair: its lamps, gates and secrets, and the fights with the two apprentices and the Waymaster. The walls follow the rules in stair.js.
import { echo } from './echo.js';
import { Common, free } from './roads.js';
import { RIVALS3 } from './rivals3.js';
import { Walls } from './stair.js';
import { Sound } from './audio.js';
import { FOUND, GOALS, HINTS, MOOR_CARDS, STAIR_MEMORIES, TALK } from './words.js';
import { entrance } from './entrances.js';
import { later } from './chat.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], DOOR = { x: 50.5, z: 12.4 }; // outside, on the Moor
const CAST = { wrong: { before: 'wrongIn', after: 'wrongOut', who: 'gil', roar: 1.6, place: 'west' }, dead: { before: 'deadIn', after: 'deadOut', who: 'nan', roar: .7, place: 'east' }, way: { before: 'wayIn', after: 'wayOut', roar: 1.1 } };

export const echoing = {
  ...Walls, ...Common, build: echo, mood: { sky: '#8c94c4', ground: '#433a48', hemi: 1.7, moon: '#8090ff', moonI: 0, lantern: 9, lanternR: 10, back: [.004, .004, .009] },
  enter(G, A) {
    const M = G.state.moor; this.G = G; this.move = null; this.next = 4; this.idle = 0; Sound.layers?.(3); G.things.push({ ...A.out, r: 1.7, do: 'leave', tall: 1.6, use: () => G.travel('moor', DOOR) }); for (const l of A.lamps) if (!l.on) G.things.push({ x: l.x, z: l.z, r: 1.6, do: 'lamp', tall: 2.4, use: (o) => this.relight(l, o) });
    for (const m of A.memories) if (!M.memories.includes(m.id)) G.secret({ x: m.x, z: m.z, r: 1.8, do: 'memory', tall: 1.2, use: (o) => this.find(m, o, M.memories, STAIR_MEMORIES, 'stair', async () => { await G.say(TALK.stairAll); G.ui.hint(HINTS.stairStars, 3); }) }); if (G.shown.has('logbook')) this.book(A);
    for (const id in CAST) if (id === 'way' ? !M.boss : !M.sparks.includes(id)) { const a = A.arenas[id], b = new RIVALS3[id](G, a.x, a.z - 1); G.rivals.push(b); G.foes.push(b); }
    if (M.big) A.fires = A.bowls; M.sparks.forEach((id, i) => G.wisp(G.hero.x, 1.4, G.hero.z, M.big && A.bowls[i])); G.fill(A); if (!G.cleared.has('coffer') && Math.random() < .6) G.spawn('coffer', A.cofferAt.x, A.cofferAt.z).room = 'coffer';
  },
  arrive() { if (!this.once('stairIn') && this.G.state.moor.flame) this.G.aims(); },
  coffer() {},
  // ---- lamps and gates
  async relight(l, o) {
    const G = this.G, M = G.state.moor, h = G.hero, g = G.area.gates[l.id]; if (G.fighting) return; G.gone(o); G.busy++; h.look(l.x - h.x, l.z - h.z); h.go('free'); l.set(true); G.sound('lampLit'); G.sparks.burst(l.x, 1.9, l.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); h.heal(4); M.tunnels.push(l.id); G.save(true); await G.wait(.7); G.pan = { x: g.x, z: g.z }; await G.wait(.8); await G.raise(g); G.pan = null; await G.wait(.3); if (l.id !== 'hall' && !G.shown.has('stairLamp')) { G.shown.add('stairLamp'); await G.say(TALK.stairLamp); } G.aims(); G.busy--;
  },
  async openBig() {
    const G = this.G, A = G.area, g = A.gates.big, M = G.state.moor; G.busy++; M.big = true; G.save(); G.hero.look(g.x - G.hero.x, g.z - G.hero.z); G.hero.go('free'); G.pan = { x: g.x, z: g.z + 1 }; G.sound('plant'); G.wisps.forEach((w, i) => { w.to = { x: A.bowls[i].x, y: 1.3, z: A.bowls[i].z }; }); await G.wait(1.6); G.sound('lampLit');
    for (const w of G.wisps) { w.l.power = 5; w.l.range = 6; G.sparks.burst(w.to.x, 1.5, w.to.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); } A.fires = A.bowls; await G.wait(.9); await G.raise(g); await G.say(TALK.wayGate); G.pan = null; await G.wait(.3); G.aims(); G.busy--;
  },
  // she is gone, and the walls come down for good
  settle() { const G = this.G; this.move = null; G.sound('wallMove'); G.view.shake(.3); for (const d of G.area.doors) if (d.shut) { G.area.wall(d, false); G.area.nav = null; } },
  book(A) { this.G.things.push({ x: A.logbook.x, z: A.logbook.z, r: 1.7, do: 'read', tall: 1.5, use: () => this.G.say(TALK.logbook.slice(0, 3)) }); },
  async read(A) { const G = this.G, h = G.hero, B = A.logbook; G.shown.add('logbook'); G.save(); G.busy++; h.look(B.x - h.x, B.z - h.z); h.go('free'); G.pan = { x: (B.x + h.x) / 2, z: (B.z + h.z) / 2 }; G.sound('memory'); await G.wait(.7); await G.say(later(G, TALK.logbook)); G.pan = null; this.book(A); G.busy--; },
  step(G, A, dt) {
    const h = G.hero, M = G.state.moor, near = (o, d) => len(o.x - h.x, o.z - h.z) < d, inside = h.z < A.gates.hall.z - 1; if (G.fightOn || !inside || M.boss) A.still = true; else A.still = M.done > 0; this.roll(G, A, dt); if (!G.playing || G.busy) return;
    if (!G.fightOn) for (const b of G.rivals) { const a = A.arenas[b.id]; if (len((h.x - a.x) / a.r, (h.z - a.z) / a.rz) < .78) { this.meet(b); return; } } if (G.fighting || G.fightOn) return;
    if (!M.big && M.sparks.length > 1 && near(A.gates.big, 4.6)) { this.openBig(); return; } if (!G.shown.has('logbook') && near(A.logbook, 3.2) && A.near(A.logbook, 8)) { this.read(A); return; }
    // he stands before a shut doorway for a while: say what helps
    if (!A.still && A.doors.some(d => d.shut && near(d, 3.4))) { if ((this.idle += dt) > 5) { this.idle = -40; G.hint('wallTip'); } }
  },
  // ---- the fights
  async meet(b) {
    const G = this.G, C = CAST[b.id], T = MOOR_CARDS[b.id], big = b.id === 'way'; G.boss = b; G.fightOn = b.id; G.busy++; G.bar(G.area.arenas[b.id].gate); let shine;
    if (big) shine = await entrance(G, b, 'way');
    else { Sound.music('rival'); G.pan = { x: b.x - 1, z: b.z - 1 }; shine = G.view.light({ x: b.x + .9, y: 3, z: b.z + .9, color: '#ffc06a', power: 9, range: 4 }); await G.wait(1); G.sound('bossRoar', { pitch: C.roar }); G.view.shake(.15); G.ui.text(T.name, T.t); await G.wait(2.6); G.ui.text(null); }
    await G.say(G.brief(b.id, TALK[C.before])); G.view.lights.delete(shine); G.pan = null; b.go('idle', 'idle'); b.rest = 1.2; G.ui.boss(1, b.id); G.aims(); G.busy--; G.hint(b.id);
  },
  async won(b) {
    const G = this.G, M = G.state.moor, C = CAST[b.id], big = b.id === 'way', R = { who: C.who, after: TALK[C.after] }; let freed; G.lost[b.id] = 0; G.busy++; G.stop(.25); G.ui.count(null); G.ui.goal(null); G.ui.boss(0); if (big) M.boss = M.flame = true; else M.sparks.push(b.id); G.owe(big ? 12 : 7); G.save(); G.sound(big ? 'bossFall' : 'stun'); G.view.shake(.5); Sound.music(null); Sound.danger(0);
    for (const f of G.foes) if (f !== b && !f.gone && f.awake && f.st !== 'wait') f.die(); for (const o of G.bolts) o.dead = true; G.pan = { x: b.x, z: b.z };
    if (big) { await G.wait(2.2); G.ui.boss(null); G.kindle(b.x, .4, b.z); G.flame.to = { x: b.x, y: 2.1, z: b.z }; G.sound('memory'); await G.wait(.9); await G.say(G.won(R.after)); G.flame.to = null; G.sound('pickup'); if (!M.lightstep) { await G.wait(.8); G.sparks.burst(G.hero.x, 1.2, G.hero.z, 40, GOLD, { speed: 2.4, up: 2.4, g: .5, life: 1.2 }); G.sound('secret'); M.lightstep = true; G.save(); await G.say(TALK.stepGet); G.wait(1.5).then(() => G.hint('leapTip')); } } else freed = await G.freed(b, R);
    G.pay(b.x, b.z); G.fightOn = false; b.remove(); G.foes = G.foes.filter(f => f !== b); G.rivals = G.rivals.filter(f => f !== b); G.boss = null; G.sparks.burst(b.x, .5, b.z, 24, GOLD, { speed: 2 }); G.hero.heal(20); if (!big) await G.say(G.won(M.sparks.length > 1 ? TALK.waySpark2 : TALK.waySpark1, M.sparks.length)); G.raise(G.area.arenas[b.id].gate); if (freed) { await G.wait(.5); G.leave(freed, G.area.gates[C.place]); G.pan = freed; await G.wait(2.4); }
    G.pan = null; if (big) this.settle(); G.aims(); Sound.music('stair'); G.busy--;
  },
  // where to wake after a fall: by the big gate, by the lamp of that side, or at the way in
  rest(G, A, who) {
    if (who === 'way') return { x: A.gates.big.x, z: A.gates.big.z + 3.4, room: 'top' }; const h = G.hero, id = CAST[who]?.place || who, l = A.lamps.filter(l => l.on && (!id || l.id === id)).sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; if (!l) return { ...A.start, room: 'hall' }; return { ...free(A, { x: l.x + (l.room.x - l.x) * .5, z: l.z + (l.room.z - l.z) * .5 }), room: l.room.id };
  },
  goal(S) { const M = S.moor, n = M.sparks.length, G = this.G; return G?.fightOn && GOALS[G.fightOn] ? GOALS[G.fightOn] : M.boss ? null : !M.tunnels.includes('hall') ? GOALS.stairLamp : M.big ? GOALS.way : n < 2 ? GOALS.waySparks(n) : GOALS.wayGate; },
};
