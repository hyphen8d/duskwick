// The one who runs the inn, and the two apprentices. Drawn by code.
//   latch        long and thin, hung with keys, with a keyhole for a face
//   puddle       small, round and dripping, in oilskins too big for her
//   innkeeper    huge and friendly, in an apron, with a ring of keys
//   node tools/sheet.mjs art/inn.js innkeeper out.png 3      to look at them
import { sheet } from './kit.js';
import { ball, dissolve, flash, limb, part, INK, BRASS, CREAM, RED, STEEL } from './hush.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, VOID = '#120d26', CYAN = '#c8fff6', CYAN2 = '#62d8e4', AMBER = '#ffcf7a';
const COAT = ['#241438', '#3c2350', '#5c3a6c', '#84588c', '#b48ab4'], IRON = ['#1e1c30', '#34344e', '#50546e', '#747c92', '#a8b4c0'], WOOD = ['#33203a', '#573644', '#835448', '#ac7a54', '#dcb27c'];
const OIL = ['#4a2c28', '#8a5626', '#c88a2c', '#ecb840', '#ffe48c'], WATER = ['#143040', '#205468', '#34849a', '#64b8c4', '#c0f0ec'], GOWN = ['#2c1636', '#4a2350', '#743a62', '#a05a74', '#d08c94'], HAIR = ['#4a2830', '#7c4034', '#b06038', '#d88c50', '#f4c080'], DOUGH = ['#6a4a78', '#9478a4', '#c0a4bc', '#e2ccd0', '#fff0e8'];
const row = (i, n = 4) => S(i / n * 2 * PI), DIE = [.05, .22, .4, .58, .76, .9];
const eye = (p, x, y, r, c = CYAN, d = CYAN2) => { x = Math.round(x); y = Math.round(y); if (r < 1) p.rect(x - 1, y, 3, 1, d, true); else { p.ellipse(x, y, r, r, d, true); p.ellipse(x, y, r - .8, r - .8, c, true); } };
// a key that hangs from x, y and swings
const key = (p, x, y, a, R, k = 1) => part(p, (q) => { const at = (u, v) => [x + u * C(a) - v * S(a), y + u * S(a) + v * C(a)]; for (let g = 0; g < 6.3; g += .3) q.set(...at(C(g) * 2.2 * k, 2.4 + S(g) * 2.2 * k), R[g > 3 ? 4 : 2]); for (let v = 4; v < 11 * k; v += .5) q.set(...at(0, v), R[3]); q.set(...at(1, 9 * k), R[3]); q.set(...at(2, 9 * k), R[2]); q.set(...at(1, 7 * k), R[3]); });

// ---- latch
function thin(p, dir, o) {
  const { ph = 0, x = 0, y = 0, lean = 0, step = 0, h1 = [13, -26], h2 = [-12, -24], tilt = 0, crouch = 0, face = 1, caught = 0 } = o, f = dir === 'f', G = 84, cx = 52 + x, hip = G - 21 + crouch * .6 + y, sx = cx + lean, top = G - 47 + crouch + y, hx = sx + lean * .4 + 1, hy = top - 11;
  const arm = (s, H) => { const a = [sx + s * 7, top + 3], P = [cx + H[0], G + H[1] + y], e = [(a[0] + P[0]) / 2 + s * 3.5, (a[1] + P[1]) / 2 + 2]; part(p, (q) => { limb(q, ...a, ...e, 3, 2.4, COAT, s > 0 ? -.15 : .15); limb(q, ...e, ...P, 2.4, 2, COAT, s > 0 ? -.15 : .15); }); part(p, (q) => { ball(q, ...P, 3, 2.8, CREAM, .1); for (const k of [-2, 0, 2]) q.set(P[0] + s * 3, P[1] + k, CREAM[2]); }); };
  for (const s of [-1, 1]) part(p, (q) => { const lift = Math.max(0, s * step) * 6, fx = cx + s * 4 + s * step * 7; limb(q, cx + s * 3, hip, (cx + fx) / 2 + 3, (hip + G) / 2 - lift * .4, 2.6, 2.2, IRON, s > 0 ? -.2 : .1); limb(q, (cx + fx) / 2 + 3, (hip + G) / 2 - lift * .4, fx, G - 4 - lift, 2.2, 1.8, IRON, s > 0 ? -.2 : .1); limb(q, fx - 1, G - 1.6 - lift, fx + 7, G - 1.6 - lift, 2.2, 1.2, WOOD, .1); });
  if (f) arm(1, h1); else arm(-1, h2);
  part(p, (q) => { // a tail coat, buttoned too high
    for (let Y = Math.round(top); Y <= hip + 7; Y++) { const t = (Y - top) / (hip + 7 - top), w = 7.5 * Math.sqrt(Math.min(1, (Y - top + 1.5) / 4)) - 1.6 * S(t * PI) + t * t * 4, mx = sx + (cx - sx) * t; for (let X = Math.round(mx - w); X <= mx + w; X++) { const n = (X - mx) / w; if (Y > hip + 1 && f && Math.abs(n) < .3 + (Y - hip) * .05) continue; const l = -n * .75 + .3 - t * .15; q.set(X, Y, COAT[l > .9 ? 4 : l > .5 ? 3 : l > 0 ? 2 : 1]); } }
    if (f) { for (let Y = top + 2; Y < hip; Y += 4) { q.rect(sx + 1, Y, 2, 2, BRASS[3]); } q.poly([[sx - 5, top], [sx + 7, top], [sx + 1, top + 7]], CREAM[3]); } });
  // a belt and a sash, both hung with keys
  part(p, (q) => { q.line(sx - 7, top + 4, cx + 6, hip - 1, WOOD[3], 2); q.rect(cx - 7, hip - 2, 15, 3, WOOD[2]); q.rect(cx - 7, hip - 2, 15, 1, WOOD[4]); });
  for (const [u, v, k] of f ? [[-6, 0, 1.1], [-1, 1, .9], [4, 0, 1.15], [8, -1, .9], [-4, -13, .8], [1, -8, .8]] : [[-5, 0, 1], [1, 1, 1.1], [6, 0, .9]]) key(p, cx + u, hip + v, S(ph + u) * .22 - lean * .03, u % 2 ? STEEL : BRASS, k);
  // the head is an old iron lock with a small round hat on it
  part(p, (q) => { const R = (a, b) => [hx + a * C(tilt) - b * S(tilt), hy + a * S(tilt) + b * C(tilt)]; for (let b = -10; b <= 9; b += .5) { const w = b < -6 ? 9 * Math.sqrt(1 - ((b + 6) / 4.2) ** 2) : 9.5; for (let a = -w; a <= w; a += .5) { const l = -a * .07 - b * .04 + .3, edge = Math.abs(a) > w - 1.4 || b > 7.6; q.set(...R(a, b), (edge ? BRASS : IRON)[l > .8 ? 4 : l > .4 ? 3 : l > 0 ? 2 : 1]); } } for (const [a, b] of [[-7, -5], [7, -5], [-7, 6], [7, 6]]) q.set(...R(a, b), BRASS[4]); });
  part(p, (q) => { q.poly([[hx - 9, hy - 9], [hx + 9, hy - 9 + tilt * 6], [hx + 7, hy - 17], [hx - 6, hy - 18]], COAT[2]); q.line(hx - 8, hy - 10, hx - 5, hy - 17, COAT[4], 2); q.rect(hx - 9, hy - 11, 19, 2, RED[2]); });
  if (f) { const Y = hy - 1; p.ellipse(hx + 1, Y - 1, 3.6, 3.6, VOID); p.poly([[hx - 1, Y], [hx + 3, Y], [hx + 5, Y + 7], [hx - 3, Y + 7]], VOID); if (caught) { p.rect(hx - 1, Y - 1, 5, 1, CYAN2, true); } else { p.ellipse(hx + 1, Y - 1, 1.9 * face, 2.4, CYAN2, true); p.ellipse(hx + 1, Y - 1.4, 1.2, 1.6, CYAN, true); } }
  if (f) arm(-1, h2); else arm(1, h1);
  if (caught) for (let k = 0; k < 3; k++) { const a = ph + k * 2.1; p.rect(Math.round(hx + C(a) * 13), Math.round(hy - 18 + S(a) * 3), 2, 2, AMBER, true); }
}
// what he leaves behind: the old lock. (x, y): its middle
function lock(q, x, y, a) {
  const R = (u, v) => [x + u * C(a) - v * S(a), y + u * S(a) + v * C(a)]; for (let g = PI; g <= 2 * PI; g += .04) for (let r = 4.6; r <= 7; r += .4) q.set(...R(C(g) * r, -10 + S(g) * r), STEEL[r > 6.4 || g < 4.2 ? 4 : r > 5.2 ? 3 : 2]); for (const s of [-1, 1]) for (let v = -10; v < -7; v += .5) for (let u = 4.6; u <= 7; u += .4) q.set(...R(s * u, v), STEEL[s < 0 ? 3 : 2]);
  for (let v = -8; v <= 9; v += .5) for (let u = -9.5; u <= 9.5; u += .5) { if (Math.abs(u) + Math.abs(v - .5) > 16.5) continue; const l = -u * .07 - v * .04 + .3, edge = Math.abs(u) > 8 || v > 7.6 || v < -6.8; q.set(...R(u, v), (edge ? BRASS : IRON)[l > .8 ? 4 : l > .4 ? 3 : l > 0 ? 2 : 1]); }
  for (const [u, v] of [[-6, -5], [6, -5], [-6, 6], [6, 6]]) q.set(...R(u, v), BRASS[4]); q.ellipse(...R(0, -1.4), 3, 3, VOID); q.poly([R(-1, 0), R(1, 0), R(3, 5.6), R(-3, 5.6)], VOID);
}
export const latch = sheet({ w: 104, h: 100, foot: 16, anims: {
  idle: { n: 4, fps: 5, draw: (p, i, d) => thin(p, d, { ph: i * PI / 2, y: i % 2 ? 1 : 0, h1: [12, -27 + row(i)], h2: [-11, -26 - row(i)], tilt: row(i) * .06 }) },
  walk: { n: 4, fps: 10, draw: (p, i, d) => thin(p, d, { ph: i * PI / 2, y: i % 2 ? -1 : 0, lean: 3, step: row(i), h1: [14, -30 + row(i) * 5], h2: [-10, -28 - row(i) * 5] }) },
  rush_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => thin(p, d, { ph: i, crouch: 2 + i * 2, lean: -2 - i, step: .5, h1: [6 - i, -36], h2: [-16 - i, -34 - i], tilt: -.08 * i, face: 1.4 }) },
  rush: { n: 4, fps: 14, draw: (p, i, d) => thin(p, d, { ph: i * 2, x: 2, lean: 11, crouch: 4, step: row(i) || .7, h1: [30, -36 + i % 2], h2: [26, -30], tilt: .16, face: 1.4 }) },
  stun: { n: 4, fps: 6, draw: (p, i, d) => thin(p, d, { ph: i * PI / 2, crouch: 11, lean: 3 + row(i), tilt: .25 + row(i) * .08, h1: [12, -12], h2: [-12, -11], caught: 1 }) },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { thin(p, d, { ph: i, lean: -5 + i * 2, tilt: -.2, h1: [16, -42], h2: [-17, -40], caught: 1 }); if (!i) flash(p); } },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => { // the coat comes apart, and the lock drops with a thud
    if (i < 6) { thin(p, d, { ph: i, crouch: Math.min(13, i * 5), lean: 3, h1: [12, -14], h2: [-12, -14], caught: 1 }); dissolve(p, DIE[i], 22, COAT); }
    if (i) { const [x, y, a] = [0, [58, 31, .1], [61, 42, .3], [66, 60, .5], [71, 74, .28], [74, 70, -.2], [76, 75, .1], [76, 75, 0]][i]; part(p, (q) => lock(q, x, y, a)); } } },
} });

// ---- puddle. dive: only the hat looks out of the water
function drip(p, dir, o) {
  const { ph = 0, x = 0, y = 0, sx = 1, sy = 1, h1 = [13, -14], h2 = [-13, -14], e = 2.4, step = 0, arms = 1, mouth = 0, drops = 1 } = o, f = dir === 'f', G = 64 - y, cx = 48 + x, ry = 13 * sy, rx = 13.5 * sx, cy = G - 5 - ry, hy = cy - ry * .75;
  const arm = (s, H) => arms && part(p, (q) => { limb(q, cx + s * 10 * sx, cy - 2, cx + H[0], G + H[1], 4, 4.6, OIL, s > 0 ? -.1 : .15); ball(q, cx + H[0] + s, G + H[1] + 3, 2.6, 2.4, WATER, .2); });
  for (const s of [-1, 1]) part(p, (q) => { const u = Math.max(0, S(step + (s > 0 ? PI : 0))) * 4; ball(q, cx + s * 6 + 1, G - 3 - u, 5, 3.4, IRON, .2); });
  arm(f ? 1 : -1, f ? h1 : h2);
  part(p, (q) => { ball(q, cx, cy, rx, ry, OIL, .05); ball(q, cx, cy + ry * .45, rx * 1.14, ry * .6, OIL, -.1); if (f) { q.line(cx + 2, cy - ry * .4, cx + 2, cy + ry, OIL[0]); for (const v of [-.1, .35, .8]) q.rect(cx - 1, Math.round(cy + ry * v), 5, 2, WOOD[1]); } for (let k = -2; k < 3; k++) { const X = cx + k * rx * .42, L = 1 + ((k * 7 + Math.floor(ph * 2)) % 3 + 3) % 3; q.rect(Math.round(X), Math.round(cy + ry), 2, L, WATER[3]); } });
  part(p, (q) => { ball(q, cx + 1, hy, 9.6, 8.6, WATER, .1); }); // her face is water
  if (f) { eye(p, cx - 1, hy + 1, e, '#f4fffc', CYAN2); eye(p, cx + 6, hy + 1, e, '#f4fffc', CYAN2); if (e > 1) for (const k of [-1, 6]) p.rect(cx + k + 1, hy + 1, 1, 1, VOID); if (mouth) p.ellipse(cx + 3, hy + 5, 2.4, mouth, VOID); else p.rect(cx + 1, hy + 5, 5, 1, VOID); }
  part(p, (q) => { q.poly([[cx - 16, hy - 1], [cx - 9, hy - 5], [cx + 11, hy - 5], [cx + 16, hy - 2], [cx + 9, hy - 3], [cx - 8, hy - 3]], OIL[3]); ball(q, cx + 1, hy - 7, 9.4, 6, OIL, .15); q.rect(cx - 8, hy - 5, 19, 2, OIL[1]); q.line(cx - 15, hy - 1, cx - 8, hy - 4, OIL[4], 2); }); // a sou'wester with a long brim behind
  if (drops) for (let k = 0; k < 4; k++) { const t = ((ph / 6.283 + k * .27) % 1 + 1) % 1; p.rect(Math.round(cx - 15 + k * 10), Math.round(hy - 1 + t * 26), 1, 2, WATER[4]); }
  arm(f ? -1 : 1, f ? h2 : h1);
}
const splash = (p, cx, G, r, n, t) => { for (let i = 0; i < n; i++) { const a = PI + (i + .5) / n * PI, h = r * (.7 + (i * 7 % 5) * .12); part(p, (q) => ball(q, cx + C(a) * h, G + S(a) * h * .75 * (1 - t * .3), 1.8 - t, 2 - t, WATER, .3)); } };
// what she leaves behind: her sou'wester. (x, y): the middle of the brim
function rainHat(q, x, y, a) {
  const R = (u, v) => [x + u * C(a) - v * S(a), y + u * S(a) + v * C(a)], P = (...L) => L.map(([u, v]) => R(u, v)); q.poly(P([-20, 3], [-11, -3], [11, -3], [16, 0], [11, 3], [-8, 4], [-17, 5]), OIL[2]); q.poly(P([-20, 3], [-11, -3], [-7, -2], [-15, 4]), OIL[3]); q.line(...R(-19, 2), ...R(-10, -3), OIL[4], 2);
  for (let v = -13; v <= 1; v += .5) { const w = 9.6 * Math.sqrt(Math.max(0, 1 - (Math.max(0, -4 - v) / 9.2) ** 2)); for (let u = -w; u <= w; u += .5) { const l = -u / 9.6 * .75 + .45 - v * .02 - (Math.abs(u - 1) < .6 ? .5 : 0); q.set(...R(u, v), v > -2 ? OIL[1] : OIL[l > .95 ? 4 : l > .4 ? 3 : l > -.05 ? 2 : 1]); } }
}
export const puddle = sheet({ w: 96, h: 84, foot: 20, anims: {
  idle: { n: 4, fps: 6, draw: (p, i, d) => drip(p, d, { ph: i * PI / 2, sy: [1, 1.03, 1.05, 1.02][i], sx: [1.02, 1, .98, 1][i] }) },
  walk: { n: 4, fps: 8, draw: (p, i, d) => drip(p, d, { ph: i * PI / 2, step: i * PI / 2, y: i % 2, h1: [14, -16 + row(i) * 3], h2: [-14, -16 - row(i) * 3] }) },
  dive: { n: 4, fps: 6, draw: (p, i, d) => { const cx = 48, G = 64; part(p, (q) => { q.ellipse(cx, G, 19 + (i % 2) * 2, 5, WATER[2]); q.ellipse(cx, G, 15 + (i % 2) * 2, 3.6, WATER[3]); q.ellipse(cx, G, 11, 2.4, WATER[1]); }, null); part(p, (q) => { q.poly([[cx - 15, G - 1], [cx - 8, G - 5], [cx + 11, G - 5], [cx + 15, G - 2], [cx + 8, G]], OIL[3]); ball(q, cx + 1, G - 6 - (i % 2), 9.4, 6, OIL, .15); q.rect(cx - 8, G - 4, 19, 2, OIL[1]); }); if (d === 'f') { p.rect(cx - 2, G - 2, 3, 1, CYAN, true); p.rect(cx + 4, G - 2, 3, 1, CYAN, true); } } },
  slam_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => drip(p, d, { ph: i, sx: 1.05 - i * .06, sy: .95 + i * .09, y: i, h1: [13, -28 - i * 4], h2: [-13, -28 - i * 4], e: 3, mouth: 1.5 + i * .4 }) },
  slam: { n: 4, fps: 13, loop: false, draw: (p, i, d) => { const G = 64; if (i > 0) splash(p, 48, G - 2, 18 + i * 6, 9, i / 4); drip(p, d, [{ y: 12, h1: [14, -32], h2: [-14, -32], e: 3 }, { sx: 1.3, sy: .62, h1: [20, -6], h2: [-20, -6], e: 0 }, { sx: 1.24, sy: .7, h1: [19, -7], h2: [-19, -7], e: 0 }, { sx: 1.1, sy: .88, h1: [15, -10], h2: [-15, -10] }][i]); } },
  call: { n: 6, fps: 8, loop: false, draw: (p, i, d) => { const u = [0, .6, 1, 1, .5, 0][i]; drip(p, d, { ph: i, sy: 1 + u * .1, sx: 1 - u * .05, y: u * 2, h1: [13 + u * 6, -16 - u * 22], h2: [-13 - u * 6, -16 - u * 22], mouth: 1 + u * 1.6 }); if (i > 0 && i < 5) splash(p, 48, 62, 26, 7, .2); } },
  stun: { n: 4, fps: 6, draw: (p, i, d) => { drip(p, d, { ph: i * PI / 2, sx: 1.16, sy: .78, x: row(i), h1: [16, -5], h2: [-16, -5], e: 0, mouth: 1 }); for (let k = 0; k < 3; k++) { const a = i * PI / 2 + k * 2.1; p.rect(Math.round(49 + C(a) * 14), Math.round(26 + S(a) * 3), 2, 2, AMBER, true); } } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { drip(p, d, { ph: i, x: -3 + i, sx: .95, sy: 1.05, h1: [16, -26], h2: [-16, -26], e: 0, mouth: 2 }); if (!i) flash(p); } },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => { // she runs away like water, and her hat stays
    if (i < 6) { drip(p, d, { ph: i, sx: 1 + i * .06, sy: 1 - i * .1, h1: [15, -7], h2: [-15, -7], e: 0 }); dissolve(p, DIE[i], 14, OIL); }
    const [x, y, a] = [[49, 32, 0], [50, 33, .08], [53, 32, .25], [58, 42, .5], [64, 58, .16], [67, 55, -.3], [68, 60, .1], [68, 60, 0]][i]; part(p, (q) => rainHat(q, x, y, a)); } },
} });

// ---- the innkeeper. h1: the hand with the tray, h2: the other. ring: how far the ring of keys swings
function host(p, dir, o) {
  const { ph = 0, x = 0, y = 0, lean = 0, kneel = 0, h1 = [27, -34], h2 = [-26, -26], tray = 0, tilt = 0, mood = 'kind', step = 0, soup = 1, swing = 0 } = o, f = dir === 'f', G = 116, cx = 76 + x, top = G - 60 + kneel + y, sx = cx + lean, hx = sx + 1 + tilt * 8, hy = top - 11 + Math.abs(tilt) * 3;
  const plate = () => { const X = cx + h1[0], Y = G + h1[1] + y; part(p, (q) => { for (let u = -15; u <= 15; u++) { const Z = Y - 5 + u * tray; q.rect(Math.round(X + u), Math.round(Z - 1), 1, 3, STEEL[Math.abs(u) > 13 ? 4 : u < -4 ? 3 : 2]); } }); if (soup) { part(p, (q) => { const Z = Y - 7 + tray * -3; q.poly([[X - 10, Z - 8], [X + 6, Z - 8], [X + 4, Z], [X - 8, Z]], RED[2]); q.poly([[X - 10, Z - 8], [X - 4, Z - 8], [X - 4, Z], [X - 8, Z]], RED[3]); q.ellipse(X - 2, Z - 8, 8, 2, CREAM[3]); q.ellipse(X - 2, Z - 8, 6.4, 1.2, OIL[2]); }); for (let k = 0; k < 7; k++) p.set(X - 2 + S(ph + k * .7) * 2, Y - 18 - k * 2, k % 2 ? '#c9c2ff' : '#8f7fe8'); } };
  const arm = (s, H) => { const a = [sx + s * 17, top + 8], P = [cx + H[0], G + H[1] + y], e = [(a[0] + P[0]) / 2 + s * 6, (a[1] + P[1]) / 2 + 5]; part(p, (q) => { limb(q, ...a, ...e, 8, 7, GOWN, s > 0 ? -.2 : .15); }); part(p, (q) => { limb(q, ...e, ...P, 5.2, 4.4, DOUGH, s > 0 ? -.2 : .05); limb(q, ...e, (e[0] * 3 + P[0]) / 4, (e[1] * 3 + P[1]) / 4, 6.6, 6.2, CREAM, .2); ball(q, ...P, 5.6, 5, DOUGH, .1); }); };
  if (f) { arm(1, h1); plate(); } else arm(-1, h2);
  part(p, (q) => { for (const s of [-1, 1]) ball(q, cx + s * 11 + 2, G - 3 - Math.max(0, s * step) * 4, 9, 4, WOOD, .1); });
  part(p, (q) => { // a gown like a big bell
    for (let Y = Math.round(top); Y <= G - 4; Y++) { const t = (Y - top) / (G - 4 - top), w = 17 * Math.sqrt(Math.min(1, (Y - top + 2) / 9)) + 14 * t ** 1.25 + kneel * .4 * t + S(t * 5) * 1.2, mx = sx + (cx - sx) * t; for (let X = Math.round(mx - w); X <= mx + w; X++) { const n = (X - mx) / w; if (Y > G - 6 - Math.abs(S(n * 9)) * 2 + 2) continue; const l = -n * .75 + .32 + S(n * 11 + ph * .4) * t * .3 - t * .12; q.set(X, Y, GOWN[l > .95 ? 4 : l > .55 ? 3 : l > .05 ? 2 : l > -.45 ? 1 : 0]); } } });
  if (f) part(p, (q) => { // the apron, with a big pocket and a stain or two
    for (let Y = Math.round(top + 9); Y <= G - 10; Y++) { const t = (Y - top - 9) / (G - 19 - top), w = t < .34 ? 10 + t * 6 : 16 + 9 * (t - .34), mx = sx + (cx - sx) * t + 1; for (let X = Math.round(mx - w); X <= mx + w; X++) { const n = (X - mx) / w, l = -n * .6 + .55 + S(n * 7 + t * 2) * .16 - t * .15; q.set(X, Y, CREAM[l > .9 ? 4 : l > .35 ? 3 : l > -.1 ? 2 : 1]); } if (Y > G - 13) for (let X = Math.round(mx - w); X <= mx + w; X += 3) q.set(X, Y, RED[3]); } q.rect(cx - 10, G - 30 + kneel * .4, 21, 13, CREAM[2]); q.rect(cx - 10, G - 30 + kneel * .4, 21, 2, RED[3]); q.rect(cx + 7, G - 40 + kneel * .4, 5, 3, HAIR[2]); });
  part(p, (q) => { q.rect(sx - 19, G - 38 + kneel * .5, 40, 3, WOOD[2]); q.rect(sx - 19, G - 38 + kneel * .5, 20, 1, WOOD[4]); }); // the belt, and the ring of keys on it
  { const X = cx - 17, Y = G - 34 + kneel * .4; for (let k = -2; k < 3; k++) key(p, X + k * 2.4, Y + 6 - Math.abs(k), k * .28 + S(ph + k) * .1 + swing, k % 2 ? STEEL : BRASS, 1.35); part(p, (q) => { for (let g = 0; g < 6.3; g += .12) { q.set(X + C(g) * 6, Y + 3 + S(g) * 5, BRASS[g > 3 ? 4 : 2]); q.set(X + C(g) * 5, Y + 3 + S(g) * 4, BRASS[2]); } }); }
  // the head: a round face, round spectacles, and hair piled up like a loaf
  part(p, (q) => { ball(q, hx - 1, hy - 11, 13, 9, HAIR, .05); ball(q, hx - 1, hy - 19, 8, 6.6, HAIR, .15); for (let k = -2; k < 3; k++) q.line(hx + k * 4, hy - 16, hx + k * 5, hy - 5, HAIR[1]); });
  part(p, (q) => { ball(q, hx, hy, 15, 13, DOUGH, .12); });
  if (f) { const ex = hx + 2, ey = hy - 1; for (const k of [-6, 6]) { part(p, (q) => { q.ellipse(ex + k, ey, 5, 5, BRASS[3]); q.ellipse(ex + k, ey, 4, 4, VOID); }, null); if (mood === 'dizzy') { const a = ph + k; p.rect(Math.round(ex + k + C(a) * 2 - 1), Math.round(ey + S(a) * 2 - 1), 2, 2, AMBER, true); } else if (mood === 'cross') { p.ellipse(ex + k, ey + .5, 3, 2.4, AMBER, true); p.line(ex + k - 4, ey - (k < 0 ? 4 : 1), ex + k + 4, ey - (k < 0 ? 1 : 4), VOID, 2); } else { p.ellipse(ex + k, ey, 3, 3, AMBER, true); p.ellipse(ex + k, ey - .5, 1.8, 1.8, '#fff6dc', true); p.rect(ex + k - 3, ey + 2, 7, 2, VOID); } } p.rect(ex - 1, ey - 1, 3, 1, BRASS[4]); // kind eyes, curved up from below
    if (mood === 'dizzy') p.ellipse(ex, ey + 9, 3, 2, VOID); else if (mood === 'laugh') { p.poly([[ex - 7, ey + 6], [ex + 7, ey + 6], [ex + 3, ey + 11], [ex - 3, ey + 11]], VOID); p.rect(ex - 5, ey + 6, 11, 1, CREAM[4]); } else { p.rect(ex - 5, ey + 8, 11, 1, VOID); p.set(ex - 6, ey + 7, VOID); p.set(ex + 6, ey + 7, VOID); } for (const k of [-11, 9]) p.rect(ex + k, ey + 5, 3, 2, '#d8849c'); }
  part(p, (q) => { q.poly([[hx - 15, hy - 7], [hx - 11, hy - 16], [hx + 10, hy - 17], [hx + 15, hy - 8], [hx + 6, hy - 11], [hx - 6, hy - 11]], CREAM[3]); q.line(hx - 13, hy - 9, hx - 10, hy - 15, CREAM[4], 2); for (let k = -3; k < 4; k++) ball(q, hx + k * 4.6, hy - 9 - (3 - Math.abs(k)) * .9, 2.6, 2.2, CREAM, k < 0 ? .3 : 0); }); // a cap with a frill
  if (f) arm(-1, h2); else { arm(1, h1); plate(); }
}
export const innkeeper = sheet({ w: 152, h: 132, foot: 16, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => host(p, d, { ph: i * PI / 3, y: Math.round(row(i, 6)), tilt: row(i, 6) * .05, h2: [-25, -28 + row(i, 6)] }) },
  walk: { n: 6, fps: 7, draw: (p, i, d) => host(p, d, { ph: i * PI / 3, y: -Math.round(Math.abs(row(i, 6)) * 2), lean: 2 + row(i, 6) * 2, step: row(i, 6), h1: [28, -36 + row(i, 6) * 2], h2: [-26, -30 - row(i, 6) * 3], swing: row(i, 6) * .2 }) },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => host(p, d, { ph: i, lean: -2 - i * 2, h1: [[18, -40], [4, -46], [-14, -50], [-20, -50]][i], h2: [-26, -22], tray: .1 * i, soup: 0, mood: 'cross', tilt: -.04 * i }) },
  sweep: { n: 5, fps: 13, loop: false, draw: (p, i, d) => host(p, d, { ph: i, lean: [0, 4, 7, 5, 2][i], h1: [[4, -42], [26, -32], [42, -24], [44, -28], [34, -32]][i], h2: [-24, -30], tray: [-.1, -.2, .15, .2, .1][i], soup: 0, mood: 'cross', tilt: .08 }) },
  call: { n: 6, fps: 8, loop: false, draw: (p, i, d) => { const u = [.3, .7, 1, 1, .9, .5][i]; host(p, d, { ph: i, y: -Math.round(u * 2), h1: [28 + u * 6, -36 - u * 20], h2: [-27 - u * 8, -28 - u * 34], mood: 'laugh', swing: S(i * 2) * .4, tilt: -.05 }); } },
  out_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => host(p, d, { ph: i, y: 0, h1: [30, -50 - i * 4], h2: [-30, -50 - i * 4], soup: 0, mood: 'cross', lean: -i }) },
  out: { n: 4, fps: 12, loop: false, draw: (p, i, d) => host(p, d, { ph: i, kneel: [0, 9, 8, 4][i], y: [-6, 0, 0, 0][i], h1: [[30, -60], [30, -14], [30, -16], [28, -28]][i], h2: [[-30, -60], [-30, -14], [-29, -16], [-26, -24]][i], soup: 0, mood: 'cross', lean: 3 }) },
  stun: { n: 4, fps: 6, draw: (p, i, d) => { host(p, d, { ph: i * PI / 2, kneel: 15, lean: 3 + row(i), tilt: .12 + row(i) * .06, h1: [27, -12], h2: [-26, -12], soup: 0, tray: .3, mood: 'dizzy' }); for (let k = 0; k < 4; k++) { const a = i * PI / 2 + k * PI / 2; p.rect(Math.round(80 + C(a) * 20), Math.round(36 + S(a) * 4), 2, 2, AMBER, true); } } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { host(p, d, { ph: i, lean: -4 + i * 2, tilt: -.1, h1: [32, -46], h2: [-32, -44], mood: 'dizzy' }); if (!i) flash(p); } },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => { if (i < 6) { host(p, d, { ph: i, kneel: Math.min(18, i * 6), tilt: .08, h1: [26, -16], h2: [-24, -16], soup: 0 }); dissolve(p, DIE[i], 28, GOWN); } const Y = [80, 86, 96, 107, 112, 110, 113, 113][i]; for (let k = -2; k < 3; k++) key(p, 62 + k * 2.4, Y - 9, k * .5 + (i > 4 ? k * .3 : 0), k % 2 ? STEEL : BRASS, 1.2); } }, // only the ring of keys is left
} });
