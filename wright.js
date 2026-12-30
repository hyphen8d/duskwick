// What happens in the last zone: the four doors of the Old Works, the watchman in the Cooling Tunnels, the lamps and fights of the Underwick, and what the town says about it.
// It plugs into main.js like the other wild places do (see candle.js). S is the zone's part of the saved game.
import { RIVALS5 } from './rivals5.js';
import { Sound } from './audio.js';
import { cooling, works } from './works.js';
import { under } from './under.js';
import { together } from './together.js';
import { FOUND, GOALS, HINTS, KILN_CARD, LAST_CARDS, SECRET, TALK, UNDER_MEMORIES, WORKS_FINDS } from './words.js';
import { entrance } from './entrances.js';
import { remark } from './chat.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], COLORS = ['#7ccfd8', '#e0748a', '#f0b850', '#86cc98', '#ffffff'], DOORS = ['flare', 'truth', 'step', 'burn'];
export const KILN = 50; // what the furnace in the first yard burns, in wickstone
const CAST = { shade: { before: 'shadeIn', after: 'shadeOut', who: 'kit', roar: 1.7 }, prism: { before: 'prismIn', after: 'prismOut', who: 'edda', roar: 1.4 }, wright: { before: 'wrightIn', after: 'wrightOut', who: 'aldous', roar: .7 } };
const quiet = () => { Sound.hush?.(0); };
// said once in the whole game. after: as soon as nobody is fighting
const once = (G, n) => { if (G.shown.has(n) || !G.playing) return false; G.shown.add(n); G.say(TALK[n]); return true; };
const tale = { tip(n) { const G = this.G; if (!G.shown.has(n) && G.playing) { G.shown.add(n); G.ui.hint(TALK[n]); } }, once(n) { return once(this.G, n); }, after(n) { const G = this.G; if (G.shown.has(n) || !G.playing) return; G.shown.add(n); this.later.push(n); }, first(kind) { if (kind !== 'snuff' && kind !== 'shard') return; /* the coats and drums of older places wake here too */ this.after(kind === 'snuff' ? 'snuff' : 'shardling'); this.G.hint(kind === 'snuff' ? 'snuffTip' : 'shardTip'); }, tell() { if (this.later.length && !this.G.fighting) { this.G.say(TALK[this.later.shift()]); return true; } return false; } };

// ==== above ground
export const workshops = {
  ...tale, build: works, mood: { sky: '#8f8ab4', ground: '#4a3430', hemi: .95, moon: '#ffd0a8', moonI: 1.05, lantern: 8, lanternR: 9.5 },
  enter(G, A) {
    const S = G.state.works; this.G = G; this.later = []; this.stood = {}; quiet(); for (const l of A.lamps) if (!l.on) G.things.push({ x: l.x, z: l.z, r: l.id === 'gate' ? .5 : 1.8, do: 'lamp', tall: 2.7, use: (o) => this.wake(l, o) });
    for (const s of A.signs) G.things.push({ x: s.x, z: s.z, r: 2.6, do: 'read', tall: 2.1, use: () => G.say(TALK[s.say]) }); for (const f of A.finds) if (!S.finds.includes(f.id)) G.secret({ x: f.x, z: f.z, r: 2, do: 'memory', tall: 1.6, use: (o) => this.find(f, o) });
    if (!S.found.includes('furnace')) G.secret({ ...A.furnace, r: 1.9, do: 'search', tall: 1.7, use: (o) => this.furnace(o) }); else this.cold(G, A); if (!S.heart) G.drops.push({ ...A.heartAt, big: true, of: S });
    G.things.push({ ...A.mouthAt, z: A.mouthAt.z + .5, r: 2, do: 'enter', tall: 3, use: () => G.travel('under') }, { ...A.coolAt, z: A.coolAt.z + .7, r: 1.8, do: 'enter', tall: 2.4, use: () => G.travel('cooling') }); G.fill(A);
  },
  arrive() { this.once('worksIn'); },
  step(G, A, dt) {
    const h = G.hero, S = G.state.works, D = A.doors, near = (o, d) => len(o.x - h.x, o.z - h.z) < d, shut = (id) => !S.doors.includes(id), L = G.lantern; if (!G.playing || G.busy) return;
    if (shut('truth')) { const p = D.truth; if (near(p, 14)) { G.fireflies(p.x + 1, p.z, 4, 1.4); if (Math.random() < dt * 12) G.sparks.add({ x: p.x + 1, y: .2 + Math.random(), z: p.z + (Math.random() - .5) * 3, vy: 1.2, life: 1, color: COLORS[4], size: 2, bright: 1.8 }); } if (G.state.wood.truelight && L && len(L.x - p.x, L.z - p.z) < L.r + .4) { this.reveal2(); return; } }
    if (G.fighting) return; if (this.tell()) return;
    // each shut door gets a line, then a tip. Whoever still stands there after a while gets the tip again
    for (const [n, id, by] of [[1, 'flare', near(D.flare, 5)], [2, 'truth', near({ x: 48, z: 34.5 }, 5)], [3, 'step', near({ x: 23.8, z: 38 }, 4.5)], [4, 'burn', near(D.burn, 5)]]) if (by && shut(id)) { if (this.once('door' + n)) return; if (n % 2 === 0) this.tip(`door${n}Tip`); this.stood[id] = (this.stood[id] || 0) + dt; if (this.stood[id] > 9) { this.stood[id] = -30; G.ui.hint(TALK[`door${n}Tip`]); } }
  },
  canFlare: (l) => !l.on, flared(G, l) { const o = G.things.find(o => o.do === 'lamp' && o.x === l.x && o.z === l.z); if (o && !G.busy) { if (/^post/.test(l.id)) o.use(o); else this.wake(l, o); } },
  opened(id) { const G = this.G, S = G.state.works; if (S.doors.includes(id)) return; S.doors.push(id); G.save(true); G.aims(); },
  async wake(l, o) {
    const G = this.G, S = G.state.works, A = G.area; if (G.fighting) return; G.gone(o); G.busy++; const h = G.hero; h.look(l.x - h.x, l.z - h.z); h.go('free'); S.lamps.push(l.id); l.set(true); l.grown = 0; G.sound('lampLit'); G.sparks.burst(l.x, 2.2, l.z, 40, GOLD, { speed: 3.4, up: 2.6, g: 2, life: 1.2 }); h.heal(4); G.save(true); await G.wait(.8);
    if (l.id === 'gate') { G.pan = { x: 56.5, z: 22.5 }; await G.wait(.5); await G.raise(A.doors.flare); G.pan = null; this.opened('flare'); await G.say(TALK.door1Lit); } else if (l.id === 'cast') { const B = A.doors.step; G.pan = { x: B.x - 1, z: B.z }; await G.wait(.7); G.sound('gate', { vol: .6 }); B.open(); for (let k = 0; k <= 1; k += .06) { B.g.position.y = 1.6 * (1 - k * k); await G.wait(.03); } B.g.position.y = 0; G.sound('bossSlam', { vol: .4 }); G.view.shake(.2); G.sparks.burst(B.x, 0, B.z, 20, ['#9fdcd0', '#e8fff8'], { speed: 3, up: 2.4, life: .6 }); await G.wait(.5); G.pan = null; await G.say(TALK.canalBridge); } else if (!G.shown.has('worksLamp')) { G.shown.add('worksLamp'); await G.say(TALK.worksLamp); } G.aims(); G.busy--;
  },
  // the wall in the glass yard was a door once
  async reveal2() { const G = this.G, D = G.area.doors.truth, h = G.hero; G.busy++; G.pan = { x: D.x + .6, z: D.z }; h.look(D.x - h.x, D.z - h.z); h.go('free'); await G.wait(.5); G.sound('secret'); D.frame.visible = true; for (let i = 0; i < 4; i++) { G.sparks.burst(D.x + .8, .4 + i * .5, D.z, 18, ['#fff6dc', '#ffe08a', '#c9f0e8'], { speed: 3, up: 1.5, g: -.2, life: 1.2 }); await G.wait(.18); } G.sound('gate'); D.g.visible = false; D.open(true); await G.wait(1); G.pan = null; this.opened('truth'); await G.say(TALK.door2Open); G.busy--; },
  // the roots over the last way in burn when the light goes right through them
  async burnt() { const G = this.G, D = G.area.doors.burn; if (D.gone) return; D.gone = D.burnt = true; G.busy++; G.pan = { x: D.x, z: D.z }; G.sound('beam'); G.sound('furnace', { vol: .6 }); const l = G.view.light({ x: D.x, y: 1.4, z: D.z + .6, color: '#ffa040', power: 16, range: 9, flicker: .3 }); for (let i = 0; i < 14; i++) { G.sparks.burst(D.x + (Math.random() - .5) * 3, .3 + Math.random(), D.z + (Math.random() - .5) * 1.8, 9, ['#ffc25e', '#ff8a3c', '#a070ff'], { speed: 1.2, up: 3, g: -.8, life: .9 }); D.g.scale.y = 1 - i / 14; await G.wait(.09); } D.open(true); G.view.lights.delete(l); if (D.l) D.l.power = 0; G.pan = null; this.opened('burn'); await G.say(TALK.door4Open); G.busy--; },
  beamed(G, t) { if (t !== G.area.doors.burn) return; G.shown.add('rootsGone'); this.burnt(); },
  stepped(G, a, b) { const S = G.state.works, D = G.area.doors, over = (c0, c1) => (a.x - c0) * (b.x - c1) < 0; if (a.z > 30 && over(20, 20) && !S.doors.includes('step')) { this.opened('step'); G.wait(.4).then(() => G.say(TALK.door3Over)); } if (!D.burn.gone && !S.doors.includes('burn') && Math.abs(a.x - 10.5) < 3 && Math.abs(b.x - 10.5) < 3 && (a.z - 27) * (b.z - 27) < 0) this.burnt(); },
  async furnace(o) { const G = this.G, S = G.state.works; G.gone(o); G.busy++; S.found.push('furnace'); G.state.stone += 4; G.hero.look(-1, -1); G.sound('furnace', { vol: .5 }); await G.reveal(o, SECRET.found, ''); G.earn(4, true); await G.say(TALK.furnace); this.cold(G, G.area); G.busy--; },
  // once the last tower burns, the furnace can too. It takes a lot of wickstone, and then Edda has a new glass for him (night.js)
  cold(G, A) { const S = G.state.works; if (S.done && !S.kiln) G.things.push({ ...A.furnace, r: 1.9, do: 'lamp', tall: 1.7, use: (o) => this.kindle(o) }); },
  async kindle(o) {
    const G = this.G, S = G.state.works, K = G.area.kiln, h = G.hero; if (G.fighting) return; if (G.state.stone < KILN) return G.say(TALK.kilnCold(KILN));
    G.gone(o); G.busy++; h.look(K.x - h.x, K.z - h.z); h.go('free'); G.state.stone -= KILN; S.kiln = true; G.save(true); G.ui.stones(G.state.stone, true, true); G.pan = { x: K.x, z: K.z + 1 };
    for (let i = 0; i < 14; i++) { const k = i / 14; G.sparks.add({ x: h.x + (K.x - h.x) * k, y: 1 + Math.sin(k * 3.14) * .8, z: h.z + (K.z - h.z) * k, life: .5, color: GOLD[i % 3], size: 3, bright: 1.8 }); await G.wait(.04); } G.sound('furnace'); await G.wait(.7); K.set(true); G.sound('lampLit'); G.view.shake(.3); for (let i = 0; i < 4; i++) { G.sparks.burst(K.x + .3, .7 + i * .2, K.z + .4, 26, ['#ffd27a', '#ff9a3c', '#ff6a2a'], { speed: 3.4, up: 3, g: 3, life: 1.1 }); await G.wait(.2); }
    await G.reveal(K, KILN_CARD, ''); await G.say(TALK.kilnLit); G.pan = null; G.aims(); G.busy--;
  },
  async find(f, o) { const G = this.G, S = G.state.works, F = WORKS_FINDS[f.id]; G.gone(o); G.busy++; G.sound('memory'); S.finds.push(f.id); G.save(); await G.wait(.3); await G.reveal(f, F.name, FOUND(S.finds.length, 3, 'works')); await G.say([{ who: null, title: F.name, t: F.t }, remark(G, F)]); if (S.finds.length > 2) G.ui.hint(HINTS.worksFinds, 4); G.busy--; },
  rest(G, A, who) { const h = G.hero, on = A.lamps.filter(l => l.on && !/^post/.test(l.id)) /* Kit's */, l = on.find(l => l.id === who) || on.sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; if (!l) return { ...A.start, room: 'first' }; const m = A.rooms.find(r => r.id === (l.id === 'gate' ? 'glass' : l.id)), d = len(m.x - l.x, m.z - l.z) || 1; return { x: l.x + (m.x - l.x) / d * 1.4, z: l.z + (m.z - l.z) / d * 1.4, room: l.id === 'gate' ? 'first' : l.id }; },
  goal: (S) => { const W = S.works, n = DOORS.findIndex(d => !W.doors.includes(d)); return W.boss || W.done ? null : n < 0 ? GOALS.under : GOALS.worksDoors(n); },
};

// ==== the Cooling Tunnels
export const tunnels = {
  ...tale, build: cooling, mood: { sky: '#8aa0c8', ground: '#40404c', hemi: 1.5, moon: '#8090ff', moonI: 0, lantern: 7, lanternR: 9, back: [.004, .004, .008] },
  enter(G, A) { const S = G.state.works; this.G = G; this.later = []; quiet(); G.things.push({ ...A.out, r: 1.6, do: 'leave', tall: 1.6, use: () => G.travel('works', A.back) }); if (!S.rafe) { G.person({ who: 'rafe', ...A.rafeAt }); A.round.push({ ...A.rafeAt, r: .4 }); } G.fill(A); },
  arrive() { this.once('tunnelsIn'); },
  step(G, A) {
    const S = G.state.works, L = G.lantern, D = A.door; if (!G.playing || G.busy || S.rafe) return; if (len(D.x - G.hero.x, D.z - G.hero.z) < 14) G.fireflies(D.x, D.z, 4, 1.1); if (G.fighting) return; if (this.tell()) return;
    if (len(A.rafeAt.x - G.hero.x, A.rafeAt.z - G.hero.z) < 3.4 && !G.shown.has('rafeFound')) { G.shown.add('rafeFound'); G.talk('rafe'); return; } if (G.shown.has('rafeFound') && len(D.x - G.hero.x, D.z - G.hero.z) < 4) this.tip('rafeTip'); if (G.shown.has('rafeFound') && L && G.state.wood.truelight && len(L.x - D.x, L.z - D.z) < L.r + .4) this.door();
  },
  async door() {
    const G = this.G, A = G.area, S = G.state.works, D = A.door, h = G.hero, f = G.folk.find(p => p.who === 'rafe'); G.busy++; S.rafe = true; G.owe(6); G.save(); if (h.z < 8.6 && Math.abs(h.x - D.x) < 3) { h.x = 21.5; h.z = 9.4; } h.look(D.x - h.x, D.z - h.z); h.go('free'); G.pan = { x: D.x - .6, z: D.z + 1 }; await G.wait(.6); G.sound('secret'); D.g.visible = true; for (let i = 0; i < 5; i++) { G.sparks.burst(D.x + (Math.random() - .5) * 2.4, .3 + i * .4, D.z + .2, 14, ['#fff6dc', '#ffe08a', '#c9f0e8'], { speed: 1.6, up: 1.5, g: -.2, life: 1.1 }); await G.wait(.12); } A.fill(20, 7, 23, 8, 1); await G.wait(.4);
    f.s.face(1, -1); await G.say(TALK.rafeDoor.slice(0, 1)); G.sound('gate', { vol: .4, pitch: 1.6 }); await G.wait(.4); await G.say([...TALK.rafeDoor.slice(1), ...TALK.rafeOut]); G.pay(f.x, f.z); G.sound('heart'); G.leave(f, A.out); A.round = A.round.filter(c => len(c.x - f.x, c.z - f.z) > .1); G.pan = f; await G.wait(2.4); G.pan = null; G.aims(); G.busy--;
  },
  rest: (G, A) => ({ ...A.start, room: 'racks' }), goal: (S) => (S.works.rafe || S.works.done ? workshops.goal(S) : GOALS.rafe),
};

// ==== the mine
const FADE = 3; // the last seconds of a lamp, when it begins to flicker
export const cellars = {
  ...tale, build: under, mood: { sky: '#9a94c0', ground: '#4a3c40', hemi: 1.6, moon: '#8090ff', moonI: 0, lantern: 9, lanternR: 10, back: [.004, .003, .006] }, flareInFight: true,
  enter(G, A) {
    const S = G.state.works; this.G = G; this.later = []; quiet(); G.things.push({ ...A.out, r: 1.7, do: 'leave', tall: 1.6, use: () => G.travel('works', { x: 12.5, z: 12.8 }) });
    for (const m of A.memories) if (!S.memories.includes(m.id)) G.secret({ x: m.x, z: m.z, r: 1.8, do: 'memory', tall: 1.2, use: (o) => this.remember(m, o) });
    for (const id in CAST) if (id === 'wright' ? !S.boss && !S.done : !S.sparks.includes(id) && !S.done) { const a = A.arenas[id], b = new RIVALS5[id](G, a.x, a.z - 1); G.rivals.push(b); G.foes.push(b); }
    if (S.big) A.fires = A.bowls; if (!S.done) S.sparks.forEach((id, i) => G.wisp(G.hero.x, 1.4, G.hero.z, S.big && A.bowls[i])); G.fill(A); if (!G.cleared.has('coffer') && Math.random() < .6) G.spawn('coffer', A.cofferAt.x, A.cofferAt.z).room = 'coffer'; together.enter(G, A);
  },
  arrive() { this.once('underIn'); }, coffer() {},
  // ---- the lamps. Each burns for a while, then goes out. What it opened stays open
  first5: (S, l) => l.gate && !S.tunnels.includes(l.id), canFlare(l) { const G = this.G; return !l.on && l.id !== 'ring' && !(G.fighting && this.first5(G.state.works, l)); }, flared(G, l) { if (!G.busy) this.kindleLamp(l); },
  async kindleLamp(l) {
    const G = this.G, S = G.state.works, h = G.hero, open = this.first5(S, l); if (l.on || open && G.fighting) return; if (l.thing) G.gone(l.thing); l.thing = null; l.set(true); l.left = l.burn; G.sound('lampLit'); G.sparks.burst(l.x, 1.9, l.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); if (!open) return;
    const g = G.area.gates[l.id]; l.left += 6; G.busy++; h.look(l.x - h.x, l.z - h.z); h.go('free'); h.heal(4); S.tunnels.push(l.id); G.save(true); await G.wait(.7); G.pan = { x: g.x, z: g.z }; await G.wait(.8); await G.raise(g); G.pan = null; await G.wait(.3); G.aims(); G.busy--;
  },
  out(l) { const G = this.G; l.set(false); l.left = 0; G.sound('snuff', { vol: .7 }); G.sparks.burst(l.x, 1.9, l.z, 14, ['#8a8598', '#5b5768', '#ffc25e'], { speed: .8, up: 1.6, g: -1, life: .9 }); if (this.first5(G.state.works, l) || l.gust) return; if (len(l.x - G.hero.x, l.z - G.hero.z) < 14) { this.after('lampDies'); this.tip('underLamp'); } },
  lamps(G, A, dt) {
    const S = G.state.works, h = G.hero; for (const l of A.lamps) {
      if (!l.on && l.id !== 'ring' && !l.thing && G.playing) { l.thing = { x: l.x, z: l.z, r: 1.5, do: this.first5(S, l) ? 'lamp' : 'relight', tall: 2.4, use: () => this.kindleLamp(l) }; G.things.push(l.thing); } if (l.on && l.thing) { G.gone(l.thing); l.thing = null; } if (!l.on || !l.burn || G.busy) continue;
      if (l.gust) { const r = A.rooms.find(r => r.id === l.room); if (r && G.fighting && len(h.x - r.x, h.z - r.z) < r.r + 2) { l.wind = (l.wind || 0) + dt; if (l.wind > 2.6) { this.out(l); l.gust = false; G.sound('flicker'); G.view.shake(.1); this.after('gust'); } } continue; }
      if ((l.left -= dt) <= 0) this.out(l); else if (l.left < FADE && Math.random() < dt * 9) { l.dim = .1; G.sparks.add({ x: l.x, y: 2, z: l.z, vy: 1, life: .5, color: '#ffc25e', size: 1, bright: 1.5 }); if (Math.random() < .3) G.sound('flicker', { vol: .35 }); }
    }
  },
  // ---- a blow turns a mirror (the glassblower's hall)
  darken(b) { return together.darken(b); },
  strike(h, reach) { let n = 0; const p = this.G.boss; for (const m of this.G.area.mirrors) { const x = m.x - h.x, z = m.z - h.z, l = len(x, z); if (l > reach + .6 || l > .95 && Math.cos(Math.atan2(z, x) - h.angle) < .2) continue; if (this.turn(m, p)) n++; } return n; },
  turn(m, p) {
    const G = this.G; if (m.rest > 0) return false; G.sound('mirror'); G.sparks.burst(m.x, 1.2, m.z, 14, COLORS, { speed: 2.4, up: 2, life: .6 }); m.rest = 6.5; if (p?.id === 'prism' && !p.gone && G.fightOn === 'prism') { m.to = Math.atan2(p.x - m.x, p.z - m.z); this.ray(m, p); } else { m.to = (m.to ?? m.turn) + 1.57; m.rest = .8; } return true;
  },
  // a band of light from the mirror to whoever stands before it
  ray(m, p) { const G = this.G, d = len(p.x - m.x, p.z - m.z); for (let i = 0; i < d * 5; i++) { const t = i / (d * 5); G.sparks.add({ x: m.x + (p.x - m.x) * t, y: 1.2 + Math.random() * .2, z: m.z + (p.z - m.z) * t, vy: .1, life: .5 + t * .3, color: COLORS[i % 5], size: 3, bright: 2 }); } G.sound('beam', { vol: .7 }); p.shone(); },
  async openBig() {
    const G = this.G, A = G.area, g = A.gates.big, S = G.state.works; G.busy++; S.big = true; G.save(); G.hero.look(g.x - G.hero.x, g.z - G.hero.z); G.hero.go('free'); G.pan = { x: g.x, z: g.z + 1 }; G.sound('plant'); G.wisps.forEach((w, i) => { w.to = { x: A.bowls[i].x, y: 1.3, z: A.bowls[i].z }; }); await G.wait(1.6); G.sound('lampLit');
    for (const w of G.wisps) { w.l.power = 5; w.l.range = 6; G.sparks.burst(w.to.x, 1.5, w.to.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); } A.fires = A.bowls; await G.wait(.9); await G.raise(g); await G.say(TALK.underGate); G.pan = null; await G.wait(.3); G.aims(); G.busy--;
  },
  async remember(m, o) { const G = this.G, S = G.state.works, M = UNDER_MEMORIES[m.id]; G.gone(o); G.busy++; G.sound('memory'); S.memories.push(m.id); G.save(); await G.wait(.3); await G.reveal(m, M.name, FOUND(S.memories.length, 3, 'under')); await G.say([{ who: null, title: M.name, t: M.t }, remark(G, M)]); if (S.memories.length > 2) { await G.say(TALK.underAll); G.ui.hint(HINTS.underStars, 3); } G.busy--; },
  step(G, A, dt) {
    const h = G.hero, S = G.state.works, near = (o, d) => len(o.x - h.x, o.z - h.z) < d; this.lamps(G, A, dt); together.step(G, A, dt); for (const m of A.mirrors) { m.rest = Math.max(0, m.rest - dt); if (m.to != null) { let d = (m.to - m.turn) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; m.turn += d * Math.min(1, dt * 12); m.g.rotation.y = m.turn; } m.pane.scale.x = m.rest > 0 ? .5 : 1; m.l.power = m.rest > 0 ? 1 : 3.5 + Math.sin(G.t * 2 + m.i) * .8; }
    if (!A.crack.gone) G.fireflies(A.crackAt.x, A.crackAt.z, 9, 1.7); if (!G.playing || G.busy) return;
    if (!G.fightOn) for (const b of G.rivals) { const a = A.arenas[b.id]; if (len((h.x - a.x) / a.r, (h.z - a.z) / a.rz) < .8) { this.meet(b); return; } } if (G.fighting || G.fightOn) return; if (this.tell()) return;
    if (!S.done && !S.big && S.sparks.length > 1 && near(A.gates.big, 4.6)) { this.openBig(); return; } if (A.mirrors.some(m => near(m, 3)) && S.sparks.includes('prism')) this.once('mirrors');
  },
  // ---- the fights
  async meet(b) {
    const G = this.G, C = CAST[b.id], T = LAST_CARDS[b.id], big = b.id === 'wright', again = big && together.all; G.boss = b; G.fightOn = b.id; G.busy++; for (const f of G.foes) if (f !== b && !f.gone && f.room !== b.id && len(f.x - b.x, f.z - b.z) < 12) { f.remove(); f.gone = f.dead = true; } G.bar(G.area.arenas[b.id].gate); let shine;
    if (big) shine = await entrance(G, b, again ? 'together' : 'wright', again || undefined);
    else { Sound.music('rival'); G.pan = { x: b.x - 1, z: b.z - 1 }; shine = G.view.light({ x: b.x + .9, y: 3, z: b.z + .9, color: '#ffc06a', power: 9, range: 4 }); await G.wait(1); G.sound('bossRoar', { pitch: C.roar }); G.view.shake(.15); G.ui.text(T.name, T.t); await G.wait(2.6); G.ui.text(null); }
    if (!again) await G.say(G.brief(b.id, TALK[C.before])); if (b.id === 'prism' && !G.shown.has('mirrors')) { G.shown.add('mirrors'); G.pan = G.area.mirrors[0]; await G.wait(.8); await G.say(TALK.mirrors); } G.view.lights.delete(shine); G.pan = null; b.go('idle', 'idle'); b.rest = 1.2; G.ui.boss(b.hp / b.max, b.id); if (big) together.begin(G, b); G.aims(); G.busy--; G.hint(b.id + 'Tip');
  },
  async won(b) {
    const G = this.G, S = G.state.works, C = CAST[b.id], big = b.id === 'wright', R = { who: C.who, after: TALK[C.after] }; G.lost[b.id] = 0; G.busy++; G.stop(.25); G.ui.count(null); G.ui.goal(null); G.ui.boss(0); if (big) S.boss = S.flame = true; else S.sparks.push(b.id); G.owe(big ? 10 : 6); G.save(); G.sound(big ? 'bossFall' : 'stun'); G.view.shake(.5); Sound.music(null); Sound.danger(0);
    for (const f of G.foes) if (f !== b && !f.gone && (f.awake || f.kind === 'snuff') && f.st !== 'wait') { f.whole = true; f.die(); } for (const o of G.bolts) o.dead = true; G.pan = { x: b.x, z: b.z }; const freed = await G.freed(b, R); G.pay(b.x, b.z); G.fightOn = false; b.remove(); G.foes = G.foes.filter(f => f !== b); G.rivals = G.rivals.filter(f => f !== b); G.boss = null; G.hero.heal(20);
    if (big) { const w = G.wisps.pop(); if (w) { G.quench(w); G.kindle(w.x, w.y, w.z); } await G.say(TALK.wrightAfter); await together.end(G, freed); G.busy--; G.travel('town', { x: 22.6, z: 32.6 }); return; }
    G.sparks.burst(b.x, .5, b.z, 24, GOLD, { speed: 2 }); await G.say(S.sparks.length > 1 ? TALK.underSpark2 : TALK.underSpark1); G.raise(G.area.arenas[b.id].gate); await G.wait(.5); G.leave(freed, G.area.out); G.pan = freed; await G.wait(2.4); G.pan = null; G.aims(); Sound.music('under'); G.busy--;
  },
  // where to wake after a fall: by the big gate, by the lamp of the wing, or at the way in
  rest(G, A, who) {
    if (who === 'wright') return { x: A.gates.big.x, z: A.gates.big.z + 3.2, room: 'cross' }; const S = G.state.works, h = G.hero, id = { shade: 'west', prism: 'east' }[who] || who, l = A.lamps.filter(l => l.gate && S.tunnels.includes(l.id) && (!id || l.id === id)).sort((a, b) => len(a.x - h.x, a.z - h.z) - len(b.x - h.x, b.z - h.z))[0]; if (!l) return { ...A.start, room: 'hall' }; const m = A.plan.rooms.find(o => o.id === l.room), d = len(m.x - l.x, m.z - l.z) || 1; return { x: l.x + (m.x - l.x) / d, z: l.z + (m.z - l.z) / d, room: l.room };
  },
  goal(S) { const W = S.works, n = W.sparks.length, G = this.G; return G?.fightOn ? GOALS[G.fightOn === 'wright' && together.all ? 'wright3' : G.fightOn] : W.boss || W.done ? null : !W.tunnels.includes('hall') ? GOALS.lamp : W.big ? GOALS.wright : n < 2 ? GOALS.underSparks(n) : GOALS.underGate; },
};
