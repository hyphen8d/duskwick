// What Odo's work on the sword, the shield and the lantern does in play, and the scene in which he makes it. The numbers are in TUNE.gear (actors.js).
//   sword    1: the third swing sends out a wave of light      2: creatures that are hit stay lit for a while     3: three waves instead of one
//   shield   1: a bash pushes back everything close by         2: shots from the front bounce off by themselves   3: whoever is pushed back is dazed
//   lantern  1: the copy burns creatures inside its circle     2: the lantern button calls the copy to the hero   3: the copy bursts as it goes out
import * as THREE from 'three';
import { cone, glow } from './geo.js';
import { gear as picture } from './art/gear.js';
import { TALK, UPGRADES } from './words.js';
import { TUNE } from './actors.js';
const len = Math.hypot, GOLD = ['#fff6dc', '#ffe7a8', '#ffc25e'], EMBER = ['#ffd27a', '#ff9a3c', '#ff6a2a'];
export const has = (G, k, n = 1) => G.state.gear[k] >= n;
// how many steps make him stronger in plain numbers: the third only brings something new to do
export const steps = (G, k) => Math.min(2, G.state.gear[k]);
const inFront = (h, x, z) => { const d = Math.abs(Math.atan2(z, x) - h.angle) % 6.2832; return d > Math.PI ? 6.2832 - d : d; };

// ---- the sword
const ARC = new THREE.RingGeometry(.8, 1.3, 14, 1, -1.05, 2.1).rotateX(-Math.PI / 2), CORE = new THREE.RingGeometry(1.08, 1.3, 14, 1, -.9, 1.8).rotateX(-Math.PI / 2).translate(0, .02, 0), see = (color, k, a) => Object.assign(glow(color, k), { transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide });
const arcMat = see('#ffb04a', 1.6, .75), coreMat = see('#fff3c4', 2.2, .95);
export function wave(G, h) {
  if (!has(G, 'sword')) return; const reach = TUNE.hero.atk[2].reach;
  const hit = new Set(G.foes.filter(f => len(f.x - h.x, f.z - h.z) < reach + f.r)); // the blade has already hit those
  for (const side of has(G, 'sword', 3) ? [0, -1, 1] : [0]) { // the three share one list, so nobody is hit twice
    const a = h.angle + side * TUNE.gear.wave.side, dx = Math.cos(a), dz = Math.sin(a), o = new THREE.Group(), l = side ? null : G.view.light({ x: h.x, y: 1, z: h.z, color: '#ffc86a', power: 12, range: 5 }); o.add(new THREE.Mesh(ARC, arcMat), new THREE.Mesh(CORE, coreMat)); o.rotation.y = -a; G.view.scene.add(o);
    G.waves.push({ x: h.x + dx * .9, z: h.z + dz * .9, dx, dz, left: TUNE.gear.wave.far, o, l, hit, end() { o.removeFromParent(); if (l) G.view.lights.delete(l); } });
  } G.sound('bolt', { pitch: .8, vol: .6 });
}
// a creature that was hit shines, so the dark no longer protects it. The big ones shake it off sooner
export const mark = (G, f) => { if (has(G, 'sword', 2) && !f.gone) f.shine = f.sturdy ? TUNE.gear.shine.big : TUNE.gear.shine.last; };

// ---- the shield
export function shove(G, h) {
  if (!has(G, 'shield')) return; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; G.sparks.add({ x: h.x + Math.cos(a) * .5, y: .35, z: h.z + Math.sin(a) * .5, vx: Math.cos(a) * 8, vz: Math.sin(a) * 8, drag: 2.6, life: .42, color: GOLD[i % 3], size: 3, bright: 1.7 }); }
  for (const f of G.foes) if (!f.gone && !f.sturdy && !h.hits.has(f) && len(f.x - h.x, f.z - h.z) < TUNE.gear.shove.r + f.r) { f.wake(); f.push(f.x - h.x, f.z - h.z, TUNE.gear.shove.push); f.unmark(); if (has(G, 'shield', 3)) f.stun(TUNE.gear.shove.daze); else if (f.st !== 'stun') f.go('hurt', 'hurt'); }
}
// does this shot bounce off without a bash? After one it takes a moment before the next can
export function mirror(G, b) {
  const h = G.hero; if (!has(G, 'shield', 2) || b.back || G.busy || h.st !== 'free' || h.rest.mirror > 0 || inFront(h, b.x - h.x, b.z - h.z) > 1.25) return false;
  h.rest.mirror = TUNE.gear.mirror; G.sparks.burst(b.x, .9, b.z, 14, ['#ffffff', '#d5dfdb', '#fff6dc'], { speed: 3.5, up: 1.5, life: .4 }); return true;
}

// ---- the lantern
const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, .1, 0, .5, .55, 0, .1, .42, 0, 0, .1, 0, .42, .28, 0, .5, .55, 0], 3)); const wingMat = see('#fff3c4', 1.4, .8), flameMat = see('#ff8a3a', 1.8, .85);
// the best one: a star in orange glass with rays round it, as on the button (art/gear.js). It faces the camera
const flat = (...l) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.flat(), 3)); return g; }, at = (a, r, z = 0) => [Math.cos(a) * r, Math.sin(a) * r, z], turns = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 6.2832)).flat(2);
const STAR = [[flat(turns(4, (a) => [at(a - .785, .29), at(a + .785, .29), [0, 0, 0]])), see('#b8501c', 1, 1)], [flat(turns(4, (a) => [at(a - .785, .1, .02), at(a + .785, .1, .02), [0, 0, .02], at(a - .785, .1, .02), at(a, .27, .02), at(a + .785, .1, .02)])), see('#ffd24a', 1.5, 1)], [flat(turns(8, (a) => [at(a, .05, .04), at(a + .785, .05, .04), [0, 0, .04]]), [-.6, 0, .6, 2.54, 3.14, 3.74].map((a) => [at(a - .1, .34), at(a + .1, .34), at(a + .07, .47), at(a - .1, .34), at(a + .07, .47), at(a - .07, .47)]).flat(2)), see('#fffbe6', 1.8, 1)]];
// the copy looks as good as the lantern it copies
export function adorn(G, o) { if (!has(G, 'lantern')) return; if (has(G, 'lantern', 3)) { STAR.forEach(([g, m], i) => { const s = new THREE.Mesh(g, m); s.rotation.set(-.73, Math.PI / 4, 0, 'YXZ'); s.position.set(.18, .51, .18); s.renderOrder = 3 + i; o.add(s); }); return; } const f = new THREE.Mesh(cone(.13, .34, 5), flameMat); f.position.y = .55; o.add(f); if (has(G, 'lantern', 2)) for (const s of [0, Math.PI]) { const w = new THREE.Mesh(wing, wingMat); w.rotation.y = Math.PI / 4 + s; w.position.y = .1; o.add(w); } }
export const canCall = (G) => has(G, 'lantern', 2) && !!G.lantern && !G.lantern.fly && !G.lantern.held;
export function call(G, h) { if (!canCall(G) || h.rest.call > 0) return; h.rest.call = TUNE.gear.call.rest; G.lantern.fly = true; G.sound('plant', { pitch: 1.3 }); }
// the copy goes out by itself, or somebody puts it out: a burst of light, and the small ones close by are dazed. Not when he plants a new one or leaves
export function nova(G, L) {
  if (!has(G, 'lantern', 3) || G.falling) return; const T = TUNE.gear.nova; G.sound('lampLit', { vol: .7, pitch: 1.6 }); G.view.shake(.12); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; G.sparks.add({ x: L.x + Math.cos(a) * .4, y: .5, z: L.z + Math.sin(a) * .4, vx: Math.cos(a) * 11, vz: Math.sin(a) * 11, drag: 2.6, life: .55, color: GOLD[i % 3], size: 3, bright: 1.9 }); }
  for (const f of [...G.foes]) if (!f.gone && !f.sturdy && f.st !== 'wait' && len(f.x - L.x, f.z - L.z) < T.r + f.r) f.stun(T.stun);
}
function lantern(G, dt) {
  const L = G.lantern; if (!L || !has(G, 'lantern')) return; const h = G.hero;
  if (L.fly) {
    const x = h.x - L.x, z = h.z - L.z, d = len(x, z), v = TUNE.gear.call.speed * dt; if (d - v < .8) { L.fly = false; const a = d > .1 ? Math.atan2(-z, -x) : h.angle, p = { x: h.x, z: h.z }; G.area.move(p, Math.cos(a) * .75, Math.sin(a) * .75, .2); L.x = p.x; L.z = p.z; G.sound('lampLit', { vol: .5, pitch: 1.4 }); G.sparks.burst(L.x, .4, L.z, 20, GOLD, { speed: 3.5, up: 1.5, life: .6 }); } else { L.x += x / d * v; L.z += z / d * v; G.sparks.burst(L.x, .8, L.z, 2, GOLD, { speed: .8, up: .4, life: .5 }); }
    L.l.x = L.x; L.l.z = L.z; L.mark.at(L.x, L.z); L.o.position.x = L.x; L.o.position.z = L.z;
  }
  if (G.busy) return; for (const f of G.foes) if (!f.gone && f.st !== 'wait' && !(f.hot > 0) && len(f.x - L.x, f.z - L.z) < L.r + f.r * .5) { f.hot = TUNE.gear.burn.every; f.burn(f.sturdy ? TUNE.gear.burn.big : TUNE.gear.burn.dmg, EMBER); if (G.lantern !== L) return; }
}

// ---- once a step, and when a place is left
export function step(G, dt) {
  for (const w of [...G.waves]) {
    const v = TUNE.gear.wave.speed * dt; w.x += w.dx * v; w.z += w.dz * v; w.left -= v; w.o.position.set(w.x - w.dx * .9, .6, w.z - w.dz * .9); w.o.scale.setScalar(Math.min(1.25, .5 + w.left)); if (w.l) { w.l.x = w.x; w.l.z = w.z; } if (Math.random() < .8) G.sparks.burst(w.x + (Math.random() - .5), .5, w.z + (Math.random() - .5), 1, GOLD, { speed: .8, up: .6, life: .4 });
    for (const f of [...G.foes]) if (!f.gone && !w.hit.has(f) && len(f.x - w.x, f.z - w.z) < TUNE.gear.wave.r + f.r) { w.hit.add(f); if (f.hurt(f.sturdy ? TUNE.gear.wave.big : TUNE.gear.wave.dmg, { x: w.x - w.dx, z: w.z - w.dz }, 3)) mark(G, f); }
    if (w.left <= 0 || (G.area.solid(w.x, w.z) && !G.area.open?.(w.x, w.z))) { w.end(); G.waves = G.waves.filter(o => o !== w); }
  }
  lantern(G, dt);
}
export function clear(G) { for (const w of G.waves || []) w.end(); G.waves = []; }

// ---- Odo at his anvil: a word about the piece, three blows, and there it is
export async function forge(G, kind) {
  const n = G.state.gear[kind], u = UPGRADES[kind][n - 1], f = G.folk.find(p => p.who === 'smith'), at = G.area.anvil, h = G.hero; G.busy++; h.go('free'); G.pan = { x: at.x - .2, z: at.z - .4 }; await G.aside(f); f.s.flip = false; await G.say([{ who: 'smith', t: u.odo }]);
  const l = G.view.light({ x: at.x + .3, y: 1.3, z: at.z + .5, color: '#ffa04a', power: 3, range: 6, flicker: 0 }); f.anim = 'work'; for (let i = 0; i < 3; i++) { f.s.play('work', true); await G.wait(.34); G.sound('anvil', { pitch: 1 + i * .06 }); G.view.shake(.12 + i * .04); l.power = 16 + i * 6; G.sparks.burst(at.x, .85, at.z, 16 + i * 8, EMBER, { speed: 3 + i, up: 3, g: 7, life: .6, size: 2, bright: 1.8 }); await G.wait(.14); l.power = 5; await G.wait(.26); }
  f.anim = null; G.view.lights.delete(l); h.dress(); h.look(1, 0); G.pan = { x: h.x, z: h.z }; G.sound('secret'); G.sparks.burst(h.x, 1, h.z, 40, GOLD, { speed: 2.8, up: 2.6, g: 1.5, life: 1.1 }); G.ui.geared(G.state.gear); G.ui.text(u.name, u.t, picture(kind, n)); await G.wait(3.4); G.ui.text(null); await G.wait(.4);
  if (n === 2 && !G.shown.has('odoMore')) { G.shown.add('odoMore'); await G.say(TALK.odoMore); } if (n === 1 && !G.state.sun && !G.shown.has('sunTip')) { G.shown.add('sunTip'); await G.say(TALK.odoSun); } G.save(); G.pan = null; G.busy--;
}
