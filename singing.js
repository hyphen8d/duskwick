// What happens in the Hush: its pipes, gates and secrets, and the fights with the two apprentices and the Choirmaster. It plugs into main.js like the forest does (see candle.js).
import { Ring } from './foes2.js';
import { Home } from './home.js';
import { hush } from './hush.js';
import { RIVALS2 } from './rivals2.js';
import { Sound } from './audio.js';
import { FOUND, GOALS, HINTS, HUSH_MEMORIES, SECRET, TALK, WOOD_CARDS } from './words.js';
import { entrance } from './entrances.js';
import { later, remark } from './chat.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'];
const DOOR = { x: 44.5, z: 11.7 }; // outside, in the forest
const PIPE = { r: 5.6, speed: 10, rest: 13, arena: 22, stun: 2.4 }; // rest: seconds until a pipe can sound again, arena: the same in the Choirmaster's hall
const CAST = { shush: { before: 'shushIn', after: 'shushOut', who: 'posy', roar: 1.9 }, copycat: { before: 'copyIn', after: 'copyOut', who: 'bram', roar: 1.3 }, choir: { before: 'choirIn', after: 'choirOut', roar: .8 } };

export const singing = {
  build: hush, mood: { sky: '#8a9cc8', ground: '#403a4c', hemi: 1.75, moon: '#8090ff', moonI: 0, lantern: 9, lanternR: 10, back: [.0035, .003, .008] },
  enter(G, A) {
    const W = G.state.wood; this.G = G; this.hold = 0; Sound.hush?.(W.done ? 0 : .3); Sound.layers?.(3); this.news = null; G.things.push({ ...A.out, r: 1.7, do: 'leave', tall: 1.6, use: () => G.travel('wood', DOOR) });
    for (const l of A.lamps) if (!l.on) G.things.push({ x: l.x, z: l.z, r: 1.5, do: 'lamp', tall: 2.4, use: (o) => this.relight(l, o) });
    for (const m of A.memories) if (!W.memories.includes(m.id)) G.secret({ x: m.x, z: m.z, r: 1.8, do: 'memory', tall: 1.2, use: (o) => this.remember(m, o) });
    if (W.basket) G.things.push({ x: A.basket.x, z: A.basket.z, r: 1.7, do: 'memory', tall: 1.6, use: () => G.say(TALK.basket.slice(0, 1)) });
    for (const id in CAST) if (id === 'choir' ? !W.boss : !W.sparks.includes(id)) { const a = A.arenas[id], b = new RIVALS2[id](G, a.x, a.z - 1); G.rivals.push(b); G.foes.push(b); }
    if (W.big) A.fires = A.bowls; W.sparks.forEach((id, i) => G.wisp(G.hero.x, 1.4, G.hero.z, W.big && A.bowls[i])); G.fill(A); if (!G.cleared.has('coffer') && Math.random() < .6) G.spawn('coffer', A.cofferAt.x, A.cofferAt.z).room = 'coffer';
  },
  arrive() { if (!this.once('hushIn') && this.G.state.wood.flame) this.G.aims(); },
  once(n) { const G = this.G; if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; },
  first(kind) { if (kind === 'hollow') this.G.hint('coatTip'); }, coffer() {},
  // ---- the stone pipes. A blow makes a ring of light that stuns whatever it passes
  strike(h, reach) { let n = 0; for (const p of this.G.area.pipes) { const x = p.x - h.x, z = p.z - h.z, l = len(x, z); if (p.rest > 0 || l > reach + .5 || l > .95 && Math.cos(Math.atan2(z, x) - h.angle) < .2) continue; this.sing(p); n++; } return n; },
  sing(p) {
    const G = this.G, A = G.area; p.rest = p.room === 'choir' ? PIPE.arena : p.room === 'trio' ? 7 : PIPE.rest; p.m.visible = false; p.l.power = 0; G.sound('pipe', { pitch: { choir: .8, trio: 1 + A.trio.indexOf(p) * .25 }[p.room] || 1 }); G.view.shake(.1); G.sparks.burst(p.x, 1.6, p.z, 24, GOLD, { speed: 3, up: 3, life: .8 });
    G.bolts.push(new Ring(G, p.x, p.z, { r: PIPE.r, speed: PIPE.speed, color: '#ffc85e', hits: 'foes', touch: (f) => (f.rung ? f.rung() : f.sturdy ? f.bashed() : f.stun(PIPE.stun)) }));
    if (p.room === 'trio' && !G.state.wood.found.includes('trio') && A.trio.every(o => o.rest > 0)) this.trio(); else if (!G.fighting && !G.fightOn && !G.shown.has('pipe')) this.once('pipe');
  },
  // all three at once: something opens
  async trio() { const G = this.G, W = G.state.wood, at = G.area.trioAt; G.busy++; W.found.push('trio'); G.owe(8); G.save(); await G.wait(.8); for (const p of G.area.trio) G.sparks.burst(p.x, 2, p.z, 20, GOLD, { speed: 2, up: 3, life: 1 }); await G.reveal(at, SECRET.found, ''); G.pay(at.x, at.z); await G.say(TALK.pipesDone.slice(0, 1)); await Home.glass(G, 'fern'); G.busy--; },
  // ---- lamps and gates
  async relight(l, o) { const G = this.G, W = G.state.wood, h = G.hero, g = G.area.gates[l.id]; if (G.fighting) return; G.gone(o); G.busy++; h.look(l.x - h.x, l.z - h.z); h.go('free'); l.set(true); G.sound('lampLit'); G.sparks.burst(l.x, 1.9, l.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); h.heal(4); W.tunnels.push(l.id); G.save(true); await G.wait(.7); G.pan = { x: g.x, z: g.z }; await G.wait(.8); await G.raise(g); G.pan = null; await G.wait(.3); G.aims(); G.busy--; },
  async openBig() {
    const G = this.G, A = G.area, g = A.gates.big, W = G.state.wood; G.busy++; W.big = true; G.save(); G.hero.look(g.x - G.hero.x, g.z - G.hero.z); G.hero.go('free'); G.pan = { x: g.x, z: g.z + 1 }; G.sound('plant'); G.wisps.forEach((w, i) => { w.to = { x: A.bowls[i].x, y: 1.3, z: A.bowls[i].z }; }); await G.wait(1.6); G.sound('lampLit');
    for (const w of G.wisps) { w.l.power = 5; w.l.range = 6; G.sparks.burst(w.to.x, 1.5, w.to.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); } A.fires = A.bowls; await G.wait(.9); await G.raise(g); await G.say(TALK.hushGate); G.pan = null; await G.wait(.3); G.aims(); G.busy--;
  },
  // ---- things to find
  async remember(m, o) {
    const G = this.G, W = G.state.wood, M = HUSH_MEMORIES[m.id]; G.gone(o); G.busy++; G.sound('memory'); W.memories.push(m.id); G.save(); await G.wait(.3); await G.reveal(m, M.name, FOUND(W.memories.length, 3, 'hush')); await G.say([{ who: null, title: M.name, t: M.t }, remark(G, M)]); if (W.memories.length > 2) { await G.say(TALK.hushAll); G.ui.hint(HINTS.hushStars, 3); } G.busy--;
  },
  async basket(A) { const G = this.G, W = G.state.wood, h = G.hero, B = A.basket; W.basket = true; G.save(); G.busy++; h.look(B.x - h.x, B.z - h.z); h.go('free'); G.pan = { x: (B.x + h.x) / 2, z: (B.z + h.z) / 2 }; G.sound('memory'); await G.wait(.7); await G.say(later(G, TALK.basket)); G.pan = null; G.things.push({ x: B.x, z: B.z, r: 1.7, do: 'memory', tall: 1.6, use: () => G.say(TALK.basket.slice(0, 1)) }); G.busy--; },
  step(G, A, dt) {
    const h = G.hero, W = G.state.wood, near = (o, d) => len(o.x - h.x, o.z - h.z) < d;
    for (const p of A.pipes) { if (p.rest > 0) { if ((p.rest -= dt) <= 0) { p.m.visible = true; G.sparks.burst(p.x, 1.2, p.z, 8, GOLD, { speed: 1, up: 1.5, life: .7 }); } } else { p.l.power = 4 + Math.sin(G.t * 2.2 + p.x) * 1.2; if (Math.random() < dt * 1.5 && near(p, 13)) G.sparks.add({ x: p.x + Math.random() * .5, y: 1.3, z: p.z + .4, vy: .5, life: 1.2, color: '#ffc25e', size: 1, bright: 1.4 }); } }
    if (!A.crack.gone) G.fireflies(A.crackAt.x, A.crackAt.z, 9, 1.7); if (!G.playing || G.busy) return;
    if (!G.fightOn) for (const b of G.rivals) { const a = A.arenas[b.id]; if (len((h.x - a.x) / a.r, (h.z - a.z) / a.rz) < .8) { this.meet(b); return; } }
    if (G.foes.some(f => f.kind === 'smudge' && f.awake && !f.gone)) G.hint('smudgeTip'); if (A.pipes.some(p => p.rest <= 0 && near(p, 3.4))) G.hint('pipeTip'); if (G.fighting || G.fightOn) return;
    if (!W.big && W.sparks.length > 1 && near(A.gates.big, 4.6)) { this.openBig(); return; } if (!W.basket && near(A.basket, 3.4) && A.near(A.basket, 8)) { this.basket(A); return; }
    if (!A.crack.gone && near(A.crackAt, 5) && A.near(A.crackAt, 7) && !G.shown.has('crack')) this.once('crackSeen'); if (A.crack.gone && near(A.practice, 2.6)) this.once('practice'); if (near(A.trioAt, 2.6) && !W.found.includes('trio')) this.once('pipesRoom');
  },
  // ---- the fights
  async meet(b) {
    const G = this.G, C = CAST[b.id], T = WOOD_CARDS[b.id], big = b.id === 'choir'; G.boss = b; G.fightOn = b.id; G.busy++; Sound.hush?.(0); G.bar(G.area.arenas[b.id].gate); let shine;
    if (big) shine = await entrance(G, b, 'choir');
    else { Sound.music('rival'); G.pan = { x: b.x - 1, z: b.z - 1 }; shine = G.view.light({ x: b.x + .9, y: 3, z: b.z + .9, color: '#ffc06a', power: 9, range: 4 }); await G.wait(1); G.sound('bossRoar', { pitch: C.roar }); G.view.shake(.15); G.ui.text(T.name, T.t); await G.wait(2.6); G.ui.text(null); }
    await G.say(G.brief(b.id, TALK[C.before])); G.view.lights.delete(shine); G.pan = null; b.go('idle', 'idle'); b.rest = 1.2; G.ui.boss(1, b.id); G.aims(); G.busy--; G.hint(b.id);
  },
  async won(b) {
    const G = this.G, W = G.state.wood, C = CAST[b.id], big = b.id === 'choir', R = { who: C.who, after: TALK[C.after] }; let freed; G.lost[b.id] = 0; G.busy++; G.stop(.25); G.ui.count(null); G.ui.goal(null); G.ui.boss(0); if (big) W.boss = W.flame = true; else W.sparks.push(b.id); G.owe(big ? 10 : 6); G.save(); G.sound(big ? 'bossFall' : 'stun'); G.view.shake(.5); Sound.music(null); Sound.danger(0);
    for (const f of G.foes) if (f !== b && !f.gone && f.awake && f.st !== 'wait') f.die(); for (const o of G.bolts) o.dead = true; G.pan = { x: b.x, z: b.z };
    if (big) { await G.wait(2.2); G.ui.boss(null); G.kindle(b.x, .4, b.z); G.flame.to = { x: b.x, y: 2.1, z: b.z }; G.sound('memory'); await G.wait(.9); await G.say(G.won(R.after)); G.flame.to = null; G.sound('pickup'); if (!W.truelight) { await G.wait(.8); G.sparks.burst(G.hero.x, 1.2, G.hero.z, 40, GOLD, { speed: 2.4, up: 2.4, g: .5, life: 1.2 }); G.sound('secret'); W.truelight = true; G.save(); await G.say(TALK.trueGet); } } else freed = await G.freed(b, R);
    G.pay(b.x, b.z); G.fightOn = false; b.remove(); G.foes = G.foes.filter(f => f !== b); G.rivals = G.rivals.filter(f => f !== b); G.boss = null; G.sparks.burst(b.x, .5, b.z, 24, GOLD, { speed: 2 }); G.hero.heal(20); if (!big) await G.say(G.won(W.sparks.length > 1 ? TALK.woodSpark2 : TALK.woodSpark1, W.sparks.length)); G.raise(G.area.arenas[b.id].gate); if (freed) { await G.wait(.5); G.leave(freed, G.area.out); G.pan = freed; await G.wait(2.4); }
    G.pan = null; Sound.hush?.(big ? 0 : .3); G.aims(); Sound.music('hush'); G.busy--;
  },
  // where to wake after a fall: by the big gate, by the lamp of the wing, or at the way in
  rest(G, A, who) {
    if (who === 'choir') return { x: A.gates.big.x, z: A.gates.big.z + 3.2, room: 'cross' }; const h = G.hero, id = { shush: 'west', copycat: 'east' }[who] || who, l = A.lamps.filter(l => l.on && (!id || l.id === id)).sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; if (!l) return { ...A.start, room: 'hall' }; const m = A.plan.rooms.find(o => o.id === l.room), d = len(m.x - l.x, m.z - l.z) || 1; return { x: l.x + (m.x - l.x) / d, z: l.z + (m.z - l.z) / d, room: l.room };
  },
  goal(S) { const W = S.wood, n = W.sparks.length, G = this.G; return G?.fightOn && GOALS[G.fightOn] ? GOALS[G.fightOn] : W.boss ? null : !W.tunnels.includes('hall') ? GOALS.lamp : W.big ? GOALS.choir : n < 2 ? GOALS.hushSparks(n) : GOALS.hushGate; },
};

