// The Flour Cellar: brick rooms under the mill. A store room at the foot of the stairs, the millstones, and a far room behind a floor that fell in.
import * as THREE from 'three';
import { Area } from './area.js';
import { vein } from './cartway.js';
import { prop } from './props.js';
import { sunstone } from './sunstones.js';
import { Build, ball, cone, cyl } from './geo.js';
import { hash, rnd } from './tex.js';
const W = 34, H = 28, TALL = 2.2, LOW = .7, DEEP = 4.2;
const PIT = { x0: 19, x1: 31, z0: 8, z1: 14 }, WAY = { x0: 22, x1: 25 }; // where the floor is gone, and the part of it that the bridge covers
const BRICK = [1.3, .98, .8], FLOUR = [1.25, 1.22, 1.2], SACK = [1.1, 1, .82];

export function cellar(state) {
  const A = new Area(W, H, false), b = A.b, R = rnd(31); A.name = 'cellar'; A.wild = true;
  // ---- the rooms: store, nook, millstones, far room, and the passages between them
  for (const r of [[5, 17, 15, 25], [5, 11, 10, 15], [6, 15, 8, 17], [15, 19, 19, 22], [19, 14, 31, 25], [19, 2, 31, 8], [PIT.x0, PIT.z0, PIT.x1, PIT.z1], [1, 22, 5, 25], [15, 3, 18, 7], [18, 4, 19, 6]]) A.fill(...r, 0);
  A.back = { x: 55.4, z: 16.4 }; /* where the stairs come out in Mill Row */ A.open = (x, z) => x > PIT.x0 && x < PIT.x1 && z > PIT.z0 - .5 && z < PIT.z1 + .5; /* a flare flies over the hole */ A.start = { x: 7.4, z: 23.4 }; A.out = { x: 4.5, z: 23.5 };
  // ---- brick walls. Tall behind a room, low in front of it, so they never hide the hero. Only the nook is walled in on every side
  const free = (x, z) => x >= 0 && z >= 0 && x < W && z < H && !A.solid(x, z), some = (x0, x1, z0, z1) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (free(x, z)) return true; return false; };
  const top = (x, z) => free(x, z) ? 0 : x > 3 && x < 11 && z > 14 && z < 17 ? TALL : some(x - 1, x, z - 1, z) ? LOW : some(x, x + 2, z, z + 2) ? TALL : LOW, bend = (x, z, k) => (hash(x, z, k) - .5) * .1, at = (x, y, z) => [x + bend(x, z, 1), y, z + bend(x, z, 2)];
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (free(x, z) || !some(x - 3, x + 3, z - 3, z + 3)) continue; const h = top(x, z), rim = some(x - 2, x + 2, z - 2, z + 2);
    b.quad(rim ? 'cobble' : 'top', at(x, h, z + 1), at(x + 1, h, z + 1), at(x + 1, h, z), at(x, h, z), [[x / 2, z / 2 + .5], [x / 2 + .5, z / 2 + .5], [x / 2 + .5, z / 2], [x / 2, z / 2]], rim ? [.62, .62, .62, .62] : undefined, rim ? BRICK : undefined);
    for (const [i, j, p, q] of [[0, 1, [x, z + 1], [x + 1, z + 1]], [0, -1, [x + 1, z], [x, z]], [1, 0, [x + 1, z + 1], [x + 1, z]], [-1, 0, [x, z], [x, z + 1]]]) {
      const l = top(x + i, z + j); if (l >= h) continue; const cuts = [l, .6, 1.5, h].filter((y, n) => y === l && !n || y > l && y <= h), lum = (y) => Math.min(1, .5 + y * .4) * (.92 + hash(x, z, 9) * .14), u = (c) => (c[0] + c[1]) / 2;
      for (let n = 0; n + 1 < cuts.length; n++) { const y0 = cuts[n], y1 = cuts[n + 1]; if (y1 > y0) b.quad('cobble', at(p[0], y0, p[1]), at(q[0], y0, q[1]), at(q[0], y1, q[1]), at(p[0], y1, p[1]), [[u(p) * (i ? -1 : 1), y0 / 2], [u(p) * (i ? -1 : 1) + .5, y0 / 2], [u(p) * (i ? -1 : 1) + .5, y1 / 2], [u(p) * (i ? -1 : 1), y1 / 2]], [lum(y0), lum(y0), lum(y1), lum(y1)], BRICK); }
    }
  }
  // blind arches along the walls that face the camera: what is left of the vault. turn 0 looks to +z, a quarter turn to +x
  const arch = (x, z, side, r = .95) => { const turn = side ? Math.PI / 2 : 0, P = (u, v) => side ? [x + v, z - u] : [x + u, z + v], ring = new THREE.TorusGeometry(r, .15, 4, 9, Math.PI), [gx, gz] = P(0, .07); b.shape('cobble', new THREE.CircleGeometry(r, 10, 0, Math.PI), gx, 1, gz, { turn, tint: [.5, .4, .38], low: 1 }); b.shape('cobble', new THREE.PlaneGeometry(r * 2, 1), gx, .5, gz, { turn, tint: [.5, .4, .38] }); b.shape('stone', ring, ...((q) => [q[0], 1, q[1]])(P(0, .1)), { turn, tint: [1.35, 1.25, 1.15] }); for (const s of [-r, r]) { const [px, pz] = P(s, .1); b.box('stone', px, 0, pz, .34, 1, .34, { tint: [1.35, 1.25, 1.15] }); } };
  arch(9.9, 17); arch(13.4, 17); arch(19, 16.4, true); arch(19, 24, true, .7); for (const x of [21.4, 25, 28.6]) arch(x, 2); arch(5, 19.4, true);
  // ---- the floor: flagstones with worn brick between them, and nothing at all where it fell in
  A.floor((x, z) => A.solid(x, z) || x < 4 || z > PIT.z0 && z < PIT.z1 && x > PIT.x0 && x < PIT.x1 ? null : hash(Math.floor(x / 1.5), Math.floor(z / 1.5), 6) < .2 ? 'cobble' : 'stone');
  A.fill(PIT.x0, PIT.z0, PIT.x1, PIT.z1); A.fill(1, 22, 4, 25);
  // the pit: walls that go down into the dark, rubble below, and broken flagstones round the edge
  { const { x0, x1, z0, z1 } = PIT, face = (p, q, turned) => { let y = 0; for (const [d, m, l0, l1] of [[.5, 'cobble', 1, .8], [1.6, 'rock', .75, .45], [DEEP, 'rock', .45, .1]]) { const u = (c) => (turned ? -c[1] : c[0]) / 2; b.quad(m, [p[0], -d, p[1]], [q[0], -d, q[1]], [q[0], -y, q[1]], [p[0], -y, p[1]], [[u(p), -d / 2], [u(q), -d / 2], [u(q), -y / 2], [u(p), -y / 2]], [l1, l1, l0, l0], m === 'cobble' ? BRICK : undefined); y = d; } };
    for (let x = x0; x < x1; x++) face([x, z0], [x + 1, z0]); for (let z = z0; z < z1; z++) face([x0, z + 1], [x0, z], true);
    b.quad('top', [x0, -DEEP, z1], [x1, -DEEP, z1], [x1, -DEEP, z0], [x0, -DEEP, z0], [[0, 0], [6, 0], [6, 3], [0, 3]]);
    b.whole(() => { for (let x = x0 + .25; x < x1; x += .5) for (const [z, s] of [[z0, 1], [z1, -1]]) if (hash(x * 2, z, 3) < .55 && !(x > WAY.x0 - .3 && x < WAY.x1 + .3)) b.box('stone', x, -.24, z + s * .2, .5, .23, .3 + hash(x * 2, z, 4) * .35, { tint: [.95, .95, .95] });
      for (let i = 0; i < 26; i++) { const x = x0 + .8 + R() * (x1 - x0 - 1.6), z = z0 + .7 + R() * 4; b.shape('stone', ball(.25 + R() * .4, 0), x, -DEEP + .1, z, { wob: .2, turn: i, tint: [.7, .7, .75] }); } for (const [x, z, t, l] of [[21, 9.4, .5, 2.6], [27, 9.2, -.4, 3], [29.4, 10.6, 1.1, 2.4]]) b.shape('beam', new THREE.BoxGeometry(l, .22, .22), x, -DEEP + 1, z, { turn: t, tilt: .3, tint: [.8, .8, .8] });
      for (const [x, z, l] of [[20.4, 13.6, 1.7], [30.2, 13.5, 1.5], [26.6, 13.6, 1.2]]) b.box('beam', x, -.42, z - .2, .2, .18, l); }); } // the ends of the beams that held the floor
  A.light({ x: 26, y: -1.6, z: 11, color: '#5f78d8', power: 8, range: 7, flicker: .03 });
  // ---- the stairs up to Mill Row, and the night at the top of them
  for (let i = 0; i < 6; i++) b.box('stone', 3.75 - i * .5, 0, 23.5, .5, .3 * (i + 1), 2.96, { tint: [1.15, 1.1, 1.1] }); b.box('stone', 1.04, 0, 23.5, .1, 3.3, 3); b.quad('top', [1.12, 1.8, 24.4], [1.12, 1.8, 22.6], [1.12, 3.1, 22.6], [1.12, 3.1, 24.4], [[0, 0], [1, 0], [1, 1], [0, 1]], [2.6, 2.6, 2, 2], [.8, .9, 1.6]);
  A.light({ x: 3.6, y: 2.6, z: 23.6, color: '#8fa4e8', power: 7, range: 7, flicker: .02 });
  // ---- thin beams that hold the roof over the ways through
  const WOOD = [1.15, 1.1, 1], timber = (x0, z0, x1, z1, h = 2.05) => b.whole(() => { for (const [x, z] of [[x0, z0], [x1, z1]]) b.box('beam', x, 0, z, .18, h, .18, { tint: WOOD }); b.box('beam', (x0 + x1) / 2, h, (z0 + z1) / 2, Math.abs(x1 - x0) + .4 * (x1 !== x0) || .2, .16, Math.abs(z1 - z0) + .4 * (z1 !== z0) || .2, { tint: WOOD }); });
  timber(15.4, 19.15, 15.4, 21.85); timber(18.7, 19.15, 18.7, 21.85); timber(6.12, 16.7, 7.88, 16.7, 1.8);
  // ---- what is kept down here
  const sack = (x, y, z, h = .52, turn = 0) => b.whole(() => { b.shape('plaster', ball(h * .8, 1), x, y + h * .5, z, { scale: [1, 1.05, .78], wob: .07, turn, tint: SACK, low: .6 }); b.shape('plaster', cone(.13, .2, 5), x, y + h * 1.12, z, { tint: [.85, .75, .6] }); }), pile = (x, z, turn = 0) => { const c = Math.cos(turn), s = Math.sin(turn); for (const [u, y, v] of [[-.42, 0, 0], [.42, 0, .05], [0, .5, -.05]]) sack(x + u * c + v * s, y, z - u * s + v * c, .52, turn + u); A.round.push({ x: x - .4 * c, z: z + .4 * s, r: .4 }, { x: x + .4 * c, z: z - .4 * s, r: .4 }); };
  pile(9.9, 17.75); pile(5.75, 19.4, Math.PI / 2); pile(13.7, 23.9, .4); pile(20, 16.3, 1.4); pile(29.9, 24.1, -.3); pile(24.9, 2.8); A.crate(14.2, 20.2 - 1.6, .7, .2); A.crate(10.4, 24.3, .75, .15); A.crate(9.5, 24.35, .55, .7); A.crate(19.75, 23.9, .7, .5); A.crate(21, 2.9, .75, .3); A.barrel(12.4, 24.4); A.barrel(30.4, 22.9); A.barrel(20.6, 24.4); A.barrel(20, 3.7);
  for (const x of [6.1, 6.8, 7.5]) A.barrel(x, 18.45); b.whole(() => { b.shape('plank', cyl(.3, .26, .7, 9), 6.45, .7, 18.45); b.shape('iron', cyl(.32, .31, .07, 9), 6.45, .86, 18.45); b.shape('iron', cyl(.32, .32, .07, 9), 6.45, 1.2, 18.45); });
  // the chute that brings the grain down, and the heap under it
  b.whole(() => { const T = .75, slide = (m, x, y, z, w, h, l) => b.shape(m, new THREE.BoxGeometry(w, h, l), x, y, z, { tilt: T, tint: WOOD }); slide('plank', 12.1, 1.5, 18, .8, .08, 2.4); for (const o of [-.42, .42]) slide('beam', 12.1 + o, 1.62, 18.05, .1, .3, 2.4); slide('pale', 12.1, 1.56, 18.02, .5, .08, 2.3); b.box('top', 12.1, 1.75, 17.06, .9, .6, .1); for (const o of [-.42, .42]) b.box('beam', 12.1 + o, 0, 18.4, .1, 1.05, .1); b.shape('pale', cone(.85, .62, 9), 12.1, 0, 19.1, { wob: .1, tint: [1.2, 1.1, .95] }); }); A.round.push({ x: 12.1, z: 19.1, r: .7 }, { x: 12.1, z: 18.2, r: .55 });
  // the great millstones on their frame, with the shaft that once turned them. Worn ones stand and lie about
  const stone = (x, y, z, r, h, o = {}) => { b.shape('stone', cyl(r, r, h, 16), x, y, z, { tint: [1.4, 1.35, 1.25], ...o }); };
  b.whole(() => { const x = 22, z = 17.2; for (const [i, k] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.box('beam', x + i * .95, 0, z + k * .95, .24, .6, .24); b.box('plank', x, .5, z, 2.3, .14, 2.3, { tint: WOOD }); stone(x, .64, z, 1.08, .3); stone(x, .99, z, 1, .32, { tint: [1.6, 1.52, 1.4] }); b.shape('plaster', cyl(1.03, 1.06, .05, 16), x, .94, z, { tint: FLOUR }); b.shape('iron', cyl(.3, .34, .08, 8), x, 1.31, z); b.shape('beam', cyl(.12, .14, 1.5, 7), x, 1.35, z, { tint: WOOD }); b.shape('beam', cyl(.5, .5, .14, 12), x, 2.3, z, { tint: WOOD }); for (let i = 0; i < 8; i++) b.box('iron', x + Math.cos(i * .785) * .55, 2.28, z + Math.sin(i * .785) * .55, .12, .18, .12, { turn: -i * .785 }); }); A.round.push({ x: 22, z: 17.2, r: 1.3 });
  b.whole(() => { const disc = new THREE.CylinderGeometry(.8, .8, .26, 16).rotateZ(Math.PI / 2 - .22); b.shape('stone', disc, 19.45, .78, 22.7, { tint: [1.4, 1.35, 1.25] }); b.shape('top', new THREE.CylinderGeometry(.14, .14, .28, 8).rotateZ(Math.PI / 2 - .22), 19.46, .785, 22.7); stone(29.8, 0, 16.2, .9, .26); b.shape('top', cyl(.16, .16, .02, 8), 29.8, .26, 16.2); stone(29.9, .26, 16.1, .74, .24, { tint: [1.25, 1.2, 1.15] }); b.shape('top', cyl(.14, .14, .02, 8), 29.9, .5, 16.1); }); A.round.push({ x: 19.5, z: 22.7, r: .75 }, { x: 29.8, z: 16.2, r: .95 });
  // spilled flour
  const dust = (x, z, r) => b.whole(() => { const n = 11, y = .012 + hash(x * 9, z * 9) * .012, e = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, k = r * (.65 + hash(x * 9 + i, z * 9, 2) * .5); return [x + Math.cos(a) * k, y, z + Math.sin(a) * k * .9]; }), u = (p) => [p[0] / 2, p[2] / 2], c = [x, y, z]; e.forEach((p, i) => { const q = e[(i + 1) % n]; b.tri('plaster', c, q, p, u(c), u(q), u(p), .95, .8, .8, FLOUR); }); });
  for (const [x, z, r] of [[9.9, 18.9, .9], [6.9, 19.9, .55], [12.6, 22.6, .8], [13.2, 23, .4], [8.4, 21.8, .35], [22.4, 19, 1.1], [23.8, 18, .6], [20.9, 19.3, .4], [26.4, 21.6, .7], [27.2, 22.1, .35], [28.9, 23.4, .7], [25.6, 4.6, .8], [24.6, 5.3, .4], [17, 20.6, .4], [8.4, 13.6, .5]]) dust(x, z, r);
  // ---- the far room: the overturned cart, with one wheel off and its load on the floor
  prop(b, 'overturned', 29, 4.2); dust(29.2, 5.3, .8); prop(b, 'wheel', 26.4, 6.3); for (const [x, z, r] of [[28.1, 3.7, .72], [29, 3.7, .72], [29.9, 3.7, .72], [28.5, 4.9, .36], [29.1, 5.2, .36], [28.8, 4.7, .3]]) A.round.push({ x, z, r });
  A.cartAt = { x: 29, z: 4.4 }; A.perrinAt = { x: 26.4, z: 4.5 }; A.light({ x: 27.6, y: 1.7, z: 5.6, color: '#7f8fd0', power: 4, range: 5.5, flicker: .03 });
  // ---- the lamp on the far side. No way leads to it until the bridge is down
  A.farLamp = Object.assign(A.lampPost(28.2, 7.1, { far: true, on: !!state.perrin, tall: 1.8, power: 13, range: 11 }), { id: 'cellar' }); A.lamps = [A.farLamp]; A.flareAt = { x: 28.2, z: 14.9 };
  // the bridge hangs from the far side and comes down towards the hero
  { const G = new THREE.Group(), q = new Build(), mid = (WAY.x0 + WAY.x1) / 2, L = PIT.z1 - PIT.z0, w = WAY.x1 - WAY.x0; q.whole(() => { for (let i = 0; i < 12; i++) q.box('plank', 0, -.08, .3 + i * .5, w - .1, .12, .46, { tint: i % 2 ? [1, 1, 1] : [.9, .88, .86] }); for (const s of [-1, 1]) { q.box('beam', s * (w / 2 - .08), -.06, L / 2 + .05, .16, .16, L + .1); for (const z of [.4, L / 2, L - .4]) q.box('beam', s * (w / 2 - .08), .06, z, .12, .75, .12); q.box('beam', s * (w / 2 - .08), .72, L / 2, .1, .1, L - .6); } }); q.mesh(G); G.position.set(mid, 0, PIT.z0); A.group.add(G);
    A.bridge = { x: mid, z: (PIT.z0 + PIT.z1) / 2, g: G, up: 1, set(k) { G.rotation.x = -k * 1.15; }, open() { A.fill(WAY.x0, PIT.z0, WAY.x1, PIT.z1, 0); A.planks.push([WAY.x0, WAY.x1, PIT.z0, PIT.z1]); } }; timber(WAY.x0 - .25, PIT.z0 - .3, WAY.x1 + .25, PIT.z0 - .3, 2.5); for (const x of [WAY.x0 - .25, WAY.x1 + .25]) A.round.push({ x, z: PIT.z0 - .3, r: .2 }); A.bridge.set(state.perrin ? 0 : 1); if (state.perrin) { A.bridge.up = 0; A.bridge.open(); } }
  // ---- behind the far room, a small one that was bricked up. It stays open once its sunstone has been taken
  { const cells = [[18, 4], [18, 5]], G = new Area(1, 1), q = G.b, gone = !!state.suns?.includes('cellar'); b.whole(() => { for (const z of [3.85, 6.15]) b.box('stone', 18.6, 0, z, .7, 2, .4, { tint: [1.35, 1.25, 1.15] }); b.box('stone', 18.6, 2, 5, .8, .3, 2.8, { tint: [1.35, 1.25, 1.15] }); });
    const lit = prop(q, 'crackwall', 18.6, 5, { ry: Math.PI / 2, w: 2, h: 1.95, m: 'cobble', tint: BRICK }); G.finish(); G.group.add(lit); A.group.add(G.group);
    A.crack = { side: true, gone, l: [], open() { for (const [x, z] of cells) A.set(x, z, 0); G.group.visible = false; } }; A.crackAt = { x: 18.6, z: 5 }; if (gone) A.crack.open(); else { for (const [x, z] of cells) A.set(x, z, 1); A.crack.l.push(A.light({ x: 19.8, y: 1, z: 5, color: '#ffb45e', power: 2.4, range: 3.6 })); } sunstone(A, 'cellar', 16.3, 5); }
  // ---- wickstone: one vein among the millstones, one in the nook behind the barrels
  A.nodes = [{ id: 'c1', x: 30.1, z: 19.6, n: 3 }, { id: 'c2', x: 8.5, z: 12.8, n: 3 }].filter(o => !(state.mined || []).includes(o.id)).map(o => ({ ...o, keep: true, g: vein(A.group, o), l: A.light({ x: o.x + .3, y: 1, z: o.z + .4, color: '#ffb04a', power: 2.6, range: 4 }) }));
  A.rooms = [{ id: 'store', x: 12.3, z: 21.4, r: 2.4, mix: ['ss', 'sm'] }, { id: 'stones', x: 25.5, z: 20.6, r: 3.8, mix: ['sss', 'ssm', 'mms'] }];
  return A.finish();
}
