// More creatures of the dark: ink that has gathered lost, everyday things. Drawn by code.
//   smudge, smudge2, smudge3   a hopping handful of small things
//   hollowcoat                 a big old work coat with nobody in it
//   humdrum                    a split drum that walks on broken umbrellas
//   pinchpurse                 a fat lost coin purse that runs away
//   node tools/sheet.mjs art/hush.js smudge out.png 6      to look at them
import { Px, sheet } from './kit.js';

// colour ramps, dark to light
const INK = ['#1c1636', '#2c2450', '#43387a', '#5f5cae', '#8296ea'], FAR = ['#161129', '#1e183a', '#2a2350', '#393270', '#4a4590'];
const BRASS = ['#4a2a34', '#7c4c34', '#b67c3c', '#e2ad54', '#ffe39a'], RED = ['#40182e', '#702a3a', '#a84444', '#d0685a', '#f2a088'], CREAM = ['#5a4656', '#8e7672', '#c2aa90', '#e6d4b0', '#fff4d8'];
const MUST = ['#4e2e30', '#805030', '#b88434', '#dcb04c', '#f8dc88'], GREEN = ['#17303a', '#275046', '#437a54', '#6fa868', '#b4dc94'], BLUE = ['#222648', '#354272', '#5070a0', '#7ea4c4', '#bfe0ea'];
const CLOTH = ['#33203a', '#573644', '#835448', '#ac7a54', '#dcb27c'], STEEL = ['#2e2c46', '#54566e', '#8088a0', '#b0bcca', '#e6eef2'], PLUM = ['#3a1838', '#64284c', '#944060', '#c0647a', '#eea4a4'];
const LINE = '#0e0a1e', VOID = '#120d26', CYAN = '#c8fff6', CYAN2 = '#62d8e4', VIO = ['#6a35c8', '#a05cf0', '#d9a2ff', '#fff0ff'], COIN = ['#b8641c', '#f09a34', '#ffc860', '#fff2b8'];

const S = Math.sin, C = Math.cos, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t;
const noise = (x, y, s = 0) => { const n = S(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const tone = (ramp, l) => ramp[l > .9 ? 4 : l > .6 ? 3 : l > .2 ? 2 : l > -.3 ? 1 : 0];
const light = (nx, ny, nz) => nx * -.52 + ny * -.68 + nz * .5; // from the upper left
function ball(p, cx, cy, rx, ry, ramp, bias = 0) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny; if (d <= 1) p.set(x, y, tone(ramp, light(nx, ny, Math.sqrt(1 - d)) + bias)); } }
// a tapering limb. ramp may be a function of t, for stripes
function limb(p, x0, y0, x1, y1, r0, r1, ramp, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = lerp(r0, r1, t), ox = x - x0 - dx * t, oy = y - y0 - dy * t, d = (ox * ox + oy * oy) / (r * r); if (d <= 1) p.set(x, y, tone(typeof ramp === 'function' ? ramp(t) : ramp, light(ox / r, oy / r, Math.sqrt(1 - d)) + bias));
  }
}
function wisp(p, x, y, h, ph, lean = 0, r = 2, ramp = INK) { for (let i = 0; i <= h; i++) { const t = i / h, w = r * (1 - t), cx = x + lean * t * h + S(ph + t * 4) * 1.6 * t; for (let k = -w; k <= w; k++) p.set(cx + k, y - i, ramp[t > .7 ? 3 : k < 0 ? 2 : 1]); } }
// draw one thing by itself, give it a dark line all round, then lay it on the figure
function part(p, fn, line = LINE) { const q = new Px(p.w, p.h); fn(q); if (line) q.outline(line); p.blit(q); }
// the figure comes apart and drifts up. t 0..1, 1 = gone. The things keep their colours until they turn to ink
function dissolve(p, t, rise = 16) {
  const q = new Px(p.w, p.h);
  if (t < 1) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (!p.has(x, y)) continue; const n = noise(x >> 1, y >> 1) * .65 + noise(x >> 2, y >> 2, 3) * .35, k = n - t * 1.05; if (k < 0) continue;
    const i = (y * p.w + x) * 4, up = t * rise * (.4 + n * 1.2), own = '#' + [0, 1, 2].map(j => p.c[i + j].toString(16).padStart(2, '0')).join('');
    q.set(x + S(y * .35 + t * 7) * t * 5, y - up, k < .1 ? INK[4] : k < .2 ? INK[3] : k < .26 ? INK[2] : own);
  }
  p.c.set(q.c); p.g.set(q.g);
}
// struck: everything flashes pale for a moment
function flash(p) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.has(x, y)) { const i = (y * p.w + x) * 4, l = p.c[i] + p.c[i + 1] + p.c[i + 2]; p.set(x, y, l < 80 ? '#5f5cae' : l < 260 ? '#b9c4ff' : '#f4f6ff', l >= 80); } }
function eye(p, x, y, r, a = CYAN, b = CYAN2) {
  x = Math.round(x); y = Math.round(y);
  if (r <= 0) { p.rect(x - 1, y, 2, 1, b, true); return; } if (r < 1.5) { p.rect(x - 1, y - 1, 2, 2, b, true); p.glow(x - 1, y - 1, a); return; }
  if (r < 2) { p.rect(x - 1, y - 2, 2, 3, a, true); p.rect(x - 1, y, 2, 1, b, true); return; } // small and tall
  p.ellipse(x - .5, y - .5, r, r, b, true); p.ellipse(x - .5, y - .5, r - .9, r - .9, a, true);
}
const FADE = [.06, .26, .46, .66, .84, 1];

// ---- small lost things
const button = (p, x, y, r, R) => { x = Math.round(x); y = Math.round(y); part(p, q => { q.ellipse(x, y, r, r, R[2]); for (let a = 0; a < 6.3; a += .2) q.set(x + C(a) * r * .96, y + S(a) * r * .96, R[C(a) + S(a) < 0 ? 4 : 1]); q.set(x - 1, y, R[0]); q.set(x + 1, y, R[0]); }); };
const marble = (p, x, y, r, R) => part(p, q => { ball(q, x, y, r, r, R, .1); q.set(x + r * .3, y + r * .4, R[4]); q.set(x - r * .4, y - r * .5, '#ffffff'); });
// a striped sock, toe out. s: which way it flops
const sock = (p, x, y, s, len = 6) => part(p, q => { const kx = x + s * .6, ky = y - len; for (let k = 0; k <= len; k++) { const X = Math.round(lerp(x, kx, k / len)), R = k % 4 < 2 ? RED : CREAM; q.rect(X - 1, y - k, 3, 1, R[2 + (R === CREAM)]); q.set(X - 1, y - k, R[3 + (R === CREAM)]); } limb(q, kx + s * .5, ky - .5, kx + s * 3.6, ky + .6, 1.8, 1.6, () => MUST, .15); });
const spoon = (p, x, y, s) => part(p, q => { limb(q, x, y, x + s * 5, y - 6, .8, .8, STEEL, .2); ball(q, x + s * 6.5, y - 8.5, 2.2, 2.9, STEEL, .15); q.set(x + s * 6.5, y - 8, STEEL[1]); });
const cup = (p, x, y, tilt) => part(p, q => { const at = (u, v) => [x + u * C(tilt) - v * S(tilt), y + u * S(tilt) + v * C(tilt)]; // upside down, worn like a hat
  for (let a = 0; a < 6.3; a += .3) { const [i, j] = at(6 + C(a) * 2, -3.6 + S(a) * 2); q.set(i, j, CREAM[S(a) < 0 ? 3 : 1]); }
  for (let v = -7; v <= 0; v += .5) { const w = v < -6 ? 2.6 : 3.4 + (v + 7) * .32; for (let u = -w; u <= w; u += .5) { const [i, j] = at(u, v); q.set(i, j, tone(v > -3 && v < -1.2 ? BLUE : CREAM, -u / w * .8 + .5)); } } });
const MITT = ['.34...', '3443..', '3433.3', '333232', '33332.', '.332..', 'cccb..', 'cccb..'], mitten = (p, x, y, s, up = 0) => part(p, q => MITT.forEach((row, j) => [...row].forEach((c, i) => c !== '.' && q.set(Math.round(x) - 2 + i + (j < 5 && s > 0 ? 1 : 0), Math.round(y) - 7 + j - up, c === 'c' ? CREAM[4] : c === 'b' ? CREAM[2] : RED[c]))));
const block = (p, x, y) => { x = Math.round(x); y = Math.round(y); part(p, q => { q.rect(x - 3, y - 2, 6, 6, MUST[2]); q.poly([[x - 3, y - 3], [x - 1, y - 5], [x + 4, y - 5], [x + 2, y - 3]], MUST[4]); q.poly([[x + 3, y - 3], [x + 4, y - 4], [x + 4, y + 1], [x + 3, y + 3]], MUST[1]); q.rect(x - 2, y - 1, 4, 4, CREAM[3]); q.rect(x - 1, y, 2, 2, RED[2]); }); };
const KITS = [
  { front: (p, at, w) => { sock(p, ...at(-.42, -.42), w); button(p, ...at(-.62, .42), 2.9, RED); marble(p, ...at(.72, .62), 2.3, GREEN); button(p, ...at(.06, .66), 2, BRASS); } },
  { back: (p, at, w) => spoon(p, ...at(-.55, .1), -1), front: (p, at, w) => { cup(p, ...at(.05, -.5), -.18 + w * .06); button(p, ...at(-.66, .5), 2.8, PLUM); marble(p, ...at(.62, .72), 2, BRASS); } },
  { front: (p, at, w) => { mitten(p, ...at(-.16, -.72), w > 0 ? 1 : -1); block(p, ...at(-.76, .4)); marble(p, ...at(.72, .66), 2.2, BLUE); button(p, ...at(.12, .68), 1.9, GREEN); } },
];

// ---- smudge
function blot(p, dir, o, kit) {
  const { sx = 1, sy = 1, y = 0, x = 0, e = 1.6, w = -1, ph = 0, mouth = 0 } = o, f = dir === 'f', K = KITS[kit], rx = 6.8 * sx, ry = 6 * sy, cx = 16 + x, cy = 26 - y - ry, at = (u, v) => [cx + (f ? u : -u) * rx, cy + v * ry - (f ? 0 : v * ry * .25)];
  if (f && K.back) K.back(p, at, w);
  part(p, q => { for (const k of [-1, 0, 1]) wisp(q, cx + k * 3.6 + .5, cy - ry * .55, 5 + S(ph + k * 2) * 1.2, ph + k, -.3 + k * .2, 1.8); ball(q, cx, cy, rx, ry, INK, .08); if (!y) limb(q, cx - rx * .8, 25, cx + rx * .8, 25, 1, 1, INK); else for (const k of [-.5, .3]) limb(q, cx + k * rx, cy + ry * .7, cx + k * rx - 1, cy + ry + 1.4, 1.2, .7, INK); });
  if (!f && K.back) K.back(p, at, w); K.front(p, at, w);
  if (f) { const ex = Math.round(cx + 1), ey = Math.round(cy + (sy < .8 ? 0 : -.4)); eye(p, ex, ey, e); eye(p, ex + 4, ey, e); if (mouth) { p.rect(ex - 1, ey + 2, 5, mouth, LINE); p.set(ex, ey + 2, '#e8ecff'); p.set(ex + 2, ey + 2, '#e8ecff'); } }
  else p.glow(cx + rx - 1, cy - 1, CYAN2);
}
const smudgeOf = (k) => sheet({ w: 32, h: 32, foot: 6, anims: {
  idle: { n: 4, fps: 6, draw: (p, i, d) => blot(p, d, { ph: i * PI / 2, sx: [1, 1.04, 1.08, 1.04][i], sy: [1.04, 1, .93, 1][i], e: 1.6 }, k) },
  walk: { n: 6, fps: 12, draw: (p, i, d) => blot(p, d, { ph: i, ...[{ sx: 1.2, sy: .76, w: -1 }, { sx: .9, sy: 1.14, y: 2, w: -1 }, { sx: .94, sy: 1.08, y: 5, w: -1 }, { y: 6, w: 1 }, { sx: .92, sy: 1.1, y: 3, w: 1 }, { sx: 1.1, sy: .88, w: 1 }][i] }, k) },
  wind: { n: 2, fps: 8, loop: false, draw: (p, i, d) => blot(p, d, { ph: i * 2, sx: 1.16 + i * .08, sy: .8 - i * .12, x: -1, e: 1.6 }, k) },
  atk: { n: 3, fps: 12, loop: false, draw: (p, i, d) => blot(p, d, { ph: i, ...[{ sx: .96, sy: 1.12, y: 4, x: 1, mouth: 2 }, { sx: 1.06, sy: 1, y: 6, x: 3, mouth: 3, w: -1 }, { sx: 1.18, sy: .8, x: 2, w: 1 }][i], e: 1.6 }, k) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { blot(p, d, { ph: i, sx: i ? 1.1 : .9, sy: i ? .86 : 1.08, x: -2, y: i ? 0 : 2, e: i }, k); if (!i) flash(p); } },
  die: { n: 6, fps: 12, loop: false, draw: (p, i, d) => { blot(p, d, { ph: i, sx: 1 + i * .06, sy: 1 - i * .06, e: 0 }, k); dissolve(p, FADE[i], 12); } },
} });
export const smudge = smudgeOf(0), smudge2 = smudgeOf(1), smudge3 = smudgeOf(2);

// ---- hollowcoat
// hands are measured from the middle of the frame and the ground. near: the arm that hits
function coat(p, dir, o) {
  const { ph = 0, bob = 0, lean = 0, sway = 0, near = null, far = null, over = true, open = 0, hx = 0, hy = 0, tilt = 0, e = 2.1 } = o, f = dir === 'f', G = 76, cx = 48, sd = f ? -1 : 1, top = G - 41 + bob, sx = cx + lean, hem = G - 3;
  const arm = (s, h, R, on) => part(p, q => {
    const ax = sx + s * 13, ay = top + 7, X = cx + h[0], Y = G + h[1], down = h[1] > -12, ex = (ax + X) / 2 + s * (down ? 4 : 3), ey = (ay + Y) / 2 + (down ? -1 : 3), L = Math.hypot(X - ex, Y - ey) || 1, dx = (X - ex) / L, dy = (Y - ey) / L;
    limb(q, ax, ay, ex, ey, 6.4, 5.4, R, on); limb(q, ex, ey, X, Y - (down ? 3 : 0), 5.4, 6, R, on);
    for (const t of [.35, .6]) { const mx = lerp(ax, X, t) + s * 2, my = lerp(ay, Y, t); q.line(mx - 3, my - 1, mx + 2, my + 1, R[1]); } // creases
    const bx = X - dx, by = Y - (down ? 3 : 0) - dy; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) if ((i - bx) * dx + (j - by) * dy > .5) q.set(i, j, null);
    // a turned-up cuff, with nothing but dark inside
    for (let a = 0; a < 6.3; a += .1) for (let r = 0; r <= 1; r += .2) { const u = C(a) * r * 5, v = S(a) * r * 2.4 + 2; q.set(bx + dx * v - dy * u, by + dy * v + dx * u, VOID); }
    limb(q, bx - dy * 5.4, by + dx * 5.4, bx + dy * 5.4, by - dx * 5.4, 2.2, 2.2, BLUE, -.1);
  });
  const N = near || [sd * 22, -1], F = far || [-sd * 21, -2], armN = () => arm(sd, N, CLOTH, .05), armF = () => arm(-sd, F, CLOTH, -.22);
  part(p, q => { for (let k = 0; k < 5; k++) wisp(q, cx - 16 + k * 8, G - 1, 8 + S(ph + k * 2) * 2, ph + k, k < 2 ? -.5 : .5, 2.4, FAR); });
  if (!over) armN(); armF();
  // the dark that fills the collar, and rises out of it
  part(p, q => { for (let k = -1; k < 2; k++) wisp(q, sx + k * 4 + 1, top + 1, 9 + S(ph + k * 2) * 2, ph + k * 2, k * .25, 2.6, INK); ball(q, sx + (f ? 1 : 0), top - 3, 7, 6, FAR, -.1); });
  if (!f) part(p, q => { limb(q, sx - 7, top - 1, sx + 7, top - 1, 3, 3, CLOTH, .25); });
  part(p, q => {
    const flap = (s) => { const o1 = open, w = 10 + o1 * 9, lift = o1 * 5; q.poly([[sx + s * 6, top + 1], [sx + s * 13, top + 3], [cx + s * (15 + w), hem - 7 - lift + S(ph + s) * 2], [cx + s * (11 + w * .6), hem - 1 - lift * .3], [cx + s * 13, hem]], CLOTH[s < 0 ? 3 : 1]); q.poly([[sx + s * 8, top + 5], [sx + s * 12, top + 7], [cx + s * (12 + w), hem - 9 - lift + S(ph + s) * 2], [cx + s * 13, hem - 3]], CLOTH[s < 0 ? 2 : 0]); q.line(sx + s * 6, top + 1, cx + s * 13, hem, CLOTH[s < 0 ? 4 : 2]); };
    for (let y = Math.round(top); y <= hem + 2; y++) { const t = Math.min(1, (y - top) / (hem - top)), w = (15 + 4.5 * t * t - S(t * PI) * 1.2) * Math.sqrt(Math.min(1, (y - top + 1) / 6)), mx = lerp(sx, cx - sway * 2, t);
      for (let x = Math.round(mx - w); x <= mx + w; x++) { const n = (x - mx) / w; if (y > hem + 1.5 * S(x * .7 + ph * .5) - Math.abs(n) * 2) continue;
        if (open && f && Math.abs(n) < .84 && y > top + 3) { q.set(x, y, (x + (y >> 3)) % 5 ? (n < -.5 ? '#2c2148' : '#1d1636') : '#3a2c5c'); continue; } // the lining
        let l = -n * .8 + .24 + S(n * 8 + t * 3) * t * .42 - t * .2; if (t < .14) l += .4; if (y > hem - 2) l -= .4; q.set(x, y, tone(CLOTH, l)); } }
    if (open && f) { flap(-1); flap(1); return; }
    const mid = (y) => Math.round(lerp(sx + 3, cx + 4 - sway * 2, (y - top) / (hem - top)));
    if (f) { for (let y = top + 9; y < hem; y++) { q.set(mid(y), y, CLOTH[0]); q.set(mid(y) - 1, y, CLOTH[3]); }
      const pc = (x, y, R) => { q.rect(x, y, 8, 7, R[2]); q.rect(x, y, 8, 2, R[3]); q.line(x, y + 2, x + 7, y + 2, R[0]); q.line(x, y + 7, x + 7, y + 7, CLOTH[0]); }; pc(mid(top + 27) - 14, top + 26, CLOTH); pc(mid(top + 27) + 5, top + 26, CLOTH);
      q.rect(mid(top + 18) - 13, top + 15, 6, 6, BLUE[2]); q.rect(mid(top + 18) - 13, top + 15, 6, 1, BLUE[3]); for (let k = 0; k < 6; k += 2) { q.set(mid(top + 18) - 14, top + 15 + k, CREAM[3]); q.set(mid(top + 18) - 7, top + 16 + k, CREAM[3]); } // a patch
    } else { q.line(sx, top + 4, cx - sway * 2, hem, CLOTH[1]); q.rect(sx - 8, top + 21, 16, 3, CLOTH[1]); q.rect(sx - 8, top + 21, 16, 1, CLOTH[3]); for (const k of [-6, 5]) q.rect(sx + k, top + 22, 2, 2, BRASS[3]); q.poly([[cx - 1, hem - 10], [cx + 1, hem - 10], [cx + 3, hem + 2], [cx - 3, hem + 2]], VOID); }
  });
  if (f && !open) { p.poly([[sx - 6, top - 3], [sx + 9, top - 3], [sx + 3, top + 10]], VOID); part(p, q => { // lapels, turned up
    q.poly([[sx - 9, top - 5], [sx - 5, top - 2], [sx + 3, top + 11], [sx - 4, top + 10], [sx - 11, top + 3]], CLOTH[3]); q.line(sx - 9, top - 5, sx + 2, top + 10, CLOTH[4]);
    q.poly([[sx + 11, top - 5], [sx + 8, top - 2], [sx + 3, top + 11], [sx + 9, top + 9], [sx + 13, top + 3]], CLOTH[2]); q.line(sx + 11, top - 5, sx + 4, top + 10, CLOTH[3]); });
    for (let k = 0; k < 3; k++) { const y = top + 15 + k * 7; p.rect(Math.round(lerp(sx, cx, y / hem * .7)) - 1, y, 3, 3, BRASS[1]); p.rect(Math.round(lerp(sx, cx, y / hem * .7)) - 1, y, 2, 2, BRASS[4]); } }
  if (open && f) for (let k = 0; k < 10; k++) { const x = Math.round(cx - 9 + (k * 7.7) % 19), y = Math.round(top + 9 + (k * 11.3) % 25), b = (k + Math.round(ph / (PI / 2))) % 4; if (b === 3) continue; p.glow(x, y, b ? COIN[2] : CYAN); if (!b) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.glow(x + i, y + j, CYAN2); } }
  // the hat floats
  const HX = sx + 1 + hx, HY = top - 10 + hy, at = (u, v) => [HX + u * C(tilt) - v * S(tilt), HY + u * S(tilt) + v * C(tilt)];
  part(p, q => { for (let a = 0; a < 6.3; a += .04) for (let r = 0; r <= 1; r += .07) { const [x, y] = at(C(a) * 12.5 * r, S(a) * 3.4 * r); q.set(x, y, STEEL[S(a) * r > .55 ? 0 : C(a) < -.2 ? 2 : 1]); }
    for (let v = -10; v <= 0; v += .5) { const w = 7.4 + v * .12 - (v < -8.5 ? 1.2 : 0); for (let u = -w; u <= w; u += .5) { const [x, y] = at(u, v + (1 - (u / w) ** 2) * 1.4 - 1); q.set(x, y, tone(v > -4 && v < -1 ? RED : STEEL, -u / w * .8 + .1 + (v < -8 ? .4 : 0))); } }
    const [x, y] = at(0, -9.5); q.rect(x - 2, y, 5, 1, STEEL[0]); });
  if (f) { const ex = Math.round(sx) + 1, ey = Math.round(top - 4 + hy * .3); eye(p, ex - 1, ey, e); eye(p, ex + 6, ey, e); }
  if (over) armN();
}
const wa = (i) => i * PI / 3;
export const hollowcoat = sheet({ w: 96, h: 88, foot: 12, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => coat(p, d, { ph: wa(i), bob: Math.round(S(wa(i)) * .8), hy: Math.round(S(wa(i) - 1.2) * 1.6), tilt: S(wa(i)) * .04 }) },
  walk: { n: 6, fps: 7, draw: (p, i, d) => { const s = S(wa(i)), u = d === 'f' ? -1 : 1; coat(p, d, { ph: wa(i), bob: Math.round(-Math.abs(C(wa(i))) * 2 + 1), lean: 2 + s * 2, sway: s, hy: Math.round(C(wa(i) * 2) * 1.4 - 1), hx: -1, tilt: s * .08, near: [u * 22 + s * 5, -1 - Math.max(0, C(wa(i))) * 3], far: [-u * 21 - s * 4, -2 - Math.max(0, -C(wa(i))) * 3] }); } },
  wind: { n: 4, fps: 7, loop: false, draw: (p, i, d) => coat(p, d, { ph: i, lean: -1 - i, bob: -[0, 1, 2, 2][i], hy: -i, tilt: -.05 * i, e: 2.1 + i * .2, near: (d === 'f' ? [[-26, -14], [-31, -34], [-29, -53], [-26, -58]] : [[25, -20], [24, -40], [16, -57], [11, -61]])[i] }) },
  atk: { n: 4, fps: 12, loop: false, draw: (p, i, d) => { const f = d === 'f'; coat(p, d, { ph: i + 2, lean: [2, 6, 6, 3][i], bob: [0, 4, 4, 2][i], sway: 1, hy: [-4, -3, 0, 0][i], hx: [0, 3, 2, 0][i], tilt: [.05, .22, .16, .06][i], e: 2.7, over: f || i === 0, near: (f ? [[6, -56], [30, 2], [30, 3], [24, 2]] : [[26, -50], [35, -7], [35, -6], [29, -5]])[i] });
    if (i === 1 || i === 2) for (let k = 0; k < 7; k++) { const a = PI + k / 6 * PI, r = 8 + i * 3; p.rect((f ? 78 : 81) + C(a) * r, (f ? 78 : 70) + S(a) * r * .6, 2, i === 1 ? 2 : 1, CREAM[k % 2 + 1]); } } },
  open: { n: 4, fps: 6, draw: (p, i, d) => coat(p, d, { ph: i * PI / 2, bob: 2 + Math.round(S(i * PI / 2)), open: .85 + S(i * PI / 2) * .15, hy: -4 + Math.round(S(i * PI / 2 + 1) * 1.6), tilt: .22 + S(i * PI / 2) * .08, hx: 3, e: i === 2 ? 0 : 1, near: [d === 'f' ? -31 : 31, -10 + S(i * PI / 2)], far: [d === 'f' ? 31 : -31, -10 - S(i * PI / 2)] }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { coat(p, d, { ph: i, lean: -4 + i, bob: i, hy: -5 + i * 2, hx: -2, tilt: -.2, e: 1 }); if (!i) flash(p); } },
  die: { n: 6, fps: 9, loop: false, draw: (p, i, d) => { coat(p, d, { ph: i, bob: i * 3, lean: 1, hy: i * .5, tilt: .1 * i, e: 0 }); dissolve(p, FADE[i], 22); } },
} });

// ---- humdrum
// a broken umbrella for a leg: half open at the hip, its curved handle for a foot
const brolly = (p, x, y, fx, fy, R, far, wide = 5) => part(p, q => {
  const L = Math.hypot(fx - x, fy - y) || 1, dx = (fx - x) / L, dy = (fy - y) / L, n = L * .58, s = fx < x ? -1 : 1, b = far ? -.1 : 0;
  q.line(x, y, fx, fy - 1, STEEL[far ? 1 : 3]); q.line(x + 1, y, fx + 1, fy - 1, STEEL[far ? 0 : 1]); // the pole
  for (const [i, j] of [[0, 0], [1, 1], [2, 1], [3, 0], [3, -1]]) q.set(fx + i * s, fy - 1 + j, WOODS[far ? 1 : j < 0 ? 4 : 3]);
  for (let v = 0; v <= n + 2; v += .4) { const w = 1.4 + wide * Math.min(1, v / n) ** .8; for (let u = -w; u <= w; u += .4) { const k = u / w; if (v > n + 1.6 - Math.abs(S(k * PI * 1.5)) * -1.2 - 1.6) continue; q.set(x + dx * v - dy * u, y + dy * v + dx * u, tone(R, (dy > 0 ? k : -k) * .8 + .3 + b - (Math.abs(Math.abs(k) - .33) < .09 ? .5 : 0))); } }
  if (!far) q.line(x + dx * n - dy * wide, y + dy * n + dx * wide, x + dx * (n + 3) - dy * (wide + 1), y + dy * (n + 3) + dx * (wide + 1), STEEL[3]); // a bent rib
});
const WOODS = CLOTH;
function drum(p, dir, o) {
  const { ph = 0, step = 0, y = 0, x = 0, rear = 0, glow = 0, e = 2.1, spread = 0, gap = 0 } = o, f = dir === 'f', G = 54, cx = 35 + x, cy = G - 22 - y - rear * 5;
  // from the closed end to the split skin, on screen
  const ax = 10 - rear * 1.5, ay = (f ? 3 : -5) - rear * 7, bx = cx - ax / 2, by = cy - ay / 2, tx = cx + ax / 2, ty = cy + ay / 2, rx = 10, ry = 10.5;
  const leg = (i) => { const front = i % 2, far = i < 2, a = ph + [0, PI, PI, 0][i], lift = Math.max(0, S(a)) * 4 * step + (front ? rear * 16 : 0), hipX = front ? tx + (far ? 6 : 1) : bx + (far ? 1 : -2), hipY = (front ? ty : by) + (far ? 5 : 8), fx = cx + (front ? 15 + rear * 5 : -15 + rear * 4) + (far ? 3 : -2) * (f ? 1 : -.4) + C(a) * 4 * step + (front ? 1 : -1) * spread, fy = G - (far ? 5 : 0) - lift; brolly(p, hipX, hipY, fx, fy, [GREEN, PLUM, BLUE, MUST][i], far, far ? 4.4 : 4.6); };
  leg(0); leg(1);
  const lit = glow > .3, SKIN = lit ? [VIO[1], VIO[1], '#bd86f8', VIO[2], VIO[3]] : CREAM;
  part(p, q => {
    for (let k = 0; k < 3; k++) wisp(q, cx - 5 + k * 4, cy - 7, 7 + S(ph + k * 2) * 1.5 + rear * 2, ph + k, -.5, 2.2);
    const [x0, y0, x1, y1] = f ? [bx, by, tx, ty] : [tx, ty, bx, by];
    for (let s = 0; s <= 1.001; s += .05) { const X = lerp(x0, x1, s), Y = lerp(y0, y1, s), hoop = s < .2 || s > .8; for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { const u = i / rx, v = j / ry, d = u * u + v * v; if (d > 1) continue; const a = Math.atan2(v, u), z = Math.abs(((a * 5 / PI + 10) % 2) - 1), m = Math.sqrt(d) || 1; q.set(X + i, Y + j, tone(hoop ? BRASS : Math.abs(z - (s - .2) / .6) < .16 ? CREAM : RED, light(u / m, v / m, .5) - (hoop ? .1 : .22))); } }
    // the end we can see
    const X = x1, Y = y1; q.ellipse(X, Y, rx - 1.4, ry - 1.4, LINE); for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const u = i / (rx - 2.3), v = j / (ry - 2.3), d = u * u + v * v; if (d > 1) continue; if (f) q.set(X + i, Y + j, tone(SKIN, .75 - d * .5 - u * .3 - v * .3), lit); else q.set(X + i, Y + j, tone(CREAM, .3 - d * .3 - u * .3 - v * .4)); }
    if (f) { const g = 2.2 + gap; q.poly([[X - 8, Y - 2], [X - 5, Y - g - 1], [X - 2, Y - g + 1], [X + 1, Y - g - 1], [X + 4, Y - g], [X + 8, Y - 3], [X + 5, Y + g - 1], [X + 2, Y + g + 1], [X - 1, Y + g - 1], [X - 4, Y + g + 1], [X - 6, Y + 1]], VOID); q.line(X + 1, Y + g, X + 3, Y + 7, CREAM[1]); }
    else { q.line(X - 5, Y + 1, X + 2, Y - 5, CREAM[0]); for (const k of [0, 2, 4, 6]) q.line(X - 5 + k, Y - k * .85, X - 4 + k, Y + 2 - k * .85, RED[1]); // a mended tear
      q.rect(X, Y + 2, 5, 4, BLUE[2]); q.rect(X, Y + 2, 5, 1, BLUE[3]); }
  });
  if (f) { eye(p, tx - 3, ty, e); eye(p, tx + 4, ty, e); }
  else if (lit) for (let k = 0; k < 9; k++) { const a = -1.9 + k * .27; p.set(tx + C(a) * 10.6, ty + S(a) * 11, VIO[k % 2 + 1], true); }
  if (lit) for (let k = 0; k < 5; k++) p.glow(tx + S(k * 2.4 + ph) * 13 * glow, ty - 9 - ((k * 3 + ph * 3) % 8), VIO[k % 2 + 1]);
  leg(2); leg(3);
}
export const humdrum = sheet({ w: 72, h: 64, foot: 10, anims: {
  idle: { n: 4, fps: 6, draw: (p, i, d) => drum(p, d, { ph: i * PI / 2, y: [0, 0, -1, -1][i], gap: [0, 0, .5, .5][i] }) },
  walk: { n: 6, fps: 10, draw: (p, i, d) => drum(p, d, { ph: wa(i), step: 1, y: Math.round(Math.abs(S(wa(i))) * 2) }) },
  wind: { n: 4, fps: 7, loop: false, draw: (p, i, d) => drum(p, d, { ph: i, rear: [.25, .6, .9, 1][i], x: -[0, 1, 2, 3][i], glow: [0, .5, .8, 1][i], e: 2.1 + i * .2, gap: i * .3 }) },
  atk: { n: 4, fps: 12, loop: false, draw: (p, i, d) => { drum(p, d, { ph: 1, rear: [.5, 0, 0, 0][i], y: [2, -5, -4, -1][i], x: [1, 2, 2, 1][i], spread: [0, 5, 4, 1][i], glow: [1, 1, .5, 0][i], e: [2.7, 2.7, 2.4, 2.1][i], gap: [1, 1.6, 1, 0][i] }); if (i === 1 || i === 2) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.rect(37 + s * (22 + k * 2 + i * 2), 53 - (k * 3) % 7 - i, 2, 1, CREAM[k % 2 + 1]); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { drum(p, d, { ph: i, x: -3 + i, rear: .25 - i * .2, spread: 2, e: 1 }); if (!i) flash(p); } },
  die: { n: 6, fps: 11, loop: false, draw: (p, i, d) => { drum(p, d, { ph: i, y: -Math.min(7, i * 2), spread: i * 2, e: 0, gap: 1 }); dissolve(p, FADE[i], 18); } },
} });

// ---- pinchpurse
const coin = (p, x, y, r = 2, thin = 1) => { p.ellipse(x, y, r * thin + .3, r + .3, COIN[1], true); p.ellipse(x - .4, y - .4, Math.max(.6, r * thin - .8), Math.max(.6, r - .8), COIN[2], true); p.glow(x - 1 * thin, y - 1, COIN[3]); };
function purse(p, dir, o) {
  const { ph = 0, run = 0, y = 0, x = 0, sx = 1, sy = 1, gape = 0, e = 1.6, sink = 0, legs = 1, look = 0 } = o, f = dir === 'f', G = 36, q = new Px(p.w, p.h), cx = 24 + x, cy = G - 9.5 - y, rx = 10 * sx, ry = 7 * sy;
  if (legs) for (const [k, far] of [[-3, 1], [5, 1], [-5, 0], [2, 0]]) part(q, r => { const a = ph + k * 1.7, fx = cx + k + C(a) * 4 * run, fy = G - 1 - (far ? 2 : 0) - Math.max(0, S(a)) * 3 * run - y * .5; limb(r, cx + k * .8, cy + 4, fx, fy, 1.2, 1, far ? FAR : INK); r.rect(fx - 1, fy, 4, 1, BRASS[far ? 1 : 3]); });
  // the lid behind, the coins, then the pouch: two brass jaws with money between
  const my = cy - ry * .38, up = 6 + gape, lid = (r) => { ball(r, cx - 1, my - up + 1, rx * .84, 5.6 * sy, PLUM, .12); r.rect(0, Math.round(my - up + 3), p.w, 20, null); };
  if (f) {
    part(q, r => { lid(r); for (let u = -1; u <= 1; u += .05) { const X = cx - 1 + u * rx * .9, Y = my - up + 2 + (1 - u * u) * .8; r.set(X, Y, BRASS[u < 0 ? 4 : 3]); r.set(X, Y + 1, BRASS[u < .3 ? 2 : 1]); } });
    q.ellipse(cx - .5, my + 1 - gape * .4, rx * .84, 3 + gape * .6, VOID); for (const [u, v] of [[.62, 0], [-.6, .2], [-.02, .3]]) part(q, r => coin(r, cx + u * rx, my - 1.2 - v + (Math.abs(u) < .1 ? 1.8 : 0) - gape * .3, 2.3));
  }
  part(q, r => { ball(r, cx, cy, rx, ry, PLUM, .05); r.rect(0, 0, p.w, Math.round(my), null); if (!f) lidB(r);
    for (const u of [-.6, -.15, .35, .7]) r.line(cx + u * rx * .8, my + 3, cx + u * rx * .95, my + 6 + (1 - Math.abs(u)) * 3, PLUM[u > 0 ? 0 : 1]); // gathers
    for (let u = -1; u <= 1; u += .04) { const X = cx + u * rx * .98, Y = my + (f ? (1 - u * u) * 2.6 : -(1 - u * u) * 1); r.set(X, Y, BRASS[u < 0 ? 4 : 3]); r.set(X, Y + 1, BRASS[u < .3 ? 3 : 2]); r.set(X, Y + 2, BRASS[1]); } });
  function lidB(r) { ball(r, cx, my - 1, rx * .92, 5.6 * sy + gape * .5, PLUM, .1); }
  if (f) { part(q, r => ball(r, cx + .5, my + 5, 1.6, 1.6, BRASS, .35)); // the knob of the clasp
    const ex = Math.round(cx) - 2 + look, ey = Math.round(my - up - (e > 2 ? .6 : 0)); for (const k of [0, 6]) { q.rect(ex + k - 2, ey - 2 - (e > 1.8), 4, 4 + (e > 1.8), PLUM[0]); eye(q, ex + k, ey, e); } }
  else { for (const u of [-.5, 0, .5]) q.line(cx + u * rx * .7, my - 5, cx + u * rx, my - 2, PLUM[u > .2 ? 1 : 2]); part(q, r => { r.rect(cx - 2, my - 2, 5, 4, BRASS[2]); r.rect(cx - 2, my - 2, 5, 1, BRASS[4]); r.set(cx, my, BRASS[0]); }); part(q, r => coin(r, cx + rx * .92, my - 1.4, 2)); }
  // a patch of thread, so it looks well used
  q.line(cx - rx * .5, cy + 2, cx - rx * .5 + 2, cy + 4, CREAM[3]); q.line(cx - rx * .5 + 2, cy + 2, cx - rx * .5, cy + 4, CREAM[3]);
  if (sink) { const s = new Px(p.w, p.h); s.blit(q, 0, sink); s.rect(0, G - 1, p.w, p.h, null); p.blit(s); } else p.blit(q);
}
const DIRT = ['#2a2030', '#46343c', '#6c5048', '#94745a'];
const dig = (p, i) => { const w = [7, 11, 13, 12][i]; part(p, q => { for (let u = -w; u <= w; u++) { const h = (1 - (u / w) ** 2) * [2, 3.4, 4, 3.6][i] + noise(u, i) * 1.4; for (let v = 0; v < h; v++) q.set(24 + u, 36 - v, DIRT[v > h - 1.6 ? (u < 0 ? 3 : 2) : 1]); } }); for (let k = 0; k < 12; k++) { const s = k % 2 ? 1 : -1, t = ((k * .37 + i * .23) % 1), X = 24 + s * (5 + t * 15), Y = 33 - S(t * PI) * (9 + (k * 5) % 9); p.rect(X, Y, k % 3 ? 2 : 1, k % 3 ? 2 : 1, DIRT[1 + k % 3]); } };
export const pinchpurse = sheet({ w: 48, h: 44, foot: 8, anims: {
  idle: { n: 4, fps: 6, draw: (p, i, d) => purse(p, d, { ph: 0, sx: [1, 1.02, 1.04, 1.02][i], sy: [1, .98, .95, .98][i], gape: [0, 0, 1, 1][i], look: [0, 0, 1, 1][i] }) },
  walk: { n: 6, fps: 16, draw: (p, i, d) => purse(p, d, { ph: i * PI * 2 / 3, run: 1, x: 1, y: [1, 3, 2, 1, 3, 2][i], sx: [1.05, .97, 1, 1.05, .97, 1][i], sy: [.94, 1.05, 1, .94, 1.05, 1][i], gape: [0, 1, 2, 0, 1, 2][i], e: 2 }) },
  wind: { n: 2, fps: 8, loop: false, draw: (p, i, d) => { purse(p, d, { ph: 1 + i, run: .6, y: [2, 5][i], sx: .94, sy: 1.08, gape: 3 + i, e: 2.4 }); if (d === 'f') coin(p, 36 + i * 3, 12 - i * 3, 1.8, .7); } },
  atk: { n: 4, fps: 10, loop: false, draw: (p, i, d) => { purse(p, d, { ph: i * 2, run: .5, x: i % 2 ? 1 : -1, sink: [4, 8, 12, 17][i], e: 1.6, gape: 1 }); dig(p, i); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { purse(p, d, { ph: i, run: .5, x: -2, y: i ? 0 : 2, sx: i ? 1.1 : .92, sy: i ? .88 : 1.1, gape: 3 - i, e: 1 }); if (!i) flash(p); } },
  die: { n: 6, fps: 11, loop: false, draw: (p, i, d) => { purse(p, d, { ph: i, sx: 1.12 + i * .05, sy: 1 - i * .08, gape: 5, e: 0 }); dissolve(p, FADE[i], 10); // the coins fly out and go dark last
    if (i < 5) for (let k = 0; k < 11 - i; k++) { const a = -PI * (k + .5) / 11, t = (i + 1) / 5, r = (5 + t * 17) * (.7 + noise(k, 5) * .6), X = 24 + C(a) * r, Y = Math.min(34, 24 + S(a) * r * 1.1 + t * t * 7); coin(p, X, Y, i < 3 ? 2 : i < 4 ? 1.5 : .8, (k + i) % 3 ? 1 : .45); } } },
} });
