// Under the boathouse at the Mere: one small cave with a dark pool, where somebody has been fishing for a very long night.
import * as THREE from 'three';
import { Area } from './area.js';
import { cyl, glow } from './geo.js';
import { Pool } from './tide.js';

export function cave() {
  const A = new Area(20, 19), b = A.b, C = { x: 10, z: 8 }; A.name = 'boathouse'; A.wild = true; A.carts = []; A.lamps = []; A.fill(0, 0, 20, 19); A.hollow(C.x, C.z, 5.6, 4.4); A.passage([10, 11], [10, 15], 1.2); A.start = { x: 10, z: 12.6 }; A.out = { x: 10, z: 14.6 }; A.nellAt = { x: 11.6, z: 8.6 };
  A.rock({ tall: 2.4, smooth: true }); A.floor((x, z) => (A.solid(x, z) ? null : 'stone')); A.patches('dirt', (x, z) => 1.1 - Math.hypot((x - 10) / 5, (z - 10) / 3.4) * .8, { tint: [.8, .85, .95], sound: 'dirt' });
  new Pool(A, { id: 'pool', x: 8.8, z: 6.6, rx: 3.4, rz: 2.5, level: .8, moves: false, seed: 3 });
  // the posts that hold up the boathouse, a stool, a bucket of fish, and her small lamp on the floor
  b.whole(() => { for (const [x, z] of [[6.2, 9.6], [13.6, 6.4], [13.8, 10]]) { b.shape('beam', cyl(.2, .24, 2.6, 7), x, 0, z, { tint: [.9, 1, 1.05] }); b.box('beam', x, 2.4, z, 1.5, .22, .3); } b.shape('iron', cyl(.32, .24, .42, 9), 12.7, 0, 9.4, { tint: [1.2, 1.3, 1.4] }); b.shape('top', cyl(.27, .27, .02, 9), 12.7, .4, 9.4); for (const [u, v] of [[-.08, .05], [.1, -.06]]) b.box('slate', 12.7 + u, .36, 9.4 + v, .1, .3, .22, { tint: [1.2, 1.7, 1.9], turn: u * 9 }); b.box('plank', 13, 0, 8.2, .8, .4, .5, { tint: [1.1, 1, .9] }); b.box('brass', 13, .4, 8.2, .3, .06, .3); b.box('brass', 13, .78, 8.2, .3, .06, .3); });
  const g = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, .2), glow('#ffc25e', 2)); g.position.set(13, .61, 8.2); A.group.add(g); for (const [x, z, r] of [[6.2, 9.6, .3], [13.6, 6.4, .3], [13.8, 10, .3], [12.7, 9.4, .36], [13, 8.2, .5]]) A.round.push({ x, z, r }); A.light({ x: 12.8, y: 1.4, z: 8.9, color: '#ffb45e', power: 9, range: 7, flicker: .1 }); A.light({ x: 8, y: 1.2, z: 6.4, color: '#7fc4e0', power: 4, range: 6, flicker: .04 }); A.light({ x: 10, y: 1.6, z: 14.4, color: '#8fb4e8', power: 4, range: 4, flicker: .02 });
  return A.finish();
}
