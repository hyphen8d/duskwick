// The people of the harbour and their portraits, drawn like those in wood-folk.js: dov (doorman), bea (ferry hand), ilse (harbourmaster), nell (fisher).
import { orb, part, cloth } from './warden.js';
import { BOB, reach, eye, eyes, feet, nose, pair, pic, rear, sing, sleeve, tufts, DARK, FAIR, OLIVE } from './wood-folk.js';
const INK = '#1a1426', EYE = '#fff4e4', MOUTH = '#6a2030', G = 48;
const PLUM = ['#2c1838', '#4c2a54', '#70406e', '#a06a90'], GOLD = ['#8a4a20', '#cc8428', '#f4bc48', '#ffe696'], GINGER = ['#5c2420', '#8e3c28', '#c46432', '#e8985a'], OIL = ['#7a4a1c', '#b87a22', '#e4ae34', '#fcdc74'], NAVY = ['#141a34', '#22305a', '#34508a', '#6a8cbc'], WHITE = ['#7c7c9c', '#aeb0c4', '#dbdce2', '#fbf8ee'], GREY = ['#46465c', '#707088', '#a0a2b4', '#d8dae0'], COAL = ['#17121f', '#262030', '#3c3446', '#5e5468'], RED = ['#5c1c36', '#962c3c', '#cf4a3e', '#f0805a'], SEA = ['#17343c', '#24565c', '#3c8080', '#78b8a8'], WOOL = ['#8a6a5c', '#c4a07c', '#ead2a4', '#fff2cc'], BROWN = ['#24181e', '#40282a', '#643e36', '#8e6048'], ROSE = ['#6a2a44', '#a04858', '#cc7468', '#f0a88c'], WOOD = ['#36232c', '#5a3a34', '#85583e', '#b07c4e'];
const smile = (q, x, y, w = 4, c = MOUTH) => { q.rect(x, y, w, 1, c); q.set(x - 1, y - 1, c); q.set(x + w, y - 1, c); };

function dovAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 30 + d;
  feet(p, x, 3, COAL); part(p, INK, (q) => { for (const s of [-1, 1]) q.rect(x + s * 3 - 1, G - 9, 4, 6, COAL[s < 0 ? 2 : 1]); });
  part(p, INK, (q) => { cloth(q, [[G - 24 + d, x - 5, x + 6], [G - 20 + d, x - 7, x + 8], [G - 14 + d, x - 6, x + 7], [G - 7 + d, x - 8, x + 9]], PLUM); q.line(x + 1, G - 22 + d, x + 1, G - 8 + d, PLUM[0]); for (const k of [-20, -17, -14, -11]) { q.set(x - 1, G + k + d, GOLD[3]); q.set(x + 4, G + k + d, GOLD[2]); } q.rect(x - 8, G - 8 + d, 18, 1, GOLD[1]); q.rect(x - 8, G - 23 + d, 4, 2, GOLD[2]); q.rect(x + 5, G - 23 + d, 4, 2, GOLD[1]); }); // a doorman's coat with two rows of buttons
  sleeve(p, x + 8, G - 21 + d, x + 10, G - 13 + d, PLUM, WHITE, 3, 1);
  if (talk) reach(p, x - 7, G - 21 + d, i, PLUM, WHITE); else sleeve(p, x - 7, G - 21 + d, x - 9, G - 13 + d, PLUM, WHITE);
  part(p, INK, (q) => { orb(q, x, hy, 6, 5.8, GINGER, 0); orb(q, x + 1.2, hy + .6, 5.2, 5.4, FAIR, .36); q.rect(x - 5, hy - 1, 2, 4, GINGER[2]); eyes(q, x + 1, hy - 1, !talk && i === 2); q.rect(x + 3, hy + 1, 2, 1, FAIR[3]); q.rect(x - 1, hy + 3, 8, 2, GINGER[2]); q.rect(x - 1, hy + 3, 3, 1, GINGER[3]); q.set(x - 2, hy + 4, GINGER[2]); q.set(x + 7, hy + 4, GINGER[1]); if (talk && i % 2) q.rect(x + 1, hy + 5, 4, 2, MOUTH); });
  part(p, INK, (q) => { cloth(q, [[hy - 9, x - 5, x + 6], [hy - 4, x - 6, x + 7]], PLUM); q.rect(x - 6, hy - 5, 13, 1, GOLD[2]); q.rect(x - 2, hy - 4, 11, 1, COAL[1]); q.rect(x + 1, hy - 8, 2, 2, GOLD[3]); });
}
function beaAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 25 + d;
  feet(p, x, 4, SEA);
  part(p, INK, (q) => { cloth(q, [[G - 20 + d, x - 6, x + 7], [G - 15 + d, x - 8, x + 9], [G - 10, x - 7, x + 8], [G - 5, x - 9, x + 10]], OIL); q.line(x + 1, G - 18 + d, x + 1, G - 6, OIL[0]); for (const k of [-16, -12, -8]) q.rect(x - 1, G + k, 4, 1, WOOD[0]); q.rect(x - 9, G - 5, 20, 1, OIL[1]); q.rect(x + 4, G - 11, 4, 1, OIL[0]); q.rect(x - 6, G - 11, 4, 1, OIL[0]); q.rect(x - 7, G - 4, 6, 2, SEA[2]); q.rect(x + 3, G - 4, 6, 2, SEA[1]); }); // yellow oilskins
  sleeve(p, x + 9, G - 17 + d, x + 11, G - 11 + d, OIL, OLIVE, 4, 1);
  if (talk) reach(p, x - 8, G - 17 + d, i, OIL, OLIVE, { w: 4 }); else sleeve(p, x - 8, G - 17 + d, x - 10, G - 11 + d, OIL, OLIVE, 4);
  part(p, INK, (q) => { tufts(q, [[x - 6, hy + 2, 3, .1], [x + 7, hy + 2, 2.6, -.2], [x - 6, hy + 5, 2.4, 0]], BROWN); orb(q, x, hy, 6.4, 6, BROWN, 0); orb(q, x + 1.2, hy + 1, 5.4, 5.2, OLIVE, .36); eyes(q, x + 1, hy + 1, (!talk && i === 2)); q.set(x - 2, hy + 3, '#e08a68'); q.set(x + 7, hy + 3, '#d07a5c'); if (talk && i % 2) sing(q, x + 1, hy + 4, 4, 3); else smile(q, x + 1, hy + 5); });
  part(p, INK, (q) => { orb(q, x + .5, hy - 4, 7, 4, RED, .15); q.rect(x - 6, hy - 3, 13, 2, RED[2]); q.rect(x - 6, hy - 3, 5, 1, RED[3]); for (const k of [-4, 0, 4]) q.set(x + k, hy - 5, EYE); q.poly([[x - 7, hy - 3], [x - 11, hy - 5], [x - 10, hy]], RED[2]); }); // a spotted headscarf
}
function ilseAt(p, i, talk) {
  const x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 32 + d;
  part(p, INK, (q) => { for (const s of [-1, 1]) { q.rect(x + s * 3 - 1, G - 11, 4, 8, COAL[s < 0 ? 2 : 1]); q.rect(x + s * 3 - 2, G - 5, 5, 5, COAL[1]); q.rect(x + s * 3 - 2, G - 5, 2, 4, COAL[3]); } });
  part(p, INK, (q) => { tufts(q, [[x - 6, hy + 3, 2.6, .1], [x - 7, hy + 7, 2.6, 0], [x + 7, hy + 4, 2.2, -.2], [x - 7, hy + 11, 2.2, -.05]], GREY); });
  part(p, INK, (q) => { cloth(q, [[G - 26 + d, x - 6, x + 7], [G - 21 + d, x - 7, x + 8], [G - 15 + d, x - 6, x + 7], [G - 6 + d, x - 9, x + 10]], NAVY); q.poly([[x - 1, G - 26 + d], [x + 4, G - 26 + d], [x + 2, G - 19 + d]], WHITE[3]); q.line(x + 2, G - 18 + d, x + 2, G - 7 + d, NAVY[0]); for (const k of [-17, -14, -11]) { q.set(x, G + k + d, GOLD[3]); q.set(x + 5, G + k + d, GOLD[2]); } q.rect(x - 9, G - 7 + d, 20, 1, GOLD[2]); q.rect(x - 7, G - 25 + d, 4, 2, GOLD[2]); q.rect(x + 5, G - 25 + d, 4, 2, GOLD[1]); });
  if (talk) reach(p, x - 7, G - 23 + d, i, NAVY, DARK); else { sleeve(p, x - 7, G - 23 + d, x - 9, G - 15 + d, NAVY, DARK); } part(p, INK, (q) => { q.rect(x + 9, G - 14 + d, 9, 3, GOLD[2]); q.rect(x + 9, G - 14 + d, 9, 1, GOLD[3]); q.rect(x + 17, G - 15 + d, 2, 5, GOLD[1]); }); sleeve(p, x + 8, G - 23 + d, x + 10, G - 15 + d, NAVY, DARK, 3, 1); // a brass spyglass in the hand
  part(p, INK, (q) => { q.rect(x, hy + 5, 3, 2, DARK[1]); orb(q, x, hy - 1, 6, 5.6, GREY, .05); orb(q, x + 1.2, hy + .6, 5.2, 5.4, DARK, .4); q.rect(x - 5, hy - 1, 2, 4, GREY[2]); eyes(q, x + 1, hy, !talk && i === 2); q.rect(x, hy - 2, 2, 1, GREY[0]); q.rect(x + 4, hy - 2, 2, 1, GREY[0]); q.rect(x + 3, hy + 2, 2, 1, DARK[3]); if (talk && i % 2) sing(q, x + 1, hy + 3, 4, 3); else smile(q, x + 1, hy + 4, 4, '#4a1a24'); });
  part(p, INK, (q) => { orb(q, x + .5, hy - 6, 8, 3.4, WHITE, .2); q.rect(x - 6, hy - 5, 13, 2, NAVY[1]); q.rect(x - 6, hy - 5, 13, 1, NAVY[2]); q.rect(x - 1, hy - 3, 10, 1, COAL[0]); q.rect(x + 1, hy - 6, 3, 2, GOLD[3]); }); // the harbourmaster's cap
}
function nellAt(p, i, talk) {
  const x = 22, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 21 + d;
  part(p, INK, (q) => { q.line(x + 10, G - 5 + d, x + 20, G - 30 + d, WOOD[2]); q.line(x + 10, G - 5 + d, x + 12, G - 11 + d, WOOD[3], 2); }); for (let k = 0; k < 22; k += 1) p.set(x + 21, G - 30 + d + k, k % 2 ? '#dfe8ee' : '#a9b8c4'); // rod and line
  feet(p, x, 3, SEA);
  part(p, INK, (q) => { cloth(q, [[G - 16 + d, x - 6, x + 7], [G - 12 + d, x - 8, x + 9], [G - 6, x - 7, x + 8]], WOOL); for (const k of [-13, -10, -7]) q.rect(x - 7, G + k + (k > -8 ? 0 : d), 15, 1, k === -10 ? RED[2] : SEA[2]); cloth(q, [[G - 6, x - 6, x + 7], [G - 2, x - 7, x + 8]], SEA); }); // a striped jumper, far too big
  sleeve(p, x + 8, G - 14 + d, x + 11, G - 10 + d, WOOL, FAIR, 3, 1); if (talk) reach(p, x - 7, G - 13 + d, i, WOOL, FAIR, { w: 4, out: 7 }); else sleeve(p, x - 8, G - 14 + d, x - 9, G - 8 + d, WOOL, FAIR, 3);
  part(p, INK, (q) => { q.line(x - 6, hy + 2, x - 8, hy + 10, WHITE[2], 3); q.line(x - 7, hy + 2, x - 9, hy + 9, WHITE[3]); q.rect(x - 10, hy + 9, 3, 1, RED[2]); });
  part(p, INK, (q) => { orb(q, x, hy, 6.2, 6, WHITE, .05); orb(q, x + 1.4, hy + 1, 5.2, 5, FAIR, .36); eyes(q, x + 1, hy + 1, !talk && i === 2); q.set(x - 1, hy + 3, '#e8927a'); q.set(x + 6, hy + 3, '#d8806a'); q.rect(x + 3, hy + 2, 2, 1, FAIR[3]); if (talk && i % 2) sing(q, x + 1, hy + 4, 3, 3); else smile(q, x + 1, hy + 5, 3, '#8a3c44'); });
  part(p, INK, (q) => { orb(q, x, hy - 5, 7, 4.6, ROSE, .15); q.rect(x - 7, hy - 4, 14, 3, ROSE[2]); for (let k = -7; k < 7; k += 2) q.rect(x + k, hy - 4, 1, 3, ROSE[k < 0 ? 3 : 1]); orb(q, x - 1, hy - 10, 2.4, 2.2, WOOL, .2); }); // a knitted hat with a bobble
}
export const dov = pair(dovAt, 3, 6, rear({ hy: G - 30, boots: COAL, legs: COAL, coat: PLUM, rows: [[-24, -5, 6], [-20, -7, 8], [-14, -6, 7], [-7, -8, 9]], arm: { skin: WHITE, out: 1, long: 8 }, hair: GINGER, head: [6, 5.8], over: (q, x) => { q.rect(x - 8, G - 8, 18, 1, GOLD[1]); q.rect(x - 8, G - 23, 4, 2, GOLD[2]); q.rect(x + 5, G - 23, 4, 2, GOLD[1]); q.rect(x - 3, G - 15, 7, 1, PLUM[0]); q.set(x - 2, G - 14, GOLD[3]); q.set(x + 2, G - 14, GOLD[2]); },
    hat: (q, x, hy) => { cloth(q, [[hy - 9, x - 6, x + 6], [hy - 3, x - 7, x + 7]], PLUM); q.rect(x - 7, hy - 4, 15, 1, GOLD[2]); } })),
  bea = pair(beaAt, 4, 7, rear({ hy: G - 25, gap: 4, boots: SEA, coat: OIL, rows: [[-20, -6, 7], [-15, -8, 9], [-10, -7, 8], [-5, -9, 10]], arm: { skin: OLIVE, w: 4 }, hair: BROWN, head: [6.6, 6.2], over: (q, x, hy) => { q.rect(x - 7, G - 12, 16, 1, OIL[0]); tufts(q, [[x - 4, hy + 6, 3, .1], [x + 4, hy + 6, 2.8, -.2], [x, hy + 7, 3, 0]], BROWN); },
    hat: (q, x, hy) => { orb(q, x, hy - 3, 7, 5, RED, .15); q.rect(x - 6, hy, 13, 2, RED[2]); q.rect(x - 6, hy, 5, 1, RED[3]); for (const [a, b] of [[-4, -4], [0, -6], [4, -4], [-1, -2]]) q.set(x + a, hy + b, EYE); q.poly([[x, hy + 1], [x - 5, hy + 6], [x - 1, hy + 6]], RED[2]); q.poly([[x, hy + 1], [x + 5, hy + 6], [x + 1, hy + 6]], RED[1]); } })),
  ilse = pair(ilseAt, 3, 6, rear({ hy: G - 32, boots: COAL, legs: COAL, coat: NAVY, rows: [[-26, -6, 7], [-21, -7, 8], [-15, -6, 7], [-6, -9, 10]], arm: { skin: DARK, long: 9 }, hair: GREY, head: [6, 5.8], over: (q, x, hy) => { q.rect(x - 9, G - 7, 20, 1, GOLD[2]); q.rect(x - 7, G - 25, 4, 2, GOLD[2]); q.rect(x + 5, G - 25, 4, 2, GOLD[1]); q.rect(x - 6, G - 15, 14, 1, NAVY[0]); tufts(q, [[x - 4, hy + 5, 2.8, .1], [x + 4, hy + 5, 2.6, -.2], [x - 2, hy + 9, 3, .05], [x + 2, hy + 9, 2.8, -.15], [x, hy + 13, 2.2, 0]], GREY); },
    hat: (q, x, hy) => { orb(q, x, hy - 6, 8, 3.4, WHITE, .2); q.rect(x - 7, hy - 5, 14, 2, NAVY[1]); q.rect(x - 7, hy - 5, 14, 1, NAVY[2]); } })),
  nell = pair(nellAt, 3, 6, rear({ x: 22, hy: G - 21, boots: SEA, coat: WOOL, rows: [[-16, -6, 7], [-12, -8, 9], [-5, -7, 8]], arm: { skin: FAIR, w: 4, out: 1, long: 5 }, hair: WHITE, head: [6.2, 6], under: (q, x) => { q.line(x + 7, G - 10, x + 19, G - 30, WOOD[2]); q.line(x + 6, G - 9, x + 9, G - 14, WOOD[3], 2); }, over: (q, x, hy) => { for (const [k, c] of [[-13, SEA], [-10, RED], [-7, SEA]]) q.rect(x - 7, G + k, 15, 1, c[2]); cloth(q, [[G - 5, x - 6, x + 7], [G - 2, x - 7, x + 8]], SEA); },
    hat: (q, x, hy) => { q.line(x, hy + 4, x, hy + 13, WHITE[2], 3); q.line(x - 1, hy + 4, x - 1, hy + 12, WHITE[3]); q.rect(x - 1, hy + 13, 3, 1, RED[2]); orb(q, x, hy - 4, 7, 5, ROSE, .15); q.rect(x - 7, hy - 2, 14, 3, ROSE[2]); for (let k = -7; k < 7; k += 2) q.rect(x + k, hy - 2, 1, 3, ROSE[k < 0 ? 3 : 1]); orb(q, x, hy - 10, 2.4, 2.2, WOOL, .2); } }));

// ---- portraits, 48 x 48, head and shoulders
export const dovFace = pic((p) => {
  part(p, INK, (q) => { cloth(q, [[36, 10, 39], [41, 3, 45], [47, 1, 47]], PLUM, 0); q.rect(4, 39, 10, 3, GOLD[2]); q.rect(4, 39, 10, 1, GOLD[3]); q.rect(35, 39, 10, 3, GOLD[1]); q.line(25, 40, 25, 47, PLUM[0]); for (const y of [42, 46]) { q.rect(20, y, 2, 2, GOLD[3]); q.rect(29, y, 2, 2, GOLD[2]); } }); part(p, INK, (q) => { q.rect(20, 33, 10, 6, FAIR[1]); q.poly([[15, 35], [20, 34], [25, 40], [30, 34], [35, 35], [33, 41], [17, 41]], EYE); });
  part(p, INK, (q) => { orb(q, 24, 20, 13.5, 12, GINGER, 0); orb(q, 12, 24, 2.4, 3.4, FAIR, .1); }); part(p, FAIR[0], (q) => orb(q, 25, 22.5, 12, 13.4, FAIR, .4)); p.rect(13, 17, 3, 9, GINGER[2]); p.rect(13, 17, 1, 9, GINGER[3]); p.rect(35, 17, 2, 8, GINGER[1]);
  p.line(16, 18, 21, 17, GINGER[1], 2); p.line(28, 17, 33, 18, GINGER[1], 2); eye(p, 16, 21, '#5a7a9a', FAIR[1]); eye(p, 28, 21, '#5a7a9a', FAIR[1]); nose(p, 24, 21, FAIR, 5); p.rect(14, 28, 3, 1, '#f0a088'); p.rect(34, 28, 2, 1, '#e08a74');
  part(p, GINGER[0], (q) => { q.poly([[25, 28], [18, 28], [12, 32], [15, 33], [20, 32], [25, 31]], GINGER[2]); q.poly([[25, 28], [32, 28], [38, 32], [35, 33], [30, 32], [25, 31]], GINGER[1]); q.line(17, 29, 24, 29, GINGER[3]); }); p.rect(21, 34, 8, 1, MOUTH); // a grand moustache
  part(p, INK, (q) => { cloth(q, [[2, 12, 37], [11, 10, 39]], PLUM); q.rect(10, 10, 30, 3, GOLD[2]); q.rect(10, 10, 14, 1, GOLD[3]); q.rect(14, 13, 26, 2, COAL[1]); q.rect(14, 13, 12, 1, COAL[3]); q.ellipse(26, 6, 3, 3, GOLD[3]); q.rect(25, 5, 2, 3, GOLD[1]); });
});
export const beaFace = pic((p) => {
  part(p, INK, (q) => tufts(q, [[10, 24, 5, .1], [9, 31, 4.4, 0], [39, 24, 4.4, -.2], [40, 31, 4, -.25]], BROWN));
  part(p, INK, (q) => { q.rect(20, 33, 10, 6, OLIVE[1]); cloth(q, [[37, 10, 39], [42, 4, 45], [47, 2, 47]], OIL, 0); q.line(25, 40, 25, 47, OIL[0]); q.rect(22, 43, 7, 2, WOOD[0]); }); part(p, INK, (q) => { q.poly([[14, 35], [20, 37], [25, 43], [19, 46], [10, 40]], OIL[3]); q.poly([[36, 35], [30, 37], [25, 43], [31, 46], [40, 40]], OIL[1]); });
  part(p, OLIVE[0], (q) => orb(q, 25, 22.5, 12.4, 13, OLIVE, .38)); tufts(p, [[13, 17, 2.6, .2], [17, 14, 2.6, .2], [36, 17, 2.4, -.1]], BROWN);
  p.line(16, 18, 21, 17, BROWN[0], 1); p.line(28, 17, 33, 18, BROWN[0], 1); eye(p, 16, 20, '#6a4a2a', OLIVE[1]); eye(p, 28, 20, '#6a4a2a', OLIVE[1]); nose(p, 24, 21, OLIVE); p.rect(13, 27, 4, 2, '#e8967a'); p.rect(33, 27, 3, 2, '#d8806a');
  part(p, MOUTH, (q) => { q.poly([[19, 29], [32, 29], [29, 33], [22, 33]], MOUTH); q.rect(20, 29, 12, 2, EYE); });
  part(p, INK, (q) => { orb(q, 25, 9, 14, 7.5, RED, .2); q.poly([[10, 11], [40, 11], [38, 15], [25, 13], [12, 15]], RED[2]); q.line(11, 12, 24, 10, RED[3], 2); for (const [x, y] of [[16, 7], [23, 4], [30, 7], [36, 10], [20, 10], [28, 11]]) q.rect(x, y, 2, 2, EYE); q.poly([[11, 12], [2, 8], [4, 18]], RED[2]); q.poly([[10, 13], [3, 20], [9, 21]], RED[1]); });
});
export const ilseFace = pic((p) => {
  part(p, INK, (q) => tufts(q, [[11, 22, 4, .1], [9, 28, 4, .05], [8, 34, 4, 0], [8, 40, 3.6, -.05], [39, 23, 3.8, -.15], [41, 29, 3.6, -.2], [41, 35, 3.4, -.25]], GREY));
  part(p, INK, (q) => { q.rect(20, 32, 10, 8, DARK[1]); cloth(q, [[36, 11, 38], [41, 4, 44], [47, 2, 47]], NAVY, 0); q.rect(4, 39, 10, 3, GOLD[2]); q.rect(4, 39, 10, 1, GOLD[3]); q.rect(35, 39, 10, 3, GOLD[1]); q.poly([[18, 35], [32, 35], [25, 45]], WHITE[3]); q.line(31, 36, 26, 44, WHITE[1]); q.rect(18, 45, 2, 2, GOLD[3]); q.rect(30, 45, 2, 2, GOLD[2]); }); part(p, INK, (q) => { q.poly([[14, 34], [18, 36], [24, 47], [17, 45], [10, 38]], NAVY[3]); q.poly([[36, 34], [32, 36], [26, 47], [33, 45], [40, 38]], NAVY[1]); });
  part(p, DARK[0], (q) => orb(q, 25, 21.5, 11.8, 13.8, DARK, .5)); p.rect(13, 14, 3, 9, GREY[2]); p.rect(13, 14, 1, 9, GREY[3]); p.rect(35, 14, 2, 8, GREY[1]);
  p.line(16, 18, 21, 17, GREY[1], 2); p.line(28, 17, 33, 18, GREY[1], 2); eye(p, 17, 21, '#5a3a24', DARK[1]); eye(p, 28, 21, '#5a3a24', DARK[1]); nose(p, 24, 21, DARK, 5); p.line(15, 25, 14, 27, DARK[1]); p.line(35, 25, 36, 27, DARK[1]);
  p.rect(20, 31, 11, 1, '#4a1a24'); p.set(19, 30, '#4a1a24'); p.set(31, 30, '#4a1a24'); p.rect(21, 32, 9, 1, EYE); p.rect(22, 33, 7, 1, '#8a4038'); p.rect(23, 35, 5, 1, DARK[3]);
  part(p, INK, (q) => { orb(q, 25, 6, 17, 6.5, WHITE, .25); q.rect(11, 8, 28, 4, NAVY[1]); q.rect(11, 8, 12, 1, NAVY[3]); q.rect(11, 11, 28, 1, GOLD[2]); q.rect(15, 12, 24, 2, COAL[0]); q.rect(15, 12, 10, 1, COAL[3]); q.ellipse(26, 7, 3, 3, GOLD[2]); q.rect(25, 5, 2, 5, GOLD[3]); q.rect(23, 8, 6, 1, GOLD[3]); });
});
export const nellFace = pic((p) => {
  part(p, INK, (q) => { cloth(q, [[36, 9, 39], [41, 3, 45], [47, 1, 47]], WOOL, 0); for (const [y, c] of [[40, SEA[2]], [44, RED[2]]]) for (let x = 2; x < 47; x++) if (q.has(x, y)) { q.rect(x, y, 1, 2, c); } q.rect(16, 34, 18, 5, WOOL[2]); for (let x = 16; x < 34; x += 2) q.rect(x, 34, 1, 5, WOOL[x < 26 ? 3 : 1]); });
  part(p, INK, (q) => { orb(q, 24, 20, 13.4, 13, WHITE, .1); for (let k = 0; k < 5; k++) orb(q, 10 - (k > 2 ? 1 : 0), 25 + k * 4.2, 3.2, 3, WHITE, k % 2 ? .15 : -.15); q.rect(7, 45, 5, 2, RED[2]); });
  part(p, FAIR[0], (q) => orb(q, 25, 23, 11.8, 12.6, FAIR, .4)); p.poly([[13, 16], [20, 14], [15, 20], [13, 24]], WHITE[3]); p.poly([[32, 14], [37, 17], [37, 23], [35, 19]], WHITE[1]);
  p.line(16, 19, 21, 18, WHITE[1]); p.line(28, 18, 33, 19, WHITE[1]); eye(p, 16, 21, '#4a8088', FAIR[1]); eye(p, 28, 21, '#4a8088', FAIR[1]); for (const x of [16, 28]) { p.rect(x, 20, 5, 1, FAIR[1]); } nose(p, 24, 22, FAIR); p.rect(13, 27, 4, 2, '#f2967c'); p.rect(33, 27, 3, 2, '#e4846c');
  p.line(14, 24, 13, 26, FAIR[1]); p.line(35, 24, 36, 26, FAIR[1]); p.rect(21, 31, 9, 1, '#8a3c44'); p.set(20, 30, '#8a3c44'); p.set(30, 30, '#8a3c44'); p.rect(22, 32, 6, 1, EYE); p.rect(23, 33, 4, 1, '#8a3c44');
  part(p, INK, (q) => { orb(q, 25, 8, 14, 8.5, ROSE, .2); q.rect(10, 10, 30, 5, ROSE[2]); for (let x = 10; x < 40; x += 3) q.rect(x, 10, 1, 5, ROSE[x < 24 ? 3 : 0]); q.rect(10, 14, 30, 1, ROSE[1]); for (let x = 14; x < 37; x += 4) q.rect(x, 5, 2, 2, WOOL[3]); orb(q, 25, 0, 4.6, 3.6, WOOL, .2); });
});
