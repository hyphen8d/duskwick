// The Shepherd's Hole: a small dry cave behind a low door on the Moor. A shepherd waits by a fire, and what he waits for is across the crack in the floor.
import { Area } from './area.js';
import { ball, cyl } from './geo.js';
import { gap } from './lightstep.js';
import { Common } from './roads.js';
import { Sound } from './audio.js';
import { TALK } from './words.js';
const REWARD = 15, OUT = { x: 82, z: 56.4 }; // wickstone, and where he comes out on the Moor

export function fold() {
  const A = new Area(30, 20), b = A.b; A.name = 'fold'; A.wild = true; A.follow = 11; A.carts = []; A.lamps = []; A.nodes = []; A.fill(0, 0, 30, 20); A.hollow(8.6, 9, 5.6, 4.6); A.hollow(21.6, 9, 4.4, 4); A.passage([7, 12], [7, 17], 1.3); A.passage([8, 9], [22, 9], 3.4);
  const crack = (z) => 14.6 + Math.sin(z * .7) * .6, deep = (x, z) => Math.abs(x + .5 - crack(z)) < 2.2; for (let z = 0; z < 20; z++) for (let x = 11; x < 19; x++) if (deep(x, z) && !A.solid(x, z)) A.set(x, z, 1);
  A.start = { x: 7, z: 14.4 }; A.out = { x: 7, z: 16.6 }; A.hamishAt = { x: 8.6, z: 6.6 }; A.sheepAt = { x: 22.4, z: 7.6 }; A.homeAt = { x: 11, z: 7.4 }; const pit = (x, z) => deep(x, z) && z > 5 && z < 13; A.rock({ tall: 2.4, smooth: true, only: (x, z) => !pit(x, z) });
  A.floor((x, z) => (A.solid(x, z) ? null : 'worn')); A.patches('dirt', (x, z) => (A.solid(x, z) ? -1 : 1.6 - Math.hypot(x - 7, z - 8) * .45), { tint: [1.25, 1.1, .95] });
  for (let z = 4; z < 14; z++) for (let x = 10; x < 20; x++) { if (!pit(x, z)) continue; const D = -2.6; if (!pit(x - 1, z)) b.quad('rock', [x, D, z + 1], [x, D, z], [x, 0, z], [x, 0, z + 1], [[0, 0], [.5, 0], [.5, 1.3], [0, 1.3]], [0, 0, .9, .9]); if (!pit(x, z - 1)) b.quad('rock', [x, D, z], [x + 1, D, z], [x + 1, 0, z], [x, 0, z], [[0, 0], [.5, 0], [.5, 1.3], [0, 1.3]], [0, 0, .8, .8]); }
  gap(A, { x: 11.2, z: 9.4 }, { x: 18.6, z: 9.4 });
  // his fire, his bed of straw, forty notches on the wall and a row of bells
  const F = { x: 6.4, z: 7.8 }; b.whole(() => { for (let i = 0; i < 9; i++) b.shape('rock', ball(.17, 1), F.x + Math.cos(i * .7) * .52, .08, F.z + Math.sin(i * .7) * .52, { wob: .05, tint: [1.2, 1.1, 1.05] }); for (const t of [.4, 1.5, 2.6]) b.box('beam', F.x, .06, F.z, .8, .13, .14, { turn: t, tint: [.7, .5, .45] }); }); A.round.push({ ...F, r: .55 }); A.fire = F; A.light({ x: F.x, y: .9, z: F.z, color: '#ff9a48', power: 16, range: 9, flicker: .18 });
  b.whole(() => { b.box('cloth', 5.2, 0, 10.4, 1.3, .16, 2.1, { tint: [1.5, 1.25, .7], turn: .15 }); b.box('cloth', 5.25, .16, 10.7, 1.2, .1, 1.3, { tint: [.7, .9, 1.2], turn: .15 }); }); A.barrel(10.4, 5.6); A.crate(11.4, 6.2, .55, .3);
  b.whole(() => { const x = 21, z = 10.8; b.box('plank', x, 0, z, 1.5, .4, .6, { tint: [1.2, 1.05, .9] }); b.shape('grass', ball(.5, 1), x, .4, z, { scale: [1.3, .5, .6], tint: [1.7, 1.3, .7] }); }); A.round.push({ x: 20.6, z: 10.8, r: .45 }, { x: 21.4, z: 10.8, r: .45 }); for (const [x, z, r] of [[25, 10.4, .4], [24.6, 6.8, .3], [4, 9.2, .3]]) A.boulder(x, z, r);
  A.light({ x: 21.6, y: 1.8, z: 8.6, color: '#a8c0ff', power: 5, range: 7 }); A.light({ x: 7, y: 1.5, z: 16.4, color: '#a8b8d8', power: 4, range: 4 }); return A.finish();
}

export const holed = {
  ...Common, build: fold, mood: { sky: '#8a7890', ground: '#4a3a30', hemi: 1.2, moon: '#8090ff', moonI: 0, lantern: 9, lanternR: 9, back: [.006, .005, .008] },
  enter(G, A) { this.G = G; const M = G.state.moor; Sound.layers?.(3); this.seen = false; G.things.push({ ...A.out, r: 1.6, do: 'leave', tall: 1.6, use: () => G.travel('moor', OUT) }); if (M.sheep) return; const h = G.person({ who: 'hamish', ...A.hamishAt }), s = G.person({ who: 'sheep', ...A.sheepAt }); this.folk = [h, s]; A.round.push({ ...A.hamishAt, r: .4 }, { ...A.sheepAt, r: .5 }); },
  arrive() {}, first() {}, rest: (G, A) => ({ ...A.start, room: 'fold' }), goal: () => null,
  step(G, A, dt) { const F = A.fire; if (Math.random() < dt * 14) G.sparks.add({ x: F.x + (Math.random() - .5) * .5, y: .25, z: F.z + (Math.random() - .5) * .5, vy: 1.3, life: .8, color: ['#ffb84a', '#ff8a3a', '#ffe7a8'][Math.floor(Math.random() * 3)], size: 3, bright: 2 }); },
  chat(G, who, once) { if (who === 'hamish') return [once('hamishIn') ? TALK.hamishIn : TALK.hamishWait]; if (who === 'sheep') return [TALK.sheepFound, () => this.home(G)]; return null; },
  // across the crack and home, all three of them
  async home(G) {
    const A = G.area, M = G.state.moor, [h, s] = this.folk, H = G.hero; G.busy++; M.sheep = true; G.state.stone += REWARD; G.save(); G.fadeTo = 1; await G.wait(.7); Object.assign(s, A.homeAt); s.s.at(s.x, s.z); A.round.pop(); A.round.push({ x: s.x, z: s.z, r: .5 }); A.nav = null; H.x = 8; H.z = 9.6; H.look(h.x - H.x, h.z - H.z); h.s.face(H.x - h.x, H.z - h.z); G.fadeTo = 0; await G.wait(.7); G.sound('secret');
    await G.say(TALK.sheepHome); G.earn(REWARD, true); G.sparks.burst(H.x, 1, H.z, 34, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 2.6, up: 2.6, g: 1.5, life: 1 }); G.things = G.things.filter(o => o.do !== 'talk'); G.save(); G.aims(); G.busy--; for (const f of [s, h]) { G.leave(f, A.out); await G.wait(.5); } A.round = A.round.filter(c => Math.hypot(c.x - s.x, c.z - s.z) > .1); A.nav = null;
  },
};
