// Penny Cut. plan() draws up a new set of tunnels from a number (the seed); cave() builds them.
// The bones never change: entrance, hall, crossroads, a west and an east wing, and the big gate with the arena behind it.
import * as THREE from 'three';
import { Area } from './area.js';
import { vein } from './cartway.js';
import { ball, cone, cyl, glow } from './geo.js';
import { drift, hash, rnd } from './tex.js';
const W = 13, D = 12.5, COLS = 7, ROWS = 4, MID = 3; // the map is a board of 7 x 4 squares with at most one room in each
const X = (c) => 8 + c * W, Z = (r) => 10 + r * D;

// -> { rooms: [{ id, c, r, x, z, rx, rz, kind }], links: [{ a, b, gate? }] }
export function plan(seed) {
  for (let s = seed; ; s++) { const p = draft(s); if (p) return p; }
}
function draft(seed) {
  const R = rnd(seed * 7919 + 13), rooms = [], links = [], taken = new Set(), key = (c, r) => c + ',' + r, pick = (l) => l[Math.floor(R() * l.length)];
  const room = (id, c, r, kind, rx, rz, stray = 1) => { const o = { id, c, r, kind, rx, rz, x: X(c) + (R() - .5) * 1.6 * stray, z: Z(r) + (R() - .5) * 1.4 * stray }; taken.add(key(c, r)); rooms.push(o); return o; }, link = (a, b, gate) => { links.push({ a, b, gate }); };
  const size = () => [4 + R() * 1.3, 3.8 + R() * 1.1], start = room('start', MID, 3, 'start', 4.2, 3.7, 0), hall = room('hall', MID, 2, 'hall', 5, 4.3, 0), cross = room('cross', MID, 1, 'cross', 5.2, 4.4, 0), boss = room('boss', MID, 0, 'arena', 9.4, 6, 0);
  taken.add(key(2, 0)).add(key(4, 0)); link(start, hall); link(hall, cross, 'hall'); link(cross, boss, 'big');
  const free = (c, r, side) => r > 0 && r < ROWS && (side < 0 ? c >= 0 && c < MID : c > MID && c < COLS) && !taken.has(key(c, r)), near = (o, side) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [o.c + i, o.r + j]).filter(([c, r]) => free(c, r, side));
  const walks = {}; for (const side of [-1, 1]) {
    const w = side < 0 ? 'west' : 'east', way = [room(w + 0, MID + side, 1, 'room', ...size())]; link(cross, way[0]);
    for (let i = 1; i < 3; i++) { const at = pick(near(way[i - 1], side)); if (!at) return null; way.push(room(w + i, ...at, 'room', ...size())); link(way[i - 1], way[i]); }
    const at = pick(near(way[2], side)); if (!at) return null; link(way[2], room(w, ...at, 'arena', 5.5, 4.8, .3), w); walks[side] = way;
  }
  // three dead ends with something in them. The third is behind a cracked wall
  const nook = (id, side, crack) => { const spots = walks[side].flatMap(o => near(o, side).map(at => [o, at])); if (!spots.length) return false; const [o, at] = pick(spots); link(o, room(id, ...at, 'nook', 3.3, 3), crack && 'crack'); return true; };
  if (!nook('tin', -1) || !nook('beam', 1)) return null; const side = R() < .5 ? -1 : 1; if (!nook('drawing', side, true) && !nook('drawing', -side, true)) return null;
  return { rooms, links, seed };
}

export function cave(state) {
  const P = plan(state.seed), A = new Area(X(COLS - 1) + 9, Math.ceil(Z(ROWS - 1)) + 9, false), b = A.b, by = Object.fromEntries(P.rooms.map(r => [r.id, r])), R = rnd(P.seed + 5); A.name = 'cave'; A.wild = true; A.plan = P;
  for (const r of P.rooms) A.hollow(r.x, r.z, r.rx, r.rz);
  // ---- tunnels. Each crosses the edge between two squares in the middle: that is where gates and cracked walls stand
  const lines = []; for (const l of P.links) { const { a, b: e } = l, side = a.r === e.r; l.side = side; l.x = side ? Math.round((X(a.c) + X(e.c)) / 2) : Math.round(X(a.c)); l.z = side ? Math.round(Z(a.r)) : Math.round((Z(a.r) + Z(e.r)) / 2); const m = [l.x, l.z]; if (!l.gate) m[side ? 1 : 0] += Math.round((R() - .5) * 3); l.m = m; A.passage([a.x, a.z], m); A.passage(m, [e.x, e.z]); lines.push([a.x, a.z, ...m], [...m, e.x, e.z]); if (l.gate) for (let i = -2; i <= 1; i++) for (let j = -5; j <= 4; j++) A.set(l.x + (side ? i : j), l.z + (side ? j : i), j < -2 || j > 1 ? 1 : 0); }
  const off = (x, z) => { let d = 99; for (const [x0, z0, x1, z1] of lines) { const i = x1 - x0, j = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * i + (z - z0) * j) / (i * i + j * j || 1))); d = Math.min(d, Math.hypot(x - x0 - i * t, z - z0 - j * t)); } return d; }; // how far from the middle of a tunnel
  const S = by.start; A.start = { x: S.x, z: S.z + 1 }; A.out = { x: S.x, z: S.z + 4.4 }; A.round.push({ x: S.x, z: S.z + 6.3, r: 1 }); /* the night outside: nobody walks past the way out */ A.fill(Math.round(S.x) - 1, Math.round(S.z) + 1, Math.round(S.x) + 1, Math.round(S.z) + 6, 0); lines.push([S.x, S.z, S.x, S.z + 5]);
  { const g = P.links.find(l => l.gate === 'big'); A.fill(g.x - 5, g.z + 2, g.x + 5, g.z + 5, 0); } A.rock({ tall: 2.2, smooth: true }); A.floor((x, z) => A.solid(x, z) ? null : 'stone');
  // earth on the bare rock: worn into the middle of the tunnels, drifted into some corners, in no regular shape
  A.patches('dirt', (x, z) => { const n = drift(x * .42, z * .42, P.seed) * .68 + drift(x * 1.3, z * 1.3, P.seed + 1) * .32; return .5 + (n - .6 + Math.max(0, .17 - off(x + (n - .5) * 2, z) * .13)) * 3.2; }, { tint: [.56, .6, .74], sound: 'dirt' });
  A.wayOut('#7f8fd0');
  // ---- lamps and the gates they open
  const slab = (cells, build) => { for (const [x, z] of cells) A.set(x, z, 1); const G = new Area(1, 1); build(G.b); G.finish(); A.group.add(G.group); return { g: G.group, open(now) { for (const [x, z] of cells) A.set(x, z, 0); if (now) G.group.visible = false; }, shut() { for (const [x, z] of cells) A.set(x, z, 1); G.group.visible = true; } }; };
  const cells = (l) => [-2, -1, 0, 1].map(j => l.side ? [l.x, l.z + j] : [l.x + j, l.z]); A.gates = {}; A.arenas = {};
  for (const l of P.links) if (l.gate) {
    const s = l.side, cx = l.x + (s ? .5 : 0), cz = l.z + (s ? 0 : .5), box = (q, m, u, y, v, w, h, d) => q.box(m, s ? cx + v : cx + u, y, s ? cz + u : cz + v, s ? d : w, h, s ? w : d), big = l.gate === 'big';
    if (l.gate === 'crack') { A.crack = slab(cells(l), (q) => q.whole(() => { for (let i = 0; i < 12; i++) { const u = -1.6 + (i % 4) * 1.05; q.shape('stone', ball(.58, 0), s ? cx : cx + u, .4 + Math.floor(i / 4) * .62, s ? cz + u : cz, { wob: .2, turn: i * 2, low: .45, tint: [1, 1, 1.15] }); } })); A.crack.side = s; A.crackAt = { x: cx, z: cz }; { const m = glow('#ffb04a', 1.5); for (const [u, y, h, r] of [[-1.1, .5, .5, .4], [-1.2, .95, .5, -.5], [-1, 1.4, .4, .3], [.35, .3, .5, -.45], [.45, .7, .5, .4], [.3, 1.15, .55, -.35]]) for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.06, h, .06), m); e.position.set(s ? cx + k * .6 : cx + u, y + h / 2, s ? cz + u : cz + k * .6); e.rotation[s ? 'x' : 'z'] = r; A.crack.g.add(e); } } A.crack.l = [-1, 1].map(k => A.light({ x: cx + (s ? k * 1.1 : 0), y: 1, z: cz + (s ? 0 : k * 1.1), color: '#ffb45e', power: 2.2, range: 3.6 })); if (state.memories.includes('drawing')) { A.crack.open(true); A.crack.gone = true; for (const l of A.crack.l) l.power = 0; } continue; }
    const g = slab(cells(l), (q) => { box(q, 'stone', 0, 0, 0, 3.7, 2, .5); for (let i = 0; i < 5; i++) box(q, 'iron', -1.4 + i * .7, .1, .3, .12, 1.8, .1); box(q, 'brass', 0, .9, .32, .7, .5, .1); if (big) for (const u of [-1.1, 1.1]) box(q, 'brass', u, .5, .32, .3, 1.1, .1); });
    for (const u of [-2.1, 2.1]) box(b, 'stone', u, 0, .1, .6, big ? 3 : 2.6, .9); box(b, big ? 'brass' : 'stone', 0, big ? 2.7 : 2.3, .2, 4.7, .5, .7); A.gates[l.gate] = Object.assign(g, { x: cx, z: cz, side: s });
    if (l.gate !== 'hall') { const e = l.b; A.arenas[big ? 'boss' : l.gate] = { x: e.x, z: e.z, r: e.rx, rz: e.rz, gate: g }; }
  }
  // a free spot in a room: away from the tunnels, near the wall (edge 1) or further in
  const spot = (r, edge = .72, gap = 1.7) => { let best = null, score = -1; for (let i = 0; i < 40; i++) { const a = R() * 6.283, x = r.x + Math.cos(a) * r.rx * edge, z = r.z + Math.sin(a) * r.rz * edge; if (A.solid(x, z) || A.solid(x + .5, z) || A.solid(x - .5, z) || A.solid(x, z + .5) || A.solid(x, z - .5) || A.round.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .8)) continue; const d = Math.min(gap, off(x, z)) + (r.kind === 'arena' ? 0 : -(x - r.x + z - r.z) * .06); if (d > score) { score = d; best = { x, z }; } } return best || { x: r.x - 1, z: r.z - 1 }; };
  A.lamps = [['hall', by.hall], ['west', by.west2], ['east', by.east2]].map(([id, r]) => { const p = spot(r, .5), l = A.lampPost(p.x, p.z, { on: state.lamps.includes(id), power: 7, range: 8 }); l.id = id; l.room = r.id; if (l.on) A.gates[id].open(true); return l; });
  const G = A.gates.big; A.bowls = [-3.2, 3.2].map(u => { const x = G.x + u, z = G.z + 2; b.whole(() => { b.shape('stone', cyl(.34, .5, .7, 8), x, 0, z); b.shape('brass', cyl(.55, .3, .3, 8), x, .7, z); }); A.set(x, z, 0); return { x, z, y: 1.15 }; }); for (const p of A.bowls) A.round.push({ ...p, r: .5 }); if (state.gate) G.open(true);
  // ---- rails down the middle of the mine, props that hold the roof, carts and boxes
  // they follow the tunnels from room to room, and are broken off where the diggers stopped
  const way = (from, to) => { const seen = new Set([from]), todo = [[from, [[from.x, from.z]]]]; for (const [r, p] of todo) { if (r === to) return p; for (const l of P.links) { const o = l.a === r ? l.b : l.b === r ? l.a : null; if (o && !seen.has(o)) { seen.add(o); todo.push([o, [...p, l.m, [o.x, o.z]]]); } } } return []; };
  const rails = (p) => {
    for (let n = 0; n < 3; n++) p = p.flatMap((a, i) => (i && i < p.length - 1 ? [.25, -.25].map(k => { const o = p[k > 0 ? i - 1 : i + 1]; return [a[0] + (o[0] - a[0]) * .25, a[1] + (o[1] - a[1]) * .25]; }) : [a])); // round the corners
    const all = []; for (let i = 1, left = 0; i < p.length; i++) { const [x0, z0] = p[i - 1], [x1, z1] = p[i], l = Math.hypot(x1 - x0, z1 - z0) || 1; for (; left < l; left += .5) all.push([x0 + (x1 - x0) * left / l, z0 + (z1 - z0) * left / l, Math.atan2(z1 - z0, x1 - x0)]); left -= l; }
    all.forEach(([x, z, t], k) => { if (A.solid(x, z)) return; const c = Math.cos(t), s = Math.sin(t), last = k > all.length - 4; A.planks.push([x - .5, x + .5, z - .5, z + .5]); if (hash(x * 2, z * 2, 4) > .08) b.box('beam', x, 0, z, .2, .05, 1, { turn: -t + (hash(x * 2, z * 2, 1) - .5) * (last ? .7 : .12) }); if (!last) for (const o of [-.32, .32]) b.box('iron', x - s * o, .05, z + c * o, .54, .07, .07, { turn: -t }); });
  };
  { const p = way(S, by.cross); rails([[S.x, S.z + 5], ...p]); } rails(way(by.cross, R() < .5 ? by.west0 : by.east0));
  for (const l of P.links) if (!l.gate) { const s = l.side, [x, z] = [l.x, l.z]; if (off(x, z) > .5) continue; const w = [-1, 1].map(k => { let d = .8; while (d < 2.6 && !A.solid(x + (s ? 0 : k * d), z + (s ? k * d : 0))) d += .1; return k * (d - .15); }); b.whole(() => { for (const o of w) b.box('beam', x + (s ? 0 : o), 0, z + (s ? o : 0), .3, 2.1, .3, { tint: [1.15, 1.1, 1] }); const m = (w[0] + w[1]) / 2, L = w[1] - w[0] + .6; b.box('beam', x + (s ? 0 : m), 2.05, z + (s ? m : 0), s ? .32 : L, .3, s ? L : .32, { tint: [1.15, 1.1, 1] }); }); }
  const cart = (x, z, t) => { b.whole(() => { b.box('iron', x, .3, z, 1, .6, .8, { turn: t, tint: [1.2, 1.1, 1.05] }); b.box('beam', x, .24, z, 1.15, .12, .9, { turn: t }); b.box('top', x, .88, z, .84, .04, .64, { turn: t }); for (const [i, k] of [[-.3, .4], [.3, .4], [-.3, -.4], [.3, -.4]]) b.shape('iron', new THREE.CylinderGeometry(.17, .17, .08, 8).rotateX(Math.PI / 2), x + i * Math.cos(t) + k * Math.sin(t), .17, z - i * Math.sin(t) + k * Math.cos(t), { turn: t }); }); A.round.push({ x, z, r: .6 }); };
  // ---- what is hidden: found things, and the big heart
  const at = (id) => ({ x: by[id].x, z: by[id].z }); A.memories = ['tin', 'beam', 'drawing'].map(id => ({ id, ...at(id) })); A.memories[2].x -= .9; A.memories[2].z += .5; A.heartAt = { x: by.drawing.x + .5, z: by.drawing.z + .1 }; // away from the walls, which would cut it off
  b.whole(() => { const t = at('tin'), m = at('beam'), d = A.memories[2]; b.box('iron', t.x, 0, t.z - .2, .4, .24, .26, { turn: .5, tint: [1.4, 1.4, 1.5] }); b.box('beam', m.x, 0, m.z - .6, 2.2, .3, .4, { turn: .25 }); b.box('beam', m.x + .8, 0, m.z - .5, .3, 1.4, .3, { turn: .25 }); b.box('plaster', d.x, .02, d.z - .2, .5, .04, .4, { turn: .3 }); });
  A.nodes = ['tin', 'beam', 'west1', 'east1', 'cross'].map((id, i) => { const p = spot(by[id], .72); A.round.push({ ...p, r: .45 }); return { id: 'm' + i, ...p, n: 2, g: vein(A.group, p), l: A.light({ x: p.x + .3, y: 1, z: p.z + .4, color: '#ffb04a', power: 4.5, range: 4.6 }) }; });
  // pale crystals: a little cold light, so the way can be seen. They don't count as lantern light
  const points = [], P0 = new THREE.Object3D(), crystals = ({ x, z }) => { for (let i = 0; i < 4; i++) { P0.position.set(x + Math.cos(i * 2) * .22, .2, z + Math.sin(i * 2) * .22); P0.rotation.set(Math.sin(i * 2) * .5, i, -Math.cos(i * 2) * .5); P0.scale.set(.09 + .05 * (i % 2), .4 + .22 * ((i * 7) % 3), .09 + .05 * (i % 2)); P0.updateMatrix(); points.push(P0.matrix.clone()); } A.light({ x, y: .9, z, color: '#7f9dff', power: 3, range: 6, flicker: .03 }); A.round.push({ x, z, r: .25 }); };
  for (const r of P.rooms) { const arena = r.kind === 'arena', n = arena ? (r.id === 'boss' ? 5 : 3) : r.kind === 'nook' ? 1 : 2; for (let i = 0; i < n; i++) crystals(spot(r, .88, arena ? .1 : 1.6)); if (arena || r.kind === 'nook') continue; if (R() < .35 && r.kind === 'room') { const p = spot(r, .55); if (off(p.x, p.z) > 1.8) cart(p.x, p.z, R() * 1.5); } for (let i = Math.floor(R() * 3); i >= 0; i--) { const p = spot(r, .82); const box = R() < .5; if (A.solid(p.x + .6, p.z + .6) || A.solid(p.x + .8, p.z) || A.solid(p.x, p.z + .8) /* not over the edge of the floor */ || off(p.x, p.z) < 1.5 || (r.id === 'cross' && p.z < r.z)) continue; box ? A.crate(p.x, p.z, .55 + R() * .2, R()) : A.barrel(p.x, p.z); } }
  for (let i = 0; i < 520; i++) { const x = 2 + R() * (A.w - 4), z = 2 + R() * (A.h - 4), kind = R(), size = R(); if (A.solid(x, z) || off(x, z) < 2 || A.round.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .8) || A.memories.some(m => Math.hypot(m.x - x, m.z - z) < 1.6) || Math.hypot(A.heartAt.x - x, A.heartAt.z - z) < 1) continue; let wall = 9; for (let a = 0; a < 8; a++) for (let d = .4; d < 2; d += .4) if (A.solid(x + Math.cos(a * .785) * d, z + Math.sin(a * .785) * d)) wall = Math.min(wall, d); if (wall > 1) continue; if (kind < .45) { const s = .5 + size * .8; b.whole(() => { b.shape('rock', cone(.2 + s * .16, s, 6), x, 0, z, { wob: .1, turn: x, low: .55 }); }); A.round.push({ x, z, r: .22 + s * .1 }); } else A.boulder(x, z, .2 + size * .3); }
  const all = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), glow('#a8c4ff', 1.05), points.length); points.forEach((m, i) => all.setMatrixAt(i, m)); A.group.add(all);
  A.rooms = P.rooms.filter(r => ['room', 'hall', 'cross'].includes(r.kind)).map(r => ({ id: r.id, x: r.x, z: r.z, r: Math.min(r.rx, r.rz) }));
  return A.finish();
}
