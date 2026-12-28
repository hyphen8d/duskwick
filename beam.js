// Beam: when the hero has jumped to his lantern, a line of light stays behind him for a moment and burns whatever it touches. It needs no button of its own.
//   G.beam = { x0, z0, x1, z1, t }      the line that burns now, t: seconds left
// Knots of black roots are made for it. Beam.tangle(G, A, { id, x, z, r, prize }) puts one down across a path, once for the whole game: the ids are kept in state.mere.burnt.
// They are listed in area.tangles as { id, x, z, r, open(), burnt }, and a zone's hook beamed(G, tangle) hears of each that burns.
import * as THREE from 'three';
import { Build, cone, glow } from './geo.js';
import { hash } from './tex.js';
import { TALK } from './words.js';
const len = Math.hypot, FIRE = ['#fff6dc', '#ffe7a8', '#ffc25e', '#ff9a3c'];
// last: seconds. wide: how far from the line it burns. dmg, big: for creatures, and for apprentices and Dimkeepers. every: seconds between two burns
export const BEAM = { last: 3, wide: .75, dmg: 2, big: 1, every: .45 };
const CORE = glow('#fff2c8', 2.6), EDGE = Object.assign(glow('#ffb04a', 1.7), { transparent: true, opacity: .5, depthWrite: false }), BAR = new THREE.BoxGeometry(1, 1, 1);
// how far a point is from the line
const off = (B, x, z) => { const i = B.x1 - B.x0, j = B.z1 - B.z0, t = Math.max(0, Math.min(1, ((x - B.x0) * i + (z - B.z0) * j) / (i * i + j * j || 1))); return len(x - B.x0 - i * t, z - B.z0 - j * t); };
export const Beam = {
  has: (G) => !!G.state.mere?.beam,
  // from and to: where the jump began and where it ended
  cast(G, from, to) {
    if (!this.has(G)) return; this.end(G); const l = len(to.x - from.x, to.z - from.z); if (l < .5) return; const g = new THREE.Group(), mid = { x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 }; for (const [m, w] of [[CORE, .1], [EDGE, .34]]) { const o = new THREE.Mesh(BAR, m); o.scale.set(l, w, w); g.add(o); } g.position.set(mid.x, .55, mid.z); g.rotation.y = -Math.atan2(to.z - from.z, to.x - from.x); G.view.scene.add(g);
    G.beam = { x0: from.x, z0: from.z, x1: to.x, z1: to.z, t: BEAM.last, g, hit: new Map(), l: [.2, .8].map(k => G.view.light({ x: from.x + (to.x - from.x) * k, y: 1.2, z: from.z + (to.z - from.z) * k, color: '#ffc46a', power: 12, range: 5.5, flicker: .12 })) }; G.sound('beam');
  },
  end(G) { const B = G.beam; if (!B) return; for (const l of B.l) G.view.lights.delete(l); B.g.removeFromParent(); G.beam = null; },
  step(G, dt) {
    const B = G.beam; if (!B) return; B.t -= dt; if (B.t <= 0) { this.end(G); return; } const k = Math.min(1, B.t * 2) * (.9 + Math.sin(G.t * 40) * .1); B.g.children.forEach((o, i) => { o.scale.y = o.scale.z = [.1, .34][i] * k; }); for (const l of B.l) l.power = 12 * k;
    for (let i = 0; i < 2; i++) { const t = Math.random(); G.sparks.add({ x: B.x0 + (B.x1 - B.x0) * t, y: .5, z: B.z0 + (B.z1 - B.z0) * t, vx: Math.random() - .5, vz: Math.random() - .5, vy: 1.2, life: .6, color: FIRE[i + 1], size: 2, bright: 1.8 }); }
    for (const f of G.foes) if (!f.gone && f.st !== 'wait' && G.t - (B.hit.get(f) ?? -9) > BEAM.every && off(B, f.x, f.z) < BEAM.wide + f.r) { B.hit.set(f, G.t); if (f.fake) f.pop(); else f.burn(f.id ? BEAM.big : BEAM.dmg, FIRE); }
    for (const T of G.area.tangles || []) if (!T.burnt && off(B, T.x, T.z) < BEAM.wide + T.r) this.burn(G, T);
  },
  burn(G, T) {
    T.burnt = true; const M = G.state.mere; if (!M.burnt.includes(T.id)) M.burnt.push(T.id); T.open(); const o = G.things.find(o => o.root === T); if (o) G.gone(o); G.save(); G.sound('dieFoe'); G.sound('gate', { vol: .4 }); G.view.shake(.25); for (let i = 0; i < 6; i++) G.sparks.burst(T.x + (Math.random() - .5) * T.r * 1.6, .3 + Math.random(), T.z + (Math.random() - .5) * T.r * 1.6, 14, [...FIRE, '#3a2a4a'], { speed: 2.4, up: 3, g: -.4, life: 1.1 });
    if (T.prize) G.shards(T.prize.x, T.prize.z, T.n || 8); G.zone?.beamed?.(G, T); if (!G.fighting && !G.shown.has('rootsGone')) { G.shown.add('rootsGone'); G.wait(.8).then(() => { if (!G.busy) G.say(TALK.rootsGone); }); }
  },
  // a knot of thick black roots. It fills the cells round it, so nobody gets past
  tangle(G, A, { id, x, z, r = 1.6, prize, n }) {
    if (G.state.mere.burnt.includes(id)) return null; const cells = []; for (let j = Math.floor(z - r); j <= z + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (len(i + .5 - x, j + .5 - z) < r && !A.solid(i, j)) cells.push([i, j]);
    const g = new THREE.Group(), b = new Build(); b.whole(() => { for (let i = 0; i < r * 11; i++) { const a = hash(i, 1, x) * 6.283, d = Math.sqrt(hash(i, 2, z)) * r, h = .7 + hash(i, 3, x) * 1.1; b.shape('bark', cone(.13 + hash(i, 4, z) * .12, h, 5), x + Math.cos(a) * d, -.05, z + Math.sin(a) * d, { tilt: (hash(i, 5) - .5) * 1.5, turn: i, tint: [.34, .26, .42], low: .5 }); } for (let i = 0; i < 5; i++) b.shape('bark', new THREE.TorusGeometry(r * (.35 + i * .1), .1, 5, 10, 3.4), x + (hash(i, 7) - .5) * r, .05, z + (hash(i, 8) - .5) * r, { turn: i * 1.3, tint: [.3, .22, .4], low: .5 }); }); b.mesh(g); A.group.add(g); for (const [i, j] of cells) A.set(i, j, 1);
    const T = { id, x, z, r, prize, n, burnt: false, open: () => { g.visible = false; for (const [i, j] of cells) A.set(i, j, 0); } }; (A.tangles ||= []).push(T); G.things.push({ x, z, r: r + 1.2, do: 'memory', tall: 1.8, root: T, use: () => G.say(this.has(G) ? TALK.rootsBurn : TALK.roots) }); return T;
  },
};
