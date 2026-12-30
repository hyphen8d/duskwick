// Color and morning. A place with A.heart is gray until its tower is lit: { x, z: where the color comes from, whole: it has come already, home: a circle that never lost it, own: how much of the place's own light (mood) shows, lantern: his lantern shines no brighter, mist: how pale the mist gets by morning (1 = as on the Moor) }. Only the hero's lantern and the lamps show its colors (uWake in view.js).
// Every tower that burns, wherever it stands, also moves the light one step from night to morning (SKY).
import * as THREE from 'three';
import { U } from './view.js';
import { Px } from './art/kit.js';
import { drift, hash } from './tex.js';
import { TALK } from './words.js';
const len = Math.hypot, mix = (a, b, k) => a + (b - a) * k, FAR = 120, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], PETALS = ['#f2768c', '#ffd45e', '#b48cf0', '#ffffff', '#ff9a5a'];
// how far he sees in a place whose tower burns, with so many towers lit
export const SIGHT = [9, 11, 13, 15, 22, 60];
// how many of the five towers burn
export const towers = (S) => [S, S.wood, S.moor, S.mere, S.works].filter(o => o?.done > 0).length;
// the light with so many towers lit. dim: the color of the Dim and the mist. sun: where the moon or the sun stands. rim: how dark the corners are. cloud: how strong the clouds' shadows are
const SKY = [
  { sky: '#7484b4', ground: '#34343f', hemi: .72, moon: '#9db2ff', moonI: .7, lantern: 8, dim: [.012, .008, .03], sun: [11, 24, -6], rim: .85, cloud: 0 },
  { sky: '#7f8fc0', ground: '#3f3d48', hemi: .85, moon: '#a8baff', moonI: .95, lantern: 8, dim: [.016, .011, .042], sun: [11, 24, -6], rim: .8, cloud: 0 },
  { sky: '#8c9ccc', ground: '#4c4650', hemi: 1, moon: '#b8c4ff', moonI: 1.25, lantern: 7.5, dim: [.022, .016, .06], sun: [12, 23, -6], rim: .75, cloud: 0 },
  { sky: '#a59fd6', ground: '#5a4a5c', hemi: 1.2, moon: '#d0beff', moonI: 1.6, lantern: 6.5, dim: [.045, .028, .1], sun: [13, 21, -7], rim: .65, cloud: .1 },
  { sky: '#c4a6cc', ground: '#6e5464', hemi: 1.35, moon: '#ffb49c', moonI: 2.3, lantern: 5, dim: [.17, .085, .17], sun: [15, 17, -8], rim: .5, cloud: .2 },
  { sky: '#c8d4ee', ground: '#8a7460', hemi: 1.6, moon: '#ffd49a', moonI: 3.4, lantern: 2.5, dim: [.5, .34, .34], sun: [17, 14, -9], rim: .3, cloud: .3 },
];
// the town has no light of its own in ZONES (main.js)
export const TOWN = { sky: '#7f8fd0', ground: '#4a3a50', hemi: .9, moon: '#a9b8ff', moonI: 1.5, lantern: 2, lanternR: 6 };
const C = new THREE.Color(), D = new THREE.Color(), hue = (c, a, b, k) => c.copy(C.set(a).lerp(D.set(b), k));

// ---- flowers that come back with the color, thick in some spots and thin in others. Nothing to find is covered (keep)
const flower = (stem, dots, col, eye) => { const p = new Px(14, 13); for (const [x, y] of dots) { p.line(x + 1, 12, x, y + 1, stem); p.set(x + 1, 10, '#6fa45c'); p.rect(x - 1, y - 1, 3, 3, col); p.set(x, y, eye); } return p; };
export const FLOWERS = [flower('#4c7a4a', [[3, 6], [8, 4], [11, 8]], '#e8505e', '#5a1a2a'), flower('#4c7a4a', [[2, 7], [6, 5], [10, 7]], '#fff6e6', '#ffc83a'), flower('#467048', [[3, 4], [7, 7], [11, 5]], '#6f8cf0', '#e0e8ff'), flower('#4c7a4a', [[4, 5], [8, 7], [12, 5]], '#ffc83a', '#c87818'), flower('#467048', [[3, 7], [7, 4], [11, 7]], '#f28ab8', '#fff0c8')];
// on: the ground they grow on. thick: how many. off(x, z): not here
export function meadow(A, keep = [], { on = ['grass'], thick = 1, off = () => false } = {}) {
  const R = (i, k) => hash(i, k, 77), spots = A.blooms = [], all = [...A.round, ...keep]; for (let i = 0, n = A.w * A.h * 1.9 * thick; i < n; i++) {
    const x = 1 + R(i, 1) * (A.w - 2), z = 1 + R(i, 2) * (A.h - 2), v = drift(x * .28, z * .28, 41); if (v < .5 && R(i, 3) > .12 || A.solid(x, z) || !on.includes(A.under(x, z)) || off(x, z) || all.some(c => len(c.x - x, c.z - z) < (c.r || .5) + .2)) continue;
    spots.push([x, z, Math.floor(R(i, 4) < .82 ? drift(x * .16, z * .16, 42) * 7.5 : R(i, 5) * 5) % 5]);
  } return spots;
}

// ---- where sheep graze once it is morning, and where the travelers stand
const FLOCK = [[35.6, 33.4], [32.6, 31.8], [37.4, 31.6], [30.4, 34], [45.2, 29.4], [22.6, 47.4]], WALKERS = [['walker1', 41.6, 27.2], ['walker2', 43, 27]];

export const Dawn = {
  // now: what is shown. sky: how many towers burn, color: how far color has come from the tower
  enter(G, A) { this.now = null; if (!A.heart) return; const sky = towers(G.state), H = A.heart, { whole } = H, mood = G.zone?.mood || TOWN; this.now = { sky, to: sky, color: whole ? FAR : 0, whole, lift: whole ? 1 : 0, mood }; if (H.home) U.uHome.value.set(H.home.x, H.home.z, H.home.r); if (whole && A.follow) A.follow = SIGHT[sky]; this.light(G.view, A); },
  // when all five burn, no creature is left under the open sky. The mines keep theirs
  calm: (G) => !!G.area.heart && towers(G.state) > 4,
  light(V, A) {
    const N = this.now, H = A.heart, i = Math.min(4, Math.floor(N.sky)), k = N.sky - i, a = SKY[i], b = SKY[i + 1], v = (n) => mix(a[n], b[n], k), dim = a.dim.map((d, j) => mix(SKY[0].dim[j], mix(d, b.dim[j], k) * mix(1, H.mist || 1, Math.max(0, N.sky - 3) / 2), N.lift));
    hue(V.hemi.color, a.sky, b.sky, k); hue(V.hemi.groundColor, a.ground, b.ground, k); hue(V.moon.color, a.moon, b.moon, k); V.hemi.intensity = v('hemi') * mix(H.own ? .95 : .85, 1, N.lift); V.moon.intensity = v('moonI') * mix(H.own ? .9 : .7, 1, N.lift); V.base = Math.min(v('lantern'), H.lantern || 9); V.sun.set(...a.sun.map((s, j) => mix(s, b.sun[j], k))); V.post.uniforms.rim.value = v('rim');
    const own = (H.own || 0) * Math.max(0, 1 - N.sky / 5), O = N.mood; if (own) { V.hemi.color.lerp(C.set(O.sky), own); V.hemi.groundColor.lerp(C.set(O.ground), own); V.moon.color.lerp(C.set(O.moon), own); V.hemi.intensity = mix(V.hemi.intensity, O.hemi, own); V.moon.intensity = mix(V.moon.intensity, O.moonI, own); }
    U.uCloud.value = v('cloud') * N.lift; U.uDim.value.set(...dim); V.scene.background.setRGB(...dim); U.uWake.value.set(H.x, H.z, N.color, N.whole ? 0 : 1);
  },
  step(G, A, dt) {
    const N = this.now; if (!N) return; const go = (n, to, v) => { N[n] += Math.sign(to - N[n]) * Math.min(Math.abs(to - N[n]), dt * v); }; if (N.sky !== N.to || N.lift < 1 && N.color || !N.whole) { go('sky', N.to, .8); go('lift', N.color ? 1 : 0, .6); this.light(G.view, A); }
    for (const o of this.flock || []) if (o.of === A) this.graze(G, A, o, dt);
    // butterflies keep to their own patch of flowers, so they stay where they are while the hero walks
    if (N.whole && N.to > 3 && A.blooms) { const F = G.view.focus; for (let i = 0; i < 40; i++) { const [X, Z] = A.blooms[Math.floor(hash(i, 1, 5) * A.blooms.length)]; if (len(X - F.x, Z - F.z) > 17) continue; const t = G.t * (.5 + hash(i, 3) * .4) + i * 7; G.sparks.add({ x: X + Math.sin(t) * 1.6 + Math.sin(t * 2.3) * .5, y: .8 + Math.sin(t * 3) * .3, z: Z + Math.cos(t * .8) * 1.4, life: dt * 1.5, color: PETALS[i % 4], size: Math.sin(G.t * 16 + i) > 0 ? 4 : 2, bright: 1 }); } }
  },
  // ---- the scene: how the place looks just before its tower is lit
  dusk(G, A) { const N = this.now; Object.assign(N, { color: 0, whole: false, lift: 0, sky: Math.max(0, towers(G.state) - 1) }); N.to = N.sky; this.light(G.view, A); },
  // color runs out from the tower. The camera follows its edge along the road: a list of [x, z]
  async sweep(G, A, road, secs = 7) {
    const N = this.now, T = A.heart, legs = road.slice(1).map((b, i) => len(b[0] - road[i][0], b[1] - road[i][1])); N.to = towers(G.state);
    for (let start = G.t, t = 0; t < secs; t = G.t - start) {
      N.color = 1.5 + 2.4 * t + .55 * t * t; U.uGleam.value = Math.min(1, t * 2) * Math.min(1, (secs - t) / 1.6); if (G.spot) G.spot.r = Math.max(6, N.color + 3); let s = Math.max(0, N.color - 5) * 1.15, i = 0; while (i < legs.length - 1 && s > legs[i]) s -= legs[i++]; const k = Math.min(1, s / legs[i]), [a, b] = [road[i], road[i + 1]], F = G.view.focus; G.pan = { x: mix(a[0], b[0], k), z: mix(a[1], b[1], k) };
      for (let n = 0; n < 3; n++) { const w = Math.random() * 6.283, x = T.x + Math.cos(w) * N.color, z = T.z + Math.sin(w) * N.color; if (len(x - F.x, z - F.z) < 15) G.sparks.add({ x, y: .3, z, vx: Math.cos(w) * 1.5, vz: Math.sin(w) * 1.5, vy: 1.6 + Math.random(), g: 1.4, drag: .6, life: 1.5, color: [...PETALS, ...GOLD][Math.floor(Math.random() * 8)], size: 3, bright: 1.2 }); } await G.wait(.001);
    }
    U.uGleam.value = 0; Object.assign(N, { color: FAR, whole: true }); this.light(G.view, A);
  },
  // ---- when all five burn: sheep in the grass, and two travelers who have stopped by the tower
  morning(G, A) {
    A.sprites ||= []; this.flock = FLOCK.map(([x, z]) => { const s = G.herd(); s.at(x, z); A.sprites.push(s); return { of: A, s, x, z, X: x, Z: z, t: 1 + Math.random() * 6 }; });
    for (const [who, x, z] of WALKERS) { const f = G.person({ who, x, z }), o = G.things.at(-1); A.round.push({ x, z, r: .4 }); o.use = async () => { G.busy++; await G.aside(f); G.busy--; G.say(TALK[who]); }; }
  },
  graze(G, A, o, dt) {
    const h = G.hero; o.t -= dt; if (o.t < 0) { o.t = 3 + Math.random() * 6; const a = Math.random() * 6.283, to = { x: o.X + Math.cos(a) * 1.3, z: o.Z + Math.sin(a) * 1.3 }; if (!A.solid(to.x, to.z) && A.sees(o, to)) o.to = to; }
    let walks = false; if (o.to) { const x = o.to.x - o.x, z = o.to.z - o.z, d = len(x, z), v = .7 * dt; if (d <= v || len(o.to.x - h.x, o.to.z - h.z) < 1) o.to = null; else { walks = true; o.x += x / d * v; o.z += z / d * v; o.s.face(x, z); } }
    // a sheep steps out of the hero's way
    const x = o.x - h.x, z = o.z - h.z, d = len(x, z); if (d < .8 && d > .01) { const p = { x: o.x, z: o.z, r: .3 }; A.move(p, x / d * dt * 2.4, z / d * dt * 2.4); o.x = p.x; o.z = p.z; walks = true; }
    o.s.play(walks ? 'walk' : 'idle'); o.s.step(dt); o.s.at(o.x, o.z);
  },
};
