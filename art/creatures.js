// The creatures of the dark, drawn by code: gloam (ink hound), moth (wick moth), bolt (what it spits),
// and the three who put out lamps, all from one drawing: snuffer (the Foreman), nip and tally (his apprentices).
//   node tools/sheet.mjs art/creatures.js gloam out.png 6      to look at them
import { Px, sheet } from './kit.js';

// colour ramps, dark to light. The last tone is the cool rim light that lifts them off the cave stone
const INK = ['#1c1636', '#2c2450', '#43387a', '#5f5cae', '#8296ea'], FAR = ['#161129', '#1e183a', '#2a2350', '#393270', '#4a4590'];
const DUST = ['#33264a', '#54406a', '#7d6488', '#a98fa6', '#d8c4c8'], WING = ['#2a2148', '#40346a', '#5f5190', '#8779b4', '#b3a9d6'];
const BRASS = ['#3b2430', '#6e4430', '#a8713a', '#dba650', '#ffe39a'], WOOD = ['#2c2034', '#4a3340', '#6e4e4c', '#96715c', '#b8956f'];
const LINE = '#0e0a1e', CYAN = '#c8fff6', CYAN2 = '#62d8e4', AMBER = '#ffd9a0', PINK = '#ff8a8a', VIO = ['#6a35c8', '#a05cf0', '#d9a2ff', '#fff0ff'];

const S = Math.sin, C = Math.cos, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t;
const noise = (x, y, s = 0) => { const n = S(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const tone = (ramp, l) => ramp[l > .9 ? 4 : l > .6 ? 3 : l > .2 ? 2 : l > -.3 ? 1 : 0];
const light = (nx, ny, nz) => nx * -.52 + ny * -.68 + nz * .5; // from the upper left
// a rounded lump
function ball(p, cx, cy, rx, ry, ramp, bias = 0) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny; if (d <= 1) p.set(x, y, tone(ramp, light(nx, ny, Math.sqrt(1 - d)) + bias)); }
}
// a tapering limb
function limb(p, x0, y0, x1, y1, r0, r1, ramp, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)), r = lerp(r0, r1, t), ox = x - x0 - dx * t, oy = y - y0 - dy * t, d = (ox * ox + oy * oy) / (r * r); if (d <= 1) p.set(x, y, tone(ramp, light(ox / r, oy / r, Math.sqrt(1 - d)) + bias));
  }
}
// a wavering tongue of darkness that rises from (x, y)
function wisp(p, x, y, h, ph, lean = 0, r = 2, ramp = INK) { for (let i = 0; i <= h; i++) { const t = i / h, w = r * (1 - t), cx = x + lean * t * h + S(ph + t * 4) * 1.6 * t; for (let k = -w; k <= w; k++) p.set(cx + k, y - i, ramp[t > .7 ? 3 : k < 0 ? 2 : 1]); } }
// the figure comes apart and drifts up. t 0..1, 1 = gone
function dissolve(p, t, rise = 16) {
  const q = new Px(p.w, p.h); if (t >= 1) { p.c.fill(0); p.g.fill(0); return; }
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (!p.has(x, y)) continue; const n = noise(x >> 1, y >> 1) * .65 + noise(x >> 2, y >> 2, 3) * .35; if (n < t * 1.05) continue;
    const up = t * rise * (.4 + n * 1.2), X = x + S(y * .35 + t * 7) * t * 5, k = n - t * 1.05;
    q.set(X, y - up, k < .1 ? INK[4] : k < .22 ? INK[3] : INK[k < .4 ? 2 : 1]);
  }
  p.c.set(q.c); p.g.set(q.g);
}
// struck: everything flashes pale for a moment
function flash(p) { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.has(x, y)) { const i = (y * p.w + x) * 4, l = p.c[i] + p.c[i + 1] + p.c[i + 2]; p.set(x, y, l < 80 ? '#5f5cae' : l < 260 ? '#b9c4ff' : '#f4f6ff', l >= 80); } }
function eye(p, x, y, r, a = CYAN, b = CYAN2) {
  x = Math.round(x); y = Math.round(y);
  if (r <= 0) { p.rect(x - 1, y, 2, 1, b, true); return; } if (r < 1.5) { p.rect(x - 1, y - 1, 2, 2, b, true); p.glow(x - 1, y - 1, a); return; }
  p.ellipse(x - .5, y - .5, r, r, b, true); p.ellipse(x - .5, y - .5, r - .9, r - .9, a, true);
}

// ---- gloam
function hound(p, dir, o) {
  const { ph = 0, step = 0, low = 0, len = 0, dx = 0, hx = 0, hy = 0, e = 1.6, jaw = 0, wind = 0, air = 0 } = o, G = 34 - air, f = dir === 'f';
  const hipX = 18 - len + dx, shX = 30 + len * .5 + dx, hipY = G - 11 + low + (f ? -2 : 1), shY = G - 11 + low + (f ? 0 : -2), headX = shX + 8 + hx, headY = shY + (f ? 0 : -5) + hy;
  // six legs, too thin and bent too high: the three far ones first
  const leg = (i, far) => { const t = i / 2, bx = lerp(hipX - 1, shX + 1, t), by = lerp(hipY, shY, t), a = ph + i * 2.1 + (far ? PI : 0), lift = Math.max(0, S(a)) * 4 * step, fx = bx + (i - 1) * 7 + (i === 1 ? 2 : 0) + (far ? 3 : -1) + C(a) * 4 * step - (air ? 3 - i * 3 : 0), fy = G - (far ? 3 : 0) - lift + (air ? 2 : 0), kx = fx + [-1.5, 1, 1.5][i], ky = by + 1 - low * .5 - lift * .6, R = far ? FAR : INK; limb(p, bx, by + 3, kx, ky, 1.5, 1.1, R, -.1); limb(p, kx, ky, fx, fy, 1, .7, R, far ? -.1 : .05); p.set(fx + 1, fy, R[far ? 1 : 2]); };
  for (let i = 0; i < 3; i++) leg(i, true);
  // tail of smoke and wisps along the back
  wisp(p, hipX - 5, hipY - 1, 9 + S(ph) * 1.5, ph, -.75, 2.5);
  const head = () => {
    limb(p, shX + 1, shY - 2, headX - 1, headY - 1, 4.2, 3.4, INK);
    if (f) { // long ears back, blunt snout
      limb(p, headX - 2, headY - 3, headX - 6, headY - 9 + wind * 4, 1.8, .7, INK); limb(p, headX + 2, headY - 4, headX + 1, headY - 10 + wind * 4, 1.8, .7, INK);
      ball(p, headX, headY, 5.2, 4.7, INK, .05); ball(p, headX + 3, headY + 2.4, 3.6, 2.5 , INK, .05);
      if (jaw) { p.rect(headX + 1, headY + 3, 6, jaw, '#0e0a1e'); p.set(headX + 2, headY + 3, '#d5def8'); p.set(headX + 5, headY + 3, '#d5def8'); limb(p, headX + 1, headY + 4 + jaw, headX + 6, headY + 3 + jaw, 1, .8, INK); }
    } else { limb(p, headX - 2, headY - 2, headX - 4, headY - 9 + wind * 4, 1.8, .7, INK); limb(p, headX + 2, headY - 2, headX + 4, headY - 8 + wind * 4, 1.8, .7, INK); ball(p, headX, headY, 4.8, 4.2, INK); }
  };
  if (!f) head();
  if (f) { ball(p, hipX, hipY, 7, 5.6, INK, -.12); limb(p, hipX, hipY - .5, shX, shY, 5, 5.4, INK); ball(p, shX, shY, 6.4, 6, INK); }
  else { ball(p, shX, shY, 6, 5.4, INK, -.1); limb(p, shX, shY, hipX, hipY, 5, 5, INK); ball(p, hipX, hipY, 7.4, 6.4, INK); }
  for (let i = 0; i < 3; i++) wisp(p, lerp(hipX, shX, i / 2), lerp(hipY, shY, i / 2) - 4, 5 + (i % 2) * 2 + S(ph + i * 1.7) * 1.5 + wind * 2, ph + i * 1.3, -.8, 2.2);
  for (let i = 0; i < 3; i++) leg(i, false);
  if (f) head();
  p.outline(LINE);
  if (f) { const ex = Math.round(headX) - 2, ey = Math.round(headY); eye(p, ex, ey, e); eye(p, ex + (e > 2.2 ? 7 : 6), ey, e); } else p.glow(headX + 5, headY - 1, CYAN2);
}
export const gloam = sheet({ w: 56, h: 44, foot: 10, anims: {
  idle: { n: 4, fps: 6, draw: (p, i, d) => hound(p, d, { ph: i * PI / 2, low: [0, .6, 1, .5][i], hy: [0, 0, 1, 1][i], e: 2.1 }) },
  walk: { n: 6, fps: 12, draw: (p, i, d) => hound(p, d, { ph: i * PI / 3, step: 1, low: S(i * PI * 2 / 3), len: S(i * PI / 3) * 1.2, hy: C(i * PI * 2 / 3), e: 2.1 }) },
  wind: { n: 3, fps: 8, loop: false, draw: (p, i, d) => hound(p, d, { ph: i * 2, low: 2 + i, len: -1 - i * .7, dx: -i * 2, hy: 1, wind: 1, e: i ? 2.6 : 2.1 }) },
  atk: { n: 4, fps: 14, loop: false, draw: (p, i, d) => hound(p, d, [{ ph: 1, air: 3, len: 3, dx: 1, hx: 2, jaw: 2, e: 2.6 }, { ph: 2, air: 5, len: 5, dx: 3, hx: 3, jaw: 3, e: 2.6 }, { ph: 3, air: 2, len: 3, dx: 3, hx: 2, jaw: 3, hy: 1, e: 2.1 }, { ph: 4, low: 2, len: 0, dx: 1, hy: 1, e: 2.1 }][i]) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { hound(p, d, { ph: i, low: i ? 2 : 0, len: -2, dx: -2, hx: -2, hy: -2 + i, wind: 1, e: 1 }); if (!i) flash(p); } },
  die: { n: 6, fps: 12, loop: false, draw: (p, i, d) => { hound(p, d, { ph: i, low: 1 + i * .5, len: -1, e: i ? 0 : 2, wind: 1 }); dissolve(p, [.08, .28, .48, .68, .86, 1][i], 18); } },
} });

// ---- moth
function moth_(p, dir, o) {
  const { a = 0, y = 0, x = 0, tuck = 0, e = 2, orb = 0, orbX = 0 } = o, f = dir === 'f', cx = 27 + x, cy = 27 + y, up = S(a); // up: 1 wings high, -1 wings low
  const wing = (s) => { // s -1 left, 1 right. The far one is a little shorter
    const w = (s < 0 ? 21 : 19) * (1 - Math.abs(up) * .22) * (1 - tuck * .4), sx = cx + s * 3, sy = cy - 3, ty = sy - 4 - up * 12;
    const at = (u, v) => [sx + s * u * w, lerp(sy, ty, u) + v]; // u along the wing, v across it
    // lower wing first
    p.poly([[sx, sy + 3], at(.62, 7 - up * 2), at(.55, 13 - up), at(.4, 11), at(.3, 15), at(.12, 10)], WING[1]);
    p.poly([[sx, sy + 3], at(.55, 7 - up * 2), at(.48, 10 - up), at(.2, 9)], WING[2]);
    // upper wing with a ragged hem
    p.poly([[sx, sy - 2], at(.45, -5), at(.92, -5), at(1, 1), at(.86, 3), at(.88, 8), at(.7, 6), at(.62, 10), at(.45, 7), [sx, sy + 5]], WING[1]);
    p.poly([[sx, sy - 1], at(.45, -4), at(.86, -3), at(.84, 2), at(.66, 4), at(.42, 5), [sx, sy + 3]], WING[2]);
    p.poly([[sx, sy - 1], at(.45, -4), at(.8, -3), at(.6, -1), at(.25, 0)], WING[3]);
    const [ax, ay] = at(.45, -5), [bx, by] = at(.92, -5); p.line(sx, sy - 2, ax, ay, WING[3]); p.line(ax, ay, bx, by, s < 0 ? WING[4] : WING[3]);
    for (const u of [.3, .5]) { const [qx, qy] = at(u, 4), [rx, ry] = at(u + .06, 8); p.line(qx, qy, rx, ry, WING[1]); }
    const [ex, ey] = at(.66, 0); p.ellipse(ex, ey, 3.1, 3.1, DUST[0]); p.ellipse(ex, ey, 2.2, 2.2, '#e08a62'); p.ellipse(ex, ey, 1.1, 1.1, LINE); p.set(ex - 1, ey - 1, '#ffe0b0');
  };
  const body = () => {
    limb(p, cx, cy + 3, cx - (f ? 2 : -1), cy + 11 + S(a + 1), 4.2, 1.8, DUST, -.1); for (let k = 0; k < 3; k++) p.line(cx - 3, cy + 5 + k * 2, cx + 2, cy + 6 + k * 2, DUST[k % 2 ? 2 : 1]);
    ball(p, cx, cy, 5.6, 5.4, DUST, .1);
    for (let k = 0; k < 9; k++) { const t = k / 9 * PI * 2; p.set(cx + C(t) * 6, cy + S(t) * 5.8, DUST[S(t) + C(t) < 0 ? 4 : 2]); }  // fluff
  };
  const head = () => {
    const hx = cx + 1, hy = cy - 6; for (const s of [-1, 1]) { const tx = hx + s * 7, ty = hy - 8 - up; p.line(hx + s * 2, hy - 3, tx, ty, DUST[3]); for (let k = 1; k < 4; k++) p.set(lerp(hx + s * 2, tx, k / 4) + s, lerp(hy - 3, ty, k / 4) + 1, DUST[2]); }
    ball(p, hx, hy, 4.6, 4, DUST, .15);
  };
  if (!f) head(); if (f) { wing(-1); wing(1); body(); head(); } else { body(); wing(-1); wing(1); ball(p, cx, cy - 1, 4.4, 5, DUST, .15); }
  p.outline(LINE);
  if (f) { eye(p, cx - 1, cy - 6, e, AMBER, PINK); eye(p, cx + 4, cy - 6, e, AMBER, PINK); }
  // dust falling off the wings
  for (let k = 0; k < 3; k++) { const t = (a / (PI * 2) + k / 3) % 1; p.set(cx - 9 + k * 9 + S(k * 5 + a), cy + 10 + t * 10, t < .6 ? DUST[3] : DUST[1]); }
  if (orb) { const ox = cx + (f ? 9 : 10) + orbX, oy = cy + (f ? 6 : -5); ORB(p, ox, oy, orb, a); }
}
function ORB(p, x, y, r, ph) { p.ellipse(x, y, r, r, VIO[0], true); p.ellipse(x, y, r * .78, r * .78, VIO[1], true); for (let k = 0; k < 7; k++) { const t = ph + k * .38; p.glow(x + C(t) * r * .68, y + S(t) * r * .68, VIO[2]); } p.ellipse(x - r * .12, y - r * .12, r * .42, r * .42, VIO[2], true); if (r > 2) p.rect(x - 1, y - 1, 2, 2, VIO[3], true); }
export const moth = sheet({ w: 56, h: 56, foot: 8, anims: {
  idle: { n: 6, fps: 12, draw: (p, i, d) => moth_(p, d, { a: i * PI / 3, y: -S(i * PI / 3 - .8) * 1.6 }) },
  walk: { n: 6, fps: 14, draw: (p, i, d) => moth_(p, d, { a: i * PI / 3, x: 1, y: -S(i * PI / 3 - .8) * 2.4 }) },
  wind: { n: 4, fps: 8, loop: false, draw: (p, i, d) => moth_(p, d, { a: .8 + i * .25, x: -i, y: 1 - i * .5, e: 2 + i * .25, orb: 1.5 + i * 1.1 }) },
  atk: { n: 3, fps: 12, loop: false, draw: (p, i, d) => moth_(p, d, { a: [-1.1, -1.5, -.4][i], x: [3, 1, 0][i], y: [1, 1, 0][i], e: 2.4, orb: [5, 0, 0][i], orbX: 3 }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { moth_(p, d, { a: i ? -.8 : 1.4, x: -3, y: i ? 1 : -1, tuck: .6, e: 1 }); if (!i) flash(p); } },
  die: { n: 6, fps: 12, loop: false, draw: (p, i, d) => { moth_(p, d, { a: -.9, y: i * 1.5, tuck: .4, e: i ? 0 : 1 }); dissolve(p, [.08, .28, .48, .68, .86, 1][i], 14); } },
} });
export const bolt = sheet({ w: 16, h: 16, foot: 8, dirs: ['f'], anims: { fly: { n: 4, fps: 12, draw: (p, i) => ORB(p, 7.5, 7.5, i % 2 ? 5.4 : 5, i * PI / 2) } } });

// ---- those who put out lamps
const LEAD = ['#252438', '#474a64', '#737b94', '#a5b0c0', '#e2ebee'], OAT = ['#4a3440', '#80645c', '#b49878', '#d8c49c', '#f0e4c4'], RUST = ['#3a1424', '#66222c', '#963a34', '#c05a40', '#e08a5c'];
// what each wears on the head: how wide it is at height t (0 top, 1 rim), and which bands are darker. stripe: which are of the other wool
const HATS = {
  bell: { h: 24, w: (v, t) => (v < 3 ? 4 + v * .9 : 6.6 + t * t * 7.5 + (v > 21 ? 1.5 : 0)), band: (v) => v > 18.5 && v <= 20 || v > 6 && v < 7.2, ramp: BRASS },
  cap: { h: 16, w: (v, t) => v > 11 ? 12.2 - Math.abs(v - 13.5) * .3 : 11 * Math.sqrt(1 - (1 - t * .9 - .1) ** 2), band: (v) => v > 10 && v <= 11, ramp: OAT, stripe: (v) => v > 11 || v > 3.5 && v < 7.5 },
  pail: { h: 21, w: (v, t) => 8.6 + t * 3.4 + (v > 18.5 || v < 1.5 ? 1 : 0), band: (v) => v > 5 && v < 6.2 || v > 15 && v < 16.2, ramp: LEAD },
};
// the long end of the cap: it leaves the crown at (x, y), flops over and hangs, with a lead weight at the tip. floor: it comes to lie there
function capTail(p, x, y, tilt, s, floor) {
  const pts = [], n = 30, rad = (i) => (6.6 - 4.6 * (i / n) ** .8) * s, side = tilt > .7 ? 1 : -1; let a = tilt - PI / 2 + side * .35 - tilt * .5;
  for (let i = 0; i <= n; i++) { pts.push([x, y]); const down = side < 0 ? -PI * 1.5 : PI / 2; a += (down - a) * .085; x += C(a) * 1.15 * s; y = Math.min(y + S(a) * 1.15 * s, floor - rad(i)); }
  const [tx, ty] = pts[n], wy = Math.min(ty + 4 * s, floor - 3), wx = tx + side * (ty + 4 * s - wy); limb(p, lerp(tx, wx, .5), wy - 2, wx, wy + 1, 1.5, 2.9, LEAD);
  const near = new Float32Array(p.w * p.h).fill(2); // how near each pixel is to the middle of the wool so far
  pts.forEach(([X, Y], i) => { const r = rad(i); for (let y = Math.max(0, Math.ceil(Y - r)); y <= Math.min(p.h - 1, Y + r); y++) for (let x = Math.max(0, Math.ceil(X - r)); x <= Math.min(p.w - 1, X + r); x++) { const nx = (x - X) / r, ny = (y - Y) / r, d = nx * nx + ny * ny, k = y * p.w + x; if (d > 1 || d > near[k]) continue; near[k] = d; p.set(x, y, tone(i % 10 > 4 ? RUST : OAT, light(nx, ny, Math.sqrt(1 - d)) + .1)); } });
}
// (x, y) is the middle of the crown, tilt in radians; f shows the dark under the rim
function headwear(p, kind, x, y, tilt, f = true, s = 1, floor = Infinity) {
  const { h, w: wide, band, ramp, stripe } = HATS[kind], R = (u, v) => [x + (u * C(tilt) - v * S(tilt)) * s, y + (u * S(tilt) + v * C(tilt)) * s], rim = wide(h, 1) - 1.6;
  if (kind === 'cap') capTail(p, ...R(-1, 3), tilt, s, floor);
  for (let v = 0; v <= h; v += .5) { const t = v / h, w = wide(v, t); for (let u = -w; u <= w; u += .5) { const n = u / w; let l = -n * .85 + .28 - t * .12; if (v > h - 3) l += .35; if (band(v)) l -= .7; if (stripe) { if (v > 11 && Math.floor((u + 40) / 2) % 2) l -= .35; } else if (n > -.62 && n < -.42 && v > 7 && v < h - 6) l = 1; const [a, b] = R(u, v); p.set(a, b + (1 - n * n) * (v > h - 8 ? 2.4 * (v - h + 8) / 8 : 0) * (f ? 0 : 1), tone(stripe?.(v) ? RUST : ramp, l)); } }
  if (kind === 'bell') { const [kx, ky] = R(0, -2); ball(p, kx, ky, 2.6 * s, 2.6 * s, BRASS, .1); } else if (kind === 'pail') for (let k = 0; k <= 12; k++) { const a = PI + k / 12 * PI, [kx, ky] = R(C(a) * 8, S(a) * 6 - 1); p.rect(kx, ky, 2, 1, ramp[k < 6 ? 3 : 1]); }
  if (!f) return null;
  for (let u = -rim; u <= rim; u += .5) for (let v = 0; v < 6.5 * Math.sqrt(1 - (u / (rim + .5)) ** 2); v += .5) { const [a, b] = R(u, h - 1 + v); p.set(a, b, v < 1 ? (stripe ? RUST : ramp)[0] : '#120d26'); } // under the rim
  return [R(-3, h + 2.5), R(6, h + 2.5)];
}
// the pole, from the hand outwards. a: angle, front / back: length each way
function pole(p, x, y, a, front, back, squash = 1) {
  const dx = C(a), dy = S(a) * squash, ex = x + dx * front, ey = y + dy * front; limb(p, x - dx * back, y - dy * back, ex, ey, 1.4, 1.4, WOOD, .15);
  for (const t of [.35, .75]) limb(p, lerp(x, ex, t) - dx, lerp(y, ey, t) - dy, lerp(x, ex, t) + dx, lerp(y, ey, t) + dy, 1.9, 1.9, BRASS);
  // a hook that carries the cone, which always hangs a little
  const hx = ex + dx * 5, hy = ey + dy * 5 - 2; limb(p, ex, ey, hx, hy, 1.3, 1.1, BRASS); limb(p, hx, hy, hx + 1, hy + 4, 1.1, 1, BRASS);
  for (let v = 0; v <= 11; v++) { const w = 1.4 + v * .5 + (v > 9 ? 1 : 0); for (let u = -w; u <= w; u++) p.set(hx + 1 + u, hy + 4 + v, tone(BRASS, -u / w * .9 + .25 + (v > 9 ? .3 : 0))); } for (let u = -5; u <= 5; u++) p.set(hx + 1 + u, hy + 16, '#1a1230');
}
// a big handbell held by its handle, mouth outwards. a: angle
function handbell(p, x, y, a) {
  const dx = C(a), dy = S(a); limb(p, x - dx * 3, y - dy * 3, x + dx * 5, y + dy * 5, 1.5, 1.5, WOOD, .15);
  for (let v = 0; v <= 14; v += .5) { const w = v < 2 ? 3 : 3.4 + (v / 14) ** 2 * 5.4 + (v > 12 ? 1 : 0); for (let u = -w; u <= w; u += .5) p.set(x + dx * (5 + v) - dy * u, y + dy * (5 + v) + dx * u, tone(BRASS, u / w * (dx > 0 ? .8 : -.8) + .2 + (v > 12 ? .4 : 0) - (v > 9 && v < 10.5 ? .6 : 0))); }
  ball(p, x + dx * 21, y + dy * 21, 2, 2, BRASS, -.2);
}
// a slate with a row of chalk strokes
function slate(p, x, y) { p.poly([[x - 8, y - 9], [x + 6, y - 11], [x + 8, y + 6], [x - 6, y + 8]], WOOD[2]); p.poly([[x - 6, y - 7], [x + 4, y - 9], [x + 6, y + 4], [x - 4, y + 6]], '#1b2233'); for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) p.line(x - 4 + k * 2 + r, y - 5 + r * 6 - k * .3, x - 4 + k * 2 + r, y - 2 + r * 6 - k * .3, '#dfe6ea'); p.line(x - 5, y - 2, x + 4, y - 5, '#dfe6ea'); }
// up: how far the hem hangs off the floor, for one who shows boots. far: the arm on the far side. tall: shoulder height. s: how far the arms reach. wide: the cloak. stoop: the head hangs forward
const FOREMAN = { G: 104, cx: 68, tall: 58, s: 1, wide: 1, stoop: 0, hat: 'bell', hatS: .9, tool: pole, ink: INK };
const NIP = { G: 80, cx: 56, tall: 33, s: .62, wide: .84, stoop: 0, hat: 'cap', hatS: .92, tool: (p, x, y, a, f, b, q) => pole(p, x, y, a, f * .8, b * .5, q), ink: ['#10232e', '#1b3f49', '#2b6367', '#4f9890', '#a4e6cc'], far: ['#0b1a24', '#12303c', '#1d474e', '#34706c', '#5fa08e'] };
const TALLY = { G: 128, cx: 70, tall: 78, s: 1.16, wide: .98, stoop: 2, up: 7, hat: 'pail', hatS: 1, tool: handbell, slate: true, ink: ['#2a1230', '#482046', '#6e335c', '#9c5876', '#dc9ca6'], far: ['#1c0c22', '#341534', '#502544', '#74405c', '#a06478'] };
function snuff(p, dir, o, K = FOREMAN) {
  const { ph = 0, sway = 0, bob = 0, lean = 0, kneel = 0, tilt = 0, e = 2.4, h1 = [16, -34], h2 = [-14, -30], a = -1.45, front = 34, back = 34, sq = 1, flare = 0, behind = false } = o, far = K.far || FAR, f = dir === 'f', { G, cx, ink: INK } = K, hat = (y) => headwear(p, K.hat, sx + 1 + K.stoop + S(tilt) * 12, y, tilt + K.stoop * .015, f, K.hatS);
  const top = G - K.tall + bob + kneel * 17 * K.s, sx = cx + lean, hem = G + 1 - (K.up || 0); // sx, top: between the shoulders
  const reach = (h) => [sx + h[0] * (K.s + 1) / 2, G + h[1] * K.s + bob + kneel * 14 * K.s], H1 = reach(h1), H2 = reach(h2);
  const arm = (s, H, R) => { const q = new Px(p.w, p.h), ax = sx + s * 12.5 * K.wide, ay = top + 8, ex = (ax + H[0]) / 2 + s * 3, ey = (ay + H[1]) / 2 + 4; limb(q, ax, ay, ex, ey, 4.2, 3, R); limb(q, ex, ey, H[0], H[1], 3, 2, R); // a torn sleeve hanging from the forearm
    q.poly([[ex - 2, ey], [ex + 3, ey], [lerp(ex, H[0], .6) + 1, lerp(ey, H[1], .6) + 7], [lerp(ex, H[0], .5) - 1, lerp(ey, H[1], .5) + 4], [ex - 1, ey + 9]], R[1]); q.outline(R[0]); p.blit(q); };
  const hand = (H) => { ball(p, H[0], H[1], 3, 2.8, INK, .25); for (let k = -1; k < 2; k++) p.set(H[0] + k * 2, H[1] + 3, INK[3]); };
  const P = () => K.tool(p, H1[0], H1[1], a, front, back, sq);
  if (behind) { arm(1, H1, far); P(); hand(H1); }
  if (!behind && !f) { arm(1, H1, far); P(); hand(H1); }
  arm(-1, H2, f ? far : INK); if (f && !behind) hand(H2);
  // wisps behind the hem
  for (let k = 0; k < 6; k++) wisp(p, cx - 22 + k * 9, hem - 2, 9 + S(ph + k * 2) * 3 + flare * 8, ph + k, k < 3 ? -.35 : .35, 2.4, FAR);
  if (o.feet) o.feet.forEach(([u, l, t], k) => { const X = cx + (k ? 6 : -6) + u, Y = G - l; limb(p, cx + (k ? 5 : -5), hem - 8, X, Y - 4, 3.2, 2.6, k ? far : INK); limb(p, X - 2, Y - 2 - (t || 0), X + 5, Y - 2 + (t || 0), 2.8, 2.2, WOOD, k ? 0 : .2); }); // boots
  // the cloak: a tall bell of torn cloth with folds
  for (let y = Math.round(top); y <= hem + 3; y++) { const t = Math.min(1, (y - top) / (hem - top)), sh = Math.min(1, (y - top + 1) / 5), w = (9.5 + 11.5 * t * t + kneel * 5 * t) * K.wide * Math.sqrt(sh) + (t < .15 ? 2 : 0), mx = lerp(sx, cx - sway * 2.5, t) + S(ph + t * 3) * sway * .6;
    for (let x = Math.round(mx - w); x <= mx + w; x++) { const n = (x - mx) / w, tear = hem - 3 + 6 * S((x - mx) * .8 + 1) * S((x - mx) * .31 + ph * .35) - Math.abs(n) * 4; if (y > tear) continue; const fold = S(n * 9 + S(t * 2.5 + ph * .4) * .8 + 1) * t * .55; let l = -n * .75 + .12 + fold - t * .3; if (t < .12) l += .3; if (y > tear - 2) l -= .4; p.set(x, y, tone(INK, l)); } }
  // a miner's belt with a dead lamp, or a pack on its back
  if (f) { const by = lerp(top, hem, .5), bx = lerp(sx, cx, .5); for (let x = -13; x <= 13; x++) { const yy = by + (1 - (x / 14) ** 2) * 3; p.set(bx + x, yy, WOOD[1]); p.set(bx + x, yy + 1, WOOD[x < 0 ? 2 : 1]); p.set(bx + x, yy + 2, WOOD[0]); } p.rect(bx - 2, by + 3, 4, 3, BRASS[3]); p.rect(bx - 1, by + 4, 2, 1, BRASS[0]);
    p.rect(bx + 7, by + 4, 5, 7, BRASS[1]); p.rect(bx + 8, by + 5, 3, 5, '#16102c'); p.line(bx + 7, by + 4, bx + 7, by + 10, BRASS[3]); }
  const high = H1[1] < top + 4, near = f && !behind; if (near && !high) arm(1, H1, INK); // the shoulder goes under the collar
  // ragged collar
  for (let k = -4; k <= 4; k++) p.poly([[sx + k * 3 - 2.5, top - 1], [sx + k * 3 + 2.5, top - 1], [sx + k * 3 + (k % 2), top + 6 + (k & 1) * 3]], INK[k < -1 ? 4 : k < 2 ? 3 : 2]);
  const eyes = hat(top - (HATS[K.hat].h + .5) * K.hatS + Math.abs(tilt) * 3 + K.stoop * .5);
  if (near) { if (high) arm(1, H1, INK); P(); hand(H1); } if ((!f || behind) && h2[0] < -11) hand(H2); if (K.slate && f) { slate(p, H2[0] + 1, H2[1] + 2); hand([H2[0] - 5, H2[1] + 4]); }
  p.outline(LINE);
  if (eyes) for (const [x, y] of eyes) eye(p, Math.round(x), Math.round(y), e);
  if (flare) for (let k = 0; k < 8; k++) { const t = (k / 8 + ph / 6) % 1; p.glow(sx + S(k * 2.4) * 28, hem - 6 - t * 52, k % 2 ? CYAN2 : INK[4]); }
}
const rest = { h1: [22, -37], h2: [-17, -28], a: -1.5, front: 40, back: 33 };
const snuffs = (K, p, d, o) => snuff(p, d, o, K);
const lamplighter = (K, w, h, foot, moves = {}) => sheet({ w, h, foot, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => snuffs(K, p, d, { ...rest, ph: i * PI / 3, bob: Math.round(S(i * PI / 3) * 1.2), sway: S(i * PI / 3) * .5, tilt: S(i * PI / 3) * .04 }) },
  walk: { n: 6, fps: 8, draw: (p, i, d) => snuffs(K, p, d, { ...rest, ph: i * PI / 3, bob: -Math.abs(S(i * PI / 3)) * 3, lean: 3, sway: 1.6 + S(i * PI / 3), tilt: .07 + S(i * PI / 3) * .06, a: -1.5 + S(i * PI / 3) * .06, h2: [-15 + S(i * PI / 3) * 4, -27] }) },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => snuffs(K, p, d, { ph: i, lean: -2 - i * 2, tilt: -.05 * i, bob: i, h1: [[14, -34], [6, -33], [-4, -32], [-7, -32]][i], h2: [-18 - i, -31], a: [-1.9, -2.5, -2.9, -3.02][i], front: 38, back: 24, e: 2.4 + i * .3 }) },
  sweep: { n: 5, fps: 14, loop: false, draw: (p, i, d) => snuffs(K, p, d, [{ ph: 1, lean: 0, h1: [-4, -28], h2: [-14, -30], a: 2.75, front: 40, back: 18, sq: .6, e: 3 }, { ph: 2, lean: 5, h1: [8, -24], h2: [-6, -28], a: 1.5, front: 30, back: 10, sq: .32, tilt: .08, e: 3 }, { ph: 3, lean: 8, h1: [17, -26], h2: [4, -28], a: .28, front: 34, back: 22, sq: .7, tilt: .14, sway: 2, e: 3 }, { ph: 4, lean: 7, h1: [18, -30], h2: [6, -30], a: -.12, front: 34, back: 24, tilt: .12, sway: 2, e: 2.6 }, { ph: 5, lean: 3, h1: [18, -33], h2: [-8, -29], a: -.7, front: 36, back: 28, tilt: .05, e: 2.4 }][i]) },
  slam_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => snuffs(K, p, d, { ph: i, lean: -i * 1.5, bob: -i, tilt: -.06 * i, h1: [[16, -42], [12, -58], [6, -74], [4, -77]][i], h2: [[-14, -34], [-8, -50], [-6, -66], [-8, -69]][i], a: [-1.7, -2.2, -2.75, -2.88][i], front: 38, back: 22, e: 2.4 + i * .3 }) },
  slam: { n: 4, fps: 14, loop: false, draw: (p, i, d) => snuffs(K, p, d, [{ ph: 1, lean: 5, h1: [16, -60], h2: [4, -58], a: -.75, front: 32, back: 22, tilt: .1, e: 3 }, { ph: 2, lean: 10, bob: 4, h1: [20, -28], h2: [8, -32], a: .42, front: 32, back: 24, tilt: .25, sway: 2.5, e: 3 }, { ph: 3, lean: 10, bob: 6, h1: [20, -25], h2: [8, -29], a: .4, front: 32, back: 24, tilt: .3, sway: 2, e: 2.6 }, { ph: 4, lean: 7, bob: 3, h1: [18, -28], h2: [4, -30], a: .2, front: 32, back: 24, tilt: .16, sway: 1, e: 2.4 }][i]) },
  call: { n: 6, fps: 8, loop: false, draw: (p, i, d) => { const u = [0, .5, 1, 1, 1, .4][i]; snuffs(K, p, d, { ph: i * 1.1, bob: -u * 3, tilt: -.1 * u, h1: [17 + u * 11, -36 - u * 22], h2: [-17 - u * 11, -28 - u * 32], a: -1.5, front: 40 - u * 9, back: 33 + u * 18, e: 2.4 + u * 1.2, flare: u }); } },
  stun: { n: 4, fps: 6, draw: (p, i, d) => snuffs(K, p, d, { ph: i * PI / 2, kneel: 1, lean: 5, tilt: .34 + S(i * PI / 2) * .07, bob: Math.round(S(i * PI / 2)), h1: [21, -26], h2: [-13, -18], a: -.98, front: 40, back: 14, e: i === 2 ? 0 : 1 }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { snuffs(K, p, d, { ...rest, ph: i, lean: -6 + i * 2, tilt: -.2 + i * .1, a: -1.7, e: 1 }); if (!i) flash(p); } },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => {
    const t = [.05, .2, .38, .56, .74, .9, 1, 1][i]; if (i < 6) { snuffs(K, p, d, { ph: i, kneel: Math.min(1.3, i * .4), lean: 4, tilt: .2, h1: [21, -28], h2: [-13, -20], a: -1, front: 38, back: 14, e: i ? 0 : 1, feet: K.up ? plant : null }); // the cloak comes apart, and the hat stays whole
      const b = new Px(p.w, p.h); dissolve(p, t, 24); if (i < 3) { headwear(b, K.hat, K.cx + 6, K.G - K.tall - 22 + i * 11 * K.s, .2 + i * .1, d === 'f', K.hatS); b.outline(LINE); p.blit(b); } }
    if (i >= 3) { const b = new Px(p.w, p.h), k = i - 3, tl = [.9, 1.75, 1.35, 1.62, 1.55][k], [bx, by] = [[12, -32], [24, -12], [28, -13], [31, -11], [32, -11]][k]; headwear(b, K.hat, K.cx + bx, K.G + by, tl, true, K.hatS, K.G + 1); b.outline(LINE); p.blit(b); } } },
  ...moves,
} });
// Tally shuffles in boots, bell held low, slate held close. Poses glide from one key to the next, slowly out of each and slowly into it
const TAU = PI * 2, D = PI / 2, mixv = (a, b, t) => Array.isArray(a) ? a.map((v, k) => mixv(v, b[k], t)) : lerp(a, b, t);
const BASE = { ph: 0, sway: 0, bob: 0, lean: 0, kneel: 0, tilt: 0, e: 2.4, h1: [17, -40], h2: [-17, -30], a: D, front: 38, back: 24, feet: [[-1, 0, 0], [1, 0, 0]] };
const between = (K, t) => { const u = Math.min(K.length - 1.001, t * (K.length - 1)), k = Math.floor(u), v = u - k, f = v * v * (3 - 2 * v), A = { ...BASE, ...K[k] }, B = { ...BASE, ...K[k + 1] }, o = {}; for (const n in A) o[n] = mixv(A[n], B[n], f); return o; };
const stride = (u, s, l) => [0, PI].map(k => { const v = u + k; return [C(v) * s + (k ? -4 : 4), Math.max(0, -S(v)) * l, S(v) < -.2 ? -1 : 0]; }); // one foot after the other: forward along the ground, back through the air
const plant = [[-7, 0, 0], [7, 0, 0]];
const SWEEP_W = [{}, { lean: -3, h1: [4, -40], a: 2.2, tilt: -.05, feet: plant }, { lean: -5, kneel: .1, h1: [-10, -40], a: 2.85, tilt: -.1, e: 3.2, feet: plant }];
const SWEEP = [{ lean: -4, h1: [-10, -38], a: 2.8, e: 3.2, feet: plant }, { lean: 3, h1: [8, -30], h2: [-19, -34], a: 1.6, tilt: .04, e: 3, feet: plant }, { lean: 8, h1: [24, -34], h2: [-20, -38], a: .25, tilt: .12, sway: 2, e: 3, feet: [[-9, 0, 0], [10, 0, 0]] }, { lean: 7, h1: [26, -44], h2: [-19, -34], a: -.25, tilt: .1, sway: 1.5, feet: [[-9, 0, 0], [10, 0, 0]] }, { lean: 3, h1: [20, -42], a: .8, feet: [[-4, 0, 0], [5, 0, 0]] }];
const SLAM_W = [{}, { lean: -3, h1: [18, -62], a: -1, tilt: -.06, feet: plant }, { lean: -5, bob: -2, h1: [12, -80], h2: [-19, -26], a: -1.9, tilt: -.12, e: 3.2, feet: plant }];
const SLAM = [{ lean: -4, h1: [13, -80], a: -1.7, e: 3.2, feet: plant }, { lean: 5, h1: [25, -58], a: -.4, tilt: .06, e: 3, feet: [[-8, 0, 0], [9, 0, 0]] }, { lean: 10, kneel: .45, h1: [25, -30], h2: [-20, -36], a: 1.1, tilt: .2, sway: 2, e: 3, feet: [[-10, 0, 0], [10, 0, 0]] }, { lean: 9, kneel: .5, h1: [25, -28], h2: [-20, -34], a: 1.2, tilt: .22, sway: 1.5, feet: [[-10, 0, 0], [10, 0, 0]] }, { lean: 5, kneel: .2, h1: [22, -28], a: 1.3, tilt: .1, feet: [[-6, 0, 0], [7, 0, 0]] }];
const pull = (K, fps, at) => ({ n: at.length, fps, loop: false, draw: (p, i, d) => snuffs(TALLY, p, d, { ...between(K, at[i]), ph: i * .6 }) }), WINDUP = [0, .17, .34, .5, .67, .84, 1], tl = (p, d, o) => snuffs(TALLY, p, d, { ...BASE, ...o });
const TALLY_MOVES = {
  idle: { n: 8, fps: 6, draw: (p, i, d) => { const u = i / 8 * TAU; tl(p, d, { ph: u * .5, bob: S(u) * .8, lean: 2, tilt: .1, a: D + S(u - .6) * .1, h1: [17, -40 + S(u - .5)], h2: [-8, -44 + S(u) * .6] }); } },
  walk: { n: 8, fps: 14, draw: (p, i, d) => { const u = i / 8 * TAU; tl(p, d, { ph: u * .5, bob: -Math.abs(S(u)), lean: 5, sway: 1.4, tilt: .12 + S(u) * .015, h1: [18, -40 + S(u)], h2: [-8, -44 + S(u) * .6], a: D + S(u) * .16, feet: stride(u, 4.5, 3) }); } },
  sweep_w: pull(SWEEP_W, 11, WINDUP), slam_w: pull(SLAM_W, 11, WINDUP), sweep: pull(SWEEP, 20, [.12, .32, .5, .6, .7, .8, .9, 1]), slam: pull(SLAM, 16, [.2, .5, .58, .66, .75, .84, .92, 1]), // the blow is on the picture where it counts
  call: { n: 8, fps: 10, loop: false, draw: (p, i, d) => { const u = [.25, .75, 1, 1, 1, 1, .75, .25][i]; tl(p, d, { ph: i * .5, h1: [17 + u * 6, -40 - u * 34], h2: [-17 - u * 2, -30 - u * 4], a: D - u * PI + [0, 0, .4, -.4, .4, -.4, 0, 0][i], e: 2.4 + u, flare: u }); } },
  stun: { n: 6, fps: 6, draw: (p, i, d) => { const u = i / 6 * TAU; tl(p, d, { ph: u, kneel: .9, lean: 4 + S(u) * 1.5, tilt: .18 + S(u) * .07, h1: [20, -38], h2: [-18, -30], a: 1.2, e: i === 3 ? 0 : 1, feet: plant }); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { tl(p, d, { ph: i, lean: -5 + i * 2, tilt: -.14 + i * .07, h1: [19, -46], a: 1, e: 1, feet: plant }); if (!i) flash(p); } },
};
export const snuffer = lamplighter(FOREMAN, 144, 120, 16), nip = lamplighter(NIP, 120, 96, 16), tally = lamplighter(TALLY, 144, 144, 16, TALLY_MOVES);
