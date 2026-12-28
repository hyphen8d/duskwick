// Sunstones: rare finds that Odo needs for the second and third step of an upgrade. Each lies on a small stone stand, somewhere out of the way.
import * as THREE from 'three';
import { cyl, glow } from './geo.js';
const STONE = new THREE.OctahedronGeometry(.2, 0), CORE = new THREE.OctahedronGeometry(.12, 0);
export const SUNS = 6; // how many there are to find: three round the town, one each on the Moor, at the Mere and in the Old Works
// how many of them he could have reached by now. Marlo only speaks of those (market.js)
export const near = (S) => 3 + (S.moor.lightstep ? 1 : 0) + (S.mere.done ? 1 : 0) + (S.works.doors.includes('flare') ? 1 : 0);
// group: where the stone itself goes, if the place shows and hides parts of itself
export function sunstone(A, id, x, z, group = A.group) {
  A.b.whole(() => { const t = [1.3, 1.2, 1.05]; A.b.shape('stone', cyl(.5, .6, .18, 8), x, 0, z, { tint: t }); A.b.shape('stone', cyl(.24, .34, .5, 8), x, .18, z, { tint: t }); A.b.shape('brass', cyl(.4, .26, .14, 8), x, .68, z); }); A.round.push({ x, z, r: .5 });
  const g = new THREE.Group(); g.add(new THREE.Mesh(STONE, glow('#ffc23a', 1.7)), new THREE.Mesh(CORE, glow('#fffbe0', 2.4))); g.children[0].scale.set(1, 1.35, 1); g.children[1].scale.set(1.75, .5, 1.75); group.add(g); A.ticks.push((dt, t) => { g.position.set(x, 1.2 + Math.sin(t * 1.8) * .06, z); g.rotation.y += dt * 1.2; }); (A.suns ||= []).push({ id, x, z, hide() { g.visible = false; } });
}
