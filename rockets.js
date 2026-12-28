// Marlo's fireworks: three rockets go up from beside his stall, each a surprise. They are only for fun, and he always has more.
import { RIGHT, UP } from './view.js';
const COLORS = [['#ff6a7a', '#ffb0b8', '#fff0f0'], ['#ffc25e', '#ffe7a8', '#ffffff'], ['#62ee8c', '#c8ffd8', '#ffffff'], ['#6ab8ff', '#c0e4ff', '#ffffff'], ['#d088ff', '#ecc8ff', '#ffffff']];
// what they burst into, as points across the sky: [to the right, up], both from -1 to 1
const ring = (n, r) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r]);
const SHAPES = {
  ball: () => [...ring(26, 1), ...ring(18, .7), ...ring(10, .38)],
  heart: () => Array.from({ length: 44 }, (_, i) => { const t = i / 44 * 6.283; return [Math.sin(t) ** 3, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15]; }),
  star: () => Array.from({ length: 50 }, (_, i) => { const k = i / 5, a = Math.floor(k), f = k - a, p = (n) => [Math.cos(n * .6283 + 1.571) * (n % 2 ? .45 : 1), Math.sin(n * .6283 + 1.571) * (n % 2 ? .45 : 1)], [x, y] = p(a), [u, v] = p(a + 1); return [x + (u - x) * f, y + (v - y) * f]; }),
  rings: () => [...ring(30, 1), ...ring(16, .5)],
};
const any = (l) => l.splice(Math.floor(Math.random() * l.length), 1)[0];
export async function show(G) {
  const h = G.hero, A = G.area, at = A.stall || h, shapes = Object.keys(SHAPES), colors = [...COLORS]; G.busy++; h.go('free'); h.look(UP.x, UP.z); G.pan = { x: at.x + 1 - UP.x * .5, z: at.z + 2.5 - UP.z * .5 };
  try {
    await G.wait(.5); for (let n = 0; n < 3; n++) {
      const c = any(colors), side = [-2.8, 2.8, 0][n], x = at.x + 1 + RIGHT.x * side, z = at.z + 2 + RIGHT.z * side, top = 4 + (n === 2 ? .8 : 0); G.sound('bolt', { pitch: 1.7, vol: .5 });
      for (let k = 0; k <= 1; k += .06) { const y = .6 + (top - .6) * (1 - (1 - k) ** 2); G.sparks.burst(x, y, z, 2, ['#ffe7a8', '#ff9a3c'], { speed: .3, up: .1, g: 1, life: .35 }); await G.wait(.03); }
      const l = G.view.light({ x, y: top - 1, z, color: c[0], power: 34, range: 13 }); G.sound('pop', { pitch: .55 + n * .1 }); G.sound('clear', { vol: .35, pitch: 1.2 }); G.view.shake(.06);
      // a hard push that soon slows down, so that the shape opens and then hangs there
      SHAPES[any(shapes)]().forEach(([u, v], i) => { const s = 9; G.sparks.add({ x, y: top, z, vx: RIGHT.x * u * s, vz: RIGHT.z * u * s, vy: v * s, g: 1.2, drag: 4.4, life: 1.3 + Math.random() * .5, color: c[i % 3], size: 4, bright: 2 }); });
      for (let k = 0; k < 14; k++) { l.power = 34 * (1 - k / 14); await G.wait(.05); } G.view.lights.delete(l);
    } await G.wait(.6);
  } finally { G.pan = null; G.busy--; }
}
