// The Sumps, the tunnels under the inn. The map is drawn up by plan() in mine.js, so it changes like the other mines. Here it is an old cellar cut into dark rock,
// with casks, tubs and pumps, and with water that rises and falls in most of its rooms (tide.js). Every room keeps a dry rim and a few high stones.
import * as THREE from 'three';
import { Area } from './area.js';
import { vein } from './cartway.js';
import { ball, cone, cyl, glow } from './geo.js';
import { keep as clear, plan } from './mine.js';
import { Dress } from './nooks.js';
import { Pool, wheel } from './tide.js';
import { hash, rnd } from './tex.js';
const lerp = (a, b, k) => a + (b - a) * k, soft = (k) => k * k * (3 - 2 * k), len = Math.hypot;
const noise = (x, z, s, k) => { const X = x / s, Z = z / s, i = Math.floor(X), j = Math.floor(Z), u = soft(X - i), v = soft(Z - j); return lerp(lerp(hash(i, j, k), hash(i + 1, j, k), u), lerp(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v); };
const DAMP = [.82, .98, 1], WARM = [1.15, .95, .8];

export function sumps(state) {
  const S = state.mere, P = plan(S.seed || 1), by = Object.fromEntries(P.rooms.map(r => [r.id, r])), R = rnd(P.seed + 131), W = Math.max(...P.rooms.map(r => r.x + r.rx)) + 6, H = Math.max(...P.rooms.map(r => r.z + r.rz)) + 6, A = new Area(Math.ceil(W), Math.ceil(H) + 2, false), b = A.b; A.name = 'sumps'; A.wild = true; A.plan = P; A.tangleAt = [];
  for (const r of P.rooms) { if (r.id === 'boss') r.rz = 6.4; A.hollow(r.x, r.z, r.rx, r.rz); }
  // ---- tunnels, as in the other mines: gates and the cracked wall stand where one crosses the edge between two squares
  const lines = []; for (const l of P.links) { const { a, b: e } = l, side = a.r === e.r; l.side = side; l.x = side ? Math.round((8 + a.c * 13 + 8 + e.c * 13) / 2) : Math.round(8 + a.c * 13); l.z = side ? Math.round(10 + a.r * 12.5) : Math.round((20 + (a.r + e.r) * 12.5) / 2); const m = [l.x, l.z]; if (!l.gate) m[side ? 1 : 0] += Math.round((R() - .5) * 3); l.m = m; A.passage([a.x, a.z], m); A.passage(m, [e.x, e.z]); lines.push([a.x, a.z, ...m], [...m, e.x, e.z]); if (l.gate) for (let i = -2; i <= 1; i++) for (let j = -5; j <= 4; j++) A.set(l.x + (side ? i : j), l.z + (side ? j : i), j < -2 || j > 1 ? 1 : 0); }
  const off = (x, z) => { let d = 99; for (const [x0, z0, x1, z1] of lines) { const i = x1 - x0, j = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * i + (z - z0) * j) / (i * i + j * j || 1))); d = Math.min(d, len(x - x0 - i * t, z - z0 - j * t)); } return d; };
  const Q = by.start; A.start = { x: Q.x, z: Q.z + 1 }; A.out = { x: Q.x, z: Q.z + 4.4 }; A.fill(Math.round(Q.x) - 1, Math.round(Q.z) + 1, Math.round(Q.x) + 1, Math.round(Q.z) + 6, 0); A.round.push({ x: Q.x, z: Q.z + 6.3, r: 1 }); /* nobody walks past the way out */ lines.push([Q.x, Q.z, Q.x, Q.z + 5]);
  { const g = P.links.find(l => l.gate === 'big'); A.fill(g.x - 5, g.z + 2, g.x + 5, g.z + 5, 0); }
  // ---- doorways in the walls of the three arenas. The wall is cut straight there, so that a door fits
  const spots = {}; for (const [id, r, tops, sides] of [['west', by.west, [-2.6, 2.6], [0]], ['boss', by.boss, [-5, 0, 5], [-1]]]) {
    const gate = P.links.find(l => l.b === r), busy = (x, z) => len(gate.x - x, gate.z - z) < 4.4 && (Math.abs(gate.x - x) < 3 || Math.abs(gate.z - z) < 3); spots[id] = [];
    for (const u of tops) { const x = Math.round(r.x + u); let z = Math.round(r.z); while (z > r.z - r.rz - 2 && ![-2, -1, 0, 1].every(i => A.solid(x + i, z - 1))) z--; if (busy(x, z)) continue; A.fill(x - 2, z, x + 2, Math.round(r.z), 0); A.fill(x - 2, z - 2, x + 2, z, 1); spots[id].push({ x, z, dx: 0, dz: 1 }); }
    // only walls that face the camera get doors. With the gate in the back wall, there are two on the left
    for (const v of spots[id].length ? sides : [-2, 2]) { const z = Math.round(r.z) + v; let x = Math.round(r.x); while (r.x - x < r.rx + 2 && ![-2, -1, 0, 1].every(i => A.solid(x - 1, z + i))) x--; if (busy(x, z)) continue; A.fill(x, z - 2, Math.round(r.x), z + 2, 0); A.fill(x - 2, z - 2, x, z + 2, 1); spots[id].push({ x, z, dx: 1, dz: 0 }); }
  }
  const D = new Dress(A, 'sumps', P.seed, P.rooms, (x, z) => Math.min(off(x, z), ...Object.values(spots).flat().map(d => len(d.x - x, d.z - z) - .9)), [...clear(P)]);
  A.rock({ tall: 2.3, wall: 'stone', flat: Object.values(spots).flat().map(({ x, z, dx }) => (dx ? [x, z - 2, x, z + 2] : [x - 2, z, x + 2, z])).concat(D.flat) });
  // the floor: old flagstones, darker towards the walls, green where it stays wet
  { const wall = (x, z) => { let n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (A.solid(x + i * .75, z + j * .75)) n++; return n / 9; }, memo = new Map(), shade = (x, z) => { const k = x * 1000 + z; if (!memo.has(k)) memo.set(k, (.74 + noise(x, z, 3.1, 4) * .3 + noise(x, z, 1.3, 5) * .14) * (1 - .5 * wall(x, z))); return memo.get(k); };
    for (let z = 0; z < A.h; z += .5) for (let x = 0; x < A.w; x += .5) { if (A.solid(x + .25, z + .25)) continue; A.ground[Math.round(z * 2) * A.w * 2 + Math.round(x * 2)] = 'stone'; const c = [[x, z + .5], [x + .5, z + .5], [x + .5, z], [x, z]]; b.quad('worn', ...c.map(([a, e]) => [a, 0, e]), c.map(([a, e]) => [a / 2, e / 2]), c.map(([a, e]) => shade(a, e)), [.86, .98, 1]); } }
  A.patches('moss', (x, z) => noise(x, z, 2.6, 8) * .9 + noise(x, z, .8, 9) * .3 + (Math.min(off(x, z), 3) - 1.4) * .12 - .12, { tint: [.55, .9, .9], sound: 'moss' });
  A.wayOut('#7fb8d8');
  // ---- gates: heavy cellar doors that sink into the floor
  const slab = (cells, build) => { for (const [x, z] of cells) A.set(x, z, 1); const G = new Area(1, 1); build(G.b); G.finish(); A.group.add(G.group); return { g: G.group, open(now) { for (const [x, z] of cells) A.set(x, z, 0); if (now) G.group.visible = false; }, shut() { for (const [x, z] of cells) A.set(x, z, 1); G.group.visible = true; } }; };
  const cells = (l) => [-2, -1, 0, 1].map(j => l.side ? [l.x, l.z + j] : [l.x + j, l.z]); A.gates = {}; A.arenas = {};
  for (const l of P.links) if (l.gate) {
    const s = l.side, cx = l.x + (s ? .5 : 0), cz = l.z + (s ? 0 : .5), at = (u, v = 0) => [s ? cx + v : cx + u, s ? cz + u : cz + v], box = (q, m, u, y, v, w, h, d, o) => q.box(m, at(u, v)[0], y, at(u, v)[1], s ? d : w, h, s ? w : d, o), big = l.gate === 'big'; A.posts(cx, cz, s);
    if (l.gate === 'crack') {
      A.crack = slab(cells(l), (q) => q.whole(() => { for (let i = 0; i < 12; i++) { const [x, z] = at(-1.6 + (i % 4) * 1.05); q.shape('stone', ball(.58, 0), x, .4 + Math.floor(i / 4) * .62, z, { wob: .2, turn: i * 2, low: .45, tint: DAMP }); } })); A.crack.side = s; A.crackAt = { x: cx, z: cz };
      const m = glow('#ffb04a', 1.5); for (const [u, y, h, r] of [[-1.1, .5, .5, .4], [-1.2, .95, .5, -.5], [-1, 1.4, .4, .3], [.35, .3, .5, -.45], [.45, .7, .5, .4], [.3, 1.15, .55, -.35]]) for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.06, h, .06), m), [x, z] = at(u, k * .6); e.position.set(x, y + h / 2, z); e.rotation[s ? 'x' : 'z'] = r; A.crack.g.add(e); }
      A.crack.l = [-1, 1].map(k => { const [x, z] = at(0, k * 1.1); return A.light({ x, y: 1, z, color: '#ffb45e', power: 2.2, range: 3.6 }); }); if (S.memories.includes('note')) { A.crack.open(true); A.crack.gone = true; for (const l of A.crack.l) l.power = 0; } continue;
    }
    const h = big ? 2.3 : 1.9, g = slab(cells(l), (q) => q.whole(() => { for (let i = 0; i < 8; i++) box(q, 'plank', -1.72 + i * .49, 0, 0, .46, h - (i % 2) * .05, .26, { tint: i % 2 ? [1.05, .85, .75] : [.95, .78, .7] }); for (const y of [.35, h - .5]) box(q, 'iron', 0, y, 0, 3.9, .16, .34); box(q, 'brass', 0, .95, 0, .5, .5, .42); if (big) for (const u of [-1.2, 1.2]) box(q, 'brass', u, 1, 0, .28, .28, .4); }));
    b.whole(() => { for (const u of [-2.2, 2.2]) { const [x, z] = at(u); b.box('stone', x, 0, z, .7, big ? 2.9 : 2.4, .7, { tint: DAMP }); } box(b, 'beam', 0, big ? 2.6 : 2.15, 0, 4.8, .34, .6); });
    A.gates[l.gate] = Object.assign(g, { x: cx, z: cz, side: s }); if (l.gate !== 'hall') { const e = l.b; A.arenas[{ big: 'innkeeper', west: 'latch', east: 'puddle' }[l.gate]] = { x: e.x, z: e.z, r: e.rx, rz: e.rz, gate: g }; }
  }
  // ---- the doors in the arenas. hot(k): how bright the light behind one is, 0 to 1
  const door = ({ x, z, dx, dz }) => {
    const s = dx !== 0, at = (u, v) => (s ? [x + dx * v, z + u] : [x + u, z + v]), box = (m, u, y, v, w, h, d, o) => b.box(m, ...((p) => [p[0], y, p[1]])(at(u, v)), s ? d : w, h, s ? w : d, o); b.whole(() => { box('beam', -.85, 0, .02, .24, 2, .3); box('beam', .85, 0, .02, .24, 2, .3); box('beam', 0, 1.9, .02, 2.1, .26, .34); box('plank', 0, 0, .02, 1.46, 1.9, .16, { tint: [1.2, .75, .62] }); for (const y of [.35, 1.35]) box('iron', 0, y, .08, 1.46, .13, .12); box('brass', .45, .85, .12, .16, .2, .12); });
    const m = glow('#ffcf7a', 2.2), g = new THREE.Group(); for (const [u, y, w, h] of [[-.7, .95, .09, 1.9], [.7, .95, .09, 1.9], [0, 1.85, 1.4, .09], [0, .05, 1.4, .09], [.45, .72, .1, .16]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(s ? .08 : w, h, s ? w : .08), m); o.position.set(...((p) => [p[0], y, p[1]])(at(u, .15))); g.add(o); } g.visible = false; A.group.add(g); const [lx, lz] = at(0, 1), l = A.light({ x: lx, y: 1.2, z: lz, color: '#ffc46a', power: 0, range: 5 }), [fx, fz] = at(0, .85);
    return { x: fx, z: fz, dx, dz, hot(k) { g.visible = k > .02; l.power = 11 * k; } };
  };
  A.arenas.latch.doors = spots.west.map(door); A.arenas.innkeeper.doors = spots.boss.map(door);
  D.fill();
  // ---- places for things: near the wall of a room, off its paths
  const dry = {}, keep = (id, p, r = .95) => { (dry[id] ||= []).push({ x: p.x, z: p.z, r }); return p; };
  const spot = (r, edge, gap) => A.spot(R, r, { edge, gap, off });
  A.lamps = [['hall', by.hall], ['west', by.west2], ['east', by.east2]].map(([id, r]) => { const p = keep(r.id, spot(r, .5)), l = A.lampPost(p.x, p.z, { on: S.tunnels.includes(id), power: 7, range: 8 }); l.id = id; l.room = r.id; if (l.on) A.gates[id].open(true); return l; });
  const G = A.gates.big; A.bowls = [-3.2, 3.2].map(u => { const x = G.x + u, z = G.z + 2; b.whole(() => { b.shape('stone', cyl(.34, .5, .7, 8), x, 0, z, { tint: DAMP }); b.shape('brass', cyl(.55, .3, .3, 8), x, .7, z); }); A.set(x, z, 0); return { x, z, y: 1.15 }; }); for (const p of A.bowls) A.round.push({ ...p, r: .5 }); if (S.big) G.open(true);
  // ---- what is hidden: a trunk, a cap on a hook, and a note behind the cracked wall
  A.memories = [{ id: 'trunk', x: by.tin.x, z: by.tin.z }, { id: 'cap', ...keep('east1', spot(by.east1, .5)) }, { id: 'note', x: by.drawing.x - .8, z: by.drawing.z + .4 }]; A.laid.push(...A.memories.map(m => ({ x: m.x, z: m.z, r: .6 })));
  { const m = A.memories; b.whole(() => { b.box('plank', m[0].x, 0, m[0].z - .6, 1.3, .62, .7, { tint: [.8, 1, 1.1] }); for (const u of [-.45, .45]) b.box('brass', m[0].x + u, 0, m[0].z - .6, .1, .65, .74); b.box('plaster', m[0].x + .1, .3, m[0].z - .22, .26, .2, .04, { tint: [1.3, 1.25, 1.1] }); b.box('beam', m[1].x, 0, m[1].z - .3, .1, 1.5, .1); b.shape('plank', cyl(.24, .27, .24, 10), m[1].x, 1.45, m[1].z - .3, { tint: [.8, .5, .95] }); b.shape('brass', cyl(.28, .28, .06, 10), m[1].x, 1.45, m[1].z - .3); b.box('plaster', m[2].x, .02, m[2].z, .5, .05, .36, { turn: .4, tint: [1.4, 1.4, 1.35] }); }); A.round.push({ x: m[0].x, z: m[0].z - .7, r: .6 }); }
  A.nodes = ['tin', 'drawing', 'west1', 'east0', 'cross'].map((id, i) => { const p = keep(id, spot(by[id], .72), .7); A.round.push({ ...p, r: .45 }); return { id: 'u' + i, ...p, n: id === 'drawing' ? 5 : 2, g: vein(A.group, p), l: A.light({ x: p.x + .3, y: 1, z: p.z + .4, color: '#ffb04a', power: 4.5, range: 4.6 }) }; });
  { const n = by.beam, l = P.links.find(l => l.b === n); A.tangleAt.push({ id: 'sumps', x: l.m[0], z: l.m[1], r: 2.1, prize: { x: n.x, z: n.z }, n: 10 }); } // a dead end behind black roots
  // ---- the water. Its rooms are the hall and the six rooms of the wings, each with a wheel. In Puddle's room and in the great hall it does what they want
  for (const id of ['hall', 'west0', 'west1', 'west2', 'east0', 'east1', 'east2']) {
    const r = by[id], w = keep(id, spot(r, .66), .8), stones = [...(dry[id] || [])]; for (let i = 0; i < 24 && stones.length < (dry[id].length) + 2; i++) { const a = R() * 6.283, d = .1 + R() * .4, q = { x: r.x + Math.cos(a) * r.rx * d, z: r.z + Math.sin(a) * r.rz * d, r: .85 + R() * .2 }; if (stones.every(s => len(s.x - q.x, s.z - q.z) > s.r + q.r + .9)) stones.push(q); }
    const pool = new Pool(A, { id, x: r.x, z: r.z, rx: r.rx * .84, rz: r.rz * .84, stones, level: 0, seed: 2 + R() * 9 }); wheel(A, pool, w.x, w.z);
  }
  { const r = by.east, stones = [[-2.3, -.9], [2, -1.3], [.1, 1.7]].map(([u, v]) => ({ x: r.x + u, z: r.z + v, r: 1.3 })); A.arenas.puddle.pool = new Pool(A, { id: 'puddle', x: r.x, z: r.z, rx: r.rx * .96, rz: r.rz * .96, stones, moves: false, seed: 5 }); A.arenas.puddle.stones = stones; }
  { const r = by.boss, stones = [[-4.6, .4], [0, 1.6], [4.6, .4]].map(([u, v]) => ({ x: r.x + u, z: r.z + v, r: 1.45, m: 'plank', tint: [1.25, 1, .8] })); A.arenas.innkeeper.pool = new Pool(A, { id: 'innkeeper', x: r.x, z: r.z, rx: r.rx * .96, rz: r.rz * .98, stones, moves: false, seed: 6 }); b.whole(() => { for (const s of stones) { b.shape('beam', cyl(s.r + .06, s.r + .1, .07, 11), s.x, 0, s.z, { tint: [1.1, .9, .8] }); } }); // round table tops, set into the floor
    const B = A.book = { x: r.x + 2.5, z: r.z - r.rz + 1.7 }; while (A.solid(B.x, B.z - .6)) B.z += .3; b.whole(() => { b.box('beam', B.x, 0, B.z, .3, .95, .3); b.box('plank', B.x, .95, B.z, .9, .09, .62, { tint: [1.2, .9, .75] }); b.box('plaster', B.x - .19, 1.04, B.z, .36, .07, .46, { tint: [1.35, 1.3, 1.15] }); b.box('plaster', B.x + .19, 1.04, B.z, .36, .07, .46, { tint: [1.3, 1.22, 1.05] }); b.box('brass', B.x, 1.04, B.z, .05, .09, .48); }); A.round.push({ ...B, r: .45 }); }
  // ---- barrels, crates, shelves of bottles
  const free = (x, z, r) => !A.solid(x, z) && A.bare(x, z, r) && off(x, z) > 1.5 + r && !A.round.some(c => len(c.x - x, c.z - z) < c.r + r + .85) && ![...A.memories, ...Object.values(dry).flat(), ...A.arenas.latch.doors, ...A.arenas.innkeeper.doors, ...A.tangleAt].some(m => len(m.x - x, m.z - z) < 1.5 + r);
  const shelf = (x, z) => { b.whole(() => { for (const u of [-1, 1]) b.box('beam', x + u, 0, z, .12, 1.9, .42); for (const y of [.35, .95, 1.55]) { b.box('plank', x, y, z, 2, .08, .42, { tint: [1.05, .9, .8] }); for (let i = 0; i < 6; i++) { const k = hash(i, y * 9, x); if (k < .3) continue; const u = x - .8 + i * .32; b.shape('teal', cyl(.08, .1, .3, 6), u, y + .08, z + .05, { tint: [[1.2, 1.3, 1], [1.6, 1, .6], [.9, 1.3, 1.5]][Math.floor(k * 10) % 3] }); b.shape('teal', cyl(.035, .05, .14, 5), u, y + .38, z + .05, { tint: [1.2, 1.2, 1] }); } } }); A.round.push({ x: x - .6, z, r: .45 }, { x: x + .6, z, r: .45 }, { x, z, r: .4 }); };
  for (const r of P.rooms) { if (r.id !== 'start' && r.look !== 'kitchen') continue; for (const u of [-1.6, 1.4]) { const x = r.x + u; let z = r.z; while (!A.solid(x, z - .3) && z > r.z - r.rz - 2) z -= .1; if (R() < .75 && !A.solid(x - 1, z) && !A.solid(x + 1, z) && free(x, z + .05, .8)) shelf(x, z + .05); } }
  for (const r of P.rooms) if (r.kind !== 'arena' && r.id !== 'tin') for (let i = 0; i < 6; i++) { const p = spot(r, .8 + R() * .1); if (!free(p.x, p.z, .4) || D.bit(r, p.x, p.z, R)) continue; if (R() < .6) { A.barrel(p.x, p.z); if (r.kind !== 'nook' && free(p.x + .7, p.z + .3, -.2)) A.barrel(p.x + .68, p.z + .25); } else A.crate(p.x, p.z, .6 + R() * .2, R()); }
  // pale crystals: cold light to see the way by. They don't count as lantern light
  D.crystals((r) => { const p = spot(r, .9, r.kind === 'arena' ? .1 : 1.6); return off(p.x, p.z) < 1.3 && r.kind !== 'arena' ? null : p; }, (r) => r.id === 'boss' ? 5 : r.kind === 'arena' ? 3 : r.kind === 'nook' ? 1 : 2, '#7fd4d8', { ok: (p) => ![...A.arenas.latch.doors, ...A.arenas.innkeeper.doors].some(d => len(d.x - p.x, d.z - p.z) < 1.9) });
  for (let i = 0; i < 420; i++) { const x = 2 + R() * (A.w - 4), z = 2 + R() * (A.h - 4), kind = R(), size = R(); if (!free(x, z, .4)) continue; let wall = 9; for (let a = 0; a < 8; a++) for (let d = .4; d < 2; d += .4) if (A.solid(x + Math.cos(a * .785) * d, z + Math.sin(a * .785) * d)) wall = Math.min(wall, d); if (wall > 1) continue; const s = .4 + size * .7; if (kind < .4) { b.whole(() => b.shape('stone', cone(.18 + s * .16, s, 6), x, 0, z, { wob: .1, turn: x, low: .5, tint: DAMP })); A.round.push({ x, z, r: .22 + s * .1 }); } else { const r = .2 + size * .25; b.whole(() => b.shape('stone', ball(r, 1), x, r * .4, z, { wob: r * .5, turn: x, scale: [1, .75, 1], low: .5, tint: DAMP })); (r > .3 ? A.round : A.laid).push({ x, z, r: r * .85 }); } }
  // who waits where. u: an Undertow, o: an Oarlock, c: a Clanger, b: a Smudge, s: a stray, m: a moth
  const MIX = { hall: ['bbbb', 'ubb'], cross: ['ob', 'cs', 'mm'], 0: ['ubb', 'uss', 'obb'], 1: ['uu', 'cbb', 'om', 'ubs'], 2: ['uob', 'cus', 'oo'] };
  A.rooms = P.rooms.filter(r => ['room', 'hall', 'cross'].includes(r.kind)).map(r => ({ id: r.id, x: r.x, z: r.z, r: Math.min(r.rx, r.rz), mix: MIX[r.id] || MIX[r.id.slice(-1)] }));
  return A.finish();
}
