// The people of the town stretch their legs: now and then one of them walks a few steps, looks about, and walks back.
// Whoever has work to do puts it down for that, and takes it up again (f.out, trades.js).
// Never far, never in anybody's way, and only while the hero is too far off to be talking to them. When he comes near they stop and turn to him.
import { TUNE } from './actors.js';
const len = Math.hypot, STAY = new Set(['goat', 'sheep', 'dozing', 'trainer', 'smith', 'dov']);
let wait = 3, one = null;
// room to pass on every side, so that nobody ever blocks a lane
const open = (A, f, x, z, r) => { for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r; if (A.solid(u, v) || A.round.some(c => c !== f && len(c.x - u, c.z - v) < c.r)) return false; } return !A.solid(x, z); };
export const Stroll = {
  enter() { one = null; wait = 3; },
  step(G, dt) {
    const A = G.area, h = G.hero, T = TUNE.stroll; if (A.name !== 'town' || !T.on || G.state.works.night) return;
    if (one && !G.folk.includes(one.f)) one = null; if (G.busy || G.fighting || !G.playing) { if (one) one.f.stroll = false; return; }
    if (!one) { if ((wait -= dt) > 0) return; wait = 1; const o = this.pick(G); if (o) { one = o; o.f.out = true; o.f.anim = null; } return; }
    const { f, thing, ring } = one, d = len(h.x - f.x, h.z - f.z); if (!G.things.includes(thing) || f.path || f.anim) { f.stroll = f.out = false; one = null; return; }
    if (d < T.near) { f.stroll = false; f.s.face(h.x - f.x, h.z - f.z); return; }
    if (one.rest > 0) { f.stroll = false; one.rest -= dt; return; }
    const to = one.way[0], x = to.x - f.x, z = to.z - f.z, l = len(x, z), s = Math.min(l, dt * T.speed); f.stroll = true; if (l > .01) { f.s.face(x, z); f.x += x / l * s; f.z += z / l * s; } f.s.at(f.x, f.z); thing.x = ring.x = f.x; thing.z = ring.z = f.z;
    if (l <= s + 1e-6) { one.way.shift(); one.rest = T.rest[0] + Math.random() * (T.rest[1] - T.rest[0]); f.stroll = false; if (!one.way.length) { f.out = false; one = null; A.nav = null; wait = T.wait[0] + Math.random() * (T.wait[1] - T.wait[0]); } }
  },
  // someone in sight, a free spot a few steps off, and a clear way there
  pick(G) {
    const A = G.area, h = G.hero, T = TUNE.stroll, can = G.folk.filter(f => { const d = len(f.x - h.x, f.z - h.z); return !STAY.has(f.who) && !f.path && (f.trade || !f.anim) && d > T.near + 1.5 && d < 14; }), f = can[Math.floor(Math.random() * can.length)]; if (!f) return null;
    const thing = G.things.find(o => o.do === 'talk' && o.x === f.x && o.z === f.z), ring = A.round.find(c => len(c.x - f.x, c.z - f.z) < .05); if (!thing || !ring) return null;
    for (let k = 0; k < 10; k++) { const a = Math.random() * 6.283, l = T.far[0] + Math.random() * (T.far[1] - T.far[0]), x = f.x + Math.cos(a) * l, z = f.z + Math.sin(a) * l; let ok = len(x - h.x, z - h.z) > T.near + .5 && !G.things.some(o => o !== thing && len(o.x - x, o.z - z) < 1.6); for (let i = 2; ok && i <= 6; i++) ok = open(A, ring, f.x + (x - f.x) * i / 6, f.z + (z - f.z) * i / 6, i < 4 ? .5 : 1.1); if (ok) return { f, thing, ring, way: [{ x, z }, { x: f.x, z: f.z }], rest: 0 }; } return null;
  },
};
