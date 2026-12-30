// Small lives of the land that mind him: sparrows that peck and burst up, frogs that jump into the water, rabbits that freeze and then run.
// They can't be caught, hurt or used, and nothing is behind them. They come back once he is well away. nature.js calls this.
import { Sprite } from './view.js';
import { frog, rabbit, sparrow } from './art/lives.js';
import { Nature } from './nature.js';
import { hash } from './tex.js';
const len = Math.hypot, SHEET = { sparrow, frog, rabbit }, SEEN = 13; // how far off one still gets a picture
// groups in each place: flocks of sparrows, frogs by the water, rabbits
const HOME = { town: [5, 0, 0], cartway: [4, 9, 4], wood: [4, 8, 4], moor: [6, 0, 9], market: [6, 0, 0], mere: [2, 14, 0], road: [3, 0, 3] };
const FOAM = ['#bfe6e4', '#7fc4c8', '#e8fbf6'];
export const Lives = {
  enter(G, A) { A.lives = null; }, // nobody is there until the switch is on
  // where they live is the same on every visit. None in a room where creatures wait, none on a way out or beside something to use
  settle(G, A) {
    A.lives = []; A.sprites ||= []; const [flocks, frogs, rabbits] = HOME[A.name] || [0, 0, 0], W = A.w, H = A.h; let n = 0; const R = () => hash(++n * 1.7, W, 5);
    const free = (x, z, r) => !A.solid(x, z) && !A.solid(x + r, z) && !A.solid(x - r, z) && !A.solid(x, z + r) && !A.solid(x, z - r) && !!A.under(x, z) && A.under(x, z) !== 'plank' && !(A.rooms || []).some(o => len(o.x - x, o.z - z) < o.r + 2) && !G.things.some(o => len(o.x - x, o.z - z) < 1.6) && !A.round.some(c => len(c.x - x, c.z - z) < c.r + r) && !A.lives.some(o => len(o.cx - x, o.cz - z) < 9) && len(x - A.start.x, z - A.start.z) > 4;
    const find = (k, r, f) => { for (let i = 0; i < 4000 && k > 0; i++) { const x = 2 + R() * (W - 4), z = 2 + R() * (H - 4); if (free(x, z, r) && f(x, z) !== false) k--; } };
    find(flocks, 1.1, (x, z) => this.flock(A, x, z, 3 + Math.floor(R() * 3))); find(frogs, .2, (x, z) => { if (!/grass|moss|dirt/.test(A.under(x, z))) return false; for (let i = 0; i < 8; i++) { const a = i * .785 + .39, u = x + Math.cos(a) * 1.5, v = z + Math.sin(a) * 1.5; if (A.water?.(u, v)) return this.add(A, 'frog', x, z, { tx: u, tz: v }); } return false; }); find(rabbits, .6, (x, z) => (A.under(x, z) === 'grass' ? this.add(A, 'rabbit', x, z) : false));
  },
  add(A, kind, x, z, o) { const n = A.lives.length; A.lives.push({ kind, x, z, y: 0, hx: x, hz: z, cx: x, cz: z, st: 'home', t: hash(n, 3) * 3, q: hash(n, 8), ...o }); },
  flock(A, x, z, n) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + x, r = .55 + hash(i, z) * .75; this.add(A, 'sparrow', x + Math.cos(a) * r, z + Math.sin(a) * r, { cx: x, cz: z }); } },
  show(G, A, on) { if (on && !A.lives) this.settle(G, A); for (const o of A.lives || []) if (o.s) o.s.obj.visible = on; },
  // each has a picture of its own only while he could see it
  look(G, A, o, d) { if (d < SEEN && o.st !== 'gone') { if (!o.s) { o.s = new Sprite(SHEET[o.kind], { shadow: false }); o.s.flip = o.q < .5; o.s.t = o.q * 2; A.sprites.push(o.s); G.view.scene.add(o.s.obj); } o.s.obj.visible = true; return true; } if (o.s) { A.sprites.splice(A.sprites.indexOf(o.s), 1); o.s.dispose(); o.s = null; } return false; },
  step(G, A, dt) {
    const h = G.hero; for (const o of A.lives) { const d = len(o.x - h.x, o.z - h.z), seen = this.look(G, A, o, d); o.t += dt; if (!seen && o.st !== 'gone' && o.st !== 'home') { o.st = 'gone'; o.t = 0; } this[o.kind](G, A, o, d, dt); if (o.s) { o.s.step(dt); o.s.at(o.x, o.z, o.y); } }
  },
  back(o, d, after, far) { if (o.st !== 'gone') return false; if (o.t > after && d > far) { o.st = 'home'; o.x = o.hx; o.z = o.hz; o.y = 0; o.t = 0; } return true; },
  sparrow(G, A, o, d, dt) {
    const h = G.hero; if (this.back(o, len(o.hx - h.x, o.hz - h.z), 14, 14) || !o.s) return;
    if (o.st === 'home') { const u = (o.t * .5 + o.q * 5) % 2.6; o.s.play(u < 1.3 ? 'peck' : 'idle'); if (u > 2.2) { if (!o.hop) { o.hop = 1; const a = Nature.rnd() * 6.283; o.nx = o.cx + Math.cos(a) * 1.1 * o.q; o.nz = o.cz + Math.sin(a) * 1.1; o.fx = o.x; o.fz = o.z; o.s.face(o.nx - o.x, o.nz - o.z); } const k = (u - 2.2) / .4; o.x = o.fx + (o.nx - o.fx) * k * .5; o.z = o.fz + (o.nz - o.fz) * k * .5; o.y = Math.abs(Math.sin(k * 6.283)) * .16; } else { o.hop = 0; o.y = 0; }
      if (len(o.cx - h.x, o.cz - h.z) < 2.9 || d < 2.2) { o.st = 'up'; o.t = -o.q * .22; const a = Math.atan2(o.cz - h.z, o.cx - h.x) + (o.q - .5) * 1.7; o.vx = Math.cos(a) * .8 - .45; o.vz = Math.sin(a) * .8 - .45; /* always a little away from the camera, so that they climb on the screen */ o.s.play('fly'); o.s.face(o.vx, o.vz); G.sound('swoop', { vol: .2, pitch: 1.8 }); } }
    else if (o.t > 0) { const v = 2.2 + o.t * 3.4; o.x += o.vx * v * dt; o.z += o.vz * v * dt; o.y += (4.6 - o.t * .8 + Math.sin(o.t * 15 + o.q * 6) * 1.1) * dt; if (o.t > 2.6) { o.st = 'gone'; o.t = 0; } }
  },
  frog(G, A, o, d, dt) {
    const h = G.hero; if (o.st === 'gone') { if (this.back(o, len(o.hx - h.x, o.hz - h.z), 9, 6.5)) return; } if (!o.s) return;
    if (o.st === 'home') { o.s.face(o.tx - o.x, 0); o.s.play('idle'); if (d < 2.9) { o.st = 'leap'; o.t = -o.q * .15; } }
    else if (o.t > 0) { o.s.play('leap'); const k = Math.min(1, o.t / .5); o.x = o.hx + (o.tx - o.hx) * k; o.z = o.hz + (o.tz - o.hz) * k; o.s.face(o.tx - o.hx, o.tz - o.hz); o.y = Math.sin(k * 3.1416) * .95 - k * .16; if (k === 1) { o.st = 'gone'; o.t = 0; Nature.ring(o.tx, o.tz, 1); Nature.ring(o.tx + .06, o.tz, .8); G.sparks.burst(o.tx, .05, o.tz, 9, FOAM, { speed: 1.1, up: 2.6, life: .45, bright: .8 }); G.sound('splash', { vol: .3, pitch: 1.7 }); } }
  },
  rabbit(G, A, o, d, dt) {
    const h = G.hero; if (this.back(o, len(o.hx - h.x, o.hz - h.z), 16, 11) || !o.s) return;
    if (o.st === 'home') { o.s.u.uFade.value = 1; o.s.play('idle'); if (d < 5.2) { o.st = 'still'; o.t = 0; o.s.play('alert'); o.s.face(h.x - o.x, h.z - o.z); } }
    else if (o.st === 'still') { if (d < 3.1 || o.t > 2.4 && d < 5.2) { o.st = 'run'; o.t = 0; o.a = Math.atan2(o.z - h.z, o.x - h.x); o.s.play('run'); } else if (d > 6.4) o.st = 'home'; }
    else { const a = o.a + Math.sin(o.t * 5.5) * .55, v = Math.min(7.4, 3 + o.t * 14) * dt; o.x += Math.cos(a) * v; o.z += Math.sin(a) * v; o.s.face(Math.cos(a), Math.sin(a)); o.y = Math.abs(Math.sin(o.t * 10.2)) * .3; const out = A.solid(o.x, o.z) || o.t > 1.5; if (out || o.out) { o.out = (o.out || 0) + dt * 4; o.s.u.uFade.value = Math.max(0, 1 - o.out); if (o.out > 1) { o.st = 'gone'; o.t = 0; o.out = 0; } } }
  },
};
