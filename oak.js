// Inside the Hollow Oak: one round room full of honeycomb, with a bed and sleeping bees. Built by code like every other place.
import * as THREE from 'three';
import { Area } from './area.js';
import { cone, cyl, glow } from './geo.js';
import { hash } from './tex.js';
const HONEY = [1.5, 1.05, .45], WOOD = [1.2, 1.05, .9];

export function oak(state) {
  const A = new Area(20, 20), b = A.b, C = { x: 10, z: 9.4 }; A.name = 'oak'; A.wild = true; A.follow = 9; A.carts = []; A.lamps = []; A.fill(0, 0, 20, 20); A.hollow(C.x, C.z, 5.4, 4.6); A.passage([10, 13], [10, 16], 1.2);
  A.start = { x: 10, z: 13.9 }; A.out = { x: 10, z: 15.8 }; A.keeperAt = { x: 11.2, z: 7.6 }; A.rock({ tall: 2.6, wall: 'bark', smooth: true }); A.floor((x, z) => (A.solid(x, z) ? null : 'worn'));
  A.patches('bark', (x, z) => .75 - Math.abs(Math.hypot((x - C.x) / 5.2, (z - C.z) / 4.4) - 1) * 2.2, { tint: [1.5, 1.2, .9] });
  // combs hang on the far walls: rows of six-sided cells, some of them full of honey that glows
  const comb = glow('#ffb43c', 1.5), cell = new THREE.CylinderGeometry(.17, .17, .12, 6).rotateX(Math.PI / 2), full = [];
  for (const [u, n, h] of [[-2.7, 4, 1.35], [-.1, 6, 1.5], [2.6, 4, 1.3]]) { let z = C.z; while (!A.solid(C.x + u, z - .1) && z > 0) z -= .1; b.whole(() => { for (let r = 0; r < 4; r++) for (let i = 0; i < n - (r === 0 || r === 3 ? 1 : 0); i++) { const x = C.x + u + (i - (n - 1) / 2) * .34 + (r === 0 || r === 3 ? .17 : 0) + (r === 2 ? .17 : 0), y = h - .5 + r * .29; if (hash(i + r * 7, u * 10) < .35) full.push([x, y, z + .3]); b.shape('pale', cell.clone(), x, y, z + .22, { tint: HONEY, low: .7 }); b.shape('top', new THREE.CylinderGeometry(.11, .11, .13, 6).rotateX(Math.PI / 2), x, y, z + .23); } }); }
  const M = new THREE.InstancedMesh(new THREE.CylinderGeometry(.11, .11, .1, 6).rotateX(Math.PI / 2), comb, full.length), P = new THREE.Matrix4(); full.forEach((p, i) => M.setMatrixAt(i, P.makeTranslation(...p))); A.group.add(M);
  // straw hives, a bed, a table with jars, and a little lantern
  const hive = (x, z, s = 1) => { b.whole(() => { for (let k = 0; k < 5; k++) b.shape('pale', cyl((.46 - k * .07) * s, (.5 - k * .055) * s, .2 * s, 10), x, k * .19 * s, z, { tint: [1.15, 1, .8] }); b.box('top', x + .28 * s, .08, z + .32 * s, .2, .16, .2, { turn: .785 }); }); A.round.push({ x, z, r: .5 * s }); }; hive(7.2, 6.9); hive(8.3, 6.3, .85); hive(12.7, 7, .75);
  b.whole(() => { const x = 6.1, z = 9.2; b.box('beam', x, 0, z, 1.4, .35, 2.4, { tint: WOOD }); b.box('plaster', x, .35, z + .1, 1.25, .16, 2.1, { tint: [1.2, .95, .5] }); b.box('plaster', x, .5, z - .85, .9, .16, .45, { tint: [1.3, 1.3, 1.25] }); b.box('beam', x, .3, z - 1.2, 1.4, .6, .12, { tint: WOOD }); }); A.round.push({ x: 6.1, z: 8.6, r: .8 }, { x: 6.1, z: 9.8, r: .8 });
  b.whole(() => { b.shape('plank', cyl(.75, .75, .1, 12), 12.6, .6, 10.6, { tint: WOOD }); b.shape('beam', cyl(.16, .24, .6, 7), 12.6, 0, 10.6); for (const [u, v, h] of [[-.3, -.1, .3], [.1, .25, .24], [.25, -.25, .34]]) { b.shape('brass', cyl(.12, .13, h, 8), 12.6 + u, .7, 10.6 + v, { tint: [1.6, 1.25, .7] }); b.shape('cloth', cyl(.13, .13, .06, 8), 12.6 + u, .7 + h, 10.6 + v, { tint: [1.1, .5, .4] }); } }); A.round.push({ x: 12.6, z: 10.6, r: .75 });
  b.whole(() => { for (const [x, z] of [[7.4, 11.9]]) for (const [u, h, r] of [[0, .5, .3], [.35, .3, .2]]) { b.shape('birch', cyl(.08, .1, h, 6), x + u, 0, z); b.shape('pale', cone(r, .22, 8), x + u, h, z, { tint: [1.3, .8, .5] }); } });
  // the bees sleep in the air: small warm dots that bob, and drift faster once their keeper is awake
  const bees = new THREE.InstancedMesh(new THREE.BoxGeometry(.1, .09, .1), glow('#ffd25a', 1.6), 26), at = Array.from({ length: 26 }, (_, i) => [C.x + (hash(i, 1) - .5) * 8, .7 + hash(i, 2) * 1.5, C.z + (hash(i, 3) - .5) * 6, hash(i, 4) * 6.3]); bees.frustumCulled = false; A.group.add(bees); A.awake = !!state.wood.sorrel;
  A.ticks.push((dt, t) => { const v = A.awake ? 2.2 : .5, w = A.awake ? .9 : .12; at.forEach(([x, y, z, a], i) => bees.setMatrixAt(i, P.makeTranslation(x + Math.sin(t * v + a) * w, y + Math.sin(t * v * 1.7 + a) * .12, z + Math.cos(t * v * .8 + a) * w))); bees.instanceMatrix.needsUpdate = true; });
  for (const [x, z, p] of [[10, 5.8, 9], [6.8, 8.4, 5], [13, 9.6, 6]]) A.light({ x, y: 1.7, z, color: '#ffb04a', power: p, range: 6.5, flicker: .04 }); A.light({ x: 10, y: 1.6, z: 15.6, color: '#8fb4e8', power: 4, range: 4, flicker: .02 });
  return A.finish();
}
