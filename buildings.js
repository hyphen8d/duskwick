// Houses, each with its own shape, windows, doors and colours, and the small things people leave outside them.
// Everything here goes into a few merged meshes per place, so detail costs triangles and hardly any draw calls:
//   b      the Build that casts shadows: walls, roofs, chimneys
//   fine   a Build that casts none: frames, bars, tools. Put anything small in here
//   panes  lit glass and fire, which flickers a little.   cloth  whatever hangs and moves in the wind.
import * as THREE from 'three';
import { tex, hash } from './tex.js';
import { Build, MAP, ball, cone, cyl, glow, grow } from './geo.js';
import { patch } from './view.js';

// ---- materials that move. They add to the shared shader, so the Dim covers them like everything else
const move = (m, key, attrs, body, frag) => {
  patch(m, 'world'); const base = m.onBeforeCompile;
  m.onBeforeCompile = (s) => { base(s); s.vertexShader = attrs + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + body); if (frag) s.fragmentShader = frag(s.fragmentShader); };
  m.customProgramCacheKey = () => 'dusk-' + key; return m;
};
let clothMat, paneMat;
const CLOTH = () => (clothMat ||= move(new THREE.MeshLambertMaterial({ map: tex('cloth'), vertexColors: true, side: THREE.DoubleSide }), 'cloth', 'attribute float sway;', 'transformed.xz += vec2(.35, .9) * floor(sin(uTime*1.5 + position.x*1.3 + position.z*.7)*1.5 + sin(uTime*.6 + position.x*.4) + .5) * .05 * sway;'));
const PANE = () => (paneMat ||= move(Object.assign(glow('#ffffff', 1), { vertexColors: true }), 'pane', 'attribute float seed; varying float vF;', 'vF = 1. - seed * (.1 + .1*sin(uTime*7. + seed*90.) + .06*sin(uTime*17. + seed*40.));', (f) => 'varying float vF;\n' + f.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vF;')));

export class Village {
  // group: where the meshes go. b: the Build with shadows
  constructor(area, group, b) { Object.assign(this, { A: area, group, b, fine: new Build(), P: { p: [], c: [], seed: [] }, C: { p: [], n: [], u: [], c: [], sway: [] } }); }
  // four corners, anticlockwise as seen from outside
  pane(a, b, c, d, color = '#ffb95a', k = 1.5, flicker = hash(a[0] * 9, a[2] * 9) * .5) { if (MAP) [a, b, c, d] = [a, b, c, d].map(MAP.p); const q = new THREE.Color(color).multiplyScalar(k); for (const v of [a, b, c, a, c, d]) { this.P.p.push(...v); this.P.c.push(q.r, q.g, q.b); this.P.seed.push(flicker); } }
  // sway: how far each corner moves, 0 to 1. The normals lean up, so that cloth catches the light from above
  cloth(a, b, c, d, tint, sway = [0, 0, 0, 0]) {
    if (MAP) [a, b, c, d] = [a, b, c, d].map(MAP.p);
    const x = [0, 1, 2].map(i => b[i] - a[i]), y = [0, 1, 2].map(i => d[i] - a[i]), e = [0, 1, 2].map(i => c[i] - a[i]), f = [0, 1, 2].map(i => d[i] - b[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1, W = Math.hypot(...x) / 2, H = Math.hypot(...y) / 2, V = [a, b, c, d], u = [[0, 0], [W, 0], [W, H], [0, H]];
    for (const i of [0, 1, 2, 0, 2, 3]) { this.C.p.push(...V[i]); this.C.n.push(n[0] / l, n[1] / l + .8, n[2] / l); this.C.u.push(...u[i]); this.C.c.push(...tint); this.C.sway.push(sway[i]); }
  }
  // a box in the cloth mesh, for small things that swing. top: how much of the sway its upper edge has
  swing(x, y, z, w, h, d, tint, foot = 0, top = foot) {
    const P = (i, j, k) => [x + i * w / 2, y + j * h, z + k * d / 2], s = [foot, foot, top, top], dark = tint.map(v => v * .75);
    this.cloth(P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), tint, s); this.cloth(P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), dark, s); this.cloth(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), tint, [top, top, top, top]);
  }
  // a ridge roof. axis: the way the ridge runs, 'x' or 'z'
  roof(m, end, x, y, z, w, rise, d, { over = .35, axis = 'x', tint, endTint } = {}) {
    const turn = axis === 'z', L = (turn ? d : w) / 2, W = (turn ? w : d) / 2, X = L + over, Z = W + over, l = Math.hypot(rise, Z), b = this.b, P = (u, v, k) => (turn ? [x + k, y + v, z - u] : [x + u, y + v, z + k]), kl = MAP ? (turn ? MAP.z : MAP.x) : 1, l2 = MAP ? Math.hypot(MAP.h(y, y + rise), Z * (turn ? MAP.x : MAP.z)) : l, uv = [[0, 0], [X * kl, 0], [X * kl, l2 / 2], [0, l2 / 2]], s = [.8, .8, 1.05, 1.05];
    b.quad(m, P(-X, 0, Z), P(X, 0, Z), P(X, rise, 0), P(-X, rise, 0), uv, s, tint); b.quad(m, P(X, 0, -Z), P(-X, 0, -Z), P(-X, rise, 0), P(X, rise, 0), uv, s, tint);
    // the underside: without it light falls through the roof, and only its rim casts a shadow
    for (const e of [1, -1]) b.quad(m, P(-e * X, -.08, e * Z), P(-e * X, rise - .08, 0), P(e * X, rise - .08, 0), P(e * X, -.08, e * Z), uv, [.4, .4, .4, .4], tint);
    for (const e of [1, -1]) b.tri(end, P(e * L, -.1, e * W), P(e * L, -.1, -e * W), P(e * L, rise * .98, 0), [e * W / 2, y / 2], [-e * W / 2, y / 2], [0, (y + rise) / 2], .9, .9, .9, endTint);
  }
  // a house. front is the wall towards high z, side the one towards high x: those are the two the camera sees
  //   walls, base, roof: textures, with wallTint, baseTint and roofTint. rise: height of the roof. axis: see roof()
  //   up: { y, out } a storey that sticks out over the one below. timber: false for no beams
  house({ x, z, w, d, h, walls = 'plaster', wallTint, base = 'cobble', baseTint, foot = .5, roof = 'tile', roofTint, rise = d * .55, over = .35, axis = 'x', up, timber = true, beam, gable = walls, gableTint = wallTint }) {
    const { A, b, fine } = this, cx = x + w / 2, cz = z + d / 2, o = up ? up.out : 0, top = up ? up.y : h; A.fill(x, z, x + w, z + d);
    b.box(base, cx, 0, cz, w, foot, d, { tint: baseTint }); b.box(walls, cx, foot, cz, w - .1, top - foot, d - .1, { low: .8, tint: wallTint }); if (up) { b.box(walls, cx, top, cz, w - .1 + o * 2, h - top, d - .1 + o * 2, { low: .8, tint: wallTint }); fine.box('beam', cx, top - .08, cz, w + o * 2 + .04, .2, d + o * 2 + .04, { tint: beam }); }
    if (timber) for (const [y0, y1, e] of up ? [[foot - .1, top, 0], [top, h, o]] : [[foot - .1, h, 0]]) { for (const [i, k] of [[1, 1], [-1, 1], [1, -1]]) fine.box('beam', cx + i * (w / 2 - .08 + e), y0, cz + k * (d / 2 - .08 + e), .22, y1 - y0, .22, { tint: beam }); }
    this.roof(roof, gable, cx, h, cz, w + o * 2, rise, d + o * 2, { over, axis, tint: roofTint, endTint: gableTint });
    A.covers.push(axis === 'x' ? { x0: x - .35, x1: x + w + .35, z0: z - .35, z1: z + d + .35, h, ridge: rise } : { x0: x - .2, x1: x + w + .2, z0: z - .35, z1: z + d + .35, h: h + rise * .4, ridge: 0 });
    // front(e) and side(e) are walls to put things on, e further out: u runs to the right as you look at it, from its middle; out is how far from the wall
    return { cx, cz, front: (e = 0) => this.wallAt(cx, z + d + e), side: (e = 0) => this.wallAt(x + w + e, cz, true), h, rise };
  }
  // side: false faces high z, true high x. x, z: its middle
  wallAt(x, z, side = false) {
    const at = (u, y, out = 0) => side ? [x + out, y, z - u] : [x + u, y, z + out];
    return { at, side, box: (m, u, y, out, wide, tall, deep, op = {}) => { const [X, Y, Z] = at(u, y, out); (op.cast ? this.b : this.fine).box(m, X, Y, Z, side ? deep : wide, tall, side ? wide : deep, op); },
      pane: (u, y, wide, tall, color, k, f, out = .05) => this.pane(at(u - wide / 2, y, out), at(u + wide / 2, y, out), at(u + wide / 2, y + tall, out), at(u - wide / 2, y + tall, out), color, k, f) };
  }
  // a window: bars [across, up], and maybe shutters and flowers, each a tint. shut: boards instead of glass
  window(W, u, y, w, h, { bars = [1, 0], color, k, shutters, flowers, frame, shut, sill = 'beam' } = {}) {
    W.box('beam', u, y - .08, .01, w + .18, h + .16, .06, { tint: frame }); W.box(sill, u, y - .14, .07, w + .26, .09, .16, { tint: frame });
    if (shut) { for (let i = 0; i < 3; i++) W.box('plank', u, y + h * (i + .12) / 3, .06, w, h * .27, .05, { tint: shut }); return; }
    W.pane(u, y, w, h, color, k); for (let i = 1; i <= bars[0]; i++) W.box('beam', u - w / 2 + w * i / (bars[0] + 1), y, .06, .06, h, .03, { tint: frame }); for (let i = 1; i <= bars[1]; i++) W.box('beam', u, y + h * i / (bars[1] + 1) - .03, .06, w, .06, .03, { tint: frame });
    if (shutters) for (const s of [-1, 1]) { const m = u + s * (w / 2 + .09 + w * .22); W.box('plank', m, y - .05, .05, w * .42, h + .1, .06, { tint: shutters, low: .85 }); for (const e of [.12, .78]) W.box('beam', m, y + h * e, .09, w * .42, .06, .02); }
    if (flowers) this.flowers(W, u, y - .3, w + .2, flowers);
  }
  round(W, u, y, r, { color, k, frame, n = 10 } = {}) {
    const [x, Y, z] = W.at(u, y, .01), g = new THREE.CylinderGeometry(r + .1, r + .1, .1, n).rotateX(Math.PI / 2); if (W.side) g.rotateY(Math.PI / 2); this.fine.shape('beam', g, x, Y, z, { tint: frame }); const p = (a) => W.at(u + Math.cos(a) * r, y + Math.sin(a) * r, .08), c = W.at(u, y, .08);
    for (let i = 0; i < n; i += 2) this.pane(c, p(i / n * 6.2832), p((i + 1) / n * 6.2832), p((i + 2) / n * 6.2832), color, k, .2); W.box('beam', u, y - r, .09, .06, r * 2, .03, { tint: frame }); W.box('beam', u, y - .03, .09, r * 2, .06, .03, { tint: frame });
  }
  flowers(W, u, y, w, tints) { W.box('plank', u, y, .15, w, .16, .2); const n = Math.round(w / .1); for (let i = 0; i < n; i++) { const [a, b, c] = W.at(u - w / 2 + (i + .5) * w / n, y + .14, .12 + hash(i, u * 9) * .1), h = .08 + hash(i, u * 7, 1) * .12, t = hash(i, u * 5, 2) < .55 ? tints[i % tints.length] : [.3, .55, .3]; this.swing(a, b, c, .09, h, .09, t, 0, .3); } }
  // a door. leaves: 1 or 2. arch: a stone surround. half: the upper half stands open and light comes out
  door(W, u, w, h, { tint, leaves = 1, arch, half, step = true, frame, knob = true } = {}) {
    if (arch) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) W.box('stone', u + s * (w / 2 + .1), h * i / 4, .04, i % 2 ? .24 : .32, h / 4 - .02, .14, { tint: [1.35, 1.3, 1.25], low: .9 }); for (let i = -2; i <= 2; i++) W.box('stone', u + i * (w + .3) / 5, h + .02 + (2 - Math.abs(i)) * .06, .04, (w + .3) / 5 - .03, .24, .15, { tint: [1.35, 1.3, 1.25], low: .9 }); }
    else W.box('beam', u, 0, 0, w + .2, h + .12, .1, { tint: frame });
    if (half) { W.pane(u, h * .5, w, h * .5, '#ffa850', 1.1, undefined, .065); W.box('plank', u, 0, .05, w, h * .5, .06, { tint }); W.box('beam', u, h * .48, .08, w, .07, .12); }
    else { W.box('plank', u, 0, .05, w, h, .06, { tint, low: .8 }); for (const e of [.16, .72]) W.box('iron', u, h * e, .085, w * .92, .07, .02); if (leaves > 1) W.box('beam', u, 0, .09, .06, h, .02, { tint: [.6, .6, .6] }); if (knob) for (const s of leaves > 1 ? [-1, 1] : [1]) W.box('brass', u + s * (leaves > 1 ? .12 : w * .32), h * .46, .11, .07, .07, .06, { tint: [1.4, 1.4, 1.4] }); }
    if (step) W.box('stone', u, 0, .3, w + .3, .12, .5);
  }
  chimney(x, y, z, { w = .5, h = 1.9, m = 'cobble', tint } = {}) { this.b.box(m, x, y, z, w, h, w, { tint }); this.fine.box('stone', x, y + h, z, w + .14, .12, w + .14); this.fine.shape('stone', cyl(w * .22, w * .26, .2, 6), x, y + h + .12, z, { tint: [1.2, .8, .7] }); }
  // a striped cloth roof over a counter or a door
  awning(W, u, y, w, deep, drop, tints) { const n = Math.round(w / .3), s = w / n; for (let i = 0; i < n; i++) { const a = u - w / 2 + i * s, t = tints[i % tints.length], low = t.map(v => v * .8); this.cloth(W.at(a, y - drop, deep), W.at(a + s, y - drop, deep), W.at(a + s, y, .02), W.at(a, y, .02), t); this.cloth(W.at(a + .03, y - drop - .17, deep), W.at(a + s - .03, y - drop - .17, deep), W.at(a + s, y - drop, deep), W.at(a, y - drop, deep), low, [.5, .5, 0, 0]); } for (const e of [-1, 1]) W.box('beam', u + e * (w / 2 - .05), y - drop - .04, deep / 2, .05, .05, deep); }
  // a painted board on an iron arm. draw(put) paints it: put(across, up, wide, tall, tint), 0 to 1 over the board
  sign(W, u, y, tint, draw, s = .62) {
    W.box('iron', u, y, .42, .06, .06, .84); W.box('iron', u, y - .2, .06, .06, .26, .06); const [x, , z] = W.at(u, 0, .46), side = W.side, w = side ? s : .07, d = side ? .07 : s, Y = y - .1 - s; for (const e of [-.3, .3]) this.swing(x + (side ? e * s : 0), y - .1, z + (side ? 0 : e * s), .04, .12, .04, [.3, .32, .38], .15, 0); this.swing(x, Y, z, w, s, d, tint, 1, .15);
    draw((a, b, p, q, t) => { const k = (.5 - a) * s; this.swing(side ? x - k : x + .05, Y + (b - q / 2) * s, side ? z + .05 : z + k, side ? p * s : .02, q * s, side ? .02 : p * s, t, 1 - (b - q / 2) * .85, 1 - (b + q / 2) * .85); });
  }
  // a line between two posts. Returns hang(t, wide, tall, tint, across, down), which puts a cloth on it: t from 0 to 1
  line(x0, x1, z, y = 1.55) {
    const b = this.b; for (const x of [x0, x1]) { b.whole(() => { b.box('beam', x, 0, z, .12, y + .1, .12); b.box('beam', x, y, z, .12, .09, .5); }); this.A.round.push({ x, z, r: .2 }); }
    const n = 8, L = x1 - x0, at = (t) => y + .02 - Math.sin(t * Math.PI) * .16; for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n; this.cloth([x0 + L * a, at(a) - .02, z], [x0 + L * c, at(c) - .02, z], [x0 + L * c, at(c) + .03, z], [x0 + L * a, at(a) + .03, z], [.8, .75, .65]); }
    return (t, w, h, tint, dx = 0, dy = 0) => { const x = x0 + L * t + dx, Y = at(t) - dy, m = Y - h / 2, s = (v) => Math.min(1, (at(t) - v) * 1.1); this.cloth([x - w / 2, m, z], [x + w / 2, m, z], [x + w / 2, Y, z], [x - w / 2, Y, z], tint, [s(m), s(m), s(Y), s(Y)]); this.cloth([x - w / 2, Y - h, z], [x + w / 2, Y - h, z], [x + w / 2, m, z], [x - w / 2, m, z], tint.map(v => v * .9), [s(Y - h), s(Y - h), s(m), s(m)]); };
  }
  washing(x0, x1, z, y) { const hang = this.line(x0, x1, z, y), shirt = (t, c) => { hang(t, .42, .62, c); for (const s of [-1, 1]) hang(t, .2, .3, c.map(v => v * .85), s * .3, .02); }; shirt(.17, [.95, .35, .3]); hang(.4, .62, .78, [1, .95, .8]); shirt(.64, [.4, .62, .8]); for (const s of [-1, 1]) hang(.85, .16, .6, [.62, .5, .34], s * .1, .1); hang(.85, .38, .16, [.62, .5, .34]); }
  // ivy on a wall, thickest at the foot
  ivy(W, u0, u1, y0, y1, n = 60) { for (let i = 0; i < n; i++) { const k = hash(i, u0 * 9, 1), u = u0 + (u1 - u0) * hash(i, u0 * 9), y = y0 + (y1 - y0) * k * k * (.5 + .5 * Math.sin(u * 3) ** 2), [a, b, c] = W.at(u, y, .07 + hash(i, 4) * .08), g = .7 + hash(i, 5) * .5; this.swing(a, b, c, .15, .13, .15, [.28 * g, .55 * g, .3 * g], 0, .25); } }
  finish() {
    this.fine.mesh(this.group, { cast: false });
    const add = (o, m, sizes) => { if (!o.p.length) return; const g = new THREE.BufferGeometry(); for (const [k, name, n] of sizes) g.setAttribute(name, new THREE.Float32BufferAttribute(o[k], n)); g.computeBoundingSphere(); g.boundingSphere.radius += 3; const e = new THREE.Mesh(g, m); e.receiveShadow = true; this.group.add(e); };
    add(this.P, PANE(), [['p', 'position', 3], ['c', 'color', 3], ['seed', 'seed', 1]]); add(this.C, CLOTH(), [['p', 'position', 3], ['n', 'normal', 3], ['u', 'uv', 2], ['c', 'color', 3], ['sway', 'sway', 1]]);
  }
}

// Buildings are drawn small and then grown, the ground floor most of all, so that a door is as tall as the people. What f adds to the place
// (walls, lights, props) moves along. o, x, z, y: see grow(). f gets the map, for what it places by itself
export const bigger = (A, how, f) => grow(how, (M) => {
  const { fill, light, round, covers } = A, n = round.length, c = covers.length, P = (x, z) => { const p = M.p([x, 0, z]); return [p[0], p[2]]; };
  A.fill = (a, b, c, d) => fill.call(A, ...P(a, b).map(Math.round), ...P(c, d).map(Math.round)); A.light = (l) => { const [x, y, z] = M.p([l.x, l.y, l.z]); return light.call(A, { ...l, x, y, z, power: l.power * 1.35, range: l.range * 1.2 }); };
  let r; try { r = f(M); } finally { delete A.fill; delete A.light; } for (const e of round.slice(n)) { [e.x, e.z] = P(e.x, e.z); e.r *= 1.18; }
  for (const e of covers.slice(c)) { [e.x0, e.z0] = P(e.x0, e.z0); [e.x1, e.z1] = P(e.x1, e.z1); const h = e.h; e.h = M.h(0, h); e.ridge = e.ridge ? M.h(h, h + e.ridge) : 0; } return r;
});
// a house drawn 5 x 4 stands on 6 x 5. y: how its floors grow
const house = (y, f) => (V, x, z) => bigger(V.A, { o: [x, z], x: 1.2, z: 1.25, y: [[0, 0], ...y] }, (M) => f(V, x, z, M));

// ---- the four houses round the square
export const RED = [.95, .32, .28], CREAM = [1.05, .98, .82], WOOD = [.62, .42, .27], GOLD = [1.15, .8, .3], INK = [.2, .17, .22];
// The lamp keeper's: tall and narrow, with an upper floor that leans out, and long windows
export const keepersHouse = house([[1.62, 2.75], [2.9, 4.4], [5.4, 6.95]], (V, x, z) => {
  const { A, fine, b } = V, green = [.55, 1.25, 1], H = V.house({ x, z, w: 5, d: 4, h: 2.9, up: { y: 1.62, out: .2 }, roof: 'slate', roofTint: [.8, 1.12, 1], rise: 2.5, axis: 'z', over: .3, wallTint: [1.12, 1.1, 1.05] }), F = H.front(), F2 = H.front(.2), S = H.side(), S2 = H.side(.2);
  V.door(F, 1.25, .8, 1.3, { arch: true, tint: green }); V.window(F, -.9, .62, 1.3, .72, { bars: [3, 1], flowers: [GOLD, [1.1, .6, .2]] });
  for (const u of [-1.45, 0, 1.45]) V.window(F2, u, 1.98, .42, .74, { bars: [0, 2], shutters: green }); V.round(F2, 0, 3.75, .3); for (const s of [-1, 1]) F2.box('beam', s * .62, 2.95, .02, .12, 1.05, .05); F2.box('beam', 0, 3.14, .02, 3.9, .12, .05);
  V.window(S, .5, .66, .55, .7, { bars: [1, 1] }); for (const u of [-1, 1]) V.window(S2, u, 1.98, .42, .74, { bars: [0, 2], shutters: green });
  V.sign(F, .42, 1.5, WOOD, (put) => { put(.5, .42, .4, .42, GOLD); put(.5, .42, .2, .26, [2.2, 1.7, .8]); put(.5, .7, .5, .1, GOLD); put(.5, .82, .12, .14, GOLD); put(.5, .16, .5, .1, GOLD); });
  V.chimney(H.cx - 1.5, 2.9, H.cz - .6, { h: 2.4, w: .46 }); b.whole(() => { const y = H.h + H.rise; fine.box('iron', H.cx, y, z + d0(4), .06, .7, .06); fine.box('iron', H.cx, y + .42, z + d0(4), .6, .06, .06); fine.box('brass', H.cx + .3, y + .36, z + d0(4), .16, .18, .06, { tint: [1.5, 1.4, 1.2] }); });
  // her ladder, and three lanterns filled and lit for the evening
  fine.whole(() => { for (const e of [-.2, .2]) fine.box('plank', x + 5.55, 0, H.cz + 1.2 + e, .07, 2.3, .07, { lean: -.32, tint: [1.2, 1.1, 1] }); for (let i = 0; i < 7; i++) fine.box('plank', x + 5.51 - i * .043, .25 + i * .3, H.cz + 1.2, .06, .06, .42, { tint: [1.2, 1.1, 1] }); const X = x + 1.5, Z = z + 4.55; fine.box('plank', X, .36, Z, 1.5, .08, .4); for (const e of [-.62, .62]) fine.box('beam', X + e, 0, Z, .1, .36, .34); for (const e of [-.45, 0, .45]) { fine.box('brass', X + e, .44, Z, .24, .06, .24); fine.shape('brass', cone(.17, .14, 4), X + e, .72, Z, { turn: Math.PI / 4 }); const k = .09, y = .5, t = .22; V.pane([X + e - k, y, Z + k], [X + e + k, y, Z + k], [X + e + k, y + t, Z + k], [X + e - k, y + t, Z + k], '#ffc25e', 2); V.pane([X + e + k, y, Z + k], [X + e + k, y, Z - k], [X + e + k, y + t, Z - k], [X + e + k, y + t, Z + k], '#ffc25e', 1.7); } });
  A.round.push({ x: x + 1, z: z + 4.55, r: .3 }, { x: x + 1.5, z: z + 4.55, r: .3 }, { x: x + 2, z: z + 4.55, r: .3 }, { x: x + 5.45, z: H.cz + 1.2, r: .3 }); A.light({ x: x + 1.8, y: 1.1, z: z + 5.1, color: '#ffa94e', power: 2.6, range: 4.5, flicker: .06 });
});
const d0 = (d) => d * .5 + 1.6;
// The smithy: low and wide, stone up to the eaves, with the fire in the foot of its chimney
export const smithy = house([[1.95, 2.9], [3.65, 4.6]], (V, x, z, M) => {
  const { A, fine, b } = V, H = V.house({ x, z, w: 5, d: 4, h: 1.95, walls: 'cobble', wallTint: [.98, .9, .86], baseTint: [.75, .72, .75], foot: .35, roof: 'slate', roofTint: [.95, .72, .72], rise: 1.7, over: .45, gable: 'plank', gableTint: [.95, .9, .9] }), F = H.front(), S = H.side(), sx = H.cx - 1.45, sz = z + 4.3;
  b.box('cobble', sx, 0, sz, 1.5, 1.25, .95, { tint: [.85, .8, .82] }); b.box('cobble', sx, 1.25, sz - .1, 1.05, 1, .75, { tint: [.85, .8, .82] }); b.box('cobble', sx, 2.25, sz - .15, .8, 1.9, .62, { tint: [.85, .8, .82] }); b.box('stone', sx, 4.15, sz - .15, 1, .14, .82);
  const f = z + 4.79, mouth = (w, y, h, c, k, o) => V.pane([sx - w, y, f + o], [sx + w, y, f + o], [sx + w * .8, y + h, f + o], [sx - w * .8, y + h, f + o], c, k, 1); mouth(.46, .32, .62, '#ff7a28', 1.3, 0); mouth(.32, .32, .36, '#ffc860', 2, .01); for (let i = -2; i <= 2; i++) fine.box('stone', sx + i * .24, .92 + (2 - Math.abs(i)) * .05, f + .02, .21, .2, .1, { tint: [1.4, 1.3, 1.25] }); fine.box('stone', sx, .2, f + .1, 1.3, .12, .3, { tint: [1.2, 1.15, 1.1] }); A.round.push({ x: sx - .4, z: sz, r: .5 }, { x: sx + .4, z: sz, r: .5 });
  V.door(F, .45, 1.35, 1.5, { leaves: 2, tint: [.8, .72, .7], frame: [.8, .8, .8] }); for (const [u, y, w, h] of [[.3, 1.67, .07, .2], [.6, 1.67, .07, .2], [.45, 1.65, .3, .07]]) F.box('iron', u, y, .07, w, h, .05, { tint: [1.8, 1.8, 1.9] }); // a horseshoe over the door
  V.window(F, 1.85, .95, .6, .42, { bars: [2, 0], color: '#ff9a48' }); V.window(S, 0, .72, 1.9, .62, { bars: [5, 1], color: '#ff9a48', frame: [.8, .8, .85] }); S.box('beam', 0, 1.95, .02, 3.9, .14, .08); S.box('plank', 0, 2.55, .03, .6, .55, .08, { tint: [.6, .6, .65] });
  V.sign(F, 1.38, 1.72, [.4, .3, .26], (put) => { const c = [1.1, 1.12, 1.25]; put(.5, .66, .74, .2, c); put(.5, .46, .26, .26, c); put(.5, .28, .52, .13, c); }, .6);
  // anvil on its stump, coal, water to cool the iron, and a rack of tools by the side window
  const ax = x + .15, az = z + 5.55; b.whole(() => { b.shape('bark', cyl(.27, .31, .4, 8), ax, 0, az); b.box('iron', ax, .4, az, .3, .14, .22); b.box('iron', ax + .05, .54, az, .8, .16, .28, { tint: [1.35, 1.35, 1.4] }); }); fine.box('iron', ax - .05, .7, az, .34, .05, .07, { tint: [5, 2, .7] }); { const p = M.p([ax, 0, az]); A.anvil = { x: p[0], z: p[2] }; } A.round.push({ x: ax, z: az, r: .42 });
  fine.whole(() => { for (let i = 0; i < 16; i++) { const a = hash(i, 3) * 6.28, r = hash(i, 4) * .42; fine.shape('rock', ball(.12 + hash(i, 5) * .08, 0), x + 3.95 + Math.cos(a) * r, .1 + (.42 - r) * .55, z + 4.72 + Math.sin(a) * r * .6, { tint: [.4, .38, .45], turn: i }); } fine.box('beam', x + 5.45, 0, z + 2.6, .4, .42, 1.2); fine.box('slate', x + 5.45, .42, z + 2.6, .28, .02, 1.05, { tint: [.9, 1.2, 1.4], low: 1 });
    const T = x + 5.12; fine.box('beam', T, 1.02, z + .8, .08, .1, 1.1); for (const [e, l, m] of [[-.4, .6, 'iron'], [-.13, .75, 'plank'], [.14, .55, 'iron'], [.4, .7, 'plank']]) { fine.box(m, T + .07, 1.05 - l, z + .8 + e, .05, l, .06, { tint: [1.4, 1.4, 1.4] }); if (m === 'plank') fine.box('iron', T + .08, 1.05 - l, z + .8 + e, .1, .16, .24, { tint: [1.5, 1.5, 1.6] }); } }); A.round.push({ x: x + 4, z: z + 4.7, r: .42 }, { x: x + 5.45, z: z + 2.3, r: .3 }, { x: x + 5.45, z: z + 2.9, r: .3 });
  A.light({ x: sx, y: .9, z: f + 1, color: '#ff7a30', power: 6, range: 5.5, flicker: .3 });
});
// A small house, mended many times and never tidy
export const patchedHouse = house([[1.8, 3], [3.8, 4.95]], (V, x, z) => {
  const { A, fine } = V, rise = 2, H = V.house({ x, z, w: 5, d: 4, h: 1.8, wallTint: [1.12, .88, .72], roof: 'tile', rise, over: .4, beam: [1.1, 1, .95] }), F = H.front(), S = H.side(), blue = [.55, 1, 1.75], on = (v) => H.h + rise * (1 - v / 2.4);
  V.door(F, 1.1, .74, 1.3, { half: true, tint: blue, frame: [1.1, 1, 1] }); V.window(F, -.95, .8, .8, .5, { bars: [2, 0], shutters: blue, flowers: [RED, [1.1, .6, .75]] }); V.window(S, -.7, .85, .4, .4, { bars: [1, 1] }); V.window(S, .85, .72, .7, .62, { shutters: blue }); V.round(S, 0, 2.55, .3, { color: '#ffd27a' });
  // a window in the roof, and tiles that did not match
  { const v = 1.35, u = -.9, y = on(v) - .1, zf = H.cz + v, X = H.cx + u; V.b.box('plaster', X, y, zf - .75, 1.05, .95, 1.5, { tint: [1.12, .88, .72], low: .9 }); V.roof('tile', 'plaster', X, y + .9, zf - .75, 1.05, .5, 1.5, { axis: 'z', over: .16, tint: [1.15, .85, .8], endTint: [1.12, .88, .72] }); const at = (k, Y, o = 0) => [X + k, Y, zf + o], W = { at, box: (m, k, Y, o, w, h, d, op) => fine.box(m, X + k, Y, zf + o, w, h, d, op), pane: (k, Y, w, h, c, q, f) => V.pane(at(k - w / 2, Y, .05), at(k + w / 2, Y, .05), at(k + w / 2, Y + h, .05), at(k - w / 2, Y + h, .05), c, q, f) }; V.window(W, 0, y + .34, .5, .48, { bars: [1, 1] }); }
  const patchOn = (u, v, w, d, m, tint) => { const o = .035, a = v + d / 2, c = v - d / 2, X = H.cx + u; V.fine.quad(m, [X - w / 2, on(a) + o, H.cz + a], [X + w / 2, on(a) + o, H.cz + a], [X + w / 2, on(c) + o, H.cz + c], [X - w / 2, on(c) + o, H.cz + c], [[0, 0], [w / 2, 0], [w / 2, d * .7], [0, d * .7]], [.95, .95, 1, 1], tint); }; patchOn(.9, 1.2, .9, .8, 'slate', [1.2, 1.1, 1]); patchOn(1.7, .5, .7, .55, 'plank', [1.2, 1.1, 1]); patchOn(.2, .45, .6, .5, 'slate', [1, 1.2, 1.1]); patchOn(-2.1, 1.7, .6, .7, 'plank', [1.3, 1.15, 1]);
  V.chimney(H.cx + 1.3, H.h + .5, H.cz - .5, { h: 2.15 });
  // a kite caught on the chimney. Its tail still flies
  { const X = H.cx + 1.02, y = H.h + 2.75, Z = H.cz + .1, c = [X, y, Z], K = [[0, -.55], [.36, .08], [0, .4], [-.36, .08]].map(([a, h]) => [X + a, y + h, Z + .02 - a * .5]); for (const [i, t] of [[0, [1.7, .34, .28]], [1, [1.8, 1.15, .25]], [2, [1.7, .34, .28]], [3, [1.8, 1.15, .25]]]) V.cloth(c, K[i], K[(i + 1) % 4], c, t, [.1, .3, .3, .1]); let p = K[0]; for (let i = 0; i < 6; i++) { const q = [p[0] + .12, p[1] - .06 - (i % 2) * .05, p[2] + .16], s = .4 + i * .25; V.cloth(p, q, [q[0], q[1] + .05, q[2]], [p[0], p[1] + .05, p[2]], CREAM, [s, s + .25, s + .25, s]); if (i % 2) V.swing(q[0], q[1] - .05, q[2], .14, .12, .04, i % 4 === 1 ? GOLD : RED, s + .25); p = q; } }
  fine.whole(() => { fine.shape('cloth', ball(.17, 1), x - .9, .17, z + 4.5, { tint: RED }); });
  A.light({ x: H.cx - .9, y: 1, z: z + 5, color: '#ffa94e', power: 2.4, range: 4, flicker: .06 });
});
// A thatched shop with a counter towards the square. It is boarded up, and nothing opens it yet: town().shop.set() does.
// Returns { x, z, open, set() }. x, z: where to stand at the counter
export const shutShop = house([[1.95, 3.1], [4.05, 5.2]], (V, x, z, M) => {
  const { A, fine, b } = V, shut = new THREE.Group(), open = new THREE.Group(), V2 = new Village(A, open, null), H = V.house({ x, z, w: 5, d: 4, h: 1.95, wallTint: [1.18, 1.02, .8], roof: 'pale', roofTint: [.82, .72, .66], rise: 2.1, over: .4, beam: [.85, .8, .8] }), F = H.front(), S = H.side(), S2 = { ...S, box: (m, u, y, o, w, h, d, op) => { const [X, Y, Z] = S.at(u, y, o); V2.fine.box(m, X, Y, Z, d, h, w, op); }, pane: (u, y, w, h, c, k, f, o = .07) => V2.pane(S.at(u - w / 2, y, o), S.at(u + w / 2, y, o), S.at(u + w / 2, y + h, o), S.at(u - w / 2, y + h, o), c, k, f) };
  for (const s of [-1, 1]) b.box('pale', H.cx, H.h - .16, H.cz + s * 2.32, 5.8, .24, .24, { tint: [.7, .6, .55] }); b.box('pale', H.cx, H.h + 2.03, H.cz, 5.85, .2, .5, { tint: [.68, .55, .5] }); // thatch is thick: its edge and its ridge
  V.door(F, -1.2, .8, 1.32, { tint: [1.25, .75, .6] }); V.window(F, .8, .75, 1.1, .6, { shut: [.95, .9, .9] }); 
  // the counter: a wide opening in the end wall. Boards over it, for now
  S.box('beam', 0, .62, .01, 2.5, 1.1, .08); S.box('beam', 0, .6, .2, 2.7, .1, .5, { cast: true }); for (const e of [-1.2, 1.2]) S.box('beam', e, 0, .36, .1, .6, .1); const boards = new Build(); for (let i = 0; i < 4; i++) { const [X, Y, Z] = S.at(0, .74 + i * .235, .07); boards.box('plank', X, Y, Z, .06, .21, 2.3, { tint: [.9, .88, .9] }); } for (const e of [-.8, .8]) { const [X, Y, Z] = S.at(e, .72, .11); boards.box('beam', X, Y, Z, .04, .96, .12); } boards.mesh(shut, { cast: false }); V.group.add(shut);
  V.round(S, 0, 2.85, .34, { color: '#8f86b8', k: .5 }); V.sign(S, -1.7, 1.86, WOOD, () => {}, .6); V2.sign(S, -1.7, 1.86, WOOD, (put) => { put(.5, .45, .74, .34, [1.15, .7, .3]); put(.5, .62, .54, .16, [1.3, .85, .4]); for (const e of [.32, .5, .68]) put(e, .56, .06, .24, [.75, .42, .2]); }, .6);
  // the oven stands out at the back corner, with its own chimney
  V.chimney(H.cx - 1.2, H.h + .6, H.cz - .7, { w: .7, h: 2.3, tint: [1.1, .85, .75] }); fine.whole(() => { for (const [i, y] of [[0, 0], [1, 0], [2, 0], [.5, .22], [1.5, .22], [1, .44]]) { const g = new THREE.CylinderGeometry(.12, .12, .7, 7).rotateX(Math.PI / 2); fine.shape('bark', g, x + 3.3 + i * .25, .12 + y, z + 4.45, { tint: [1.3, 1.2, 1.1] }); } }); A.round.push({ x: x + 3.4, z: z + 4.45, r: .35 }, { x: x + 3.8, z: z + 4.45, r: .35 }, { x: x + 5.3, z: H.cz - 1, r: .3 }, { x: x + 5.3, z: H.cz, r: .3 }, { x: x + 5.3, z: H.cz + 1, r: .3 });
  // open: light, a striped cloth, and loaves on the counter
  S2.pane(0, .72, 2.3, .94, '#ffae50', 1.15, .3); S2.box('beam', 0, 1.18, .1, 2.3, .06, .1); V2.awning(S2, 0, 1.92, 2.9, .95, .42, [RED, CREAM]); const loaf = (u, y, o, w, t) => { const [X, Y, Z] = S.at(u, y, o); V2.fine.whole(() => V2.fine.shape('cloth', ball(.14, 1), X, Y + .06, Z, { scale: [.9, .75, w], tint: t, low: .6 })); }; for (const [u, w, t] of [[-1, 1.5, [1.1, .62, .26]], [-.55, 1, [1.25, .8, .4]], [-.2, 1, [1.2, .72, .34]], [.35, 1.7, [1.05, .58, .24]], [.95, 1.1, [1.25, .8, .4]]]) loaf(u, .7, .26, w, t); for (const u of [-.8, -.45, -.1, .3, .65]) loaf(u, 1.24, .12, 1, [.85, .5, .24]); 
  const l = A.light({ x: x + 6, y: 1.1, z: H.cz, color: '#ffb45e', power: 0, range: 5.5, flicker: .06 }); V2.finish(); open.visible = false; V.group.add(open); cat(V, x + 4.1, 4.18, z + 2, [1.15, 1.08, 1]); const [X0, , Z0] = M.p([x + 6.1, 0, H.cz]), o = { x: X0, z: Z0, open: false, set() { o.open = open.visible = true; shut.visible = false; l.power = 4.5; } }; return o;
});
// ---- the houses of Mill Row
// The cart house: a barn end with a loft, and a sack on its way up
export const cartHouse = house([[2.15, 3.15], [4.45, 5.5]], (V, x, z) => {
  const { A, fine } = V, rust = [1.35, .72, .55], H = V.house({ x, z, w: 5, d: 4, h: 2.15, foot: .95, walls: 'plank', wallTint: rust, roof: 'slate', roofTint: [1.15, .95, .82], rise: 2.3, axis: 'z', over: .35, beam: [1.2, 1.1, 1] }), F = H.front(), S = H.side(), teal = [.6, 1.15, 1.2];
  V.door(F, -.2, 1.8, 1.72, { leaves: 2, tint: teal, frame: [1.3, 1.2, 1.1] }); for (const s of [-1, 1]) F.box('beam', -.2 + s * .45, .3, .1, .08, 1.15, .02, { lean: s * .55, tint: [1.4, 1.3, 1.2] });
  F.box('beam', -.2, 2.28, .02, 1.05, .98, .08, { tint: [1.3, 1.2, 1.1] }); F.pane(-.2, 2.36, .85, .8, '#ffb050', 1.15, .3, .08); for (const s of [-1, 1]) F.box('plank', -.2 + s * .72, 2.36, .1, .4, .8, .06, { tint: teal });
  F.box('beam', -.2, 3.42, .55, .16, .16, 1.3); { const [X, , Z] = F.at(-.2, 0, 1.05); V.swing(X, 2.3, Z, .04, 1.15, .04, [.75, .65, .45], .5, 0); V.swing(X, 1.75, Z, .42, .58, .36, [.72, .64, .47], .8, .5); V.swing(X, 2.3, Z, .2, .12, .18, [.6, .5, .36], .5, .5); }
  V.window(F, 1.6, 1.1, .5, .5, { bars: [1, 1], frame: [1.3, 1.2, 1.1] }); V.window(S, -.8, 1.05, .6, .55, { shutters: teal }); V.window(S, .9, 1.05, .6, .55, { shutters: teal });
  for (const [k, u, R] of [[0, 1.75, .5], [1, 1.1, .42]]) { const [X, , Z] = F.at(u, 0, .22 + k * .12); wheel(V, X, R, Z, R, .12); } A.round.push({ x: H.cx + 1.4, z: z + 4.3, r: .4 }, { x: H.cx + 1.9, z: z + 4.3, r: .3 });
  V.chimney(H.cx + 1.4, H.h + .4, H.cz - .9, { h: 1.7, w: .42 }); A.light({ x: H.cx - .2, y: 1.6, z: z + 5.2, color: '#ffa94e', power: 2.4, range: 4.2, flicker: .06 });
});
// The gardener's: green slates, ivy up the walls, a glass lean-to and pumpkins
export const gardenHouse = house([[1.85, 2.95], [3.9, 5]], (V, x, z) => {
  const { A, fine } = V, H = V.house({ x, z, w: 5, d: 4, h: 1.85, wallTint: [1.1, 1.12, .95], roof: 'slate', roofTint: [.95, 1.35, .72], rise: 2.05, over: .42, beam: [1.15, 1.05, .9] }), F = H.front(), S = H.side(), sun = [1.75, 1.25, .5];
  V.door(F, 1.05, .76, 1.36, { tint: sun, half: true, frame: [1.2, 1.1, 1] }); V.window(F, -1, .72, 1.35, .62, { bars: [3, 1], flowers: [[1.15, .8, .3], [.75, .5, .95], [1.05, .4, .45]] }); V.window(F, 1.95, .95, .36, .36, { bars: [1, 1] }); V.round(S, .1, 2.5, .27); V.ivy(F, -2.4, -1.7, .1, 2.1, 46); V.ivy(F, .1, .6, .1, 1.7, 22); V.ivy(S, 1.3, 1.95, .1, 2.6, 46);
  // the lean-to: glass on a wooden frame, with green things inside
  const X = x + 5, D = 1.05, z0 = z + .7, z1 = z + 3.5, h0 = 1.55, h1 = 1.05, frame = { tint: [1.5, 1.45, 1.4] }, g = '#7fae72'; fine.box('cobble', X + D / 2, 0, (z0 + z1) / 2, D, .4, z1 - z0); V.pane([X + D, .4, z1], [X + D, .4, z0], [X + D, h1, z0], [X + D, h1, z1], g, .75, 0); V.pane([X, .4, z1], [X + D, .4, z1], [X + D, h1, z1], [X, h1, z1], g, .6, 0); V.pane([X, h1, z1], [X + D, h1, z1], [X, h0, z1], [X, h0, z1], g, .6, 0); V.pane([X + D, h1, z1], [X + D, h1, z0], [X, h0, z0], [X, h0, z1], g, .95, 0);
  for (let i = 0; i <= 4; i++) { const Z = z1 + (z0 - z1) * i / 4; fine.box('beam', X + D, .4, Z, .06, h1 - .4, .06, frame); for (let k = 0; k < 4; k++) fine.box('beam', X + D * (k + .5) / 4, h0 - (h0 - h1) * (k + 1) / 4 + .02, Z, D / 4 + .02, .1, .05, frame); } fine.box('beam', X + D, h1 - .03, (z0 + z1) / 2, .08, .07, z1 - z0 + .06, frame); for (let i = 0; i < 9; i++) { const Z = z0 + .25 + i * .29, h = .2 + hash(i, 3) * .25; V.swing(X + D + .02, .42, Z, .02, h, .16, [.25, .5 + hash(i, 6) * .3, .25]); }
  for (const e of [.5, 1.4, 2.3]) A.round.push({ x: X + .6, z: z0 + e, r: .6 });
  for (const [a, b, k] of [[.7, .45, .3], [1.3, .6, .22], [1.75, .42, .34], [.25, .75, .18]]) pumpkin(V, x + a, z + 4 + b, k); V.chimney(H.cx - 1.3, H.h + .5, H.cz - .6, { h: 1.9 }); A.light({ x: H.cx + .8, y: 1, z: z + 5, color: '#ffa94e', power: 2.6, range: 4.4, flicker: .06 });
});
// The dyer's: rose walls, round windows, and vats and lengths of cloth in every colour
export const DYES = [[.95, .3, .35], [1.2, .75, .25], [.35, .7, .55], [.3, .5, 1], [.7, .4, .9]];
export const dyersHouse = house([[1.4, 2.45], [2.35, 3.6], [4.05, 5.3]], (V, x, z) => {
  const { A, fine } = V, H = V.house({ x, z, w: 5, d: 4, h: 2.35, up: { y: 1.4, out: .16 }, wallTint: [1.15, .86, .88], roof: 'tile', roofTint: [.95, .85, 1.35], rise: 1.7, over: .34, beam: [.95, .85, .95] }), F = H.front(), U = H.front(.16), S = H.side(), T = H.side(.16), plum = [1.1, .6, 1.25];
  V.door(F, -1.1, .8, 1.25, { tint: plum, arch: true }); V.window(F, .75, .55, 1.5, .55, { bars: [4, 0] }); for (const u of [-1.5, 0, 1.5]) V.round(U, u, 1.95, .25); V.window(S, 0, .55, 1.2, .55, { bars: [3, 0] }); V.window(T, -.9, 1.68, .5, .5, { shutters: plum }); V.window(T, .9, 1.68, .5, .5, { shutters: plum }); V.round(T, 0, 3.05, .24);
  V.sign(F, -.29, 1.4, WOOD, (put) => DYES.forEach((t, i) => put(.14 + i * .18, .5, .15, .62, t)), .58);
  [[5.75, 1], [6.35, 1.75], [5.65, 2.3]].forEach(([a, b], i) => { fine.whole(() => { fine.shape('plank', cyl(.42, .36, .55, 10), x + a, 0, z + b); fine.shape('iron', cyl(.44, .43, .07, 10), x + a, .38, z + b); fine.shape('cloth', cyl(.37, .37, .02, 10), x + a, .54, z + b, { tint: DYES[[3, 0, 1][i]].map(v => v * .6), low: 1 }); }); A.round.push({ x: x + a, z: z + b, r: .44 }); });
  const hang = V.line(x + 5.7, x + 9.3, z + 4.4, 1.75); DYES.forEach((t, i) => hang(.12 + i * .19, .54, i % 2 ? 1.05 : 1.25, t)); V.chimney(H.cx + 1.5, H.h + .4, H.cz - .7, { h: 1.7, tint: [1.1, .9, 1] }); A.light({ x: H.cx + 2.6, y: 1.2, z: z + 5, color: '#ffa94e', power: 2.6, range: 4.6, flicker: .06 });
});
// The toll house on the trade road, left when the traders stopped coming. The striped bar still points at the sky. bar: where its post stands
// It stands on 5 x 4
export const tollHouse = (V, x, z, bar) => bigger(V.A, { o: [x, z], x: 1.25, z: 4 / 3, y: [[0, 0], [1.9, 3], [3.7, 4.85]] }, () => {
  const { A, fine } = V, H = V.house({ x, z, w: 4, d: 3, h: 1.9, wallTint: [.95, .92, .95], roof: 'slate', roofTint: [.8, .85, .8], rise: 1.8, axis: 'z', over: .3 }), F = H.front(), S = H.side(); V.door(S, .75, .8, 1.35, { tint: [.7, .85, .8], frame: [.9, .9, .9] }); V.window(S, -.6, .75, .9, .6, { shut: [.85, .82, .85] }); V.window(F, 0, .8, .7, .6, { shut: [.85, .82, .85] }); V.round(F, 0, 2.5, .25, { color: '#8f86b8', k: .35 }); V.ivy(F, -1.9, -.6, .1, 2.4, 50); V.ivy(S, -1.45, -1, .1, 1.9, 24); V.chimney(H.cx - .9, H.h + .5, H.cz - .5, { h: 1.6 });
  const B = { x: x + (bar.x - x) / 1.25, z: z + (bar.z - z) * .75 }; fine.whole(() => { fine.shape('stone', cyl(.3, .36, .3, 7), B.x, 0, B.z); fine.box('beam', B.x, .2, B.z, .22, 1.1, .22); }); for (let i = 0; i < 8; i++) fine.box('cloth', B.x + .08 + i * .13, 1.1 + i * .36, B.z + .16, .15, .37, .13, { tint: i % 2 ? CREAM : RED, lean: .13, low: 1 }); fine.whole(() => fine.box('stone', B.x - .15, .85, B.z + .16, .4, .35, .3)); A.round.push({ x: B.x, z: B.z, r: .36 });
});
// ---- things to leave about
export function wheel(V, x, y, z, r = .46, turn = 0) { V.fine.whole(() => { V.fine.shape('beam', new THREE.CylinderGeometry(r, r, .1, 12).rotateX(Math.PI / 2), x, y, z, { turn, tilt: -.16, tint: [1.2, 1.1, 1] }); V.fine.shape('top', new THREE.CylinderGeometry(r * .76, r * .76, .12, 12).rotateX(Math.PI / 2), x, y, z, { turn, tilt: -.16, tint: [2, 1.8, 1.8] }); for (const t of [[r * 1.6, .07], [.07, r * 1.6]]) V.fine.shape('beam', new THREE.BoxGeometry(t[0], t[1], .15), x, y, z, { turn, tilt: -.16, tint: [1.4, 1.3, 1.2] }); V.fine.shape('iron', new THREE.CylinderGeometry(.08, .08, .2, 6).rotateX(Math.PI / 2), x, y, z, { turn, tilt: -.16, tint: [1.5, 1.5, 1.5] }); }); }
export function pumpkin(V, x, z, r = .3) { V.fine.whole(() => { for (const [a, k] of [[0, 0], [1, .8], [-1, .8]]) V.fine.shape('cloth', ball(r * .85, 1), x + a * r * .32, r * .62, z, { scale: [.8, .78, 1], tint: k ? [1.15, .55, .16] : [1.3, .66, .2], low: .5 }); V.fine.box('bark', x, r * 1.2, z, .07, r * .5, .07, { tint: [.8, 1.2, .7] }); }); V.swing(x + r * .4, r * 1.2, z + r * .3, r * .7, .03, r * .5, [.3, .6, .3]); if (r > .25) V.A.round.push({ x, z, r }); }
export function sacks(V, x, z, n = 3) { V.fine.whole(() => { for (let i = 0; i < n; i++) V.fine.shape('cloth', ball(.34, 1), x + [0, .55, .25, -.45][i], [.26, .24, .72, .22][i], z + [0, .15, .05, .3][i], { scale: [1, .9, .8], wob: .06, tint: [.84, .74, .54], low: .55 }); }); V.A.round.push({ x: x + .2, z, r: .55 }); }
export function scarecrow(V, x, z) { V.fine.whole(() => { V.fine.box('beam', x, 0, z, .1, 1.7, .1); V.fine.box('beam', x, 1.18, z, 1.5, .08, .08); V.fine.shape('cloth', ball(.24, 1), x, 1.78, z, { tint: [1.1, .9, .55] }); V.fine.shape('pale', cone(.42, .12, 8), x, 1.92, z); V.fine.shape('pale', cone(.2, .36, 8), x, 1.96, z); }); V.swing(x, .55, z, .55, .78, .3, [.4, .52, .85], .35, 0); for (const s of [-1, 1]) V.swing(x + s * .5, .95, z, .5, .34, .22, [.36, .47, .78], .5, .15); V.swing(x, 1.28, z + .03, .5, .14, .34, RED, .1); for (const s of [-1, 1]) V.swing(x + .08 + s * .07, 1.76, z + .24, .05, .06, .02, INK); V.A.round.push({ x, z, r: .25 }); }
export function stump(V, x, z, axe) { V.fine.whole(() => { V.fine.shape('bark', cyl(.32, .4, .4, 8), x, 0, z); V.fine.shape('plank', cyl(.29, .29, .02, 8), x, .4, z, { tint: [1.5, 1.4, 1.2] }); if (axe) { V.fine.box('plank', x - .05, .5, z, .07, .75, .07, { lean: .4, tint: [1.4, 1.3, 1.1] }); V.fine.box('iron', x - .02, .4, z, .3, .2, .08, { tint: [1.8, 1.8, 1.9] }); } }); V.A.round.push({ x, z, r: .4 }); }
export function logs(V, x, z) { V.fine.whole(() => { for (const [i, y] of [[0, 0], [1, 0], [2, 0], [3, 0], [.5, .26], [1.5, .26], [2.5, .26], [1, .52], [2, .52]]) { V.fine.shape('bark', new THREE.CylinderGeometry(.15, .15, 1.1, 7).rotateX(Math.PI / 2), x + i * .3 - .45, .15 + y, z, { tint: [1.2, 1.15, 1.1] }); V.fine.shape('plank', new THREE.CylinderGeometry(.11, .11, .02, 7).rotateX(Math.PI / 2), x + i * .3 - .45, .15 + y, z + .56, { tint: [1.6, 1.4, 1.2] }); } }); V.A.round.push({ x: x - .3, z, r: .5 }, { x: x + .3, z, r: .5 }); }
export function milestone(V, x, z) { V.fine.whole(() => { V.fine.box('stone', x, 0, z, .5, .7, .3, { tint: [1.35, 1.3, 1.3], turn: .5 }); V.fine.shape('stone', new THREE.CylinderGeometry(.25, .25, .3, 8).rotateX(Math.PI / 2), x, .7, z, { tint: [1.35, 1.3, 1.3], turn: .5 }); }); V.A.round.push({ x, z, r: .32 }); }
// a market stall: a counter under a striped cloth. wares: tints of what is left on it
export const stall = (V, x, z, tints, wares = []) => bigger(V.A, { o: [x, z], x: 1.15, z: 1.15, y: [[0, 0], [1, 1.25]] }, () => { const { b, fine, A } = V, W = { at: (u, y, o = 0) => [x + u, y, z - .4 + o], box: (m, u, y, o, w, h, d, op) => fine.box(m, x + u, y, z - .4 + o, w, h, d, op) }; b.whole(() => { b.box('plank', x, 0, z + .2, 2.2, .75, .7, { tint: [1.1, 1, .95] }); for (const e of [-1.1, 1.1]) for (const [o, h] of [[-.4, 2.15], [.75, 1.6]]) b.box('beam', x + e, 0, z + o, .1, h, .1); }); fine.whole(() => { fine.box('beam', x, .74, z + .2, 2.35, .08, .85); wares.forEach((t, i) => { fine.box('plank', x - .75 + i * .5, .82, z + .2, .42, .14, .5); for (let k = 0; k < 5; k++) fine.shape('cloth', ball(.09, 0), x - .85 + i * .5 + (k % 3) * .11, .98, z + .08 + (k % 2) * .2, { tint: t }); }); }); V.awning(W, 0, 2.15, 2.4, 1.25, .5, tints); for (const e of [-.7, 0, .7]) A.round.push({ x: x + e, z: z + .15, r: .5 }); });
// ---- things for the square
export function bench(V, x, z, along = 'x') { const f = V.fine, a = along === 'x', B = (m, u, y, v, w, h, d) => f.box(m, x + (a ? u : v), y, z + (a ? v : u), a ? w : d, h, a ? d : w, { tint: [1.15, 1.1, 1.05] }); f.whole(() => { B('plank', 0, .34, 0, 1.4, .08, .42); for (const e of [-.55, .55]) B('beam', e, 0, 0, .12, .34, .36); }); V.A.round.push(...[-.45, 0, .45].map(e => ({ x: x + (a ? e : 0), z: z + (a ? 0 : e), r: .26 }))); }
export function cat(V, x, y, z, tint = [.95, .55, .25]) { const s = (a, b, c, w, h, d, t = tint, f = 0, g = f) => V.swing(x + a, y + b, z + c, w, h, d, t, f, g), dark = tint.map(v => v * .7); s(0, 0, 0, .42, .2, .24); s(-.08, .2, 0, .06, .02, .2, dark); s(.08, .2, 0, .06, .02, .2, dark); s(.24, .08, .06, .2, .2, .2); for (const e of [-.06, .06]) s(.24 + e, .28, .06, .05, .06, .05); s(.3, .14, .165, .03, .03, .01, INK); s(.19, .14, .165, .03, .03, .01, INK); s(-.2, -.24, .14, .06, .3, .06, dark, 1, 0); }
export function planter(V, x, z, tints, r = .42) { V.fine.whole(() => { V.fine.shape('stone', cyl(r, r * .8, .36, 8), x, 0, z, { tint: [1.2, 1.15, 1.1] }); V.fine.shape('top', cyl(r * .85, r * .85, .02, 8), x, .35, z); }); for (let i = 0; i < 16; i++) { const a = hash(i, x * 7) * 6.28, q = Math.sqrt(hash(i, z * 7, 1)) * r * .75, h = .14 + hash(i, 5, 2) * .2; V.swing(x + Math.cos(a) * q, .36, z + Math.sin(a) * q, .06, h, .06, [.3, .58, .3], 0, .3); if (i % 3) V.swing(x + Math.cos(a) * q, .36 + h, z + Math.sin(a) * q, .12, .09, .12, tints[i % tints.length], .3); } V.A.round.push({ x, z, r }); }
