// Who and what turns up in the quests of Candlewood's people (favours.js). Drawn by code.
//   dough     Osric's dough, which never stopped rising. big, mid and tiny are how much air is still in it. blob: a lump that came off
//   echo      Posy's echo: a note made of light, with a grin
//   cutout    the wooden creature on Bram's stage
//   node tools/sheet.mjs art/favours.js dough out.png 4      to look at them
import { sheet } from './kit.js';
import { ball, dissolve, FADE, limb, part } from './hush.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, LINE = '#2a1a24', DOUGH = ['#8a6450', '#b98f68', '#dfbd8a', '#f4dcae', '#fff4d6'], DENT = '#a67a58';

// a heap that wobbles. r: how wide, sq: how squashed, look: does it have its face on, open: how wide its mouth is
function heap(p, dir, { r = 26, tall = 1, sq = 0, x = 0, y = 0, open = 0, shut = false } = {}) {
  const G = p.h - 8, cx = p.w / 2 + x, rx = r * (1 + sq * .5), ry = r * .8 * tall * (1 - sq), cy = G - ry - y;
  part(p, q => { ball(q, cx - rx * .55, G - ry * .5 - y, rx * .6, ry * .55, DOUGH, 0); ball(q, cx + rx * .55, G - ry * .45 - y, rx * .58, ry * .5, DOUGH, -.1); ball(q, cx, cy, rx * .86, ry, DOUGH, .12); }, null);
  // flour on top, and air under the skin
  for (const [u, v, k] of [[-.35, -.55, .16], [.1, -.75, .12], [-.1, -.4, .08], [.45, -.35, .09]]) p.ellipse(cx + u * rx, cy + v * ry, k * rx, k * ry * .6, DOUGH[4]);
  for (const [u, v, k] of [[-.6, .35, .13], [.62, .25, .1], [-.15, .62, .09]]) { p.ellipse(cx + u * rx, cy + v * ry, k * rx + .5, k * rx + .5, DOUGH[1]); p.ellipse(cx + u * rx - .5, cy + v * ry - .7, k * rx, k * rx, DOUGH[3]); }
  if (dir === 'f') { const ex = Math.max(3, r * .28), ey = cy - ry * .08; for (const s of [-1, 1]) if (shut) p.rect(cx + 2 + s * ex - 2, ey, 4, 1, LINE); else { p.ellipse(cx + 2 + s * ex, ey, Math.max(1.4, r * .1), Math.max(1.6, r * .13), LINE); p.set(cx + 1 + s * ex, ey - 1, '#ffffff'); } p.ellipse(cx + 2, ey + ry * .36, Math.max(2, r * .16), .8 + open * r * .16, open ? '#6a2f34' : DENT); }
  p.outline(LINE);
}
const D0 = { w: 88, h: 72, foot: 8 }, SIZE = { big: 27, mid: 20, tiny: 13 }, anims = {};
for (const [k, r] of Object.entries(SIZE)) {
  anims[k] = { n: 4, fps: 5, draw: (p, i, d) => heap(p, d, { r, sq: [0, .04, .08, .04][i] }) };
  anims[k + '_w'] = { n: 3, fps: 6, loop: false, draw: (p, i, d) => heap(p, d, { r, sq: .12 + i * .1, open: .4 }) };
  anims[k + '_j'] = { n: 1, fps: 6, draw: (p, i, d) => heap(p, d, { r, tall: 1.15, sq: -.06, open: 1 }) };
  anims[k + '_o'] = { n: 4, fps: 12, loop: false, draw: (p, i, d) => heap(p, d, { r, sq: [.34, .24, .3, .16][i], x: [-2, 2, -1, 0][i], open: .8, shut: true }) };
}
anims.flat = { n: 2, fps: 2, draw: (p, i, d) => heap(p, d, { r: 13, sq: .5 + i * .04, shut: true }) };
export const dough = sheet({ ...D0, anims });
export const blob = sheet({ w: 32, h: 28, foot: 8, anims: {
  idle: { n: 2, fps: 4, draw: (p, i, d) => heap(p, d, { r: 7, sq: i * .12 }) }, walk: { n: 4, fps: 9, draw: (p, i, d) => heap(p, d, { r: 7, sq: [.18, 0, -.06, 0][i], y: [0, 2, 4, 2][i] }) },
  hurt: { n: 2, fps: 8, draw: (p, i, d) => heap(p, d, { r: 7, sq: .3, x: i, shut: true }) }, die: { n: 6, fps: 12, loop: false, draw: (p, i, d) => { heap(p, d, { r: 7, sq: .3 + i * .06, shut: true }); dissolve(p, FADE[i], 10); } },
} });

const GOLD = ['#e8963a', '#ffc25e', '#ffe08a', '#fff6dc'];
function note(p, { y = 0, lean = 0, grin = 1 } = {}) {
  const hx = 12, hy = 22 - y; p.line(hx + 5, hy - 1, hx + 5 + lean, hy - 14, GOLD[2], 2, true); p.poly([[hx + 5 + lean, hy - 15], [hx + 12 + lean, hy - 10], [hx + 11 + lean, hy - 5], [hx + 6 + lean, hy - 10]], GOLD[1], true); p.ellipse(hx, hy, 6.6, 5.4, GOLD[1], true); p.ellipse(hx - 1, hy - 1, 4.8, 3.6, GOLD[2], true); p.ellipse(hx - 2, hy - 2.4, 2, 1.1, GOLD[3], true);
  for (const s of [-2, 2]) p.rect(hx + s, hy - 1, 1, 2, '#5a2a1c'); p.rect(hx - 1, hy + 2, 3, grin, '#5a2a1c'); p.outline('#7a4320');
}
export const echo = sheet({ w: 30, h: 32, foot: 4, dirs: ['f'], anims: { idle: { n: 4, fps: 6, draw: (p, i) => note(p, { y: [0, 1, 2, 1][i], lean: [0, 1, 0, -1][i], grin: 1 + (i > 1) }) }, hop: { n: 2, fps: 10, draw: (p, i) => note(p, { y: 3, lean: i * 3 - 1, grin: 2 }) } } });

// painted planks on a stick
const PINE = ['#4a3038', '#6e4a40', '#96684a', '#bc8a5c', '#dcae74'];
function wooden(p, fall = 0) { // fall: 0 stands, 1 lies on its back
  const G = p.h - 6, x = p.w / 2, a = fall * 1.35, at = (u, v) => [x + u * C(a) + v * S(a), G - v * C(a) * (1 - fall * .15) + u * S(a) * .3], poly = (pts, c, g) => p.poly(pts.map(o => at(...o)), c, g);
  const oval = (u, v, r, q, c) => poly(Array.from({ length: 20 }, (_, i) => [u + C(i * PI / 10) * r, v + S(i * PI / 10) * q]), c), block = (u, v, w, h, c) => poly([[u, v], [u + w - 1, v], [u + w - 1, v - h + 1], [u, v - h + 1]], c);
  limb(p, ...at(0, 0), ...at(0, 12), 1.6, 1.6, PINE); limb(p, ...at(-7, 1), ...at(7, 1), .8, .8, PINE); for (const [u, v] of [[-12, 37], [-4, 39], [4, 39], [11, 37]]) poly([[u - 2, v - 8], [u + 3, v - 7], [u + 1, v]], '#e8963a'); oval(0, 22, 15.4, 13.8, PINE[3]); oval(0, 22, 13.2, 11.6, '#3f8a72'); oval(-3, 26, 8, 6, '#58a888');
  for (const [u, r] of [[-6, 5], [6, 4]]) { oval(u, 27, r + 1, r + 1, PINE[3]); oval(u, 27, r, r, '#fbf4e2'); } block(-6, 27, 3, 3, LINE); block(4, 29, 2, 3, LINE); poly([[-10, 19], [10, 19], [6, 13], [-6, 13]], '#2c1a28'); block(-8, 19, 3, 3, '#fbf4e2'); block(5, 19, 3, 3, '#fbf4e2'); block(-3, 16, 6, 7, '#e0607a'); block(0, 15, 1, 5, '#a84458'); p.outline(LINE);
}
export const cutout = sheet({ w: 84, h: 52, foot: 6, dirs: ['f'], anims: { idle: { n: 1, fps: 1, draw: (p) => wooden(p) }, fall: { n: 4, fps: 14, loop: false, draw: (p, i) => wooden(p, [.2, .55, .9, 1][i]) }, rise: { n: 3, fps: 10, loop: false, draw: (p, i) => wooden(p, [.7, .3, 0][i]) } } });
