// Walls that move while the hero is inside: the rules (Walls), used by the Echo Stair (echoing.js), and a small test room for them. The room is for dev mode only (?dev=walls).
// Six chambers and the doorways between them. Two doorways are always shut, and every few seconds one closes and another opens.
//   - Every chamber can be reached at every moment: the new way opens before the old one shuts, and only if both together leave no chamber cut off.
//   - A wall never closes on anybody. It waits, and gives up if they stay.
//   - Light holds a wall still: the planted lantern near it, or a lit lamp in a chamber next to it.
import * as THREE from 'three';
import { Area } from './area.js';
import { vein } from './cartway.js';
import { ball } from './geo.js';
import { GOALS, SECRET, TALK } from './words.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], DUST = ['#8a8598', '#5b5768', '#b0aabb'];
// every: seconds between two moves. warn: seconds of rumbling first. speed: how fast a wall slides. patience: how long it waits for somebody in the way. reach: how close the planted light has to be, on top of its own circle
// vault: a side door that shuts when he comes near (shy), and opens again when he is away (calm)
export const MOVE = { every: 6, warn: 3, speed: 5, patience: 2, reach: .3, vault: { shy: 4.4, calm: 5.6, warn: .8 } };
const COLS = 3, ROWS = 2, X = (c) => 10 + c * 14, Z = (r) => 8 + r * 12.5; export const DEEP = -2.5;

// the wall that fills a doorway, and the posts that show where one is, open or shut
export function frame(A, d) {
  const q = new Area(1, 1), B = q.b, box = (m, u, y, w, h, t, tint) => B.box(m, d.x + (d.side ? 0 : u), y, d.z + (d.side ? u : 0), d.side ? t : w, h, d.side ? w : t, { tint });
  B.whole(() => { box('cobble', 0, 0, 4, 2, .8, [1.15, 1.1, 1.2]); box('stone', 0, 2, 4.1, .18, .95, [1.3, 1.25, 1.3]); box('stone', 0, .5, 4.02, .14, .9, [1.3, 1.25, 1.3]); }); q.finish(); d.g = q.group; A.group.add(d.g);
  A.b.whole(() => { for (const u of [-2.3, 2.3]) A.b.box('stone', d.x + (d.side ? 0 : u), 0, d.z + (d.side ? u : 0), .7, 2.5, .7, { tint: [1.35, 1.3, 1.35] }); }); // posts that show where a doorway is, open or shut
}

export function stair() {
  const A = new Area(50, 34, false), b = A.b, rooms = []; A.name = 'walls'; A.wild = true;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const o = { id: `${c}${r}`, x: X(c), z: Z(r), rx: 5.2, rz: 4.5 }; rooms.push(o); A.hollow(o.x, o.z, o.rx, o.rz); }
  const at = (c, r) => rooms[r * COLS + c], links = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (c + 1 < COLS) links.push([at(c, r), at(c + 1, r)]); if (r + 1 < ROWS) links.push([at(c, r), at(c, r + 1)]); }
  const S = at(1, 1), E = at(2, 1), nook = { id: 'vault', x: E.x + 8.7, z: E.z }; A.hollow(nook.x, nook.z, 2.6, 2.6); links.push([E, nook]);
  A.passage([S.x, S.z], [S.x, S.z + 6]); A.start = { x: S.x, z: S.z + 2 }; A.out = { x: S.x, z: S.z + 5.6 }; A.round.push({ x: S.x, z: S.z + 7.4, r: 1 });
  // a doorway is four cells wide and one deep, with rock on both sides of it
  const doors = links.map(([a, e]) => {
    const side = a.z === e.z, x = Math.round(e === nook ? E.x + 5.5 : (a.x + e.x) / 2), z = Math.round((a.z + e.z) / 2); A.passage([a.x, a.z], [e.x, e.z], 1.6);
    for (let i = -1; i <= 1; i++) for (let j = -5; j <= 4; j++) A.set(x + (side ? i : j), z + (side ? j : i), j < -2 || j > 1 ? 1 : 0);
    return { a, b: e, side, x: x + (side ? .5 : 0), z: z + (side ? 0 : .5), cells: [-2, -1, 0, 1].map(j => (side ? [x, z + j] : [x + j, z])), y: DEEP, vault: e === nook };
  });
  A.rock({ tall: 2.2, wall: 'rock', smooth: true }); A.floor((x, z) => (A.solid(x, z) ? null : 'stone'));
  for (const d of doors) frame(A, d);
  A.doors = doors; A.vault = nook; A.chambers = rooms;
  // which doorways are shut to begin with: the ones that would lead straight to the lamps
  A.wall = (o, shut) => { o.shut = shut; for (const [x, z] of o.cells) A.set(x, z, shut ? 1 : 0); };
  for (const d of doors) if (d.a === at(0, 1) && d.b === at(1, 1) || d.a === at(2, 0) && d.b === at(2, 1)) { A.wall(d, true); d.y = 0; } else d.shut = false;
  A.lamps = [at(0, 0), at(2, 0)].map(r => { const l = A.lampPost(r.x - 1.8, r.z - 2.2, { power: 9, range: 9 }); l.room = r; return l; });
  for (const r of rooms) { const u = (r.x * 7 + r.z) % 3 - 1; b.whole(() => { for (const [i, j, k] of [[-3.3, -2, .5], [-3, -2.6, .34], [3.2 + u * .2, -2.2, .42]]) b.shape('rock', ball(k, 1), r.x + i, k * .4, r.z + j, { wob: k * .4, low: .5, turn: i }); }); A.round.push({ x: r.x - 3.2, z: r.z - 2.2, r: .6 }, { x: r.x + 3.2 + u * .2, z: r.z - 2.2, r: .42 }); A.light({ x: r.x + 1, y: 2.6, z: r.z + 1, color: '#8a9ae0', power: 5, range: 8, flicker: .02 }); }
  A.nodes = [{ id: 'stair', x: nook.x + .6, z: nook.z - .6, n: 6, g: vein(A.group, { x: nook.x + .6, z: nook.z - .6 }), l: A.light({ x: nook.x + .9, y: 1, z: nook.z - .2, color: '#ffb04a', power: 4.5, range: 4.6 }) }];
  A.rooms = [[at(0, 0), 'ssm'], [at(2, 0), 'smm'], [at(1, 0), 'ss'], [at(0, 1), 'ss'], [E, 'sm']].map(([r, m]) => ({ id: 'stair' + r.id, x: r.x, z: r.z, r: 3, mix: [m] }));
  return A.finish();
}

// can every chamber be reached through these doorways?
export function whole(A, open) { const seen = new Set([A.chambers[0]]); for (let more = true; more;) { more = false; for (const d of open) if (seen.has(d.a) !== seen.has(d.b)) { seen.add(d.a).add(d.b); more = true; } } return A.chambers.every(r => seen.has(r)); }

// what the walls do. The mine uses this too (echoing.js)
export const Walls = {
  once(n) { const G = this.G; if (G.shown.has(n) || G.busy || G.fighting) return; G.shown.add(n); G.say(TALK[n]); },
  // ---- what a wall has to respect
  held(d) { const G = this.G, L = G.lantern; return !!L && len(L.x - d.x, L.z - d.z) < L.r + MOVE.reach || G.area.lamps.some(l => l.on && (l.room === d.a || l.room === d.b)); },
  filled(d) { const G = this.G; return [G.hero, ...G.foes.filter(f => !f.gone)].some(o => Math.abs(d.side ? o.x - d.x : o.z - d.z) < .62 + o.r && Math.abs(d.side ? o.z - d.z : o.x - d.x) < 2.2 + o.r); },
  pick() {
    const A = this.G.area, h = this.G.hero, all = A.doors.filter(d => !d.vault), open = all.filter(d => !d.shut), shut = all.filter(d => d.shut), far = (d) => len(d.x - h.x, d.z - h.z), can = [];
    for (const c of open) { if (this.held(c)) continue; for (const o of shut) if (!this.held(o) && whole(A, open.filter(d => d !== c).concat(o))) can.push([c, o]); if (shut.length < 2 && whole(A, open.filter(d => d !== c))) can.push([c, null]); }
    return can.map(p => [p, Math.min(...p.filter(Boolean).map(far)) + Math.random() * 7]).sort((a, b) => a[1] - b[1])[0]?.[0]; // most often where he can see it
  },
  slide(d, to, dt) { const was = d.y; d.y += Math.sign(to - d.y) * Math.min(Math.abs(to - d.y), MOVE.speed * dt); return d.y === to && was !== to; },
  rumble(d, dt) { d.shake = .12; const G = this.G; if (Math.random() < dt * 34) { const u = (Math.random() - .5) * 4; G.sparks.add({ x: d.x + (d.side ? .5 : u), y: d.shut ? 1.9 : .1, z: d.z + (d.side ? u : .5), vy: d.shut ? -.4 : 1.4, life: .7, color: DUST[Math.floor(Math.random() * 3)], size: 3, bright: 1.1 }); } },
  hold(d) { const G = this.G; G.sound('wallHeld'); for (let i = 0; i < 24; i++) { const u = i / 23 * 4 - 2; G.sparks.add({ x: d.x + (d.side ? 0 : u), y: .2, z: d.z + (d.side ? u : 0), vy: 1.6 + Math.random(), life: .9, color: GOLD[i % 3], size: 3, bright: 1.9 }); } },
  roll(G, A, dt) {
    for (const d of A.doors) d.shake = 0; if (G.playing && !G.busy && !A.still) { this.shift(G, A, dt); this.shy(G, A, dt); }
    for (const d of A.doors) { d.g.position.y = d.y + (d.shake ? (d.shut ? 0 : .42) + Math.sin(G.t * 45 + d.x) * .04 : 0); d.g.visible = d.g.position.y > DEEP + .01 || !!d.shake; if (!d.shut && d.shake) d.g.position.y = -1.9 + Math.sin(G.t * 45) * .05; /* its top looks out of the floor */ }
  },
  shift(G, A, dt) {
    const M = this.move; if (!M) { if ((this.next -= dt) > 0) return; this.next = MOVE.every; const p = this.pick(); if (p) { this.move = { c: p[0], o: p[1], t: 0, st: 'warn' }; G.sound('rumble', { vol: len(p[0].x - G.hero.x, p[0].z - G.hero.z) < 14 ? .8 : .25 }); if (len(p[0].x - G.hero.x, p[0].z - G.hero.z) < 9) this.once('stairMoves'); } return; }
    const near = [M.c, M.o].some(d => d && len(d.x - G.hero.x, d.z - G.hero.z) < 9), end = () => { this.move = null; this.next = MOVE.every; }; M.t += dt;
    if (M.st === 'warn') { const stop = [M.c, M.o].find(d => d && this.held(d)); if (stop) { this.hold(stop); end(); this.once('stairHeld'); return; } for (const d of [M.c, M.o]) if (d) this.rumble(d, dt); if (near && (M.beat = (M.beat || 0) - dt) < 0) { M.beat = .5; G.view.shake(.05); } if (M.t > MOVE.warn) { M.st = M.o ? 'open' : 'wait'; M.t = 0; if (near) G.sound('wallMove'); } }
    else if (M.st === 'open') { if (this.slide(M.o, DEEP, dt)) { A.wall(M.o, false); M.st = 'wait'; M.t = 0; } }
    else if (M.st === 'wait') { this.rumble(M.c, dt); if (this.held(M.c)) { this.hold(M.c); end(); } else if (!this.filled(M.c)) { A.wall(M.c, true); M.st = 'shut'; } else if (M.t > MOVE.patience) end(); }
    else if (this.slide(M.c, 0, dt)) { if (near) { G.sound('bash', { pitch: .6, vol: .7 }); G.view.shake(.18); } end(); }
  },
  // the vault: its wall shuts when he comes close, unless light holds it. Once he is in, it stays open
  shy(G, A, dt) {
    const d = A.doors.find(d => d.vault); if (!d) return; const h = G.hero, V = MOVE.vault, far = len(d.x - h.x, d.z - h.z), inside = len(h.x - d.b.x, h.z - d.b.z) < len(d.x - d.b.x, d.z - d.b.z) - .2, L = G.lantern, lit = !!L && len(L.x - d.x, L.z - d.z) < L.r + MOVE.reach;
    if (d.shut) { if ((far > V.calm || lit || inside) && this.slide(d, DEEP, dt)) { A.wall(d, false); if (lit) this.hold(d); } else if (!(far > V.calm || lit || inside)) this.slide(d, 0, dt); d.t = 0; return; }
    if (far > V.shy || inside || lit || this.filled(d)) { d.t = 0; d.y = DEEP; return; } d.t = (d.t || 0) + dt; this.rumble(d, dt); if (d.t > V.warn) { A.wall(d, true); G.sound('wallMove', { pitch: 1.2 }); G.view.shake(.12); }
  },
};

export const moving = {
  ...Walls, step(G, A, dt) { this.roll(G, A, dt); },
  build: stair, apart: true, mood: { sky: '#8a96c8', ground: '#40384c', hemi: 1.9, moon: '#8090ff', moonI: 0, lantern: 9, lanternR: 10, back: [.004, .004, .009] },
  enter(G, A) { this.G = G; this.move = null; this.next = 3; G.fill(A); G.things.push({ ...A.out, r: 1.7, do: 'leave', tall: 1.6, use: () => G.travel('town') }); for (const l of A.lamps) G.things.push({ x: l.x, z: l.z, r: 1.6, do: 'lamp', tall: 2.4, use: (o) => this.kindle(l, o) }); },
  goal() { const n = this.G?.area.lamps?.filter(l => l.on).length || 0; return n > 1 ? null : GOALS.stair(n); },
  rest(G, A) { return { ...A.start, room: 'stair11' }; },
  async kindle(l, o) { const G = this.G; G.gone(o); l.set(true); G.sound('lampLit'); G.sparks.burst(l.x, 1.9, l.z, 26, GOLD, { speed: 2.6, up: 2.4, g: 2, life: 1 }); G.hero.heal(4); G.aims(); if (G.area.lamps.every(l => l.on)) { G.busy++; await G.wait(.6); await G.reveal(l, SECRET.name, ''); await G.say(TALK.stairDone); G.shards(l.x, l.z + 1, 8); G.busy--; } },
};
