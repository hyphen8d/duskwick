// Four people and their portraits, drawn the same way as the people in folk.js: posy (singer), bram (actor), osric (baker), sorrel (beekeeper).
import { Px, sheet } from './kit.js'; import { orb, part, cloth } from './warden.js';
const INK = '#1a1426', EYE = '#fff4e4', BLACK = '#2a1420', MOUTH = '#6a2030', TONGUE = '#d8606a';
const FAIR = ['#96504a', '#d08a6c', '#f2bb92', '#ffe0bc'], DEEP = ['#2c1826', '#4e2a2c', '#74412f', '#a0643e'], DARK = ['#3f2230', '#6b3a34', '#96583e', '#bd7c50'], OLIVE = ['#74443a', '#a66c4c', '#d09a6a', '#eec494'];
const WINE = ['#3a1226', '#6a1c2e', '#9c3034', '#d25a44'], CURL = ['#24182a', '#3c2630', '#5a3a38', '#85583e'], COAL = ['#17121f', '#262030', '#3c3446', '#5e5468'], SILVER = ['#5e5a72', '#908ca0', '#c0bcc4', '#ece8e4'];
const GREEN = ['#1c3a30', '#2c5e44', '#46895a', '#7cbc78'], CREAM = ['#8a6a5c', '#c4a07c', '#ead2a4', '#fff2cc'], RIBBON = ['#8a4a20', '#cc8428', '#f4bc48', '#ffe696'], WHITE = ['#7c7c9c', '#aeb0c4', '#dbdce2', '#fbf8ee'];
const RED = ['#5c1c36', '#962c3c', '#cf4a3e', '#f0805a'], BLUE = ['#2a2c50', '#40507c', '#5f7ea0', '#92b4c0'], MUST = ['#5e3430', '#93582c', '#c98a30', '#f0bf52'], TEAL = ['#1c3440', '#28545c', '#3f8080', '#7cb8a4'], HONEY = ['#6e3a22', '#aa6426', '#e09c38', '#fcd478'], STRAW = ['#6a4a24', '#a87a34', '#d8ac54', '#f6dc92'], WOOD = ['#36232c', '#5a3a34', '#85583e', '#b07c4e'], COAT = ['#32101f', '#571a2c', '#7c2a36', '#a8484c'], SLATE = ['#1c1c2c', '#2c3044', '#424a60', '#66708a'], NET = ['#4a5058', '#7a8484', '#a8b2a8', '#d4dcc8'];
const G = 48;
export const feet = (p, x, gap = 3, R = WOOD) => part(p, INK, (q) => { for (const s of [-1, 1]) { q.rect(x + s * gap - 2, G - 3, 5, 3, R[1]); q.rect(x + s * gap - 2, G - 3, 2, 1, R[3]); q.rect(x + s * gap - 2, G - 1, 5, 1, R[0]); } });
export const eyes = (q, x, y, shut, wide = 4) => { if (shut) { q.rect(x - 1, y + 1, 2, 1, INK); q.rect(x + wide - 1, y + 1, 2, 1, INK); } else for (const k of [0, wide]) { q.rect(x + k, y, 1, 2, INK); q.set(x + k - 1, y, EYE); } }; // looking a little right
// an open mouth, w wide and h tall, with teeth above and a tongue below
export const sing = (q, x, y, w, h) => { q.rect(x, y, w, h, MOUTH); q.rect(x, y, w, 1, EYE); if (h > 2) q.rect(x + 1, y + h - 1, w - 2, 1, TONGUE); };
// a figure without its arms and what it holds, for pictures in which the arms are busy (crafts.js)
export const ARMS = { off: false };
export const sleeve = (p, x0, y0, x1, y1, R, S, w = 3, lit = 2) => !ARMS.off && part(p, INK, (q) => { q.line(x0, y0, x1, y1, R[lit], w); q.line(x0 - 1, y0, x1 - 1, y1, R[Math.min(3, lit + 1)]); orb(q, x1, y1 + 2, 1.9, 1.9, S, .25); });
// how everybody talks, one round in four pictures: the body rises and settles, one hand swings up and out past the outline, the mouth opens every other time
export const BOB = [0, -1, -2, -1], WAVE = [0, -3, -5, -2];
// an arm that talks along: from the shoulder at x, y down to the elbow, then out to an open hand. side: 1 is the arm on the right. up: how far the hand rises
export const reach = (p, x, y, i, R, S, { side = -1, out = 8, w = 3, up = WAVE } = {}) => !ARMS.off && part(p, INK, (q) => { const lit = side < 0 ? 2 : 1, ex = x + side * Math.round(out * .4), ey = y + 5, hx = x + side * out, hy = y + 4 + up[i]; q.line(x, y, ex, ey, R[lit], w); q.line(ex, ey, hx, hy, R[lit], w); q.line(x - 1, y, ex - 1, ey, R[lit + 1]); orb(q, hx + side * 1.5, hy - 1, 2, 2, S, .3); q.set(hx + side * 3, hy - 3, S[side < 0 ? 3 : 2]); });
export const tufts = (q, spots, R) => { for (const [x, y, r, lift] of spots) orb(q, x, y, r, r, R, lift); }; // curls

function posyAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 24 + d, sw = talk ? [0, 1, 0, -1][i] : [0, 0, 1, 1][i];
  feet(p, x, 3);
  part(p, INK, (q) => tufts(q, [[x - 7, hy, 3.6, .1], [x - 8, hy + 5, 3.4, 0], [x + 7, hy + 1, 3, -.2], [x + 8, hy + 5, 2.8, -.3], [x - 7, hy + 9, 2.6, -.1]], WINE)); // the hair behind
  part(p, INK, (q) => { cloth(q, [[G - 18 + d, x - 4, x + 5], [G - 11 + d, x - 4, x + 5], [G - 6, x - 7 - sw, x + 8 - sw], [G - 2, x - 9 - sw, x + 10 - sw]], GREEN, 2); q.rect(x - 9 - sw, G - 2, 20, 1, GREEN[3]); q.rect(x - 4, G - 11 + d, 10, 1, RIBBON[2]); });
  if (talk) { reach(p, x + 5, G - 15 + d, i, GREEN, FAIR, { side: 1 }); reach(p, x - 5, G - 15 + d, i, GREEN, FAIR); } else { sleeve(p, x + 6, G - 14 + d, x + 9, G - 10 + d, GREEN, FAIR, 3, 1); sleeve(p, x - 6, G - 14 + d, x - 9, G - 10 + d, GREEN, FAIR); } // arms at her sides, or thrown wide to sing
  part(p, INK, (q) => { cloth(q, [[G - 18 + d, x - 6, x + 7], [G - 15 + d, x - 7, x + 8], [G - 13 + d, x - 1, x + 4]], CREAM); q.set(x - 6, G - 14 + d, CREAM[1]); q.set(x + 7, G - 14 + d, CREAM[0]); q.rect(x + 1, G - 14 + d, 2, 3, CREAM[2]); });
  part(p, INK, (q) => { orb(q, x, hy, 6.6, 6, WINE, 0); orb(q, x + 1.2, hy + 1.2, 5.2, 5, FAIR, .34); eyes(q, x, hy, (!talk && i === 2) || (talk && i === 3)); for (const k of [-2, 3, 5]) q.set(x + k, hy + 3, FAIR[1]); q.set(x - 3, hy + 2, '#f09a80'); q.set(x + 6, hy + 2, '#e08a70');
    if (talk) sing(q, x, hy + 3, 4, 2 + i % 2); else { q.rect(x - 1, hy + 4, 5, 1, MOUTH); q.set(x - 2, hy + 3, MOUTH); q.set(x + 4, hy + 3, MOUTH); q.rect(x, hy + 4, 3, 1, EYE); } });
  part(p, WINE[0], (q) => tufts(q, [[x + 5, hy - 5, 3, -.1], [x - 5, hy - 4, 3.4, .15], [x, hy - 6, 3.6, .15], [x + 7, hy - 2, 2.2, -.2], [x - 7, hy, 2.4, .1]], WINE));
  part(p, INK, (q) => { q.poly([[x - 6, hy - 5], [x - 10, hy - 9], [x - 11, hy - 5]], RIBBON[2]); q.poly([[x - 6, hy - 6], [x - 5, hy - 10], [x - 2, hy - 8]], RIBBON[2]); q.line(x - 10, hy - 8, x - 7, hy - 6, RIBBON[3]); q.rect(x - 7, hy - 6, 2, 2, RIBBON[1]); q.line(x - 8, hy - 4, x - 9, hy - 2, RIBBON[1]); });
}
function bramAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 31 + d, t = talk ? WAVE[i] : 0;
  part(p, INK, (q) => { for (const s of [-1, 1]) { const a = x + s * 3 - 1; q.rect(a, G - 12, 4, 8, SLATE[s < 0 ? 2 : 1]); q.rect(a - 1, G - 5, 5, 5, WOOD[1]); q.rect(a - 1, G - 5, 2, 3, WOOD[2]); q.rect(a - 1, G - 5, 5, 1, WOOD[3]); q.rect(a - 1, G - 1, 6, 1, WOOD[0]); } });
  part(p, INK, (q) => { cloth(q, [[G - 25 + d, x - 6, x + 7], [G - 21 + d, x - 7, x + 8], [G - 15 + d, x - 6, x + 7], [G - 6 + d, x - 9, x + 10]], COAT); // a long wool coat, open over a dark waistcoat and a cream shirt
    q.poly([[x - 2, G - 25 + d], [x + 4, G - 25 + d], [x + 4, G - 13 + d], [x - 1, G - 13 + d]], SLATE[1]); q.rect(x - 2, G - 24 + d, 2, 11, SLATE[2]); q.poly([[x - 2, G - 26 + d], [x + 4, G - 26 + d], [x + 1, G - 21 + d]], CREAM[3]); q.rect(x + 2, G - 25 + d, 2, 1, CREAM[2]); for (const k of [-19, -16]) q.set(x + 1, G + k + d, RIBBON[2]);
    q.poly([[x - 1, G - 13 + d], [x + 3, G - 13 + d], [x + 4, G - 5 + d], [x - 2, G - 5 + d]], INK); q.rect(x - 1, G - 12 + d, 2, 7, SLATE[2]); q.rect(x + 2, G - 12 + d, 2, 7, SLATE[1]); q.line(x - 3, G - 24 + d, x - 3, G - 7 + d, COAT[3]); q.line(x + 5, G - 24 + d, x + 5, G - 7 + d, COAT[0]); q.rect(x - 7, G - 12 + d, 3, 1, COAT[1]); q.rect(x + 6, G - 12 + d, 3, 1, COAT[0]); });
  part(p, INK, (q) => { q.line(x + 8, G - 23 + d, x + 11, G - 17 + d, COAT[2], 3); q.line(x + 11, G - 17 + d, x + 8, G - 14 + d, COAT[1], 3); });
  part(p, INK, (q) => { q.line(x + 3, G - 12 + d, x + 11, G - 20 + d, CREAM[2], 3); q.line(x + 2, G - 12 + d, x + 10, G - 20 + d, CREAM[3]); q.line(x + 8, G - 18 + d, x + 9, G - 17 + d, RED[1]); q.set(x + 11, G - 21 + d, CREAM[1]); }); part(p, INK, (q) => orb(q, x + 6, G - 14 + d, 1.9, 1.8, DEEP, .25)); // a rolled script under one arm
  if (talk) part(p, INK, (q) => { q.line(x - 7, G - 23 + d, x - 9, G - 17 + d, COAT[2], 4); q.line(x - 9, G - 17 + d, x - 13, G - 18 + d + t, COAT[2], 3); q.line(x - 8, G - 23 + d, x - 10, G - 18 + d, COAT[3]); orb(q, x - 15, G - 19 + d + t, 2, 1.8, DEEP, .3); q.set(x - 17, G - 20 + d + t, DEEP[3]); }); else part(p, INK, (q) => { q.line(x - 7, G - 23 + d, x - 9, G - 13 + d, COAT[2], 4); q.line(x - 9, G - 22 + d, x - 10, G - 14 + d, COAT[3]); orb(q, x - 9, G - 10 + d, 1.9, 1.9, DEEP, .25); });
  part(p, INK, (q) => { q.rect(x, hy + 5, 3, 2, DEEP[1]); orb(q, x + .5, hy - 2, 6, 5.6, COAL, .15); orb(q, x + 1, hy + .6, 5.4, 5.6, DEEP, .5); q.rect(x - 4, hy - 4, 10, 2, COAL[1]); q.rect(x - 4, hy - 4, 4, 1, COAL[2]); q.rect(x - 5, hy - 3, 1, 4, COAL[2]); q.rect(x + 6, hy - 3, 1, 3, COAL[0]); for (const [a, k] of [[-3, 6], [-1, 7], [1, 6], [3, 7]]) q.set(x + a, hy - k, COAL[3]); // short curls
    q.rect(x - 4, hy, 1, 2, DEEP[2]); eyes(q, x + 1, hy, !talk && i === 2); q.rect(x, hy - 2, 2, 1, BLACK); q.rect(x + 4, hy - 2, 2, 1, BLACK); q.rect(x + 2, hy + 2, 2, 1, DEEP[3]);
    if (talk && i % 2) sing(q, x + 1, hy + 3, 4, 3); else { q.rect(x + 1, hy + 4, 3, 1, BLACK); q.set(x, hy + 3, BLACK); q.set(x + 4, hy + 3, BLACK); } });
  part(p, INK, (q) => { q.poly([[x - 6, G - 25 + d], [x - 2, G - 26 + d], [x - 3, G - 21 + d]], COAT[3]); q.poly([[x + 7, G - 25 + d], [x + 4, G - 26 + d], [x + 5, G - 21 + d]], COAT[1]); }); // the collar
}
function osricAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 25 + d, t = talk ? WAVE[i] : 0;
  feet(p, x, 4);
  part(p, INK, (q) => cloth(q, [[G - 19 + d, x - 7, x + 8], [G - 14 + d, x - 11, x + 12], [G - 8, x - 11, x + 12], [G - 3, x - 8, x + 9]], BLUE)); // round as a loaf
  part(p, INK, (q) => { cloth(q, [[G - 16 + d, x - 4, x + 5], [G - 12 + d, x - 5, x + 7], [G - 11 + d, x - 9, x + 10], [G - 6, x - 9, x + 10], [G - 2, x - 7, x + 8]], WHITE); q.line(x - 4, G - 16 + d, x - 6, G - 19 + d, WHITE[3]); q.line(x + 5, G - 16 + d, x + 7, G - 19 + d, WHITE[1]); q.rect(x - 9, G - 11 + d, 20, 1, WHITE[1]); q.rect(x - 1, G - 8, 6, 3, WHITE[2]); q.rect(x - 1, G - 8, 6, 1, WHITE[0]); q.set(x - 5, G - 5, CREAM[1]); q.set(x + 7, G - 9, CREAM[1]); });
  part(p, INK, (q) => { q.line(x + 11, G - 16 + d, x + 14, G - 12 + d, BLUE[1], 4); q.line(x + 14, G - 9 + d, x + 14, G - 8 + d, DARK[1], 3); orb(q, x + 14, G - 6 + d, 1.9, 1.9, DARK, .2); q.rect(x + 12, G - 11 + d, 5, 1, BLUE[2]); });
  part(p, INK, (q) => { q.line(x - 10, G - 16 + d, x - 13, G - 12 + d, BLUE[2], 4); q.line(x - 11, G - 17 + d, x - 14, G - 13 + d, BLUE[3]); q.rect(x - 15, G - 11 + d, 5, 1, BLUE[3]); if (talk) { q.line(x - 13, G - 10 + d, x - 15, G - 12 + d + t, DARK[2], 3); orb(q, x - 16, G - 14 + d + t, 2.2, 2.2, DARK, .3); } else { q.line(x - 13, G - 9 + d, x - 13, G - 8 + d, DARK[2], 3); orb(q, x - 13, G - 6 + d, 1.9, 1.9, DARK, .3); } });
  part(p, INK, (q) => { tufts(q, [[x - 6, hy - 1, 2.8, .1], [x - 6, hy + 2, 2.4, 0], [x + 7, hy - 1, 2.4, -.2]], CURL); orb(q, x + 1, hy + .5, 6.4, 6, DARK, .4); eyes(q, x + 1, hy - 1, !talk && i === 2); q.rect(x, hy - 3, 2, 1, CURL[0]); q.rect(x + 4, hy - 3, 2, 1, CURL[0]); q.rect(x + 2, hy + 1, 3, 1, DARK[3]); q.rect(x + 2, hy + 2, 3, 1, DARK[1]);
    q.rect(x - 3, hy + 1, 2, 2, WHITE[3]); q.set(x - 1, hy + 2, WHITE[2]); q.rect(x + 6, hy + 1, 1, 2, WHITE[2]); // flour
    if (talk && i % 2) sing(q, x + 1, hy + 3, 4, 3); else { q.rect(x + 1, hy + 4, 4, 1, MOUTH); q.set(x, hy + 3, MOUTH); q.set(x + 5, hy + 3, MOUTH); } });
  part(p, CURL[0], (q) => tufts(q, [[x - 4, hy - 4, 2.4, .2], [x - 1, hy - 5, 2.2, .2], [x + 5, hy - 4, 2.2, -.1]], CURL));
  part(p, INK, (q) => { orb(q, x - 3, hy - 10, 4, 3.4, WHITE, .2); orb(q, x + 5, hy - 10, 4, 3.4, WHITE, -.05); orb(q, x + 1, hy - 11, 4.4, 4, WHITE, .2); q.rect(x - 5, hy - 8, 13, 3, WHITE[2]); q.rect(x - 5, hy - 8, 5, 3, WHITE[3]); q.rect(x + 5, hy - 8, 3, 3, WHITE[1]); q.rect(x - 5, hy - 5, 13, 1, WHITE[1]); }); // the baker's cap
}
function sorrelAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 23 + d;
  feet(p, x, 3);
  part(p, INK, (q) => { cloth(q, [[G - 18 + d, x - 5, x + 6], [G - 14 + d, x - 7, x + 8], [G - 8, x - 7, x + 8], [G - 2, x - 9, x + 10]], TEAL, 2); q.line(x + 2, G - 15 + d, x + 2, G - 3, TEAL[0]); for (const k of [-13, -10, -7]) q.set(x + 1, G + k, WHITE[3]); q.rect(x - 6, G - 7, 4, 3, TEAL[1]); q.rect(x - 6, G - 7, 4, 1, TEAL[3]); q.rect(x + 5, G - 7, 3, 1, TEAL[0]); q.rect(x - 9, G - 2, 20, 1, TEAL[1]); });
  sleeve(p, x + 8, G - 15 + d, x + 10, G - 9 + d, TEAL, OLIVE, 3, 1); if (talk) reach(p, x - 7, G - 15 + d, i, TEAL, OLIVE); else sleeve(p, x - 7, G - 15 + d, x - 9, G - 9 + d, TEAL, OLIVE);
  part(p, INK, (q) => { q.line(x - 6, hy + 1, x - 7, hy + 9, CURL[2], 3); q.line(x - 7, hy + 1, x - 8, hy + 8, CURL[3]); q.rect(x - 8, hy + 8, 3, 1, GREEN[2]); }); // a dark plait
  part(p, INK, (q) => { cloth(q, [[G - 18 + d, x - 5, x + 6], [G - 16 + d, x - 4, x + 6]], GREEN); });
  part(p, INK, (q) => { orb(q, x, hy, 6, 5.8, CURL, .05); orb(q, x + 1.4, hy + 1, 5, 4.9, OLIVE, .34); q.rect(x - 4, hy - 2, 2, 4, CURL[2]); eyes(q, x + 1, hy - 1, !talk && i === 2); q.set(x - 1, hy + 2, OLIVE[1]); q.set(x + 6, hy + 2, OLIVE[1]); q.rect(x + 2, hy + 2, 2, 1, OLIVE[3]);
    if (talk && i % 2) sing(q, x + 1, hy + 3, 3, 3); else { q.rect(x + 1, hy + 4, 4, 1, '#8a3c44'); q.set(x, hy + 3, '#8a3c44'); } });
  part(p, INK, (q) => { orb(q, x + .5, hy - 8, 5.6, 4.2, STRAW, .15); q.ellipse(x + .5, hy - 5, 13.4, 2.6, STRAW[2]); q.ellipse(x - 3, hy - 5.5, 9, 1.4, STRAW[3]); q.rect(x - 9, hy - 3, 20, 1, STRAW[0]); q.rect(x - 7, hy - 8, 16, 3, NET[1]); for (let k = 0; k < 16; k++) q.set(x - 7 + k, hy - 8 + (k % 3), NET[k < 9 ? 3 : 2]); }); // the net is rolled up over the brim
  if (!talk) { const a = [[-13, -10], [12, -13], [16, -4], [-15, 1]][i]; bee(p, x + a[0], hy + a[1], i % 2); }
}
const bee = (p, x, y, up) => { part(p, INK, (q) => { q.rect(x, y, 3, 2, RIBBON[2]); q.rect(x + 1, y, 1, 2, INK); q.set(x, y, RIBBON[3]); }); p.rect(x + (up ? 0 : 1), y - 2 + up, 2, 1, '#e8f4ff'); };
// walking: the body bobs, and one foot after the other lifts and swings forward
export const step = (p, i, at) => { const q = new Px(p.w, p.h), up = i % 2; at(q, 0, false); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const k = (y * p.w + x) * 4; if (!q.c[k + 3]) continue; const low = y >= G - 3, right = x >= 23, moves = low && up && right === (i === 1), Y = low ? y - (moves ? 1 : 0) : y - up, X = x + (moves ? 1 : 0), d = (Y * p.w + X) * 4; if (Y < 0 || X >= p.w) continue; for (let c = 0; c < 4; c++) { p.c[d + c] = q.c[k + c]; p.g[d + c] = q.g[k + c]; } if (up && y === G - 4) for (let c = 0; c < 4; c++) p.c[(y * p.w + x) * 4 + c] = q.c[k + c]; } };
export const strides = (at, back) => ({ n: 4, fps: 8, draw(p, i, dir) { step(p, i, dir === 'b' ? back : at); } });
// someone seen from behind: boots, legs, a coat, two arms, then the back of a head. `under` comes before the coat, `over` after it, `hat` last of all
export const rear = ({ x = 23, hy, gap = 3, boots, legs, coat, rows, fold = 0, arm, hair, head = [6.2, 5.9], under, over, hat }) => (p) => {
  if (legs) part(p, INK, (q) => { for (const s of [-1, 1]) q.rect(x + s * gap - 1, G - 11, 4, 8, legs[s < 0 ? 2 : 1]); }); feet(p, x, gap, boots); const top = G + rows[0][0];
  if (under) part(p, INK, (q) => under(q, x, hy)); part(p, INK, (q) => { cloth(q, rows.map(([y, l, r]) => [G + y, x + l, x + r]), coat, fold); q.line(x, G + rows[rows.length - 1][0] - 5, x, G + rows[rows.length - 1][0], coat[0]); });
  const { skin, w = 3, out = 2, long = 6, ramp = coat, at = rows[1][2] - 1 } = arm; sleeve(p, x + at, top + 3, x + at + out, top + 3 + long, ramp, skin, w, 1); sleeve(p, x - at, top + 3, x - at - out, top + 3 + long, ramp, skin, w);
  if (over) part(p, INK, (q) => over(q, x, hy)); part(p, INK, (q) => { orb(q, x, hy, head[0], head[1], hair, .05); q.line(x - 3, hy - 3, x - 4, hy + 1, hair[3]); q.line(x + 2, hy + 1, x + 1, hy + 4, hair[1]); }); if (hat) part(p, INK, (q) => hat(q, x, hy));
};
export const pair = (at, idle, talk, back) => sheet({ w: 48, h: 56, foot: 8, dirs: back ? ['f', 'b'] : ['f'], anims: { idle: { n: 4, fps: idle, draw(p, i) { at(p, i, false); } }, talk: { n: 4, fps: talk, draw(p, i) { at(p, i, true); } }, walk: strides(at, back) } });
export const posy = pair(posyAt, 4, 7, rear({ hy: G - 24, coat: GREEN, fold: 2, rows: [[-18, -4, 5], [-11, -4, 5], [-6, -7, 8], [-2, -9, 10]], arm: { skin: FAIR, at: 5 }, hair: WINE, head: [6.8, 6.2],
  over: (q, x, hy) => { cloth(q, [[G - 18, x - 6, x + 7], [G - 14, x - 7, x + 8], [G - 11, x - 1, x + 2]], CREAM); }, hat: (q, x, hy) => { tufts(q, [[x - 6, hy - 3, 3.4, .1], [x + 6, hy - 3, 3.2, -.2], [x - 7, hy + 2, 3.4, .05], [x + 7, hy + 2, 3.2, -.25], [x - 4, hy + 6, 3.4, 0], [x + 4, hy + 6, 3.2, -.2], [x, hy + 7, 3, -.1], [x, hy - 5, 3.8, .15], [x, hy + 1, 4, 0]], WINE); q.poly([[x, hy - 4], [x - 7, hy - 8], [x - 7, hy - 1]], RIBBON[2]); q.poly([[x, hy - 4], [x + 7, hy - 8], [x + 7, hy - 1]], RIBBON[1]); q.rect(x - 1, hy - 5, 3, 3, RIBBON[3]); } })),
  bram = pair(bramAt, 3, 6, rear({ hy: G - 31, legs: SLATE, coat: COAT, rows: [[-25, -6, 7], [-21, -7, 8], [-15, -6, 7], [-6, -9, 10]], arm: { skin: DEEP, w: 4, long: 9 }, hair: COAL, head: [6, 5.8], over: (q, x) => { q.poly([[x - 6, G - 25], [x + 7, G - 25], [x + 5, G - 22], [x - 4, G - 22]], COAT[3]); q.rect(x - 4, G - 14, 9, 1, COAT[0]); }, hat: (q, x, hy) => { q.rect(x - 3, hy + 4, 7, 2, DEEP[1]); tufts(q, [[x - 3, hy - 4, 2.6, .25], [x + 2, hy - 5, 2.6, .1], [x, hy - 1, 3, .1]], COAL); } })),
  osric = pair(osricAt, 3, 6, rear({ hy: G - 25, gap: 4, coat: BLUE, rows: [[-19, -7, 8], [-14, -11, 12], [-8, -11, 12], [-3, -8, 9]], arm: { skin: DARK, w: 4, out: 3, long: 5 }, hair: CURL, head: [6.4, 6], over: (q, x) => { q.line(x - 5, G - 18, x + 1, G - 11, WHITE[3], 2); q.line(x + 6, G - 18, x, G - 11, WHITE[1], 2); q.rect(x - 10, G - 11, 22, 2, WHITE[2]); q.poly([[x, G - 10], [x - 4, G - 6], [x - 1, G - 5]], WHITE[3]); q.poly([[x, G - 10], [x + 4, G - 6], [x + 2, G - 5]], WHITE[1]); },
    hat: (q, x, hy) => { orb(q, x - 4, hy - 10, 4, 3.4, WHITE, .2); orb(q, x + 4, hy - 10, 4, 3.4, WHITE, -.05); orb(q, x, hy - 11, 4.4, 4, WHITE, .2); q.rect(x - 6, hy - 8, 13, 3, WHITE[2]); q.rect(x - 6, hy - 8, 5, 3, WHITE[3]); q.rect(x + 4, hy - 8, 3, 3, WHITE[1]); q.rect(x - 6, hy - 5, 13, 1, WHITE[1]); } })),
  sorrel = pair(sorrelAt, 4, 5, rear({ hy: G - 23, coat: TEAL, fold: 2, rows: [[-18, -5, 6], [-14, -7, 8], [-8, -7, 8], [-2, -9, 10]], arm: { skin: OLIVE, out: 1, long: 6 }, hair: CURL, head: [6, 5.8], over: (q, x) => cloth(q, [[G - 18, x - 5, x + 6], [G - 16, x - 5, x + 6]], GREEN),
    hat: (q, x, hy) => { for (let k = 0; k < 4; k++) q.rect(x - 1, hy + 3 + k * 3, 3, 2, CURL[k % 2 ? 3 : 2]); q.rect(x - 1, hy + 14, 3, 1, GREEN[2]); orb(q, x, hy - 8, 5.6, 4.2, STRAW, .15); q.ellipse(x, hy - 5, 13.4, 2.6, STRAW[2]); q.ellipse(x - 3, hy - 5.5, 9, 1.4, STRAW[3]); q.rect(x - 9, hy - 3, 20, 1, STRAW[0]); q.rect(x - 7, hy - 8, 16, 3, NET[1]); for (let k = 0; k < 16; k++) q.set(x - 7 + k, hy - 8 + (k % 3), NET[k < 9 ? 3 : 2]); } }));

// ---- portraits, 48 x 48, head and shoulders
export const pic = (draw) => { const p = new Px(48, 48); draw(p); return p; };
export function eye(q, x, y, iris, lid, w = 5) { q.rect(x, y, w, 4, EYE); q.rect(x, y - 1, w, 1, INK); q.set(x + w, y, INK); q.rect(x + 2, y, 3, 4, iris); q.rect(x + 3, y + 1, 1, 2, INK); q.set(x + 2, y, '#ffffff'); q.rect(x, y + 4, w, 1, lid); }
export const nose = (q, x, y, R, w = 4) => { q.line(x + 1, y, x + 1, y + 4, R[1]); q.rect(x - 1, y + 4, w, 2, R[2]); q.rect(x - 1, y + 4, 2, 1, R[3]); q.rect(x - 1, y + 6, w, 1, R[1]); };
export const posyFace = pic((p) => {
  part(p, INK, (q) => tufts(q, [[8, 20, 7, .1], [6, 28, 6, 0], [9, 35, 5.5, -.1], [40, 20, 6, -.2], [42, 28, 5.5, -.25], [39, 35, 5, -.35]], WINE));
  part(p, INK, (q) => { q.rect(20, 34, 9, 6, FAIR[1]); cloth(q, [[37, 15, 34], [47, 11, 38]], GREEN, 3); }); part(p, INK, (q) => { q.poly([[13, 36], [18, 37], [25, 45], [21, 48], [3, 48], [6, 41]], CREAM[2]); q.poly([[36, 36], [31, 37], [25, 45], [28, 48], [45, 48], [42, 41]], CREAM[1]); q.line(13, 37, 23, 46, CREAM[3], 2); q.line(35, 37, 27, 46, CREAM[0]); q.line(8, 42, 14, 47, CREAM[1]); orb(q, 25, 45, 2.6, 2.6, RIBBON, .2); });
  part(p, INK, (q) => orb(q, 24, 18, 15, 13, WINE, 0)); part(p, FAIR[0], (q) => orb(q, 25, 22.5, 12, 13, FAIR, .36));
  part(p, WINE[0], (q) => tufts(q, [[37, 14, 4.5, -.25], [32, 9, 5, -.1], [12, 17, 4.5, .1], [13, 11, 5, .2], [25, 7, 5.5, .1], [18, 9, 5.5, .2]], WINE)); for (const [x, y] of [[11, 9], [17, 6], [24, 4], [31, 7], [11, 16], [6, 18], [5, 27]]) { p.rect(x, y, 3, 1, WINE[3]); p.set(x - 1, y + 1, WINE[3]); }
  p.line(16, 17, 20, 16, WINE[1]); p.line(28, 16, 33, 17, WINE[1]); eye(p, 16, 20, '#4a8a5a', FAIR[1]); eye(p, 28, 20, '#4a8a5a', FAIR[1]); p.rect(24, 25, 3, 1, FAIR[1]); p.set(24, 24, FAIR[3]); p.rect(14, 26, 4, 2, '#f2967c'); p.rect(33, 26, 3, 2, '#e4846c');
  for (const [x, y] of [[15, 25], [18, 26], [20, 25], [17, 28], [30, 25], [32, 26], [34, 25], [32, 28]]) p.set(x, y, '#c47a58');
  part(p, MOUTH, (q) => { q.poly([[19, 28], [32, 28], [30, 33], [21, 33]], MOUTH); q.rect(20, 28, 12, 2, EYE); q.rect(23, 32, 6, 1, TONGUE); });
  part(p, INK, (q) => { q.poly([[14, 6], [5, 1], [4, 11]], RIBBON[2]); q.poly([[14, 6], [23, 0], [22, 9]], RIBBON[1]); q.line(6, 3, 12, 6, RIBBON[3], 2); q.line(16, 6, 21, 2, RIBBON[3]); q.rect(12, 4, 4, 4, RIBBON[2]); q.rect(12, 4, 2, 2, RIBBON[3]); });
});
export const bramFace = pic((p) => {
  part(p, INK, (q) => { q.rect(20, 32, 9, 8, DEEP[1]); q.rect(20, 32, 3, 8, DEEP[2]); });
  part(p, INK, (q) => { cloth(q, [[36, 11, 38], [40, 4, 44], [47, 1, 47]], COAT, 0); q.poly([[16, 36], [33, 36], [31, 48], [18, 48]], SLATE[1]); q.poly([[16, 36], [20, 38], [21, 48], [18, 48]], SLATE[2]); });
  part(p, INK, (q) => { q.poly([[17, 35], [32, 35], [25, 45]], CREAM[2]); q.poly([[17, 35], [21, 35], [24, 43]], CREAM[3]); q.line(29, 36, 25, 43, CREAM[1]); }); p.rect(24, 46, 2, 2, RIBBON[2]); p.set(24, 46, RIBBON[3]);
  part(p, INK, (q) => { q.poly([[13, 34], [18, 36], [20, 48], [13, 44], [15, 42], [9, 39]], COAT[3]); q.poly([[36, 34], [31, 36], [30, 48], [36, 44], [34, 42], [40, 39]], COAT[1]); q.line(14, 35, 11, 38, '#c46a62'); }); // broad collar of the coat
  part(p, INK, (q) => { orb(q, 25, 13.5, 13, 11, COAL, .15); orb(q, 13, 23, 2.6, 3.6, DEEP, .1); orb(q, 37, 23, 2.2, 3.6, DEEP, -.2); });
  part(p, DEEP[0], (q) => orb(q, 25, 21.5, 11.6, 14, DEEP, .62)); // short hair, close at the sides
  part(p, COAL[0], (q) => { tufts(q, [[15, 11, 3, .2], [20, 8.6, 3.4, .25], [25.5, 8, 3.4, .15], [31, 8.8, 3.2, 0], [35, 11.4, 2.8, -.15]], COAL); q.rect(13, 13, 2, 7, COAL[1]); q.rect(35, 13, 2, 6, COAL[0]); }); for (const [x, y] of [[14, 9], [18, 6], [22, 5], [27, 5], [31, 7], [21, 9], [26, 9]]) p.rect(x, y, 2, 1, COAL[3]);
  p.line(16, 19, 21, 18, BLACK, 2); p.line(28, 18, 33, 19, BLACK, 2); eye(p, 17, 22, '#8a5a30', DEEP[1]); eye(p, 28, 22, '#8a5a30', DEEP[1]); nose(p, 24, 22, DEEP); p.rect(16, 28, 3, 1, DEEP[3]); p.rect(32, 28, 2, 1, DEEP[2]);
  p.rect(20, 31, 11, 1, BLACK); p.set(19, 30, BLACK); p.set(31, 30, BLACK); p.rect(21, 32, 9, 1, EYE); p.rect(22, 33, 7, 1, '#9a5648'); p.rect(23, 35, 5, 1, DEEP[1]); p.set(18, 29, DEEP[1]); p.set(32, 29, DEEP[1]); // a warm, sure smile
});
export const osricFace = pic((p) => {
  part(p, INK, (q) => { cloth(q, [[36, 7, 41], [41, 1, 46], [47, 0, 47]], BLUE, 0); }); part(p, INK, (q) => { cloth(q, [[41, 14, 35], [47, 12, 37]], WHITE); q.line(14, 41, 10, 37, WHITE[3], 2); q.line(35, 41, 39, 37, WHITE[1], 2); });
  part(p, INK, (q) => tufts(q, [[9, 18, 5, .15], [8, 24, 4.5, .1], [10, 29, 3.6, 0], [40, 18, 4.6, -.1], [41, 24, 4, -.2], [39, 29, 3.4, -.2]], WOOD));
  part(p, DARK[0], (q) => orb(q, 24.5, 24, 15, 15, DARK, .36)); part(p, CURL[0], (q) => tufts(q, [[12, 13, 3.4, .25], [18, 11, 3, .25], [37, 13, 3.2, -.05], [31, 11, 3, .1], [25, 11, 2.4, .1]], WOOD)); for (const [x, y] of [[11, 11], [18, 10], [6, 16], [5, 23]]) p.rect(x, y, 3, 1, WOOD[3]);
  p.line(15, 18, 20, 17, WOOD[0]); p.line(28, 17, 33, 18, WOOD[0]); eye(p, 16, 21, '#7a4a28', DARK[1]); eye(p, 28, 21, '#7a4a28', DARK[1]); p.line(14, 24, 13, 26, DARK[1]); p.line(35, 24, 36, 26, DARK[1]);
  orb(p, 25, 26.5, 3.4, 2.8, DARK, .55); p.rect(23, 29, 5, 1, DARK[1]); p.rect(12, 28, 3, 2, '#c2694c'); p.rect(35, 28, 2, 2, '#a8543f');
  for (const [x, y, w] of [[14, 27, 5], [13, 28, 5], [15, 29, 3], [34, 26, 3], [33, 27, 4], [27, 25, 1]]) p.rect(x, y, w, 1, WHITE[3]); p.set(20, 26, WHITE[2]); p.set(12, 30, WHITE[2]); p.set(32, 29, WHITE[2]); p.set(18, 31, WHITE[2]); // flour
  p.rect(20, 32, 11, 1, MOUTH); p.set(19, 31, MOUTH); p.set(31, 31, MOUTH); p.rect(21, 33, 9, 1, EYE); p.rect(22, 34, 7, 1, MOUTH); p.rect(23, 36, 5, 1, DARK[1]);
  part(p, INK, (q) => { orb(q, 14, 5, 8, 6, WHITE, .2); orb(q, 35, 5, 8, 6, WHITE, -.1); orb(q, 24, 4, 9, 6.5, WHITE, .2); q.rect(10, 7, 29, 5, WHITE[2]); q.rect(10, 7, 11, 4, WHITE[3]); q.rect(32, 7, 7, 5, WHITE[1]); q.rect(10, 11, 29, 1, WHITE[1]); q.line(18, 2, 19, 6, WHITE[1]); q.line(29, 2, 28, 6, WHITE[1]); });
});
export const sorrelFace = pic((p) => {
  part(p, INK, (q) => { cloth(q, [[36, 11, 37], [41, 5, 43], [47, 3, 45]], TEAL, 3); q.line(26, 41, 26, 47, TEAL[0]); q.rect(23, 44, 2, 2, WHITE[3]); }); part(p, INK, (q) => { cloth(q, [[33, 15, 34], [37, 12, 37], [40, 18, 31]], GREEN); q.line(13, 36, 23, 39, GREEN[3]); });
  part(p, INK, (q) => { orb(q, 24, 20, 14, 13, CURL, .1); for (let k = 0; k < 5; k++) orb(q, 9 - (k > 2 ? 1 : 0), 24 + k * 4.4, 3.2, 3, CURL, k % 2 ? .15 : -.15); q.rect(6, 44, 5, 2, GREEN[2]); });
  part(p, OLIVE[0], (q) => orb(q, 25, 23, 11.8, 12.8, OLIVE, .34)); p.poly([[13, 17], [20, 15], [15, 22], [13, 28]], CURL[2]); p.line(14, 17, 13, 25, CURL[3]); p.poly([[32, 15], [37, 18], [37, 26], [35, 20]], CURL[1]);
  p.line(17, 19, 21, 18, CURL[1]); p.line(28, 18, 33, 19, CURL[1]); eye(p, 17, 22, '#7a6428', OLIVE[1]); eye(p, 28, 22, '#7a6428', OLIVE[1]); p.rect(17, 21, 5, 1, OLIVE[1]); p.rect(17, 22, 5, 1, INK); p.rect(28, 21, 5, 1, OLIVE[1]); p.rect(28, 22, 5, 1, INK); nose(p, 24, 22, OLIVE);
  p.line(14, 25, 15, 27, OLIVE[1]); p.line(35, 25, 34, 27, OLIVE[1]); p.line(18, 29, 18, 31, OLIVE[1]); p.line(32, 29, 32, 31, OLIVE[1]); p.rect(21, 32, 8, 1, '#8a3c44'); p.set(20, 31, '#8a3c44'); p.set(29, 31, '#8a3c44'); p.rect(23, 33, 4, 1, OLIVE[1]); p.rect(15, 28, 3, 1, '#d98a68'); p.rect(33, 28, 2, 1, '#c87a5a');
  part(p, INK, (q) => { orb(q, 24, 8, 11, 7, STRAW, .15); q.poly([[0, 16], [8, 11], [40, 11], [47, 16], [40, 19], [8, 19]], STRAW[2]); q.line(2, 15, 20, 12, STRAW[3], 2); for (let x = 5; x < 44; x += 4) q.line(x, 16, x + 1, 18, STRAW[1]); q.line(8, 19, 40, 19, STRAW[0]); });
  part(p, INK, (q) => { q.rect(10, 8, 29, 5, NET[1]); q.rect(10, 8, 29, 1, NET[2]); for (let x = 10; x < 39; x++) { q.set(x, 8 + (x % 5), NET[x < 26 ? 3 : 2]); q.set(x, 12 - (x % 5), NET[x < 26 ? 3 : 2]); } });
  part(p, INK, (q) => { q.rect(41, 5, 4, 3, RIBBON[2]); q.rect(42, 5, 1, 3, INK); q.rect(44, 5, 1, 3, INK); q.set(41, 5, RIBBON[3]); }); p.rect(41, 2, 2, 2, '#e8f4ff'); p.rect(44, 3, 2, 1, '#e8f4ff');
});
// for other people drawn the same way (art/mere-folk.js)
export { DARK, FAIR, OLIVE };
