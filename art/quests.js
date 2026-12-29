// Who turns up in the townspeople's quests (quests.js). Drawn by code.
//   grumble   a great heap of lost things with a hungry mouth in its belly
//   wheel     a cart wheel that the Dim has got into
//   goat      Pudding, the mill's goat. dyed: with dye all over her
//   node tools/sheet.mjs art/quests.js grumble out.png 4      to look at them
import { Px, sheet } from './kit.js';
import { ball, BRASS, CLOTH, CREAM, dissolve, FADE, flash, INK, limb, part, RED, STEEL } from './hush.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, LINE = '#0e0a1e', VOID = '#1a0c1c', AMBER = ['#ff9a3c', '#ffd27a', '#fff6dc'];

// ---- grumble
// the lost things stuck in its hide: [angle, how far out, draw]. They turn with it when it rolls
const spoon = (q, x, y, a) => { limb(q, x, y, x + C(a) * 9, y + S(a) * 9, 1, 1, STEEL); ball(q, x + C(a) * 11, y + S(a) * 11, 2.6, 2.6, STEEL, .2); };
const tin = (q, x, y) => { q.rect(x - 5, y - 3, 11, 7, STEEL[2]); q.rect(x - 5, y - 3, 11, 2, STEEL[4]); q.rect(x - 5, y + 2, 11, 2, STEEL[1]); q.rect(x - 1, y - 1, 3, 2, BRASS[3]); };
const boot = (q, x, y, a) => { limb(q, x, y, x + C(a) * 7, y + S(a) * 7, 2.6, 2.4, CLOTH); limb(q, x + C(a) * 7, y + S(a) * 7, x + C(a + 1.3) * 5 + C(a) * 8, y + S(a + 1.3) * 5 + S(a) * 8, 2.2, 1.8, CLOTH, -.1); };
const sock = (q, x, y, a) => { limb(q, x, y, x + C(a) * 8, y + S(a) * 8, 2, 2, (t) => (Math.floor(t * 4) % 2 ? RED : CREAM)); };
const cup = (q, x, y) => { q.rect(x - 3, y - 3, 7, 6, CREAM[3]); q.rect(x - 3, y - 3, 7, 1, CREAM[4]); q.rect(x + 2, y - 2, 2, 5, CREAM[2]); q.rect(x + 4, y - 1, 2, 3, CREAM[2]); };
const pan = (q, x, y, a) => { ball(q, x, y, 5, 5, STEEL, -.2); ball(q, x, y, 3.2, 3.2, INK); limb(q, x + C(a) * 5, y + S(a) * 5, x + C(a) * 12, y + S(a) * 12, 1, 1, CLOTH); };
const THINGS = [[-2.5, 21, boot], [-2, 23, spoon], [-1.35, 23, pan], [-.75, 22, sock], [-.1, 23, cup], [.6, 22, boot], [2.4, 22, tin], [3.05, 22, spoon]];
function heap(p, dir, o) {
  const { y = 0, x = 0, sx = 1, sy = 1, gape = 0, spin = 0, step = 0, arms = 0, dizzy = false, ball: round = false, eyes = 1 } = o, f = dir === 'f' && !round, G = 70, rx = 23 * sx, ry = 22 * sy, cx = 48 + x, cy = G - 5 - ry - y;
  if (!round) for (const s of [-1, 1]) part(p, q => { const lift = Math.max(0, S(step + (s > 0 ? PI : 0))) * 4; limb(q, cx + s * 10, cy + ry - 4, cx + s * 11, G - 4 - lift, 5, 4.4, INK); ball(q, cx + s * 12 + 1, G - 3 - lift, 5.6, 3, INK, .1); });
  for (const [a, r, draw] of THINGS) { const b = a + spin, k = r / 23, px = cx + C(b) * rx * k * .9, py = cy + S(b) * ry * k * .9; part(p, q => draw(q, px, py, b)); }
  part(p, q => ball(q, cx, cy, rx, ry, INK, .08));
  // patches: scraps of cloth and a few buttons sewn into the ink
  for (const [a, r, ramp] of [[-1.2, 13, RED], [2.7, 14, CLOTH], [.5, 15, CREAM]]) part(p, q => { const b = a + spin, px = cx + C(b) * r * sx, py = cy + S(b) * r * sy; q.poly([[px - 4, py - 3], [px + 3, py - 4], [px + 5, py + 3], [px - 3, py + 4]], ramp[2]); q.line(px - 4, py - 3, px + 3, py - 4, ramp[3]); for (let i = -2; i < 4; i += 2) q.set(px + i, py, ramp[1]); }, null);
  if (round) { const b = spin * 1; part(p, q => { q.ellipse(cx + C(b) * 12, cy + S(b) * 12, 3, 3, VOID); q.ellipse(cx + C(b) * 12, cy + S(b) * 12, 1.8, 1.8, AMBER[1], true); }, null); return; }
  for (const s of [-1, 1]) part(p, q => { const hy = cy + 4 - arms * 16, hx = cx + s * (rx + 6 - arms * 2); limb(q, cx + s * (rx - 4), cy - 2, hx, hy, 4, 3.4, INK, .05); ball(q, hx, hy, 4.4, 4.2, INK, .15); for (const k of [-1, 0, 1]) q.set(hx + k * 2, hy + (arms > .5 ? -4 : 4), CREAM[3]); });
  if (!f) return;
  // the mouth: a wide grin when shut, a cave when open
  part(p, q => { const w = 14 * sx, h = 2.5 + gape, my = cy + 6; q.ellipse(cx + 1, my, w, h, VOID); if (gape > 4) q.ellipse(cx + 2, my + h * .45, w * .6, h * .42, RED[2]);
    for (let i = -4; i <= 4; i++) { const u = i / 4.6, e = Math.sqrt(1 - u * u) * h; if (i % 2 === 0) q.poly([[cx + 1 + u * w - 2, my - e], [cx + 1 + u * w + 2, my - e], [cx + 1 + u * w, my - e + 3 + gape * .15]], CREAM[4]); else if (gape > 2) q.poly([[cx + 1 + u * w - 2, my + e], [cx + 1 + u * w + 2, my + e], [cx + 1 + u * w, my + e - 3]], CREAM[3]); } });
  for (const s of [-1, 1]) { const ex = Math.round(cx + 2 + s * 7), ey = Math.round(cy - 9); if (dizzy) { for (let i = -2; i <= 2; i++) { p.glow(ex + i, ey + i, AMBER[1]); p.glow(ex + i, ey - i, AMBER[1]); } } else if (eyes) { p.ellipse(ex, ey, 3.2, 3.2, AMBER[0], true); p.ellipse(ex, ey, 2.2, 2.2, AMBER[1], true); p.rect(ex, ey - 1, 2, 3, LINE); } else p.rect(ex - 3, ey, 6, 1, AMBER[0], true); if (!dizzy) p.line(ex - s * 4, ey - 3, ex + s * 3, ey - 6, LINE, 2); }
}
const G0 = { w: 96, h: 84, foot: 14 };
export const grumble = sheet({ ...G0, anims: {
  idle: { n: 4, fps: 5, draw: (p, i, d) => { heap(p, d, { sx: [1, 1.02, 1.04, 1.02][i], sy: [1, .98, .95, .98][i], gape: [0, 0, 1.5, 1][i] }); p.outline(LINE); } },
  walk: { n: 6, fps: 9, draw: (p, i, d) => { heap(p, d, { step: i * PI / 3, y: Math.abs(S(i * PI / 3)) * 3, x: S(i * PI / 3) * 2, sy: 1 - Math.abs(C(i * PI / 3)) * .05, gape: 1 + i % 3 }); p.outline(LINE); } },
  roll_w: { n: 3, fps: 6, loop: false, draw: (p, i, d) => { heap(p, d, { sx: 1 + i * .05, sy: 1 - i * .08, x: -i * 2, arms: 0, gape: 0, eyes: 1 }); p.outline(LINE); } },
  roll: { n: 8, fps: 18, draw: (p, i, d) => { heap(p, d, { ball: true, spin: i * PI / 4, y: 1 + (i % 2) }); p.outline(LINE); } },
  jump_w: { n: 3, fps: 6, loop: false, draw: (p, i, d) => { heap(p, d, { sx: 1.05 + i * .06, sy: .92 - i * .08, arms: i * .3, gape: 2 }); p.outline(LINE); } },
  jump: { n: 2, fps: 8, loop: false, draw: (p, i, d) => { heap(p, d, { sx: .92, sy: 1.08, arms: 1, gape: 9 }); p.outline(LINE); } },
  stun: { n: 4, fps: 6, draw: (p, i, d) => { heap(p, d, { sx: 1.1, sy: .86, x: [-1, 0, 1, 0][i], gape: 8, dizzy: true }); p.outline(LINE); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { heap(p, d, { sx: 1.06, sy: .94, x: -2, gape: 5 }); p.outline(LINE); if (!i) flash(p); } },
  die: { n: 6, fps: 8, loop: false, draw: (p, i, d) => { heap(p, d, { sx: 1.08, sy: .9 - i * .04, gape: 11, dizzy: true, arms: 1 }); p.outline(LINE); dissolve(p, FADE[i], 22); } },
} });

// ---- wheel. Seen from the side as it rolls, flat on its rim when it lies down
const WOOD = ['#36232c', '#5a3a34', '#85583e', '#b07c4e', '#dcae74'];
function hoop(p, { spin = 0, sq = 1, y = 0, eye = 2, tilt = 0 } = {}) {
  const cx = 24, r = 15, cy = 38 - r * sq - y;
  part(p, q => { for (let a = 0; a < 6.283; a += .02) for (let k = r - 3.4; k <= r; k += .5) { const l = -C(a) * .5 - S(a) * .7; q.set(cx + C(a) * k + S(a) * tilt, cy + S(a) * k * sq, k > r - 1 ? STEEL[l > .2 ? 3 : 2] : WOOD[l > .4 ? 4 : l > -.2 ? 3 : 2]); } });
  for (let i = 0; i < 8; i++) { const a = spin + i * PI / 4; part(p, q => q.line(cx + C(a) * 4, cy + S(a) * 4 * sq, cx + C(a) * 11, cy + S(a) * 11 * sq, WOOD[i % 2 ? 3 : 2], 2)); }
  part(p, q => { ball(q, cx, cy, 5, 5 * sq, INK, .2); });
  if (eye) { p.ellipse(cx + 1, cy, 2.6, Math.max(1, 2.6 * sq), AMBER[1], true); p.rect(cx + 1, cy - 1, 2, Math.max(1, Math.round(3 * sq)), LINE); } else p.rect(cx - 1, cy - 1, 3, 2, BRASS[3]);
  p.outline(LINE);
}
export const wheel = sheet({ w: 48, h: 48, foot: 10, dirs: ['f'], anims: {
  idle: { n: 4, fps: 4, draw: (p, i) => hoop(p, { spin: [0, .06, .1, .06][i], y: 0 }) },
  walk: { n: 6, fps: 18, draw: (p, i) => hoop(p, { spin: i * PI / 24 * 2, y: [0, 1, 2, 1, 0, 0][i] }) },
  hurt: { n: 4, fps: 10, draw: (p, i) => hoop(p, { spin: i * .3, sq: [.7, .55, .7, .85][i], tilt: [3, -2, -3, 2][i], eye: 1 }) },
  still: { n: 1, fps: 1, draw: (p) => hoop(p, { sq: .5, eye: 0 }) },
} });

// ---- goat
const FUR = ['#6a4a3c', '#96704e', '#c49c6c', '#e4c494', '#f8e6c0'], HORN = ['#4a3a44', '#78646a', '#a8948c', '#d4c4b0', '#f4ead8'];
function nanny(p, dir, { step = 0, go = 0, nod = 0, chew = 0, bleat = 0, hop = 0, dye = false } = {}) {
  const coat = FUR, f = dir === 'f', G = 34 - hop, x = 22, body = G - 13, hx = x + 11, hy = body - (f ? 6 : 8) + nod;
  for (const [k, far] of [[-5, 1], [7, 1], [-7, 0], [5, 0]]) part(p, q => { const a = step + k * .9 + (far ? PI : 0), fx = x + k + C(a) * 3 * go, fy = G - (far ? 1 : 0) - Math.max(0, S(a)) * 2 * go; limb(q, x + k, body + 4, fx, fy - 1, 1.8, 1.2, coat, far ? -.4 : 0); q.rect(fx - 1, fy - 1, 3, 2, HORN[0]); });
  const head = () => {
    part(p, q => limb(q, x + 7, body - 1, hx, hy + 2, 4, 3.2, coat));
    for (const s of f ? [-1, 1] : [1, -1]) part(p, q => { q.line(hx + s * 2, hy - 3, hx + s * 3 - 1, hy - 8, HORN[3], 2); q.set(hx + s * 3 - 2, hy - 9, HORN[4]); });
    part(p, q => { for (const s of [-1, 1]) limb(q, hx + s * 3, hy - 1, hx + s * 7, hy + 1, 1.5, .8, coat, -.1); ball(q, hx, hy, 4.4, 4.2, coat, .1); if (f) { ball(q, hx + 2.5, hy + 3, 3, 2.6, coat, .25); q.rect(hx + 2, hy + 4 + (chew ? 1 : 0), 3, 1, HORN[1]); q.set(hx + 4, hy + 2, HORN[0]); if (bleat) { q.rect(hx + 1, hy + 4, 4, 3, VOID); q.rect(hx + 1, hy + 5, 3, 1, '#d8606a'); q.rect(hx + 1, hy + 7, 4, 1, coat[2]); } } });
    if (f) { p.rect(hx - 1, hy - 1, 2, 2, LINE); p.rect(hx + 3, hy - 1, 2, 2, LINE); p.set(hx - 1, hy - 1, '#ffffff'); p.set(hx + 3, hy - 1, '#ffffff'); part(p, q => limb(q, hx + 2, hy + 6 + bleat * 3, hx + 2, hy + 9 + bleat * 2, 1.2, .5, HORN, .2)); }
  };
  if (!f) head(); part(p, q => { limb(q, x - 6, body, x + 6, body - 1, 6, 5.6, coat); }); part(p, q => limb(q, x - 11, body - 3, x - 14, body - 7, 1.6, .8, coat, .3)); if (f) head();
  if (dye) splash(p, x, body); else part(p, q => { q.ellipse(x - 3, body - 1, 3, 2.6, FUR[1]); q.ellipse(x + 3, body + 1, 2, 1.8, FUR[1]); }, null);
  p.outline('#1a1426');
}
// dye that keeps the light and shade of the wool: every tone of the coat is swapped for the same tone of a color, in splashes that drip
const hexOf = (p, k) => '#' + [0, 1, 2].map(c => p.c[k + c].toString(16).padStart(2, '0')).join('');
const PINK = ['#7a2450', '#b83a70', '#e85a8c', '#ff8cb0', '#ffc4d4'], SKY = ['#20407a', '#3468b4', '#4c96dc', '#7cc4f4', '#c4ecff'], SUN = ['#8a5a18', '#c48c20', '#ecc030', '#ffe468', '#fff6c0'], LEAF = ['#1e5a3c', '#34884a', '#58b458', '#90dc78', '#d0f8b0'], VIOLET = ['#3e2470', '#6440a4', '#8c62cc', '#b894ec', '#e4ccff'];
const nz = (x, y, s) => { const n = S(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const splash = (p, X, Y) => { const spots = [[-9, -2, 5, PINK], [-1, 1, 5.4, SKY], [6, -5, 4.2, SUN], [-4, 7, 4, LEAF], [7, 4, 4, VIOLET], [12, -10, 3.4, PINK]]; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { if (!p.has(x, y)) continue; const i = FUR.indexOf(hexOf(p, (y * p.w + x) * 4)); if (i < 0) continue; for (const [u, v, r, R] of spots) { const dx = x - X - u, dy = y - Y - v, a = Math.atan2(dy, dx), w = r * (1 + .32 * S(a * 5 + u)); if (Math.hypot(dx, dy) < w) { p.set(x, y, R[i]); break; } if (dy > 0 && dy < r + 3 + nz(Math.round(dx), u, 1) * 4 && Math.abs(dx) < r * .8 && Math.round(dx + 20) % 3 === 0) { p.set(x, y, R[i]); break; } } } };
const goatSheet = (dye) => sheet({ w: 48, h: 44, foot: 8, anims: {
  idle: { n: 4, fps: 4, draw: (p, i, d) => nanny(p, d, { nod: [0, 0, 1, 1][i], chew: i % 2, dye }) },
  talk: { n: 4, fps: 6, draw: (p, i, d) => nanny(p, d, { nod: [0, -2, -3, -1][i], bleat: i % 2, dye }) },
  walk: { n: 6, fps: 11, draw: (p, i, d) => nanny(p, d, { step: i * PI / 3, go: 1, hop: [0, 1, 0, 0, 1, 0][i], nod: [0, 1, 0, 0, 1, 0][i], dye }) },
} });
export const goat = goatSheet(false), dyed = goatSheet(true);
export const goatFace = (() => { const big = new Px(48, 48), sh = goat; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const i = ((y + 5) * sh.tw + x + 21) * 4; if (sh.c[i + 3]) big.rect(x * 2, y * 2, 2, 2, '#' + [0, 1, 2].map(k => sh.c[i + k].toString(16).padStart(2, '0')).join('')); } return big; })();
