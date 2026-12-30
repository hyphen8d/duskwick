// People at their work. The same people as in folk.js and wood-folk.js, with the same faces and clothes, but their arms are free to move:
//   figure   the body without arms, which can lean, sink down and stretch
//   arm      from the shoulder to wherever the hand is. The elbow finds its own place
// Each sheet has `work` (single pictures, trades.js puts them in order), and `hold` with `holdtalk`: only what he has put down while he talks to somebody
import { Px, sheet } from './kit.js'; import { orb, part, cloth } from './warden.js'; import { eyes, feet, sing, tufts } from './wood-folk.js';
const INK = '#1a1426', W = 96, H = 92, FOOT = 18, G = H - FOOT, X = W / 2, DY = G - 48; // DY: the other sheets stand on row 48
const SKIN = ['#8a4a44', '#c07a58', '#e6a877', '#f8cf9e'], OLD = ['#86504c', '#bd8068', '#e0ae8c', '#f6d3b0'], DARK = ['#3f2230', '#6b3a34', '#96583e', '#bd7c50'], HOT = ['#b0603c', '#f09a4c', '#ffcf7c', '#fff2c0'];
const WHITE = ['#7c7c9c', '#aeb0c4', '#dbdce2', '#fbf8ee'], MUST = ['#5e3430', '#93582c', '#c98a30', '#f0bf52'], BRASS = ['#6b3b2a', '#a8642c', '#dc9c3c', '#ffe08a'], WOOD = ['#36232c', '#5a3a34', '#85583e', '#b07c4e'];
const BLUE = ['#2a2c50', '#40507c', '#5f7ea0', '#92b4c0'], GLASS = ['#3a4660', '#56708a', '#7c9caa', '#b8d4d0'], CURL = ['#24182a', '#3c2630', '#5a3a38', '#85583e'], CREAM = ['#8a6a5c', '#c4a07c', '#ead2a4', '#fff2cc'], RED = ['#5c1c36', '#962c3c', '#cf4a3e', '#f0805a'], STRAW = ['#7a4e24', '#b88434', '#e6bc58', '#fce69a'], STEEL = ['#3a3f5c', '#5f6a88', '#93a3b8', '#d3dfe2'], SACK = ['#5c4032', '#9c764e', '#ccaa74', '#eed69e'], DOUGH = ['#a8886c', '#d8bc94', '#f2deb6', '#fffaea'];
const SMITH = { LINEN: ['#5c5470', '#8d869a', '#bdb6b4', '#e8e0cc'], LEATH: ['#38222a', '#62392e', '#8f5638', '#b97c4c'], BEARD: ['#4a2028', '#7c3428', '#b25630', '#e0884a'] }, MILLER = { LINEN: ['#4a3a5c', '#6a5a8c', '#8f86b8', '#bdb8dc'], LEATH: ['#8a7a68', '#c2b49c', '#e6dcc4', '#fff8e4'], BEARD: ['#6a5648', '#a08a70', '#cdba98', '#f0e4c8'], cap: true };
export { arm, figure, trade, INK, W, H, G, X };
const P = (p, f, e = INK) => part(p, e, f);
// lean: how far the head goes to the right. sink: how much the knees give (below 0 he stretches). at(x, y) says where a point of the upright body has gone
const HIP = 9;
function figure(p, draw, { lean = 0, sink = 0 } = {}) {
  const q = new Px(W, H), hip = G - HIP, go = (y) => [Math.round(lean * Math.max(0, hip - y) / 24), y < hip ? sink : 0]; draw(q); const put = (x, y, X2, Y2) => { if (X2 < 0 || Y2 < 0 || X2 >= W || Y2 >= H) return; const s = (y * W + x) * 4, d = (Y2 * W + X2) * 4; for (let k = 0; k < 4; k++) { p.c[d + k] = q.c[s + k]; p.g[d + k] = q.g[s + k]; } };
  for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) if (q.c[(y * W + x) * 4 + 3]) { const [a, b] = go(y); put(x, y, x + a, y + b); if (b < 0 && y === hip - 1) for (let k = b + 1; k <= 0; k++) put(x, y, x, y + k); }
  return (x, y) => { const [a, b] = go(y); return [x + a, y + b]; };
}
// w: how thick. cut: from there on (0 to 1 of the lower arm) it is bare skin. bend: which way the elbow points, 'l' and 'r': to that side of the picture
function arm(p, [sx, sy], [hx, hy], { R, S, w = 3, long = 13, bend = 1, lit = 2, bare = false, fist = 2 }) {
  const a = long / 2, dx = hx - sx, dy = hy - sy, d = Math.max(.1, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, a * a - d * d / 4)) * (bend < 0 ? -1 : 1), mx = sx + dx / 2, my = sy + dy / 2, k = typeof bend === 'string' ? Math.sign(-dy || 1) * (bend === 'r' ? 1 : -1) : 1, side = typeof bend === 'string' ? k * h : 0, ex = side ? mx - dy / d * side : mx - dy / d * h, ey = side ? my + dx / d * side : my + dx / d * h;
  P(p, q => { if (bare) { q.line(ex, ey, hx, hy, S[lit], w - 1); q.line(sx, sy, ex, ey, R[lit], w); q.line(sx - 1, sy - 1, ex - 1, ey - 1, R[Math.min(3, lit + 1)]); q.rect(Math.round(ex) - 1, Math.round(ey) - 1, 3, 3, R[3]); } else { q.line(sx, sy, ex, ey, R[lit], w); q.line(ex, ey, hx, hy, R[lit], w); q.line(sx - 1, sy, ex - 1, ey, R[Math.min(3, lit + 1)]); } orb(q, hx, hy, fist, fist, S, .25); });
}
// a long tool seen at any angle: along runs from the hand (0) to the end, across to both sides
const tool = (x, y, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return (u, v) => [x + c * u - s * v, y + s * u + c * v]; };

// ---- the smith at his anvil, and the miller, his brother
const smithBody = ({ LINEN, LEATH, BEARD, cap }, { hx = 0, hy: up = 0, blink, mouth, brow = 0, hot, left }) => (p) => {
  const x = X, S = hot ? HOT : SKIN, B = hot ? [BEARD[1], BEARD[2], BEARD[3], '#ffc070'] : BEARD, hy = G - 24 + up, f = x + 1 + hx; feet(p0(p), x, 4);
  P(p, q => { q.rect(x - 6, G - 8, 13, 5, WOOD[1]); q.rect(x - 6, G - 8, 4, 5, WOOD[2]); q.line(x, G - 6, x, G - 3, WOOD[0]); });
  P(p, q => cloth(q, [[G - 20, x - 8, x + 8], [G - 16, x - 10, x + 10], [G - 9, x - 8, x + 8]], hot ? [LINEN[0], LINEN[1], LINEN[3], '#fff0c8'] : LINEN));
  P(p, q => { cloth(q, [[G - 17, x - 4, x + 5], [G - 13, x - 5, x + 6], [G - 4, x - 7, x + 7]], hot ? [LEATH[1], LEATH[2], LEATH[3], '#eaa860'] : LEATH); q.rect(x - 7, G - 10, 15, 1, WOOD[0]); q.rect(x, G - 10, 2, 1, BRASS[2]); q.rect(x + 2, G - 8, 4, 3, LEATH[1]); q.rect(x + 2, G - 8, 4, 1, LEATH[3]); });
  P(p, q => { orb(q, f, hy, 5.6, 5.6, S, .22); q.rect(f - 5, hy - 1, 2, 4, B[1]); look(q, f - (left ? 1 : 0), hy - 2, blink, left); q.rect(f - 1, hy - 4 + brow, 2, 1, B[1]); q.rect(f + 3, hy - 4 + brow, 2, 1, B[1]); q.rect(f + 1, hy + 1, 2, 1, S[1]); q.set(f + 1, hy + 1, S[3]); });
  if (cap) P(p, q => { q.ellipse(f, hy - 7.5, 6.4, 2.8, LEATH[2]); q.ellipse(f - 2, hy - 8.5, 3, 1.4, LEATH[3]); q.rect(f - 6, hy - 5, 12, 1, LEATH[1]); });
  P(p, q => { cloth(q, [[hy + 3, f - 5, f + 5], [hy + 6, f - 5, f + 5], [hy + 10, f - 2, f + 2]], B); q.rect(f - 1, hy + 5, 4, 1, BEARD[0]); if (mouth) { q.rect(f - 1, hy + 5, 4, mouth, '#3a1024'); if (mouth > 2) q.rect(f, hy + 7, 2, 1, '#c0545a'); } q.set(f - 2, hy + 7, B[3]); }, BEARD[0]);
};
// feet() stands on row 48: a picture that is moved down to our ground
const p0 = (p) => new Proxy(p, { get: (o, k) => k === 'blit' ? (q, a = 0, b = 0) => o.blit(q, a, b + DY) : o[k] });
const look = (q, x, y, blink, left, wide = 4) => { if (blink) { q.rect(x - 1, y + 1, 2, 1, INK); q.rect(x + wide - 1, y + 1, 2, 1, INK); } else for (const k of [0, wide]) { q.rect(x + k, y, 1, 2, INK); q.set(x + k + (left ? 1 : -1), y, '#fff4e4'); } };
const hammer = (p, x, y, deg, len = 14) => P(p, q => { const t = tool(x, y, deg), l = (u, v, a, b, c, w) => { const [i, j] = t(u, v), [k, m] = t(a, b); q.line(i, j, k, m, c, w); }; l(-3, 0, len, 0, WOOD[2], 2); l(-2, -.5, len, -.5, WOOD[3]); const s = Math.cos(deg * Math.PI / 180) >= 0 ? 1 : -1; q.poly([t(len - 3, -5), t(len + 3, -5), t(len + 3, 5), t(len - 3, 5)], STEEL[1]); l(len - 2 * s, -4 * s, len + 2 * s, -4 * s, STEEL[3], 2); l(len - 3, -4, len - 3, 4, STEEL[2]); l(len + 3, -4, len + 3, 4, STEEL[0]); });
// the anvil stands in front of him: whatever of him is behind it is left out, and then the picture is laid over it (see `over` in trades.js)
const ANVIL = [G - 8, X - 12, X + 17], IRON = { x: X + 1, y: G - 6 };
const behind = (p) => { for (let y = ANVIL[0]; y < H; y++) for (let x = ANVIL[1]; x <= ANVIL[2]; x++) p.set(x, y, null); };
const iron = (p, x, y, hot, tilt = 0) => { const c = hot > 1 ? ['#ffc25e', '#fff2c0'] : hot ? ['#ff8a34', '#ffc25e'] : ['#d8502a', '#ff8a34']; P(p, q => { q.line(x - 5, y + tilt, x + 4, y - tilt, c[0], 2, true); q.line(x - 4, y - 1 + tilt, x + 3, y - 1 - tilt, c[1], 1, true); }, '#5a1c1c'); };
const tongs = (p, x0, y0, x1, y1) => P(p, q => { q.line(x0, y0, x1, y1, STEEL[1]); q.line(x0, y0 + 2, x1, y1 + 1, STEEL[2]); });
const FLASH = (p, x, y) => { for (const [a, b, n] of [[1, 0, 11], [-1, 0, 11], [0, -1, 9], [.7, -.7, 7], [-.7, -.7, 7]]) for (let k = 0; k < n; k++) p.set(x + a * k, y + b * k, k < 3 ? '#fffbe8' : k < n * .6 ? '#ffe08a' : '#ff9a3c', true); p.ellipse(x, y - 1, 4.5, 3, '#ffe08a', true); p.ellipse(x, y - 1, 2.6, 1.8, '#fffbe8', true); };
const smear = (p, cx, cy, r, a0, a1, cols, thick = 5) => { for (let a = a0; a <= a1; a += 1.2) { const k = (a - a0) / (a1 - a0), t = a * Math.PI / 180; for (let u = r - thick * k; u <= r; u += .5) { const x = Math.round(cx + Math.cos(t) * u), y = Math.round(cy + Math.sin(t) * u); if (k < .5 && (x + y) % 2) continue; p.set(x, y, cols[u > r - 1.5 ? 0 : k > .6 ? 1 : 2]); } } };
//          0 ready            1 dips first             2 lifts                3 the top, held          4 (falls)              5 the blow             6 springs back         7, 8 wipes his brow                          9 looks the piece over   10 breathes out        11 looks, nods
const STRIKE = [
  { ham: [17, -13, 155, 11] }, { sink: 1, hy: 1, ham: [17, -11, 160, 11] }, { sink: -1, lean: 1, ham: [16, -26, 235, 14] }, { sink: -2, lean: 2, hy: -1, ham: [12, -36, 285, 14], bend: 1 }, { sink: 0, hy: 1, ham: [14, -24, 205, 14], fall: 1 }, { sink: 2, lean: -1, hy: 2, ham: [14, -12, 170, 13], hit: 1, blink: 1 }, { sink: 1, lean: -1, hy: 1, ham: [16, -13, 178, 13], warm: 1 },
  { sink: -1, lean: -1, wipe: 5, blink: 1 }, { sink: -1, lean: -1, wipe: -5, blink: 1, mouth: 2 }, { sink: 0, lean: -1, show: 0, left: 1 }, { sink: 1, hy: 1, wipe: null, mouth: 2, rest: 1 }, { sink: 0, lean: -3, hy: 1, show: 1, left: 1, blink: 1 }];
function smithWork(p, i) {
  const s = STRIKE[i], hot = s.hit || s.show !== undefined, at = figure(p, smithBody(SMITH, { ...s, hx: s.show !== undefined ? -2 : 0, brow: s.show !== undefined ? -1 : 0, hot }), s), { LINEN } = SMITH, A = { R: hot ? [LINEN[1], LINEN[2], LINEN[3], '#fff0c8'] : LINEN, S: hot ? HOT : SKIN, w: 4, bare: true, long: 15 }, R = at(X + 9, G - 17), L = at(X - 10, G - 17); behind(p);
  const lift = s.show === undefined ? [0, 0] : [-17, -21 + s.show], I = [IRON.x + lift[0], IRON.y + lift[1]]; iron(p, I[0], I[1], s.hit ? 2 : s.warm || s.show !== undefined ? 1 : 0, s.show === undefined ? 0 : 1);
  { const up = s.show !== undefined, h = up ? [X - 17, G - 15 + s.show] : [X - 13, G - 8 + (s.sink || 0) * .5]; tongs(p, h[0], h[1], I[0] - (up ? 1 : 5), I[1] + (up ? 2 : 0)); arm(p, L, h, { ...A, bend: 1, long: 14 }); } // his left hand has the piece in the tongs
  if (s.fall) smear(p, X + 5, G - 22, 19, 275, 385, [STEEL[3], STEEL[2], STEEL[1]]);
  if (s.ham) { const [a, b, deg, len] = s.ham; hammer(p, X + a, G + b, deg, len); arm(p, R, [X + a, G + b], { ...A, lit: 1, bend: -1 }); }
  else { hammer(p, X + 17, G - 19, 100, 11); if (s.wipe !== undefined && s.wipe !== null) { const h = at(X + 1 + s.wipe, G - 28); arm(p, R, h, { ...A, lit: 2, bend: -1, long: 19 }); } else arm(p, R, [X + 16, G - 18], { ...A, lit: 1, bend: -1 }); } // the hammer stands on its head at the end of the anvil
  if (s.hit) FLASH(p, IRON.x, IRON.y - 1);
}
const smithHold = (p) => { iron(p, IRON.x, IRON.y, 0); };

// ---- the miller thumps a sack until the flour in it settles
const sack = (p, x, y, w = 17, h = 19, open = 0) => { P(p, q => { cloth(q, [[y - h + 3, x - w * .34, x + w * .34], [y - h * .62, x - w * .48, x + w * .48], [y - 3, x - w / 2, x + w / 2], [y, x - w * .42, x + w * .42]], SACK); q.poly([[x - w * .3, y - h + 4], [x - w * .46, y - h - 1], [x - w * .1, y - h + 2]], SACK[3]); q.poly([[x + w * .3, y - h + 4], [x + w * .46, y - h - 1], [x + w * .1, y - h + 2]], SACK[1]); q.rect(x - w * .32, y - h + 4, w * .64, 1, RED[2]); q.rect(x - 3, y - h * .42, 6, 1, SACK[1]); q.rect(x - 2, y - h * .42 + 2, 5, 1, SACK[1]); q.set(x - w * .36, y - 6, WHITE[3]); q.set(x - w * .3, y - 4, WHITE[3]); q.set(x + w * .1, y - 2, WHITE[3]); if (open) q.rect(x - w * .24, y - h + 1, w * .48, 2, WHITE[3]); }); };
const puff = (p, x, y, r, n, seed = 1) => { for (let k = 0; k < n; k++) { const a = k / n * 6.283 + seed, c = r * (.72 + .28 * Math.sin(k * 5.1 + seed)), px = x + Math.cos(a) * c, py = y + Math.sin(a) * c * .45 - Math.abs(Math.sin(k * 2.3)) * r * .25; p.rect(Math.round(px), Math.round(py), k % 3 ? 2 : 3, k % 3 ? 1 : 2, WHITE[k % 4 ? 3 : 2]); } };
//        0 takes hold      1 strains                      2 heaves                    3 up, held                      4 lets it drop           5 thump                                       6 settles          7, 8 claps his hands clean          9, 10 a hand on his back, stretches
const THUMP = [{ sink: 4, lean: 3, hy: 1, up: 0 }, { sink: 5, lean: 4, hy: 1, up: 0, h: 17, w: 15, blink: 1, brow: 1 }, { sink: 2, up: 3, h: 17, w: 15, lean: 1, blink: 1 }, { sink: -1, lean: -2, up: 8, h: 16, hy: -1, mouth: 2 }, { sink: 2, lean: 2, up: 4, h: 18, w: 14, hy: 1 }, { sink: 5, lean: 4, up: 0, h: 11, w: 23, hy: 1, blink: 1, puff: 14 }, { sink: 4, lean: 3, up: 0, h: 14, w: 18, hy: 1, puff: 19 }, { clap: 2 }, { clap: 7, blink: 1 }, { lean: -3, sink: -1, hips: 1, blink: 1, mouth: 2 }, { lean: -2, hips: 1 }];
const BAG = { x: X + 10, y: G + 4 };
function millerWork(p, i) {
  const s = THUMP[i], at = figure(p, smithBody(MILLER, s), s), { LINEN } = MILLER, A = { R: LINEN, S: SKIN, w: 4, bare: true, long: 15 }, L = at(X - 10, G - 17), R = at(X + 9, G - 17);
  if (s.hips) { arm(p, L, at(X - 9, G - 10), { ...A, bend: 'l', long: 14 }); arm(p, R, at(X + 9, G - 10), { ...A, lit: 1, bend: 'r', long: 14 }); }
  const w = s.w || 16, h = s.h || 15, y = BAG.y - (s.up || 0); sack(p, BAG.x, y, w, h); if (s.up === undefined && s.clap === undefined) return;
  if (s.clap !== undefined) { arm(p, R, at(X + 1 + s.clap, G - 15), { ...A, lit: 1, bend: -1 }); arm(p, L, at(X - s.clap, G - 15), { ...A, bend: 1 }); if (s.clap > 3) puff(p, X + 1, G - 16, 4, 6); return; }
  arm(p, R, [BAG.x + w * .45, y - h + 1], { ...A, lit: 1, bend: 'r', long: 13 }); arm(p, L, [BAG.x - w * .45, y - h + 1], { ...A, bend: 'l', long: 16 }); if (s.puff) { puff(p, BAG.x, BAG.y - 1, s.puff, s.puff === 14 ? 20 : 13, s.puff); }
}

// ---- the lamp keeper sweeps the square. Her staff is slung over her back, so that both hands are free
const keeperBody = ({ hx = 0, hy: up = 0, blink, mouth, wind = 0, swing = 0, eye = 0 }) => (p) => {
  const x = X - 2, hy = G - 22 + up, f = x + 3 + hx; feet(p0(p), x, 3);
  P(p, q => { q.line(x - 9, G - 6, x + 8, G - 36, WOOD[2]); q.line(x - 8, G - 6, x + 9, G - 36, WOOD[1]); q.line(x + 9, G - 37, x + 14, G - 38, WOOD[2]); q.set(x + 10, G - 38, WOOD[3]); }); // the staff
  P(p, q => { const s = x + 13 + swing, y = G - 37; q.set(s + 1, y, BRASS[1]); q.rect(s, y + 1, 3, 1, BRASS[2]); q.rect(s - 1, y + 2, 5, 4, GLASS[1]); q.rect(s - 1, y + 2, 2, 3, GLASS[3]); q.rect(s + 1, y + 4, 1, 2, '#2c3048'); q.rect(s - 1, y + 6, 5, 1, BRASS[1]); q.set(s - 1, y + 6, BRASS[3]); });
  P(p, q => { cloth(q, [[G - 17, x - 6, x + 7], [G - 13, x - 8, x + 8], [G - 7, x - 8 + wind * .4, x + 8 + wind * .4], [G - 2, x - 9 + wind, x + 9 + wind]], MUST, 2); q.line(x + 3, G - 13, x + 3 + wind, G - 3, MUST[0]); for (const k of [-11, -7]) q.set(x + 2, G + k, BRASS[3]); q.rect(x - 8, G - 8, 17, 1, WOOD[0]); q.rect(x - 9 + wind, G - 2, 19, 1, MUST[1]); });
  P(p, q => cloth(q, [[G - 18, x - 6, x + 8], [G - 15, x - 7, x + 8], [G - 14, x - 4, x + 6]], BLUE)); P(p, q => { q.line(x - 5, G - 9, x + 6, G - 17, WOOD[2]); }, null); // the strap
  P(p, q => orb(q, f - 5 - (swing > 0 ? 1 : 0), hy - 6, 3.4, 3.2, WHITE, .1));
  P(p, q => { orb(q, f, hy, 6, 5.8, WHITE, .05); orb(q, f + 1.5, hy + 1.2, 4.5, 4.4, OLD, .3); q.rect(f - 3, hy - 4, 8, 2, WHITE[2]); q.rect(f - 3, hy - 4, 4, 1, WHITE[3]); q.set(f - 3, hy - 1, WHITE[1]); q.set(f - 3, hy, WHITE[1]); q.set(f + 6, hy + 1, OLD[1]); look(q, f + eye, hy, blink); if (mouth) q.rect(f + 1, hy + 4, 2, 2, '#7a3038'); else q.rect(f + 1, hy + 4, 2, 1, '#7a3038'); q.rect(f - 1, hy - 1, 2, 1, WHITE[2]); q.rect(f + 3, hy - 1, 2, 1, WHITE[2]); q.set(f + 2, hy + 2, OLD[1]); q.set(f - 2, hy + 3, OLD[1]); });
};
// x, y: where the twigs meet the ground. tx, ty: the top of the handle. bend: how far the tips trail behind
const broom = (p, x, y, tx, ty, bend = 0, splay = 0) => { const d = Math.hypot(tx - x, ty - y), ux = (tx - x) / d, uy = (ty - y) / d, n = [x + ux * 9, y + uy * 9], nx = -uy, ny = ux; P(p, q => { q.line(n[0], n[1], tx, ty, WOOD[2], 2); q.line(n[0] - 1, n[1], tx - 1, ty, WOOD[3]); });
  P(p, q => { const w = 5.5 + splay; q.poly([[n[0] - nx * 2, n[1] - ny * 2], [n[0] + nx * 2, n[1] + ny * 2], [x + nx * w + bend, y + ny * w * .4], [x - nx * w + bend, y - ny * w * .4]], STRAW[2]); for (let k = -4; k <= 4; k += 2) q.line(n[0] + nx * k * .3, n[1] + ny * k * .3, x + nx * k * w / 5 + bend, y + ny * k * .3, STRAW[k < -1 ? 1 : k < 1 ? 0 : 3]); q.line(n[0] - nx * 2 - ux * 2, n[1] - ny * 2 - uy * 2, n[0] + nx * 2 - ux * 2, n[1] + ny * 2 - uy * 2, RED[2], 2); }); };
//        0 ready                                1 draws back                                    2 sets it down, pushes                       3 across the stones                            4 the end of the stroke                       5 flicks it up                                6 brings it back                            7, 8 leans on it                                                9 looks up at the lamp
const SWEEP = [{ b: [15, 2, 10, -20] }, { b: [1, 0, 14, -19], lean: -2, bend: 2, swing: 1, wind: -1 }, { b: [6, 2, 13, -19], lean: -1, sink: 1, bend: -3, splay: 1, swing: 0 }, { b: [17, 3, 11, -18], lean: 1, sink: 2, bend: -5, splay: 2, swing: -2, wind: 1, streak: 1 }, { b: [25, 2, 10, -16], lean: 3, sink: 2, bend: -2, splay: 1, swing: -1, wind: 2 }, { b: [29, -4, 9, -15], lean: 3, sink: 1, bend: 3, swing: 2, wind: 1 }, { b: [16, -4, 11, -20], lean: 0, sink: -1, bend: 1, swing: 1, blink: 1 },
  { b: [17, 2, 16, -15], lean: 3, sink: 1, rest: 1, splay: 1 }, { b: [17, 2, 16, -15], lean: 3, sink: 2, rest: 1, blink: 1, splay: 1 }, { b: [17, 2, 16, -15], lean: 1, sink: 0, rest: 1, hy: -1, eye: 1, splay: 1 }];
function keeperWork(p, i) {
  const s = SWEEP[i], x = X - 2, at = figure(p, keeperBody(s), s), A = { R: MUST, S: OLD, w: 3, long: 13 }, [bx, by, tx, ty] = [x + s.b[0], G + s.b[1], x + s.b[2], G + s.b[3]], on = (k) => [tx + (bx - tx) * k, ty + (by - ty) * k];
  if (s.streak) for (let k = 0; k < 5; k++) p.rect(bx - 22 + k * 3 + (k % 2) * 2, by - k % 3, 6, 1, WHITE[k % 2 ? 1 : 2]);
  if (s.rest) { broom(p, bx, by, tx, ty, 0, s.splay); arm(p, at(x + 7, G - 13), [tx + 1, ty + 1], { ...A, lit: 1, bend: -1 }); arm(p, at(x - 6, G - 13), [tx - 2, ty], { ...A, long: 20, bend: 1 }); return; }
  arm(p, at(x + 7, G - 13), on(.55), { ...A, lit: 1, bend: 1, long: 14 }); broom(p, bx, by, tx, ty, s.bend, s.splay); { const h = on(.55); P(p, q => orb(q, h[0], h[1], 2, 2, OLD, .1)); } arm(p, at(x - 6, G - 13), on(.2), { ...A, bend: 1, long: 15 });
}
const keeperHold = (p) => broom(p, X - 17, G + 1, X - 8, G - 28, 0, 1); // it leans on her shoulder

// ---- the baker works his dough, throws it up and catches it
const bakerBody = ({ hx = 0, hy: up = 0, blink, mouth, eye = 0, lift = 0 }) => (p) => {
  const x = X - 1, hy = G - 25 + up, f = x + 1 + hx; feet(p0(p), x, 4); P(p, q => cloth(q, [[G - 19, x - 7, x + 8], [G - 14, x - 11, x + 12], [G - 8, x - 11, x + 12], [G - 3, x - 8, x + 9]], BLUE));
  P(p, q => { cloth(q, [[G - 16, x - 4, x + 5], [G - 12, x - 5, x + 7], [G - 11, x - 9, x + 10], [G - 6, x - 9, x + 10], [G - 2, x - 7, x + 8]], WHITE); q.line(x - 4, G - 16, x - 6, G - 19, WHITE[3]); q.line(x + 5, G - 16, x + 7, G - 19, WHITE[1]); q.rect(x - 9, G - 11, 20, 1, WHITE[1]); q.rect(x - 1, G - 8, 6, 3, WHITE[2]); q.rect(x - 1, G - 8, 6, 1, WHITE[0]); q.set(x - 5, G - 5, CREAM[1]); q.set(x + 7, G - 9, CREAM[1]); });
  P(p, q => { tufts(q, [[f - 7, hy - 1, 2.8, .1], [f - 7, hy + 2, 2.4, 0], [f + 6, hy - 1, 2.4, -.2]], CURL); orb(q, f, hy + .5, 6.4, 6, DARK, .4); eyes(q, f + eye, hy - 1 - lift, blink); q.rect(f - 1, hy - 3 - lift, 2, 1, CURL[0]); q.rect(f + 3, hy - 3 - lift, 2, 1, CURL[0]); q.rect(f + 1, hy + 1 - lift, 3, 1, DARK[3]); q.rect(f + 1, hy + 2 - lift, 3, 1, DARK[1]); q.rect(f - 4, hy + 1, 2, 2, WHITE[3]); q.set(f - 2, hy + 2, WHITE[2]); q.rect(f + 5, hy + 1, 1, 2, WHITE[2]); if (mouth) sing(q, f, hy + 3 - lift, 4, 3); else { q.rect(f, hy + 4, 4, 1, '#6a2030'); q.set(f - 1, hy + 3, '#6a2030'); q.set(f + 4, hy + 3, '#6a2030'); } });
  P(p, q => tufts(q, [[f - 5, hy - 4, 2.4, .2], [f - 2, hy - 5, 2.2, .2], [f + 4, hy - 4, 2.2, -.1]], CURL), CURL[0]);
  P(p, q => { const c = hy - lift; orb(q, f - 4, c - 10, 4, 3.4, WHITE, .2); orb(q, f + 4, c - 10, 4, 3.4, WHITE, -.05); orb(q, f, c - 11, 4.4, 4, WHITE, .2); q.rect(f - 6, hy - 8, 13, 3, WHITE[2]); q.rect(f - 6, hy - 8, 5, 3, WHITE[3]); q.rect(f + 4, hy - 8, 3, 3, WHITE[1]); q.rect(f - 6, hy - 5, 13, 1, WHITE[1]); });
};
const dough = (p, x, y, rx, ry, sag = 0, spin) => P(p, q => { for (let u = -Math.round(rx); u <= rx; u++) { const k = u / rx, h = ry * Math.sqrt(1 - Math.min(1, k * k * .96)), c = y + sag * (1 - k * k); for (let v = Math.round(c - h); v <= Math.round(c + h); v++) { const l = -k * .5 - (v - c) / Math.max(1, ry) * .6; q.set(x + u, v, DOUGH[l > .35 ? 3 : l > -.35 ? 2 : 1]); } } if (spin !== undefined) { const a = spin; q.rect(x + Math.cos(a) * rx * .5, y + Math.sin(a) * ry * .5, 3, 1, DOUGH[1]); q.rect(x - Math.cos(a) * rx * .5 - 2, y - Math.sin(a) * ry * .5, 3, 1, DOUGH[1]); } }, '#5e4038');
//        0 a ball in his hands           1 squeezes                                     2 pulls it wide                                     3 slaps it together                                     4 goes low                                         5 throws                                                      6 up there                                                   7 comes down                                                 8 catches it, knees soft                                   9 it settles                                    10, 11 proud: on one hand, the other at his side
const KNEAD = [{ d: [1, -14, 7, 5], h: 8 }, { d: [1, -14, 4, 7], h: 5, sink: 2, hy: 1, blink: 1 }, { d: [1, -15, 14, 3, 3], h: 13, sink: -1 }, { d: [1, -14, 6, 5], h: 6, sink: 1, slap: 1 }, { d: [1, -11, 12, 4, 1], h: 9, low: 1, sink: 4, hy: 1, lift: 1 }, { d: [1, -48, 11, 4, -2, .3], h: 9, up: -39, sink: -3, lift: 1, mouth: 1 }, { d: [1, -58, 15, 4, 0, 1.3], h: 14, up: -30, sink: -1, lift: 1 }, { d: [1, -50, 15, 4, 0, 2.4], h: 12, up: -34, sink: -1, lift: 1, mouth: 1 }, { d: [1, -20, 14, 4, 4], h: 11, up: -17, sink: 4, lift: 1 }, { d: [1, -13, 13, 4, 1], h: 11, up: -11, sink: 1 }, { d: [-22, -23, 10, 3, 4, .2], proud: 1, eye: -1 }, { d: [-22, -22, 10, 3, 5, .9], proud: 1, sink: 1, blink: 1 }];
function bakerWork(p, i) {
  const s = KNEAD[i], x = X - 1, at = figure(p, bakerBody(s), s), A = { R: BLUE, S: DARK, w: 4, bare: true, long: 14 }, L = at(x - 10, G - 16), R = at(x + 11, G - 16), [dx, dy, rx, ry, sag, spin] = s.d, D = () => dough(p, x + dx, G + dy + (s.up || s.proud ? 0 : s.sink || 0), rx, ry, sag, spin);
  if (s.proud) { arm(p, R, at(x + 11, G - 9), { ...A, lit: 1, bend: 'r' }); arm(p, L, [x - 21, G - 19 + (s.sink || 0)], { ...A, bend: 1 }); D(); return; }
  const y = s.up ? G + s.up : G - 13 + (s.low ? 3 : 0) + (s.sink || 0), over = s.up ? 0 : 1, l = [x + 1 - s.h, y], r = [x + 1 + s.h, y]; if (over) D(); arm(p, R, r, { ...A, lit: 1, bend: s.up ? 1 : -1 }); arm(p, L, l, { ...A, bend: s.up ? -1 : 1 }); if (!over) D(); if (s.slap) puff(p, x + 1, G - 14, 11, 12, 2);
}
const bakerHold = (p) => dough(p, X + 14, G - 3, 6, 5, 0);

const FRONT = { w: W, h: H, foot: FOOT, dirs: ['f'] }, trade = (n, work, hold) => sheet({ ...FRONT, anims: { work: { n, fps: 1, draw: work }, hold: { n: 1, fps: 1, draw: hold } } });
export const smithTrade = trade(STRIKE.length, smithWork, smithHold), millerTrade = trade(THUMP.length, millerWork, (p) => sack(p, BAG.x, BAG.y, 16, 15)), keeperTrade = trade(SWEEP.length, keeperWork, keeperHold), bakerTrade = trade(KNEAD.length, bakerWork, bakerHold);
