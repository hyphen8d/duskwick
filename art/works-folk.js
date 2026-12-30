// Four people and their portraits, drawn the same way as the people in wood-folk.js: kit (lamp cleaner), edda (glassblower), rafe (night watchman), aldous (an old man).
import { orb, part, cloth } from './warden.js'; import { BOB, WAVE, reach, feet, eyes, sing, sleeve, tufts, pair, rear, pic, eye, nose } from './wood-folk.js';
const INK = '#1a1426', EYE = '#fff4e4', MOUTH = '#6a2030', TONGUE = '#d8606a', G = 48;
const TAN = ['#6e3c38', '#a86a4c', '#d69a6c', '#f4c896'], DEEP = ['#2c1826', '#54302e', '#7e4a36', '#ac7046'], FAIR = ['#8a4a48', '#c4846c', '#e8b492', '#fbdcba'], PALE = ['#7c5254', '#b88874', '#dcb698', '#f4dcc0'];
const SAND = ['#5c3c28', '#94683a', '#c89a52', '#eecb84'], COAL = ['#17121f', '#2a2032', '#443848', '#665868'], SILVER = ['#5e5a72', '#908ca0', '#c0bcc4', '#ece8e4'], WHITE = ['#7c7c9c', '#aeb0c4', '#dbdce2', '#fbf8ee'];
const OAT = ['#5e4a44', '#94785c', '#c6a87c', '#ead2a4'], RUST = ['#4c2020', '#82382a', '#b85c38', '#e08c54'], TEAL = ['#1c3440', '#28545c', '#3f8080', '#7cb8a4'], NAVY = ['#171c34', '#273252', '#3e4e76', '#6a7ea4'], SOOT = ['#1a1622', '#2c2632', '#443a44', '#665a60'], HIDE = ['#33202a', '#5c3a32', '#8a5a3e', '#b4835a'], WINE = ['#3a1226', '#6a1c2e', '#9c3034', '#d25a44'], BRASS = ['#6b3b2a', '#a8642c', '#dc9c3c', '#ffe08a'], GLASS = ['#1c4a6a', '#2f86a8', '#66c4d4', '#c8f4f0'], PLUM = ['#33203e', '#583460', '#84528a', '#b88ab4'];

// young, quick and smudged with soot, with a polishing cloth over one shoulder
function kitAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 25 + d;
  part(p, INK, (q) => { for (const s of [-1, 1]) { q.rect(x + s * 3 - 1, G - 9, 4, 6, NAVY[s < 0 ? 2 : 1]); q.rect(x + s * 3 - 1, G - 9, 1, 6, NAVY[s < 0 ? 3 : 2]); } }); feet(p, x, 3);
  part(p, INK, (q) => { cloth(q, [[G - 19 + d, x - 5, x + 6], [G - 13 + d, x - 5, x + 6], [G - 8, x - 6, x + 7]], TEAL); });
  part(p, INK, (q) => { cloth(q, [[G - 15 + d, x - 3, x + 5], [G - 12 + d, x - 5, x + 6], [G - 5, x - 6, x + 7]], OAT); q.line(x - 3, G - 15 + d, x - 4, G - 19 + d, OAT[3]); q.line(x + 5, G - 15 + d, x + 6, G - 19 + d, OAT[1]); q.rect(x - 1, G - 10 + d, 5, 3, OAT[2]); q.rect(x - 1, G - 10 + d, 5, 1, OAT[0]); for (const [a, b] of [[-3, -7], [4, -9], [3, -13], [-4, -11]]) q.set(x + a, G + b, SOOT[2]); });
  if (talk) reach(p, x + 6, G - 16 + d, i, TEAL, TAN, { side: 1 }); else sleeve(p, x + 6, G - 16 + d, x + 8, G - 11 + d, TEAL, TAN, 3, 1); sleeve(p, x - 6, G - 16 + d, x - 8, G - 11 + d, TEAL, TAN);
  part(p, INK, (q) => { q.poly([[x - 7, G - 19 + d], [x - 2, G - 20 + d], [x - 3, G - 12 + d], [x - 7, G - 13 + d]], WHITE[2]); q.line(x - 6, G - 18 + d, x - 6, G - 13 + d, WHITE[3]); q.set(x - 4, G - 13 + d, SOOT[2]); q.set(x - 5, G - 15 + d, WHITE[1]); });
  part(p, INK, (q) => { orb(q, x, hy, 6.4, 6, SAND, 0); orb(q, x + 1, hy + 1.2, 5.2, 5, TAN, .32); eyes(q, x, hy, !talk && i === 2); q.set(x - 2, hy + 3, SOOT[2]); q.set(x - 3, hy + 2, SOOT[2]); q.set(x + 6, hy + 3, TAN[1]);
    if (talk && i % 2) sing(q, x, hy + 3, 4, 3); else { q.rect(x, hy + 4, 4, 1, MOUTH); q.set(x + 4, hy + 3, MOUTH); } });
  part(p, SAND[0], (q) => tufts(q, [[x - 5, hy - 2, 2.6, .1], [x + 5, hy - 3, 2.4, -.1], [x + 1, hy - 4, 2.6, .1], [x - 2, hy - 4, 2.6, .2]], SAND));
  part(p, INK, (q) => { orb(q, x, hy - 6, 6.4, 3.4, RUST, .1); q.rect(x - 1, hy - 4, 10, 2, RUST[1]); q.rect(x - 1, hy - 4, 5, 1, RUST[2]); }); // a flat cap
}
// broad and calm, sleeves rolled, a leather apron, and a blowpipe with a bubble of blue glass at the end
function eddaAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 30 + d, t = talk ? WAVE[i] : 0;
  feet(p, x, 3, HIDE);
  part(p, INK, (q) => cloth(q, [[G - 24 + d, x - 6, x + 7], [G - 18 + d, x - 6, x + 7], [G - 10, x - 8, x + 9], [G - 3, x - 10, x + 11]], PLUM, 2));
  part(p, INK, (q) => { cloth(q, [[G - 20 + d, x - 4, x + 5], [G - 14 + d, x - 5, x + 6], [G - 5, x - 7, x + 8]], HIDE); q.line(x - 3, G - 20 + d, x - 4, G - 24 + d, HIDE[3]); q.line(x + 4, G - 20 + d, x + 5, G - 24 + d, HIDE[1]); q.rect(x - 5, G - 14 + d, 12, 1, HIDE[0]); q.rect(x, G - 14 + d, 2, 2, BRASS[3]); q.line(x - 5, G - 12, x - 6, G - 7, HIDE[3]); });
  part(p, INK, (q) => { q.line(x + 12, G - 24 + d, x + 14, G - 6 + d, SOOT[3], 1); q.line(x + 13, G - 24 + d, x + 15, G - 6 + d, SOOT[2], 1); orb(q, x + 14, G - 5 + d, 3.4, 3.4, GLASS, .25); q.set(x + 13, G - 7 + d, '#ffffff'); });
  part(p, INK, (q) => { q.line(x + 7, G - 22 + d, x + 9, G - 18 + d, PLUM[1], 4); q.rect(x + 7, G - 17 + d, 5, 1, PLUM[2]); q.line(x + 10, G - 16 + d, x + 12, G - 15 + d, DEEP[1], 3); orb(q, x + 13, G - 15 + d, 2, 2, DEEP, .2); });
  part(p, INK, (q) => { q.line(x - 7, G - 22 + d, x - 9, G - 18 + d, PLUM[2], 4); q.rect(x - 11, G - 17 + d, 5, 1, PLUM[3]); if (talk) { q.line(x - 9, G - 16 + d, x - 14, G - 16 + d + t, DEEP[2], 3); orb(q, x - 16, G - 17 + d + t, 2, 2, DEEP, .3); } else { q.line(x - 9, G - 16 + d, x - 9, G - 11 + d, DEEP[2], 3); q.line(x - 10, G - 16 + d, x - 10, G - 12 + d, DEEP[3]); orb(q, x - 9, G - 9 + d, 2, 2, DEEP, .2); } });
  part(p, INK, (q) => { q.rect(x, hy + 5, 3, 2, DEEP[1]); orb(q, x + 1, hy + .6, 5.6, 5.8, DEEP, .4); eyes(q, x + 1, hy, !talk && i === 2); q.rect(x, hy - 2, 2, 1, COAL[0]); q.rect(x + 4, hy - 2, 2, 1, COAL[0]); q.rect(x + 2, hy + 2, 2, 1, DEEP[3]); q.set(x - 4, hy + 3, BRASS[3]);
    if (talk && i % 2) sing(q, x + 1, hy + 3, 3, 3); else { q.rect(x + 1, hy + 4, 3, 1, MOUTH); q.set(x, hy + 3, MOUTH); } });
  part(p, INK, (q) => { orb(q, x, hy - 4, 6.8, 4, TEAL, .2); q.rect(x - 6, hy - 3, 13, 2, TEAL[1]); q.rect(x - 6, hy - 3, 6, 1, TEAL[3]); orb(q, x - 7, hy - 3, 2, 2, TEAL, .2); q.line(x - 8, hy - 1, x - 9, hy + 3, TEAL[2], 2); }); // a headscarf, tied at the side
}
// tall and upright in a long navy greatcoat, a ring of keys at the belt and a little brass lantern in one hand
function rafeAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 32 + d, t = talk ? WAVE[i] : 0;
  feet(p, x, 3, COAL);
  part(p, INK, (q) => { cloth(q, [[G - 26 + d, x - 7, x + 8], [G - 20 + d, x - 7, x + 8], [G - 14 + d, x - 6, x + 7], [G - 4, x - 9, x + 10]], NAVY, 1); q.line(x + 1, G - 25 + d, x + 1, G - 5, NAVY[0]); for (const k of [-23, -19, -15]) { q.set(x - 1, G + k + d, BRASS[3]); q.set(x + 4, G + k + d, BRASS[2]); } q.rect(x - 6, G - 14 + d, 14, 2, HIDE[1]); q.rect(x - 6, G - 14 + d, 6, 1, HIDE[3]); q.rect(x, G - 14 + d, 3, 2, BRASS[2]); });
  part(p, INK, (q) => { q.ellipse(x - 5, G - 10 + d, 2, 2, BRASS[2]); q.set(x - 5, G - 10 + d, NAVY[1]); q.rect(x - 6, G - 8 + d, 1, 3, BRASS[3]); q.rect(x - 4, G - 8 + d, 1, 2, BRASS[1]); });
  part(p, INK, (q) => { q.line(x + 8, G - 24 + d, x + 10, G - 16 + d, NAVY[1], 4); q.rect(x + 8, G - 14 + d, 5, 1, BRASS[1]); orb(q, x + 10, G - 12 + d, 2, 1.8, FAIR, .1); });
  part(p, INK, (q) => { q.set(x + 10, G - 10 + d, BRASS[1]); q.rect(x + 8, G - 9 + d, 5, 1, BRASS[2]); q.rect(x + 8, G - 8 + d, 5, 4, '#ffb95a', true); q.rect(x + 9, G - 8 + d, 2, 3, '#fff3c4', true); q.rect(x + 8, G - 4 + d, 5, 1, BRASS[1]); });
  part(p, INK, (q) => { q.line(x - 8, G - 24 + d, x - 10, G - 17 + d, NAVY[2], 4); q.line(x - 10, G - 24 + d, x - 11, G - 17 + d, NAVY[3]); if (talk) { q.line(x - 10, G - 16 + d, x - 14, G - 17 + d + t, NAVY[2], 3); orb(q, x - 16, G - 18 + d + t, 2, 2, FAIR, .3); } else { q.rect(x - 12, G - 14 + d, 5, 1, BRASS[2]); orb(q, x - 10, G - 12 + d, 2, 1.8, FAIR, .3); } });
  part(p, INK, (q) => { cloth(q, [[G - 28 + d, x - 7, x + 8], [G - 24 + d, x - 8, x + 9]], NAVY); }); // cape collar
  part(p, INK, (q) => { q.rect(x + 1, G - 26 + d, 4, 7, RUST[1]); q.line(x + 1, G - 26 + d, x + 1, G - 20 + d, RUST[2]); cloth(q, [[G - 28 + d, x - 6, x + 7], [G - 26 + d, x - 5, x + 7]], RUST); }); // a warm scarf, one end hanging down
  part(p, INK, (q) => { orb(q, x, hy, 5.8, 5.6, SILVER, 0); orb(q, x + 1, hy + 1, 5.2, 5.2, FAIR, .36); eyes(q, x + 1, hy, !talk && i === 2); q.rect(x + 2, hy + 2, 2, 1, FAIR[1]); q.rect(x - 1, hy + 3, 8, 2, SILVER[2]); q.rect(x - 2, hy + 4, 3, 1, SILVER[3]); q.rect(x + 5, hy + 4, 3, 1, SILVER[1]); if (talk && i % 2) q.rect(x + 1, hy + 5, 3, 2, MOUTH); }); // a grand moustache
  part(p, INK, (q) => { q.rect(x - 5, hy - 8, 12, 4, NAVY[1]); q.rect(x - 5, hy - 8, 4, 4, NAVY[2]); q.rect(x - 6, hy - 9, 14, 2, NAVY[2]); q.rect(x - 6, hy - 9, 6, 1, NAVY[3]); q.rect(x - 1, hy - 4, 10, 1, COAL[1]); q.rect(x + 1, hy - 7, 3, 2, BRASS[3]); }); // a watchman's cap
}
// small, old and stooped, in a coat that is much too big for him
function aldousAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 21 + d, up = [0, -2, -4, -2];
  feet(p, x, 3, HIDE);
  part(p, INK, (q) => { cloth(q, [[G - 17 + d, x - 7, x + 6], [G - 12 + d, x - 9, x + 8], [G - 3, x - 11, x + 11]], SOOT, 2); q.poly([[x - 1, G - 15 + d], [x + 4, G - 15 + d], [x + 4, G - 3], [x, G - 3]], OAT[1]); q.rect(x, G - 14 + d, 2, 11, OAT[2]); for (const k of [-12, -9]) q.set(x + 2, G + k + d, BRASS[2]); q.line(x - 2, G - 15 + d, x - 1, G - 4, SOOT[3]); });
  if (talk) { reach(p, x + 7, G - 13 + d, i, SOOT, PALE, { side: 1, out: 6, w: 4, up }); reach(p, x - 7, G - 13 + d, i, SOOT, PALE, { out: 6, w: 4, up }); } else { sleeve(p, x + 7, G - 13 + d, x + 4, G - 9 + d, SOOT, PALE, 4, 1); sleeve(p, x - 7, G - 13 + d, x - 1, G - 9 + d, SOOT, PALE, 4); }
  part(p, INK, (q) => { orb(q, x - 6, hy + 1, 3, 3.4, WHITE, .1); orb(q, x + 7, hy + 1, 2.6, 3, WHITE, -.1); orb(q, x + 1, hy, 5.8, 6, PALE, .34); for (const k of [0, 4]) { q.rect(x + k - 1, hy - 1, 3, 3, BRASS[1]); q.rect(x + k, hy, 1, 1, !talk && i === 2 ? PALE[1] : INK); q.set(x + k - 1, hy, EYE); } q.rect(x + 2, hy, 1, 1, BRASS[2]); q.rect(x - 1, hy - 3, 2, 1, WHITE[2]); q.rect(x + 4, hy - 3, 2, 1, WHITE[2]);
    if (talk && i % 2) q.rect(x + 1, hy + 4, 3, 2, MOUTH); else { q.rect(x + 1, hy + 4, 3, 1, MOUTH); } });
  part(p, WHITE[1], (q) => { for (const [a, b] of [[-2, -7], [1, -8], [4, -7]]) q.line(x + a, hy + b + 1, x + a + (a > 1 ? 1 : -1), hy + b - 1, WHITE[3]); });
}
export const kit = pair(kitAt, 5, 7, rear({ hy: G - 25, legs: NAVY, coat: TEAL, rows: [[-19, -5, 6], [-13, -6, 7], [-7, -6, 7]], arm: { skin: TAN }, hair: SAND, head: [6.4, 6], over: (q, x) => { q.line(x - 4, G - 18, x + 1, G - 12, OAT[3], 2); q.line(x + 5, G - 18, x, G - 12, OAT[1], 2); q.rect(x - 6, G - 11, 14, 1, OAT[2]); q.rect(x - 1, G - 11, 3, 4, OAT[3]); q.poly([[x - 7, G - 19], [x - 3, G - 19], [x - 3, G - 13], [x - 7, G - 14]], WHITE[2]); q.line(x - 6, G - 18, x - 6, G - 15, WHITE[3]); },
    hat: (q, x, hy) => { orb(q, x, hy - 5, 7, 4, RUST, .1); q.rect(x - 6, hy - 3, 13, 1, RUST[1]); q.set(x, hy - 9, RUST[3]); } })),
  edda = pair(eddaAt, 3, 6, rear({ hy: G - 30, boots: HIDE, coat: PLUM, fold: 2, rows: [[-24, -6, 7], [-18, -6, 7], [-10, -8, 9], [-3, -10, 11]], arm: { skin: DEEP, w: 4, at: 7, out: 3, long: 9 }, hair: COAL, head: [5.8, 5.8], under: (q, x) => { q.line(x + 12, G - 24, x + 14, G - 6, SOOT[3]); q.line(x + 13, G - 24, x + 15, G - 6, SOOT[2]); orb(q, x + 14, G - 5, 3.4, 3.4, GLASS, .25); q.set(x + 13, G - 7, '#ffffff'); },
    over: (q, x) => { q.line(x - 4, G - 23, x + 1, G - 15, HIDE[3], 2); q.line(x + 5, G - 23, x, G - 15, HIDE[1], 2); q.rect(x - 6, G - 14, 14, 1, HIDE[1]); q.poly([[x, G - 13], [x - 3, G - 8], [x, G - 9]], HIDE[2]); q.poly([[x, G - 13], [x + 4, G - 8], [x + 1, G - 9]], HIDE[1]); }, hat: (q, x, hy) => { orb(q, x, hy - 3, 6.8, 5, TEAL, .2); q.rect(x - 6, hy, 13, 2, TEAL[1]); q.rect(x - 6, hy, 6, 1, TEAL[3]); orb(q, x + 4, hy + 2, 2, 2, TEAL, 0); q.line(x + 4, hy + 4, x + 5, hy + 8, TEAL[2], 2); } })),
  rafe = pair(rafeAt, 3, 6, rear({ hy: G - 32, boots: COAL, coat: NAVY, fold: 1, rows: [[-26, -7, 8], [-20, -7, 8], [-14, -6, 7], [-4, -9, 10]], arm: { skin: FAIR, w: 4, at: 8, long: 11 }, hair: SILVER, head: [5.8, 5.6], under: (q, x) => { q.set(x + 13, G - 10, BRASS[1]); q.rect(x + 11, G - 9, 5, 1, BRASS[2]); q.rect(x + 11, G - 8, 5, 4, '#ffb95a', true); q.rect(x + 12, G - 8, 2, 3, '#fff3c4', true); q.rect(x + 11, G - 4, 5, 1, BRASS[1]); },
    over: (q, x) => { cloth(q, [[G - 28, x - 7, x + 8], [G - 22, x - 8, x + 9]], NAVY); q.rect(x - 4, G - 28, 9, 2, RUST[2]); q.rect(x - 6, G - 14, 14, 2, HIDE[1]); q.rect(x - 6, G - 14, 6, 1, HIDE[3]); }, hat: (q, x, hy) => { q.rect(x - 6, hy - 8, 13, 4, NAVY[1]); q.rect(x - 6, hy - 8, 4, 4, NAVY[2]); q.rect(x - 7, hy - 9, 15, 2, NAVY[2]); q.rect(x - 7, hy - 9, 6, 1, NAVY[3]); q.rect(x - 6, hy - 4, 13, 1, COAL[1]); } })),
  aldous = pair(aldousAt, 3, 5, rear({ hy: G - 21, boots: HIDE, coat: SOOT, fold: 2, rows: [[-17, -7, 6], [-12, -9, 8], [-3, -11, 11]], arm: { skin: PALE, w: 4, out: 1, long: 6 }, hair: WHITE, head: [5.8, 6], hat: (q, x, hy) => { orb(q, x, hy - 2, 4.6, 4, PALE, .3); orb(q, x - 6, hy + 1, 3, 3.4, WHITE, .1); orb(q, x + 6, hy + 1, 2.8, 3.2, WHITE, -.1); for (const [a, b] of [[-3, -7], [0, -8], [3, -7]]) q.line(x + a, hy + b + 1, x + a + (a > 1 ? 1 : -1), hy + b - 1, WHITE[3]); } }));

// ---- portraits, 48 x 48, head and shoulders
export const kitFace = pic((p) => {
  part(p, INK, (q) => { q.rect(20, 34, 9, 6, TAN[1]); cloth(q, [[37, 12, 37], [47, 7, 42]], TEAL); q.poly([[17, 40], [33, 40], [35, 48], [15, 48]], OAT[2]); q.line(17, 40, 15, 36, OAT[3], 2); q.line(33, 40, 35, 36, OAT[1], 2); q.set(20, 44, SOOT[2]); q.rect(28, 45, 3, 1, SOOT[2]); });
  part(p, INK, (q) => { q.poly([[7, 38], [15, 35], [16, 48], [6, 48]], WHITE[2]); q.line(8, 39, 7, 47, WHITE[3], 2); q.line(13, 38, 13, 47, WHITE[1]); q.rect(9, 43, 3, 2, SOOT[3]); });
  part(p, INK, (q) => orb(q, 24, 19, 14, 13, SAND, 0)); part(p, TAN[0], (q) => orb(q, 25, 22.5, 11.8, 12.8, TAN, .36));
  part(p, SAND[0], (q) => tufts(q, [[13, 17, 4.4, .1], [12, 23, 3.4, 0], [37, 17, 4, -.2], [38, 22, 3, -.3], [19, 14, 4, .2], [31, 14, 4, 0], [25, 14, 3.6, .1]], SAND));
  p.line(17, 18, 21, 17, SAND[0]); p.line(28, 17, 33, 18, SAND[0]); eye(p, 17, 21, '#3f8080', TAN[1]); eye(p, 28, 21, '#3f8080', TAN[1]); p.rect(24, 26, 3, 1, TAN[1]); p.set(24, 25, TAN[3]);
  p.rect(14, 27, 4, 2, SOOT[2]); p.rect(15, 29, 2, 1, SOOT[3]); p.rect(33, 28, 2, 1, SOOT[3]); p.rect(26, 27, 1, 1, SOOT[3]);
  p.rect(20, 30, 11, 1, MOUTH); p.set(19, 29, MOUTH); p.set(31, 29, MOUTH); p.rect(21, 31, 9, 2, EYE); p.rect(22, 33, 7, 1, MOUTH); p.rect(25, 31, 1, 2, '#c8a890'); // a gap in the teeth
  part(p, INK, (q) => { orb(q, 23, 8, 15, 7, RUST, .15); q.poly([[17, 11], [41, 10], [46, 14], [44, 16], [18, 15]], RUST[1]); q.line(18, 11, 38, 11, RUST[2], 2); q.line(10, 6, 20, 3, RUST[3]); q.rect(22, 1, 3, 1, RUST[3]); });
});
export const eddaFace = pic((p) => {
  part(p, INK, (q) => { q.rect(20, 33, 10, 8, DEEP[1]); q.rect(20, 33, 3, 8, DEEP[2]); cloth(q, [[37, 10, 39], [47, 3, 46]], PLUM, 0); q.poly([[18, 36], [32, 36], [25, 43]], DEEP[1]); q.poly([[15, 42], [35, 42], [37, 48], [13, 48]], HIDE[2]); q.line(15, 42, 12, 37, HIDE[3], 3); q.line(35, 42, 38, 37, HIDE[1], 3); });
  for (const [x, y, c] of [[18, 37, 3], [21, 40, 2], [25, 41, 3], [29, 40, 2], [32, 37, 1]]) part(p, INK, (q) => orb(q, x, y, 1.6, 1.6, [GLASS, RUST, GLASS, BRASS][c], .3)); // glass beads she made herself
  part(p, DEEP[0], (q) => orb(q, 25, 21.5, 12.4, 14, DEEP, .52));
  p.line(16, 18, 21, 17, COAL[0], 2); p.line(28, 17, 34, 18, COAL[0], 2); eye(p, 16, 21, '#7a4a28', DEEP[1]); eye(p, 28, 21, '#7a4a28', DEEP[1]); p.set(15, 21, INK); p.set(14, 20, INK); p.set(34, 21, INK); p.set(35, 20, INK); nose(p, 24, 21, DEEP, 4); p.rect(15, 27, 4, 1, DEEP[3]); p.rect(32, 27, 3, 1, DEEP[2]);
  p.rect(20, 31, 10, 1, '#5a2230'); p.rect(21, 30, 3, 1, '#8c3c44'); p.rect(26, 30, 3, 1, '#8c3c44'); p.rect(21, 32, 8, 2, '#a04c50'); p.set(19, 30, '#5a2230'); p.set(30, 30, '#5a2230'); p.rect(23, 35, 5, 1, DEEP[1]);
  part(p, INK, (q) => orb(q, 12, 28, 1.6, 2.4, GLASS, .3)); part(p, INK, (q) => orb(q, 38, 28, 1.4, 2.4, GLASS, .1));
  part(p, INK, (q) => { orb(q, 25, 10, 15, 9.6, TEAL, .2); q.poly([[11, 12], [39, 12], [38, 16], [12, 16]], TEAL[1]); q.line(12, 13, 24, 12, TEAL[3], 2); for (const x of [15, 21, 27, 33]) { q.rect(x, 7, 2, 2, BRASS[2]); q.set(x + 3, 4, BRASS[2]); } orb(q, 9, 14, 4, 3.6, TEAL, .2); q.poly([[6, 16], [11, 17], [9, 27], [4, 25]], TEAL[2]); q.line(6, 17, 5, 24, TEAL[3]); });
});
export const rafeFace = pic((p) => {
  part(p, INK, (q) => { cloth(q, [[36, 7, 42], [41, 2, 46], [47, 0, 47]], NAVY); q.line(13, 38, 8, 47, NAVY[3]); for (const [x, y] of [[17, 45], [34, 45]]) { orb(q, x, y, 1.8, 1.8, BRASS, .3); } });
  part(p, INK, (q) => { cloth(q, [[32, 15, 35], [36, 13, 37], [40, 17, 32]], RUST); q.poly([[27, 38], [34, 38], [33, 48], [28, 48]], RUST[1]); q.line(28, 39, 29, 47, RUST[2], 2); q.line(16, 35, 30, 37, RUST[3]); });
  part(p, INK, (q) => { orb(q, 13, 22, 3, 6, SILVER, .1); orb(q, 37, 22, 2.6, 6, SILVER, -.2); }); part(p, FAIR[0], (q) => orb(q, 25, 21, 11.8, 13.4, FAIR, .36));
  p.rect(16, 17, 6, 2, SILVER[2]); p.rect(16, 17, 6, 1, SILVER[3]); p.rect(28, 17, 6, 2, SILVER[1]); p.rect(28, 17, 6, 1, SILVER[2]); eye(p, 17, 21, '#4a6c94', FAIR[1]); eye(p, 28, 21, '#4a6c94', FAIR[1]); p.line(15, 24, 15, 26, FAIR[1]); p.line(35, 24, 35, 26, FAIR[1]); orb(p, 25, 26, 3, 2.4, FAIR, .3); p.rect(23, 28, 4, 1, FAIR[1]); p.rect(15, 27, 3, 1, '#ec9a80'); p.rect(33, 27, 2, 1, '#d88870');
  p.rect(22, 32, 7, 1, MOUTH); part(p, INK, (q) => { orb(q, 19, 30, 6, 2.8, SILVER, .3); orb(q, 31, 30, 6, 2.8, SILVER, .05); q.line(12, 29, 14, 31, SILVER[3], 2); q.line(37, 29, 35, 31, SILVER[1], 2); }); p.line(16, 30, 22, 29, SILVER[1]); p.line(28, 29, 34, 30, SILVER[0]);
  part(p, INK, (q) => { q.poly([[10, 3], [40, 3], [37, 12], [13, 12]], NAVY[1]); q.poly([[10, 3], [20, 3], [21, 12], [13, 12]], NAVY[2]); orb(q, 25, 3.4, 17, 3.4, NAVY, .1); q.rect(12, 11, 27, 3, COAL[1]); q.rect(12, 11, 12, 1, NAVY[3]); q.poly([[18, 14], [42, 13], [40, 16], [19, 16]], COAL[1]); q.line(20, 14, 34, 14, COAL[3]); q.rect(23, 6, 5, 4, BRASS[2]); q.rect(23, 6, 3, 2, BRASS[3]); q.rect(24, 10, 3, 1, BRASS[1]); });
});
export const aldousFace = pic((p) => {
  part(p, INK, (q) => { cloth(q, [[38, 6, 43], [43, 1, 47], [47, 0, 47]], SOOT, 0); q.poly([[17, 38], [33, 38], [30, 48], [21, 48]], OAT[1]); q.line(18, 39, 22, 47, OAT[3], 2); q.poly([[10, 37], [18, 37], [20, 48], [12, 48]], SOOT[2]); q.line(17, 38, 19, 47, SOOT[3]); q.poly([[40, 37], [33, 37], [31, 48], [38, 48]], SOOT[1]); });
  part(p, INK, (q) => tufts(q, [[10, 21, 4.4, .15], [9, 26, 4.2, .1], [11, 31, 3.4, 0], [40, 21, 4, -.1], [41, 26, 3.8, -.2], [39, 31, 3, -.2]], WHITE));
  part(p, PALE[0], (q) => orb(q, 25, 22, 12.4, 14.4, PALE, .38)); for (const [x, y, a, b] of [[20, 8, 17, 4], [24, 7, 24, 3], [29, 8, 32, 5]]) p.line(x, y, a, b, WHITE[3]);
  p.line(17, 13, 32, 13, PALE[1]); p.line(19, 11, 30, 11, PALE[1]); p.line(16, 17, 21, 15, WHITE[3], 2); p.line(29, 15, 34, 17, WHITE[2], 2);
  for (const x of [15, 27]) { p.ellipse(x + 4, 22.5, 5.4, 5.2, BRASS[1]); p.ellipse(x + 4, 22.5, 4.2, 4, '#cfd8d0'); p.rect(x + 1, 20, 6, 1, PALE[1]); p.rect(x + 1, 21, 6, 3, EYE); p.rect(x + 3, 21, 3, 3, '#6a7ea4'); p.rect(x + 4, 22, 1, 2, INK); p.set(x + 3, 21, '#ffffff'); p.rect(x + 1, 25, 6, 1, PALE[1]); p.line(x, 19, x + 2, 18, BRASS[3]); } p.rect(24, 21, 3, 1, BRASS[2]);
  p.rect(24, 25, 2, 4, PALE[1]); orb(p, 25, 29, 2.6, 2, PALE, .2); p.line(17, 30, 18, 33, PALE[1]); p.line(33, 30, 32, 33, PALE[1]); p.rect(21, 34, 9, 1, '#7a4048'); p.set(20, 35, '#7a4048'); p.set(30, 33, '#7a4048'); p.rect(23, 36, 5, 1, PALE[1]); // not quite sure if he may smile
});
