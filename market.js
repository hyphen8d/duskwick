// The Market Road, south of the Moor: the road comes out of the hills and runs along a row of stalls. It is there once the flame is home. Marlo's stall, his goods and his hints are here too.
import { FLOWERS, meadow } from './dawn.js';
import * as THREE from 'three';
import { Area } from './area.js';
import { farms, taken } from './fields.js';
import { ball, cone, cyl } from './geo.js';
import { TUFTS } from './places.js';
import { Common } from './roads.js';
import { Input } from './input.js';
import { near } from './sunstones.js';
import { show } from './rockets.js';
import { Sound } from './audio.js';
import { hash, rnd } from './tex.js';
import { GOALS, MENU, RUMOURS, STALL, TALK, WOOD_FINDS, FINDS, MEMORIES, HUSH_MEMORIES, MOOR_FINDS, STAIR_MEMORIES, MERE_FINDS, SUMPS_MEMORIES, WORKS_FINDS, UNDER_MEMORIES, UPGRADES } from './words.js';
import { Quay } from './street.js';
const len = Math.hypot, GOODS = { boots: 25, jar: 20 }, HINT = 3, ROCKETS = 5; // what things cost, in wickstone. Hints and fireworks can be bought again and again

export function market(state) {
  const A = new Area(64, 40, false), b = A.b, R = rnd(77); A.name = 'market'; A.wild = true; A.follow = 14; A.carts = []; A.rooms = []; A.nodes = []; A.view = { x: 27, z: 19.5 };
  const main = [[12, 1], [12, 11], [18, 19], [30, 21.4], [44, 20], [56, 19]]; for (let i = 1; i < main.length; i++) A.passage(main[i - 1], main[i], 2.4); A.hollow(29, 20, 13, 7); A.hollow(14, 14, 5, 5); A.hollow(47, 19.4, 5, 4.4);
  A.start = { x: 12, z: 6 }; A.exits = [{ test: (h) => h.z < 2.6 && Math.abs(h.x - 12) < 5, to: 'moor', at: { x: 39, z: 80 } }]; const off = (x, z) => { let d = 99; for (let i = 1; i < main.length; i++) { const [x0, z0] = main[i - 1], [x1, z1] = main[i], u = x1 - x0, v = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * u + (z - z0) * v) / (u * u + v * v))); d = Math.min(d, len(x - x0 - u * t, z - z0 - v * t)); } return d; };
  const rough = (x, z) => (hash(Math.floor(x * 2), Math.floor(z * 2), 3) - .5) * .8, near = (x, z) => { for (let j = -7; j <= 7; j += 1) for (let i = -7; i <= 7; i += 1) if (!A.solid(x + i, z + j)) return true; return false; }, road = (x, z) => off(x, z) < 1.5 + rough(x, z), square = (x, z) => ((x - 29) / 9.4) ** 2 + ((z - 20.4) / 4.6) ** 2 < 1 + rough(x, z) * .3;
  A.floor((x, z) => (!near(x, z) ? null : 'grass'), (k) => (k === 'grass' ? [1.5, 1.05, .7] : undefined)); A.worn('dirt', road); A.worn('cobble', square, { y: .016 });
  // ---- stalls: four posts, a striped cloth and a counter full of goods
  const stall = (x, z, tint, goods, w = 3.2) => { b.whole(() => { for (const u of [-1, 1]) { b.box('beam', x + u * w / 2, 0, z - .7, .14, 2.5, .14, { tint: [1.3, 1.2, 1] }); b.box('beam', x + u * w / 2, 0, z + .7, .14, 2, .14, { tint: [1.3, 1.2, 1] }); } b.box('plank', x, 0, z + .3, w, .85, .8, { tint: [1.35, 1.2, 1] }); b.box('plank', x, .85, z + .3, w + .2, .08, .95, { tint: [1.5, 1.35, 1.1] }); const n = Math.round(w / .4); for (let i = 0; i < n; i++) { const X = x - w / 2 + (i + .5) * w / n, c = i % 2 ? [1.7, 1.6, 1.4] : tint, W = w / n / 2; b.quad('plaster', [X - W, 1.95, z + 1.2], [X + W, 1.95, z + 1.2], [X + W, 2.6, z - .8], [X - W, 2.6, z - .8], [[0, 0], [.2, 0], [.2, 1], [0, 1]], [1, 1, .85, .85], c); b.quad('plaster', [X - W, 1.7, z + 1.2], [X + W, 1.7, z + 1.2], [X + W, 1.95, z + 1.2], [X - W, 1.95, z + 1.2], [[0, 0], [.2, 0], [.2, .2], [0, .2]], [.85, .85, 1, 1], c); } goods(x, .93, z + .3); });
    for (let u = -w / 2; u <= w / 2 + .01; u += .5) A.round.push({ x: x + u, z: z + .3, r: .48 }); A.covers.push({ x0: x - w / 2, x1: x + w / 2, z0: z - .8, z1: z + 1.1, h: 2.6 }); A.light({ x: x + .3, y: 1.6, z: z + 1.6, color: '#ffc06a', power: 5, range: 5.4, flicker: .05 }); };
  const heap = (x, y, z, r, tint, n = 7) => { for (let i = 0; i < n; i++) b.shape('plaster', ball(r, 1), x + (hash(i, x * 9) - .5) * .7, y + r * .7 + (i > n - 3 ? r : 0), z + (hash(i, z * 9, 2) - .5) * .5, { tint }); }, jar = (x, y, z, tint) => { b.shape('brass', cyl(.13, .14, .32, 8), x, y, z, { tint }); b.shape('beam', cyl(.12, .12, .07, 8), x, y + .32, z); }, roll = (x, y, z, tint) => b.shape('cloth', new THREE.CylinderGeometry(.13, .13, .8, 8).rotateX(Math.PI / 2), x, y + .13, z, { tint });
  stall(23.4, 15.2, [1.5, .55, .5], (x, y, z) => { heap(x - 1, y, z, .15, [1.6, .6, .4]); heap(x, y, z, .14, [1.5, 1.2, .4]); heap(x + 1, y, z, .15, [.8, 1.2, .5]); });
  stall(29.6, 14.6, [.55, 1, .75], (x, y, z) => { for (let i = 0; i < 4; i++) jar(x - 1.2 + i * .36, y, z + (i % 2) * .2, [[1.6, 1.25, .7], [1.4, .7, .6], [.8, 1.3, .8], [1.7, 1.5, .8]][i]); b.box('plaster', x + .7, y, z, .5, .5, .3, { tint: [1.3, .9, .6] }); b.shape('brass', cyl(.2, .26, .4, 8), x + 1.25, y, z); }, 3.6); A.stall = { x: 29.6, z: 14.6 }; A.marloAt = { x: 32.4, z: 16 };
  stall(35.8, 15.4, [.7, .85, 1.35], (x, y, z) => { for (const [i, t] of [[0, [1.5, .5, .5]], [1, [.6, 1.1, .7]], [2, [1.6, 1.3, .5]], [3, [1.1, .6, 1.1]], [4, [1.5, 1.4, 1.2]]]) roll(x - 1.1 + i * .5, y, z, t); });
  // a cart full of wickstone crates, ready to leave, and one that is being loaded
  const cart = (x, z, t, load) => { const c = Math.cos(t), s = Math.sin(t), P = (u, v) => [x + c * u + s * v, z - s * u + c * v]; b.whole(() => { b.box('plank', x, .6, z, 2.6, .16, 1.5, { turn: t, tint: [1.25, 1.1, .95] }); for (const v of [-.72, .72]) { const [a, e] = P(0, v); b.box('plank', a, .7, e, 2.6, .5, .1, { turn: t, tint: [1.4, .85, .6] }); } for (const [u, v] of [[-.8, .85], [.8, .85], [-.8, -.85], [.8, -.85]]) { const [a, e] = P(u, v); b.shape('beam', new THREE.CylinderGeometry(.5, .5, .13, 12).rotateX(Math.PI / 2), a, .5, e, { turn: t, tint: [1.3, 1.15, 1] }); } const [p, q] = P(2, 0); b.box('beam', p, .5, q, 1.6, .1, .12, { turn: t }); for (let i = 0; i < load; i++) { const [a, e] = P(-.8 + i * .72, (i % 2 - .5) * .4); b.box('plank', a, .76, e, .62, .6, .62, { turn: t + i * .2, tint: [1.3, 1.15, .9] }); b.shape('brass', ball(.17, 0), a, 1.4, e, { tint: [1.9, 1.3, .6] }); } }); for (const u of [-.9, 0, .9]) { const [a, e] = P(u, 0); A.round.push({ x: a, z: e, r: .85 }); } };
  cart(42, 24, .2, 3); cart(18.2, 23.4, -.5, 1); A.crate(20.6, 24.4, .7, .3); A.crate(21.4, 25, .55, .9); A.barrel(39, 16.2); A.barrel(38.6, 17); A.crate(26.4, 14.2, .6, .2); A.barrel(20.6, 14.8);
  // the road goes on to the sea, past a toll bar that is still down
  { const x = 52.4, z = 19.4; A.fill(53, 10, 64, 30); b.whole(() => { for (const s of [-1, 1]) { b.box('stone', x, 0, z + s * 2.6, .9, 1.5, .9, { tint: [1.2, 1.15, 1.1] }); b.shape('slate', cone(.75, .5, 4), x, 1.5, z + s * 2.6, { turn: Math.PI / 4 }); } for (let i = 0; i < 9; i++) b.box('plaster', x, .85, z - 2 + i * .5, .16, .18, .5, { tint: i % 2 ? [1.6, .5, .45] : [1.6, 1.55, 1.45] }); }); for (let i = -7; i <= 7; i++) A.round.push({ x, z: z + i * .42, r: .3 }); A.signs = [{ x: 49.6, z: 16.4, say: 'signSea' }]; A.signPost(49.6, 16.4, [[1.3, 1], [.8, 1]], false); }
  b.whole(() => { const x = 9.4, z = 13.6; for (const [u, v] of [[0, 0], [1, .5], [-.7, .8]]) b.shape('beam', cyl(.24, .28, .45, 8), x + u, 0, z + v, { tint: [1.3, 1.15, 1] }); }); A.round.push({ x: 9.4, z: 13.6, r: .4 }, { x: 10.4, z: 14.1, r: .35 }, { x: 8.7, z: 14.4, r: .35 });
  A.lamps = [[15.4, 9.4], [20, 17.4], [26.6, 24.6], [39.4, 22], [47.4, 22.8]].map(([x, z], i) => Object.assign(A.lampPost(x, z, { on: true, tall: 1.9, power: 10, range: 10 }), { id: 'm' + i, pool: 7 }));
  A.people = [{ who: 'marlo', ...A.marloAt }, { who: 'rosa', x: 24.6, z: 18.4 }, { who: 'ben', x: 35, z: 21.4 }]; for (const p of A.people) A.round.push({ x: p.x, z: p.z, r: .4 });
  // ---- farms and a camp, hills all around, trees and flowers (fields.js)
  const edge = (x, z) => { let e = 9; for (let a = 0; a < 12; a++) for (let d = .3; d < e; d += .3) if (!A.solid(x + Math.cos(a * .5236) * d, z + Math.sin(a * .5236) * d)) { e = d; break; } return e; }, front = (x, z) => { for (let d = .6; d < 6; d += .4) if (!A.solid(x - d * .7, z - d * .7)) return true; return false; }, hills = [];
  farms(A, (x, z) => !A.solid(x, z) || edge(x, z) < 1.05);
  for (let i = 0; i < 2600; i++) { const x = R() * 64, z = R() * 40; if (!A.solid(x, z) || !near(x, z) || Math.abs(x - 12) < 4 && z < 4) continue; const e = edge(x, z), r = Math.min(3.6, e * .95 + .2); if (e < 1.1 || taken(x, z, r * .8) || hills.some(h => len(h[0] - x, h[1] - z) < Math.max(h[2], r) * .74)) continue; hills.push([x, z, r]); const h = front(x, z) ? .4 : .3 + e * .45, t = .9 + hash(x * 5, z * 5) * .2; b.shape('grass', ball(1, 2), x, -.1, z, { scale: [r, h, r], wob: .05, low: .62, tint: [1.55 * t, 1.06 * t, .64 * t] }); }
  for (let i = 0; i < 500; i++) { const x = 3 + R() * 56, z = 4 + R() * 33, e = A.solid(x, z) && edge(x, z); if (e && e < 1 && e > .5 && !A.round.some(c => len(c.x - x, c.z - z) < c.r + 1.6) && Math.abs(x - 12) + Math.max(0, 8 - z) * 0 > 3.4) { if (R() < .3) A.tree(x, z, .8 + R() * .3, 'pale'); else A.boulder(x, z, .3 + R() * .25); } }
  const spots = []; for (let i = 0; i < 1500; i++) { const x = 2 + R() * 58, z = 2 + R() * 36; if (!near(x, z) || road(x, z) || square(x, z) || A.solid(x, z) && edge(x, z) > .8) continue; spots.push([x, z, R() < .5 ? 4 : R() < .4 ? 2 : 0]); } A.plants(TUFTS, spots); A.heart = { ...A.view, whole: true, own: .5 }; A.plants(FLOWERS, meadow(A, A.signs, { thick: .7, off: (x, z) => road(x, z) || square(x, z) }), 'bloom'); A.mist(); return A.finish();
}

// ---- what he can still tell about: a list of names in RUMOURS, in the order he would come across them
export function rumours(S) {
  const W = S.wood, M = S.moor, L = S.mere, O = S.works, all = (o, l) => l.length < Object.keys(o).length, had = (...l) => l.every(id => W.found.includes(id));
  return [all(FINDS, S.finds) && 'finds', all(MEMORIES, S.memories) && 'memories', S.street.length < 4 && 'street', !W.found.includes('log') && 'log', !W.heart && 'isle', (all(WOOD_FINDS, W.finds) || !W.sorrel) && 'wood', (all(HUSH_MEMORIES, W.memories) || !had('trio')) && 'hush', S.suns.length < near(S) && 'suns', !M.dyer && 'dyer', all(MOOR_FINDS, M.finds) && 'moor', all(STAIR_MEMORIES, M.memories) && 'stair', !M.heart && 'heart', !M.sheep && 'fold', !(M.found.includes('ledgeWay') && M.found.includes('ledgeWood')) && 'ledges',
    !W.glass.includes('berry') && 'coats', !had('shimmerWay', 'shimmerCut') && 'shimmer', ...(L.done ? [!L.nell && 'nell', all(MERE_FINDS, L.finds) && 'mere', !L.heart && 'mereHeart', all(SUMPS_MEMORIES, L.memories) && 'sumps', !Quay.all(S) && 'quay'] : []), ...(O.done ? [all(WORKS_FINDS, O.finds) && 'works', !O.rafe && 'rafe', !O.heart && 'worksHeart', !O.kiln && 'kiln', all(UNDER_MEMORIES, O.memories) && 'under'] : [])].filter(Boolean);
}

export const stalls = {
  ...Common, build: market, mood: { sky: '#a8a0c0', ground: '#5c4a40', hemi: 1.35, moon: '#c8c8ff', moonI: 1.2, lantern: 5, lanternR: 8 },
  enter(G, A) { this.G = G; Sound.layers?.(3); for (const p of A.people) G.person(p); for (const s of A.signs) G.things.push({ x: s.x, z: s.z, r: 2, do: 'read', tall: 2.1, use: () => G.say(TALK[s.say]) }); G.things.push({ x: A.stall.x, z: A.stall.z + 1.2, r: 1.5, do: 'buy', tall: 2.6, use: () => this.shop(G) }); },
  arrive() {}, step() {}, first() {}, rest: (G, A) => ({ ...A.start, room: 'market' }), goal: (S) => (stalls.G?.shown.has('marketTalk1') ? null : GOALS.market),
  // in the square he is known already, here they talk about themselves
  chat(G, who, once) { if (who === 'marlo') { if (once('marketTalk1')) return [TALK.marketTalk1, () => { G.save(); G.aims(); this.shop(G); }]; return [TALK.marloAgain, () => this.shop(G)]; } if (who === 'rosa' || who === 'ben') return [TALK[who + 'Talk']]; return null; },
  shop(G) {
    const S = G.state, M = S.moor, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }, close = () => { G.paused = false; Input.clear(); G.ui.close(); G.ui.stones(S.stone, G.hasStone); }, pay = (n) => { S.stone -= n; G.save(); close(); G.sound('coins'); }; if (G.busy) return; G.paused = true; Input.clear(); const list = el('div', 'shop');
    const row = (name, t, price, own, buy) => { const r = el('div', 'ware'), b = G.ui.button(own ? STALL.own : STALL.cost(price), buy, own ? 'quiet' : ''); if (own || S.stone < price) b.disabled = true; r.append(el('strong', '', name), el('p', '', t), b); list.append(r); };
    for (const k in GOODS) row(STALL[k].name, STALL[k].t, GOODS[k], M.bought.includes(k), () => { M.bought.push(k); pay(GOODS[k]); if (k === 'boots') G.hero.dress(); /* he puts them on */ G.sound('secret', { vol: .6 }); G.sparks.burst(G.hero.x, 1, G.hero.z, 30, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 2.2, up: 2.4, life: .9 }); G.say(TALK[k === 'boots' ? 'marloBoots' : 'marloJar']); });
    row(STALL.rockets, STALL.rocketsFor, ROCKETS, false, () => { pay(ROCKETS); show(G); });
    const left = rumours(S); if (left.length) row(STALL.hint, STALL.hintFor, HINT, false, () => { pay(HINT); const r = left[M.told++ % left.length]; G.save(); G.say([{ who: 'marlo', t: RUMOURS[r] }]); }); else row(STALL.hint, TALK.marloNone[0].t, 0, true, () => {}); const face = el('div', 'odo'); face.append(G.ui.faces.marlo, el('span', '', STALL.pick)); G.ui.open('store', el('h2', '', STALL.title), face, el('div', 'purse', `${UPGRADES.stone}: ${S.stone}`), list, G.ui.button(MENU.back, close, 'quiet'));
  },
};
