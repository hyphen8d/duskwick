// Lightstep: the hero jumps to the planted copy of his lantern, in a streak of light. The same button does it, so there is nothing new to learn.
//   the copy is out        a press jumps to it. With Odo's Homing Lantern a short press jumps, and holding the button calls the copy back
//   at the edge of a gap   the copy floats across by itself, from one landing stone to the other, and waits there for him
// To use it in a place: gap(A, a, b) puts down a pair of landing stones. A zone may have a hook stepped(G, from, to), called after each jump.
import { cyl } from './geo.js';
import * as Gear from './gear.js';
import { Beam } from './beam.js';
const len = Math.hypot, GOLD = ['#fff6dc', '#ffe7a8', '#ffc25e'];
// time: seconds a jump takes. rest: seconds until the next. hold: how long a press has to be to call the copy instead. near: how close to a landing stone he has to stand. float: how fast the copy crosses a gap
export const STEP = { time: .2, rest: 1.2, hold: .45, near: 2.3, float: 10 };
export const has = (G) => !!G.state.moor?.lightstep;

// a pair of landing stones, one on each side of a gap. a, b: { x, z }, on open floor. The jump works both ways
export function gap(A, a, b, { stones = true, stone = 'chalk', feet = 'brass' } = {}) {
  (A.gaps ||= []).push({ a, b }); if (!stones) return; const B = A.b;
  for (const [p, q] of [[a, b], [b, a]]) { const t = Math.atan2(q.z - p.z, q.x - p.x), put = (u, v, w, d) => B.box(feet, p.x + Math.cos(t) * u - Math.sin(t) * v, .1, p.z + Math.sin(t) * u + Math.cos(t) * v, w, .03, d, { turn: -t, tint: [.8, .75, .7] }); B.whole(() => { B.shape(stone, cyl(.72, .8, .1, 10), p.x, 0, p.z, { tint: [1.05, 1, .95] }); for (const s of [-1, 1]) { put(.12 + s * .14, s * .2, .3, .17); put(-.13 + s * .14, s * .2, .13, .14); } }); } // two footprints, set into the stone, that point across
}
// is he at the edge of a gap, looking across? Then the other side of it
export function across(G, h) { if (!has(G)) return null; for (const g of G.area.gaps || []) for (const [p, q] of [[g.a, g.b], [g.b, g.a]]) { const d = len(q.x - h.x, q.z - h.z) || 1; if (len(p.x - h.x, p.z - h.z) < STEP.near && (Math.cos(h.angle) * (q.x - h.x) + Math.sin(h.angle) * (q.z - h.z)) / d > .35) return q; } return null; }
// the copy has just been planted. From the edge of a gap it sets off
export function planted(G, h, L) { const to = across(G, h); if (to) { L.over = to; G.sound('plant', { pitch: 1.5 }); } else if (has(G) && Gear.canCall(G)) G.hint('leapHold'); }
// is he at one side of a gap, and the copy at the other? Then the button never calls it back, however long it is held
const apart = (G, h) => (G.area.gaps || []).some(({ a, b }) => [[a, b], [b, a]].some(([p, q]) => len(p.x - h.x, p.z - h.z) < STEP.near + 1 && len(q.x - G.lantern.x, q.z - G.lantern.z) < 1));

export function canStep(G, h) {
  const L = G.lantern; if (!has(G) || !L || L.fly || L.over || L.held || h.rest.leap > 0 || len(L.x - h.x, L.z - h.z) < 1.3) return false;
  if (!G.fightOn) return true; const f = G.area.field, i = Math.floor(L.z) * G.area.w + Math.floor(L.x); return !f || f[i] >= 0 || G.area.sees(h, L); /* nobody leaves a fight through its closed gate */
}
// the lantern button, while no new copy can be planted
export function press(G, h) { if (canStep(G, h)) { if (Gear.canCall(G) && !apart(G, h)) h.pressed = 0; else leap(G, h); } else Gear.call(G, h); }
export function leap(G, h) { const L = G.lantern; h.from = { x: h.x, z: h.z }; h.to = { x: L.x, z: L.z }; h.rest.leap = STEP.rest; h.look(L.x - h.x, L.z - h.z); h.go('leap', 'roll'); h.safe = STEP.time + .25; h.s.obj.visible = h.blob.o.visible = false; G.sound('lightstep'); G.sparks.burst(h.x, .8, h.z, 22, GOLD, { speed: 3, up: 2, life: .5 }); }
// every step of the hero. held: is the button still down?
export function step(G, h, dt, held) {
  if (h.pressed >= 0) { h.pressed += dt; if (G.busy || h.st !== 'free' || !G.lantern) h.pressed = -1; else if (h.pressed >= STEP.hold) { h.pressed = -1; Gear.call(G, h); } else if (!held) { h.pressed = -1; if (canStep(G, h)) leap(G, h); } }
  if (h.st !== 'leap') return; const { from: a, to: b } = h, k = Math.min(1, h.t / STEP.time), was = { x: h.x, z: h.z }; h.x = a.x + (b.x - a.x) * k; h.z = a.z + (b.z - a.z) * k;
  for (let i = 0; i < 9; i++) { const t = i / 9; G.sparks.add({ x: was.x + (h.x - was.x) * t, y: .5 + Math.random() * .7, z: was.z + (h.z - was.z) * t, vy: .4, life: .45 + Math.random() * .3, color: GOLD[i % 3], size: 3, bright: 2 }); }
  if (k < 1) return; h.x = b.x; h.z = b.z; h.kx = h.kz = 0; const A = G.area, near = A.round.length ? A.deep(h, h.r) : 0; A.move(h, .01, .01); if (near > .07) A.move(h, -.01, -.01); h.s.obj.visible = h.blob.o.visible = true; h.go('free', 'idle'); G.sound('lampLit', { vol: .6, pitch: 1.5 }); G.sparks.burst(h.x, .6, h.z, 26, GOLD, { speed: 4, up: 2, life: .6 }); if (A.wild) A.flow(h.x, h.z); if (Gear.canCall(G)) G.hint('leapHold'); Beam.cast(G, a, b); G.zone?.stepped?.(G, a, b);
}
// the copy on its way across a gap. Its time doesn't run out while it floats
export function float(G, dt) {
  const L = G.lantern, h = G.hero; if (L?.over) { const x = L.over.x - L.x, z = L.over.z - L.z, d = len(x, z), v = STEP.float * dt; L.t += dt; if (d <= v) { L.x = L.over.x; L.z = L.over.z; L.over = null; G.sound('lampLit', { vol: .5, pitch: 1.3 }); G.sparks.burst(L.x, .4, L.z, 20, GOLD, { speed: 3.4, up: 1.6, life: .6 }); G.hint('leapTip'); } else { L.x += x / d * v; L.z += z / d * v; G.sparks.burst(L.x, .7, L.z, 2, GOLD, { speed: .6, up: .3, life: .6 }); } L.l.x = L.x; L.l.z = L.z; L.mark.at(L.x, L.z); L.o.position.x = L.x; L.o.position.z = L.z; }
  // light drifts over the gap when he comes near one, so he sees that there is a way
  if (!has(G) || G.busy) return; for (const g of G.area.gaps || []) for (const [p, q] of [[g.a, g.b], [g.b, g.a]]) if (len(p.x - h.x, p.z - h.z) < 5) { if (Math.random() < dt * 7) { const l = len(q.x - p.x, q.z - p.z) || 1; G.sparks.add({ x: p.x, y: .5, z: p.z, vx: (q.x - p.x) / l * 5, vz: (q.z - p.z) / l * 5, life: l / 5, color: GOLD[1], size: 2, bright: 1.8 }); } if (len(p.x - h.x, p.z - h.z) < STEP.near && !G.lantern && !G.fighting) G.hint('gapTip'); }
}
