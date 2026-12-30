// The people of the town, facing the camera, and everyone's portrait for the dialogue box.
import { Px, sheet } from './kit.js'; import { CLOAKS, FELT, GILT, NAVY, PLUME, REED, TIN, orb, part, cloth } from './warden.js'; import { ARMS, BOB, WAVE, reach, rear, sleeve, strides } from './wood-folk.js';
const INK = '#1a1426';
const SKIN = ['#8a4a44', '#c07a58', '#e6a877', '#f8cf9e'], OLD = ['#86504c', '#bd8068', '#e0ae8c', '#f6d3b0'], DARK = ['#3f2230', '#6b3a34', '#96583e', '#bd7c50'];
const WHITE = ['#7c7c9c', '#aeb0c4', '#dbdce2', '#fbf8ee'], MUST = ['#5e3430', '#93582c', '#c98a30', '#f0bf52'], BRASS = ['#6b3b2a', '#a8642c', '#dc9c3c', '#ffe08a'], WOOD = ['#36232c', '#5a3a34', '#85583e', '#b07c4e'];
const RED = ['#5c1c36', '#962c3c', '#cf4a3e', '#f0805a'], BLUE = ['#2a2c50', '#40507c', '#5f7ea0', '#92b4c0'], PAPER = ['#a07c5c', '#d0b084', '#eedcae', '#fff6d8'], LEATH = ['#38222a', '#62392e', '#8f5638', '#b97c4c'], BEARD = ['#4a2028', '#7c3428', '#b25630', '#e0884a'], LINEN = ['#5c5470', '#8d869a', '#bdb6b4', '#e8e0cc'], CURL = ['#24182a', '#3c2630', '#5a3a38', '#85583e'], GLASS = ['#3a4660', '#56708a', '#7c9caa', '#b8d4d0'];
// step: where each foot is while walking: [left forward, left up, right forward, right up]
export const STEPS = [[2, 0, -2, 1], [0, 0, 0, 2], [-2, 1, 2, 0], [0, 2, 0, 0]];
const feet = (p, x, G, gap = 3, step = [0, 0, 0, 0]) => part(p, INK, (q) => { for (const s of [-1, 1]) { const a = x + s * gap - 2 + step[s < 0 ? 0 : 2], y = G - step[s < 0 ? 1 : 3]; q.rect(a, y - 3, 5, 3, WOOD[1]); q.rect(a, y - 3, 2, 1, WOOD[3]); q.rect(a, y - 1, 5, 1, WOOD[0]); } });
const face = (q, x, y, blink, mouth, wide = 4) => { // eyes looking a little right
  if (blink) { q.rect(x - 1, y + 1, 2, 1, INK); q.rect(x + wide - 1, y + 1, 2, 1, INK); } else { q.rect(x, y, 1, 2, INK); q.rect(x + wide, y, 1, 2, INK); q.set(x - 1, y, '#fff4e4'); q.set(x + wide - 1, y, '#fff4e4'); }
  if (mouth === 1) q.rect(x + 1, y + 4, 2, 1, '#7a3038'); if (mouth === 2) { q.rect(x + 1, y + 3, 3, 3, '#5a2030'); q.rect(x + 1, y + 3, 3, 1, '#fff4e4'); q.rect(x + 2, y + 5, 1, 1, '#c0545a'); }
};
const MOUTH = [1, 2, 1, 2];
function keeperAt(p, i, talk) {
  const G = 48, x = 22, d = (talk ? BOB : [0, 1, 1, 0])[i], hy = G - 22 + d, hx = x + 3;
  feet(p, x, G);
  part(p, INK, (q) => { q.line(35, G - 1, 35 + 1, 15, WOOD[2]); q.line(36, G - 1, 37, 15, WOOD[1]); q.line(37, 14, 32, 12, WOOD[2]); q.set(36, 13, WOOD[3]); }); // the staff
  part(p, INK, (q) => { const s = [0, 0, 1, 0][i]; q.set(31 + s, 13, BRASS[1]); q.rect(30 + s, 14, 3, 1, BRASS[2]); q.rect(29 + s, 15, 5, 4, GLASS[1]); q.rect(29 + s, 15, 2, 3, GLASS[3]); q.rect(31 + s, 17, 1, 2, '#2c3048'); q.rect(29 + s, 19, 5, 1, BRASS[1]); q.set(29 + s, 19, BRASS[3]); });
  part(p, INK, (q) => { cloth(q, [[G - 17 + d, x - 6, x + 7], [G - 13 + d, x - 8, x + 8], [G - 7, x - 8, x + 8], [G - 2, x - 9, x + 9]], MUST, 2); q.line(x + 3, G - 13 + d, x + 3, G - 3, MUST[0]); for (const k of [-11, -7]) q.set(x + 2, G + k, BRASS[3]); q.rect(x - 8, G - 8, 17, 1, WOOD[0]); q.rect(x - 9, G - 2, 19, 1, MUST[1]); });
  part(p, INK, (q) => { q.line(x + 7, G - 13 + d, x + 13, G - 12 + d, MUST[2], 3); orb(q, 36, G - 12 + d, 1.8, 1.8, OLD, 0.2); });
  if (talk) reach(p, x - 6, G - 13 + d, i, MUST, OLD); else part(p, INK, (q) => { q.line(x - 6, G - 13 + d, x - 4, G - 8 + d, MUST[3], 3); orb(q, x - 2, G - 7 + d, 1.8, 1.8, OLD, 0.2); });
  part(p, INK, (q) => cloth(q, [[G - 18 + d, x - 6, x + 8], [G - 15 + d, x - 7, x + 8], [G - 14 + d, x - 4, x + 6]], BLUE)); // shawl
  part(p, INK, (q) => orb(q, hx - 5, hy - 6, 3.4, 3.2, WHITE, 0.1)); // the bun
  part(p, INK, (q) => { orb(q, hx, hy, 6, 5.8, WHITE, 0.05); orb(q, hx + 1.5, hy + 1.2, 4.5, 4.4, OLD, 0.3); q.rect(hx - 3, hy - 4, 8, 2, WHITE[2]); q.rect(hx - 3, hy - 4, 4, 1, WHITE[3]); q.set(hx - 3, hy - 1, WHITE[1]); q.set(hx - 3, hy, WHITE[1]); q.set(hx + 6, hy + 1, OLD[1]); face(q, hx, hy, !talk && i === 2, talk ? MOUTH[i] : 1); q.rect(hx - 1, hy - 1, 2, 1, WHITE[2]); q.rect(hx + 3, hy - 1, 2, 1, WHITE[2]); q.set(hx + 2, hy + 2, OLD[1]); q.set(hx - 2, hy + 3, OLD[1]); });
}
// two brothers, one drawing: the smith, and the miller in flour white without a hammer. The miller wears a soft cap, and his beard is pale with flour
const SMITH = { LINEN, LEATH, BEARD, hammer: true }, MILLER = { LINEN: ['#4a3a5c', '#6a5a8c', '#8f86b8', '#bdb8dc'], LEATH: ['#8a7a68', '#c2b49c', '#e6dcc4', '#fff8e4'], BEARD: ['#6a5648', '#a08a70', '#cdba98', '#f0e4c8'], cap: true };
function smithAt(p, i, talk, { LINEN, LEATH, BEARD, hammer, cap } = SMITH, work = false) {
  const G = 48, x = 24, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 24 + d, t = talk ? WAVE[i] : 0;
  feet(p, x, G, 4);
  part(p, INK, (q) => { q.rect(x - 6, G - 8, 13, 5, WOOD[1]); q.rect(x - 6, G - 8, 4, 5, WOOD[2]); q.line(x, G - 6, x, G - 3, WOOD[0]); });
  part(p, INK, (q) => cloth(q, [[G - 20 + d, x - 8, x + 8], [G - 16 + d, x - 10, x + 10], [G - 9, x - 8, x + 8]], LINEN));
  part(p, INK, (q) => { cloth(q, [[G - 17 + d, x - 4, x + 5], [G - 13 + d, x - 5, x + 6], [G - 4, x - 7, x + 7]], LEATH); q.rect(x - 7, G - 10, 15, 1, WOOD[0]); q.rect(x, G - 10, 2, 1, BRASS[2]); q.rect(x + 2, G - 8, 4, 3, LEATH[1]); q.rect(x + 2, G - 8, 4, 1, LEATH[3]); });
  if (hammer && !work) part(p, INK, (q) => { q.line(x + 13, G - 13 + d, x + 13, G - 1, WOOD[2], 2); q.rect(x + 9, G - 4, 9, 4, '#5f6a88'); q.rect(x + 9, G - 4, 9, 1, '#c2d2da'); q.rect(x + 9, G - 1, 9, 1, '#3a3f5c'); }); // hammer, head down
  if (!work) part(p, INK, (q) => { q.line(x + 9, G - 17 + d, x + 13, G - 12 + d, LINEN[1], 4); q.line(x + 13, G - 11 + d, x + 13, G - 9 + d, SKIN[1], 3); q.rect(x + 12, G - 12 + d, 4, 1, LINEN[2]); orb(q, x + 13, G - 7 + d, 1.9, 1.9, SKIN, .15); });
  part(p, INK, (q) => { q.line(x - 10, G - 17 + d, x - 13, G - 12 + d, LINEN[2], 4); q.rect(x - 14, G - 12 + d, 2, 2, LINEN[3]); if (talk) { q.line(x - 13, G - 10 + d, x - 17, G - 11 + d + t, SKIN[2], 4); q.line(x - 13, G - 12 + d, x - 17, G - 13 + d + t, SKIN[3]); orb(q, x - 18, G - 13 + d + t, 2.4, 2.4, SKIN, .3); } else { q.line(x - 13, G - 10 + d, x - 13, G - 9 + d, SKIN[2], 3); orb(q, x - 13, G - 7 + d, 1.9, 1.9, SKIN, .3); } });
  part(p, INK, (q) => { orb(q, x + 1, hy, 5.6, 5.6, SKIN, 0.22); q.rect(x - 4, hy - 1, 2, 4, BEARD[1]); face(q, x + 1, hy - 2, !talk && i === 2, 0); q.rect(x, hy - 4, 2, 1, BEARD[1]); q.rect(x + 4, hy - 4, 2, 1, BEARD[1]); q.rect(x + 2, hy + 1, 2, 1, SKIN[1]); q.set(x + 2, hy + 1, SKIN[3]); });
  if (cap) part(p, INK, (q) => { q.ellipse(x + 1, hy - 7.5, 6.4, 2.8, LEATH[2]); q.ellipse(x - 1, hy - 8.5, 3, 1.4, LEATH[3]); q.rect(x - 5, hy - 5, 12, 1, LEATH[1]); });
  part(p, BEARD[0], (q) => { const o = talk ? i % 2 : 0; cloth(q, [[hy + 3, x - 4, x + 6], [hy + 6, x - 4, x + 6], [hy + 10 + o, x - 1, x + 3]], BEARD); q.rect(x, hy + 5, 4, 1, talk && o ? '#3a1024' : BEARD[0]); if (talk && o) { q.rect(x, hy + 5, 4, 3, '#3a1024'); q.rect(x + 1, hy + 7, 2, 1, '#c0545a'); } q.set(x - 1, hy + 7, BEARD[3]); });
  if (work) part(p, INK, (q) => { const up = i < 2, b = i === 1 ? 2 : 0, head = (a, c, w, h) => { q.rect(a, c, w, h, '#5f6a88'); q.rect(a, c, w, 1, '#c2d2da'); q.rect(a, c + h - 1, w, 1, '#3a3f5c'); }; // hammer over his head, then down on the anvil
    if (up) { q.line(x + 12, G - 26 - b, x + 9, G - 37 - b, WOOD[2], 2); head(x + 4, G - 40 - b, 10, 5); q.line(x + 8, G - 16, x + 12, G - 21, LINEN[1], 4); q.line(x + 12, G - 21, x + 12, G - 25 - b, SKIN[2], 4); } else { q.line(x + 8, G - 6, x - 2, G - 3, WOOD[2], 2); head(x - 7, G - 5, 6, 8); q.line(x + 9, G - 15, x + 11, G - 11, LINEN[1], 4); q.line(x + 11, G - 11, x + 8, G - 7, SKIN[2], 4); } });
}
const CLOAK = ['#1c2c34', '#2c4a4e', '#46706a', '#7a9c88'], GREY = ['#4a4658', '#77748a', '#a8a8b8', '#dcdce0'];
// the trainer: an old Warden in a worn travelling cloak
export function trainerAt(p, i, talk) {
  const G = 48, x = 23, d = (talk ? BOB : [0, 0, 1, 1])[i], hy = G - 25 + d, sway = [0, 1, 1, 0][i];
  feet(p, x, G, 4);
  part(p, INK, (q) => { q.rect(x - 5, G - 8, 11, 5, WOOD[1]); q.rect(x - 5, G - 8, 4, 5, WOOD[2]); q.line(x, G - 6, x, G - 3, WOOD[0]); });
  part(p, INK, (q) => { cloth(q, [[G - 20 + d, x - 7, x + 7], [G - 14 + d, x - 9, x + 8], [G - 6, x - 10 - sway, x + 8], [G - 3, x - 11 - sway, x + 7]], CLOAK, 3); q.rect(x - 9 - sway, G - 5, 3, 2, MUST[1]); q.set(x + 4, G - 2, CLOAK[1]); });
  if (talk) reach(p, x + 7, G - 17 + d, i, CLOAK, SKIN, { side: 1, w: 4 }); else sleeve(p, x + 8, G - 16 + d, x + 10, G - 10 + d, CLOAK, SKIN, 4, 1); sleeve(p, x - 9, G - 16 + d, x - 11, G - 10 + d, CLOAK, SKIN, 4);
  part(p, INK, (q) => { orb(q, x, hy, 6, 5.8, GREY, 0.05); orb(q, x + 1.4, hy + .8, 4.8, 4.8, SKIN, 0.3); q.rect(x - 4, hy - 4, 8, 2, GREY[2]); q.rect(x - 4, hy - 4, 4, 1, GREY[3]); face(q, x + 1, hy - 1, !talk && i === 2, 0); q.rect(x, hy - 3, 2, 1, GREY[3]); q.rect(x + 4, hy - 3, 2, 1, GREY[2]); });
  part(p, GREY[0], (q) => { const o = talk ? i % 2 : 0; cloth(q, [[hy + 3, x - 3, x + 6], [hy + 5, x - 2, x + 5], [hy + 7 + o, x + 1, x + 3]], GREY); if (o) q.rect(x + 1, hy + 4, 3, 2, '#3a1024'); });
  part(p, INK, (q) => { cloth(q, [[G - 20 + d, x - 7, x + 7], [G - 17 + d, x - 9, x + 9], [G - 15 + d, x - 6, x + 6]], CLOAK); q.rect(x + 1, G - 18 + d, 2, 2, BRASS[3]); });
}
// one drawing for two: Ada, a small miner with a long plait and a helmet, and Hattie in her straw hat
const ADA = { tall: 21, wide: 6, HAIR: ['#5a2418', '#9a4424', '#d0703a', '#f2a864'], SHIRT: ['#1f4a4a', '#2f7068', '#4f9c86', '#96cfae'], SKIN, plait: true };
const STRAW = ['#6a4a24', '#a87a34', '#d8ac54', '#f6dc92'], HATTIE = { tall: 21, wide: 7, HAIR: WHITE, SHIRT: ['#4a2a4e', '#74456e', '#a06a8e', '#d2a2b4'], SKIN: OLD, straw: true, shawl: MUST };
function minerAt(p, i, talk, { tall, wide: w, HAIR, SHIRT, SKIN, plait, straw, shawl }, walk = false, back = false) {
  const G = 48, x = 23, d = (walk ? [1, 0, 1, 0] : talk ? BOB : [0, 0, 1, 1])[i], hy = G - tall + d, sy = hy + 6, a = walk ? [2, 0, -2, 0][i] : 0;
  feet(p, x, G, 3, walk ? STEPS[i] : undefined);
  part(p, INK, (q) => { q.rect(x - w + 1, G - 9, w * 2 - 1, 6, BLUE[1]); q.rect(x - w + 1, G - 9, w - 2, 6, BLUE[2]); q.line(x, G - 7, x, G - 3, BLUE[0]); });
  const braid = () => part(p, INK, (q) => { for (let k = 0; k < 4; k++) q.rect((back ? x - 1 : x - 7) - (k > 2 ? 1 : 0), hy + (back ? 4 : 2) + k * 3, 3, 2, HAIR[k % 2 ? 2 : 1]); }); if (plait && !back) braid();
  part(p, INK, (q) => { cloth(q, [[sy, x - w, x + w], [sy + 4, x - w - 1, x + w + 1], [G - 8, x - w, x + w]], SHIRT); for (const k of [-3, 4]) q.line(x + k, sy, x + k, G - 9, LEATH[k < 0 ? 3 : 1]); q.rect(x - w, G - 9, w * 2 + 1, 1, WOOD[0]); });
  if (!ARMS.off) part(p, INK, (q) => { q.line(x + w, sy + 2, x + w + 3 - a, sy + 7, SHIRT[1], 3); orb(q, x + w + 3 - a, sy + 10, 1.8, 1.8, SKIN, .2); }); if (talk) reach(p, x - w, sy + 2, i, SHIRT, SKIN, { out: 7 }); else if (!ARMS.off) part(p, INK, (q) => { q.line(x - w, sy + 2, x - w - 3 - a, sy + 6, SHIRT[2], 3); orb(q, x - w - 2 - a, sy + 9, 1.8, 1.8, SKIN, .2); });
  part(p, INK, (q) => { orb(q, x, hy, 5.8, 5.6, HAIR, .05); if (back) return; orb(q, x + 1.3, hy + 1, 4.7, 4.5, SKIN, .32); q.rect(x - 4, hy - 1, 2, 4, HAIR[1]); face(q, x, hy, !talk && i === 2, talk ? MOUTH[i] : 1); });
  if (shawl) part(p, INK, (q) => { cloth(q, [[sy, x - w, x + w], [sy + 3, x - w - 1, x + w + 1], [sy + 5, x - 3, x + 4]], shawl); });
  if (straw) part(p, INK, (q) => { orb(q, x + .5, hy - 5, 5, 3.6, STRAW, .15); q.rect(x - 4, hy - 4, 10, 1, RED[1]); q.rect(x - 10, hy - 3, 22, 2, STRAW[2]); q.rect(x - 9, hy - 3, 10, 1, STRAW[3]); q.rect(x - 8, hy - 1, 18, 1, STRAW[0]); }); else part(p, INK, (q) => { orb(q, x + .5, hy - 5, 6.4, 3.4, BRASS, .1); q.rect(x - 7, hy - 4, 16, 1, BRASS[1]); q.rect(x - 6, hy - 4, 6, 1, BRASS[3]); if (!back) q.rect(x + 3, hy - 7, 3, 3, '#ffe7a8', true); }); if (plait && back) braid();
}
const pair = (at, idle, talk) => ({ idle: { n: 4, fps: idle, draw(p, i) { at(p, i, false); } }, talk: { n: 4, fps: talk, draw(p, i) { at(p, i, true); } } });
// those who find their own way home can also walk, towards the camera and away from it
export const walker = (at, idle, talk) => ({ ...pair((p, i, t) => at(p, i, t), idle, talk), walk: { n: 4, fps: 7, draw(p, i, dir) { at(p, i, false, true, dir === 'b'); } } });
const base = { w: 48, h: 56, foot: 8, dirs: ['f', 'b'] }, G = 48;
const keeperBack = rear({ x: 22, hy: G - 22, coat: MUST, fold: 2, rows: [[-17, -6, 7], [-13, -8, 8], [-7, -8, 8], [-2, -9, 9]], arm: { skin: OLD, at: 6, out: 4, long: 5 }, hair: WHITE, head: [6, 5.8], under: (q) => { q.line(35, G - 1, 36, 15, WOOD[2]); q.line(36, G - 1, 37, 15, WOOD[1]); q.line(37, 14, 32, 12, WOOD[2]); q.rect(30, 14, 3, 1, BRASS[2]); q.rect(29, 15, 5, 4, GLASS[1]); q.rect(29, 15, 2, 3, GLASS[3]); q.rect(29, 19, 5, 1, BRASS[1]); },
  over: (q, x) => { q.rect(x - 8, G - 8, 17, 1, WOOD[0]); cloth(q, [[G - 18, x - 7, x + 7], [G - 14, x - 7, x + 7], [G - 9, x - 1, x + 1]], BLUE); }, hat: (q, x, hy) => orb(q, x, hy - 5, 3.6, 3.4, WHITE, .15) });
const smithBack = ({ LINEN, LEATH, BEARD, cap }) => rear({ x: 24, hy: G - 24, gap: 4, legs: WOOD, coat: LINEN, rows: [[-20, -8, 8], [-16, -10, 10], [-7, -8, 8]], arm: { skin: SKIN, w: 4, out: 3, long: 7 }, hair: BEARD, head: [5.8, 5.8], over: (q, x) => { q.line(x - 5, G - 19, x + 1, G - 11, LEATH[2], 2); q.line(x + 5, G - 19, x, G - 11, LEATH[1], 2); q.rect(x - 8, G - 10, 17, 2, LEATH[1]); q.rect(x - 1, G - 10, 3, 4, LEATH[3]); },
  hat: (q, x, hy) => { if (!cap) { orb(q, x, hy - 1.6, 4.8, 4, SKIN, .3); return; } q.ellipse(x, hy - 5.5, 6.8, 3.4, LEATH[2]); q.ellipse(x - 2, hy - 6.5, 3, 1.4, LEATH[3]); q.rect(x - 6, hy - 3, 13, 1, LEATH[1]); } });
export const trainerBack = rear({ hy: G - 25, gap: 4, legs: WOOD, coat: CLOAK, fold: 3, rows: [[-20, -7, 7], [-14, -9, 9], [-6, -10, 10], [-3, -11, 10]], arm: { skin: SKIN, w: 4, at: 9, out: 3, long: 8, ramp: CLOAK }, hair: GREY, head: [6, 5.8], over: (q, x) => { cloth(q, [[G - 20, x - 7, x + 7], [G - 16, x - 9, x + 9], [G - 3, x - 11, x + 10]], CLOAK, 3); cloth(q, [[G - 21, x - 6, x + 6], [G - 17, x - 7, x + 7], [G - 13, x - 1, x + 1]], CLOAK); q.rect(x - 9, G - 5, 3, 2, MUST[1]); } });
export const keeper = sheet({ ...base, anims: { ...pair(keeperAt, 4, 5), walk: strides(keeperAt, keeperBack) } });
export const smith = sheet({ ...base, anims: { ...pair(smithAt, 4, 6), work: { n: 4, fps: 6, loop: false, draw(p, i) { smithAt(p, i, false, SMITH, true); } }, walk: strides((p, i, t) => smithAt(p, i, t, { ...SMITH, hammer: false }), smithBack(SMITH)) } });
export const trainer = sheet({ ...base, anims: { ...pair(trainerAt, 3, 5), walk: strides(trainerAt, trainerBack) } });
export const brother = sheet({ ...base, anims: { ...pair((p, i, t) => smithAt(p, i, t, MILLER), 3, 6), walk: strides((p, i, t) => smithAt(p, i, t, MILLER), smithBack(MILLER)) } });
const miner = (who) => (p, i, t, ...o) => minerAt(p, i, t, who, ...o), both = { ...base, dirs: ['f', 'b'] };
export const hattieAt = miner(HATTIE);
export const hattie = sheet({ ...both, anims: walker(miner(HATTIE), 3, 6) });
export const ada = sheet({ ...both, anims: walker(miner(ADA), 4, 6) });

// ---- portraits, 48 x 48, head and shoulders
const pic = (draw) => { const p = new Px(48, 48); draw(p); return p; };
function eye(q, x, y, iris, lid, w = 5) { q.rect(x, y, w, 4, '#fff4e4'); q.rect(x, y - 1, w, 1, INK); q.set(x + w, y, INK); q.rect(x + 2, y, 3, 4, iris); q.rect(x + 3, y + 1, 1, 2, INK); q.set(x + 2, y, '#ffffff'); q.rect(x, y + 4, w, 1, lid); }
const nose = (q, x, y, s) => { q.line(x, y, x + 1, y + 4, s[1]); q.rect(x - 1, y + 4, 4, 2, s[2]); q.rect(x - 1, y + 4, 2, 1, s[3]); q.rect(x - 1, y + 6, 4, 1, s[1]); };
const lock = (q, pts, ramp, k) => { q.poly(pts, ramp[k]); q.line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], ramp[Math.min(3, k + 1)]); };
const smithFace = ({ LINEN, LEATH, BEARD, cap } = SMITH) => pic((p) => {
    part(p, INK, (q) => { cloth(q, [[32, 7, 40], [37, 1, 46], [47, 0, 47]], LINEN, 3); });
    part(p, INK, (q) => { cloth(q, [[36, 14, 34], [47, 11, 37]], LEATH); q.line(13, 34, 15, 47, LEATH[3], 2); q.line(35, 34, 34, 47, LEATH[1], 2); });
    part(p, INK, (q) => { orb(q, 11, 20, 3, 4, SKIN); orb(q, 24, 17, 13.5, 14.5, SKIN, 0.15); });
    p.line(17, 6, 22, 4, '#fff0cc'); p.rect(12, 14, 2, 10, BEARD[1]); p.rect(35, 14, 2, 10, BEARD[0]);
    p.line(15, 14, 21, 15, BEARD[1], 2); p.line(27, 15, 33, 14, BEARD[1], 2); p.line(15, 13, 20, 14, BEARD[3]); eye(p, 16, 18, '#4e6a48', SKIN[1]); eye(p, 27, 18, '#4e6a48', SKIN[1]);
    part(p, BEARD[0], (q) => { q.poly([[11, 23], [18, 26], [31, 26], [38, 22], [37, 35], [31, 43], [24, 47], [17, 43], [12, 35]], BEARD[1]); q.poly([[12, 25], [18, 27], [28, 27], [27, 36], [22, 45], [15, 38]], BEARD[2]); for (const [a, b, c, d, k] of [[14, 28, 17, 39, 3], [19, 32, 21, 42, 3], [25, 34, 25, 44, 0], [30, 31, 29, 41, 0], [35, 27, 33, 37, 0], [17, 30, 19, 37, 1], [22, 33, 23, 40, 1]]) q.line(a, b, c, d, BEARD[k]); });
    nose(p, 24, 19, SKIN); p.rect(22, 23, 6, 2, SKIN[2]); p.rect(22, 23, 2, 1, SKIN[3]); p.rect(23, 25, 5, 1, SKIN[1]);
    p.line(24, 27, 15, 30, BEARD[3], 2); p.line(26, 27, 34, 30, BEARD[2], 2); p.line(22, 31, 28, 31, '#4a1a2a'); p.line(29, 10, 32, 13, SKIN[1]); p.rect(15, 24, 2, 1, '#e8906e');
    if (cap) part(p, INK, (q) => { q.ellipse(24, 5.5, 14.5, 6, LEATH[2]); q.ellipse(19, 3.5, 7, 2.6, LEATH[3]); q.rect(10, 10, 29, 2, LEATH[1]); });
  });
const minerFace = ({ HAIR, SHIRT, SKIN, plait, straw, shawl }) => pic((p) => {
  part(p, INK, (q) => { cloth(q, [[35, 11, 36], [40, 5, 42], [47, 3, 44]], SHIRT, 2); q.line(14, 37, 15, 47, LEATH[3], 3); q.line(33, 37, 32, 47, LEATH[1], 3); }); if (plait) part(p, INK, (q) => { for (let k = 0; k < 6; k++) orb(q, 9 - (k > 3 ? 1 : 0), 22 + k * 4.4, 3.4, 3, HAIR, k % 2 ? .1 : -.15); });
  part(p, INK, (q) => orb(q, 23, 20, 14.5, 14, HAIR, .05)); part(p, SKIN[0], (q) => orb(q, 25, 22, 11.5, 12.5, SKIN, .35)); lock(p, [[11, 16], [22, 13], [17, 18], [14, 27], [11, 26]], HAIR, 2); lock(p, [[32, 13], [38, 17], [38, 26], [35, 19]], HAIR, 1);
  p.line(16, 19, 21, 18, HAIR[1]); p.line(28, 18, 33, 19, HAIR[1]); eye(p, 17, 21, plait ? '#4e7a48' : '#5a3a28', SKIN[1]); eye(p, 28, 21, plait ? '#4e7a48' : '#5a3a28', SKIN[1]); { p.rect(24, 27, 3, 1, SKIN[1]); p.set(24, 26, SKIN[3]); for (const [x, y] of [[17, 27], [19, 28], [31, 27], [33, 28]]) p.set(x, y, SKIN[1]); }
  p.line(21, 31, 29, 31, '#6a2834'); p.set(20, 30, '#6a2834'); p.set(30, 30, '#6a2834'); p.rect(22, 32, 6, 1, '#fff4e4'); p.line(23, 33, 27, 33, SKIN[1]);
  if (shawl) { for (const [a, b, c, d] of [[15, 27, 19, 28], [31, 28, 34, 27], [18, 29, 18, 32]]) p.line(a, b, c, d, SKIN[1]); part(p, INK, (q) => { cloth(q, [[36, 8, 39], [42, 4, 43], [46, 12, 34]], shawl, 2); q.line(9, 38, 23, 44, shawl[3]); }); }
  if (straw) { part(p, INK, (q) => { orb(q, 24, 9, 12, 8, STRAW, .15); q.rect(12, 11, 25, 3, RED[1]); q.rect(12, 11, 12, 1, RED[2]); q.poly([[1, 16], [10, 12], [38, 12], [47, 16], [38, 18], [10, 18]], STRAW[2]); q.line(3, 15, 22, 13, STRAW[3], 2); q.line(10, 18, 38, 18, STRAW[0]); }); return; }
  part(p, INK, (q) => { orb(q, 24, 10, 16, 8, BRASS, .1); q.rect(6, 13, 37, 3, BRASS[2]); q.rect(6, 13, 18, 1, BRASS[3]); q.rect(6, 15, 37, 1, BRASS[1]); q.rect(23, 2, 2, 10, BRASS[1]); }); part(p, INK, (q) => { orb(q, 27, 9, 4.4, 4.4, BRASS, .1); q.ellipse(27.5, 9, 2.8, 2.8, '#ffe7a8', true); q.rect(26, 7, 2, 2, '#fff6dc', true); });
});
// his hats from close by: each is the one in warden.js, drawn larger
const HATS = {
  brim(p) { part(p, INK, (q) => { q.line(14, 9, 5, 3, PLUME[1], 4); q.line(13, 7, 3, 1, PLUME[2], 3); q.line(12, 6, 3, 0, PLUME[3]); }); part(p, INK, (q) => { q.ellipse(24, 12, 21, 4, FELT[1]); q.ellipse(22, 11.4, 18, 2.6, FELT[2]); q.line(5, 11, 16, 9, FELT[3]); }); part(p, INK, (q) => { cloth(q, [[1, 17, 32], [4, 13, 35], [11, 12, 37]], FELT); q.rect(12, 9, 26, 2, GILT[2]); q.rect(12, 9, 10, 1, GILT[3]); }); },
  miner(p) { part(p, INK, (q) => { orb(q, 24, 11, 16, 10, TIN, .1); q.rect(6, 14, 38, 10, null); q.rect(6, 12, 37, 3, TIN[1]); q.rect(6, 12, 18, 1, TIN[3]); q.rect(6, 14, 37, 1, TIN[0]); q.line(23, 2, 23, 10, TIN[3], 2); }); part(p, INK, (q) => { orb(q, 27, 8, 4.6, 4.6, GILT, .1); q.ellipse(27.5, 8, 2.8, 2.8, '#fff6cf', true); }); },
  fisher(p) { part(p, INK, (q) => { cloth(q, [[1, 16, 32], [4, 12, 36], [10, 11, 38], [15, 3, 45]], REED); q.rect(11, 8, 27, 2, REED[0]); q.rect(30, 4, 4, 4, PLUME[2]); q.rect(30, 4, 2, 2, PLUME[3]); q.line(34, 4, 37, 1, PLUME[3]); q.line(31, 8, 31, 10, TIN[2]); }); },
  captain(p) { part(p, INK, (q) => { cloth(q, [[0, 9, 38], [4, 5, 42], [8, 11, 38]], NAVY); q.rect(10, 7, 29, 5, '#f2ece0'); q.rect(31, 7, 8, 5, '#c9c0b4'); }); part(p, INK, (q) => { q.poly([[14, 12], [40, 12], [44, 15], [18, 15]], NAVY[0]); q.line(16, 12, 36, 12, NAVY[2]); }); p.rect(26, 2, 2, 8, GILT[2]); p.rect(24, 4, 6, 1, GILT[2]); p.line(22, 7, 25, 10, GILT[2]); p.line(31, 7, 28, 10, GILT[1]); p.rect(26, 1, 2, 1, GILT[3]); },
  crown(p) { part(p, INK, (q) => { for (const [x, k] of [[10, 3], [18, 3], [26, 2], [33, 1]]) q.poly([[x, 7], [x + 6, 7], [x + 3, 0]], GILT[k]); q.rect(9, 6, 31, 7, GILT[2]); q.rect(9, 6, 11, 7, GILT[3]); q.rect(32, 6, 8, 7, GILT[1]); q.rect(9, 12, 31, 1, GILT[1]); q.rect(24, 8, 4, 3, PLUME[2]); q.set(24, 8, PLUME[3]); }); },
};
export const portraits = {
  hattie: minerFace(HATTIE), ada: minerFace(ADA),
  keeper: pic((p) => {
    part(p, INK, (q) => { cloth(q, [[34, 9, 38], [40, 4, 43], [47, 2, 45]], MUST, 3); q.line(27, 40, 28, 47, MUST[0]); q.rect(25, 43, 2, 2, BRASS[3]); });
    part(p, INK, (q) => { cloth(q, [[33, 12, 36], [38, 8, 40], [41, 14, 35]], BLUE, 2); q.line(12, 37, 24, 41, BLUE[3]); q.line(36, 37, 26, 41, BLUE[0]); });
    part(p, INK, (q) => { orb(q, 14, 7, 7.5, 6.5, WHITE); q.line(9, 6, 17, 3, WHITE[1]); q.line(10, 10, 19, 8, WHITE[1]); });
    part(p, INK, (q) => orb(q, 23, 20, 15, 15, WHITE, 0.05));
    part(p, OLD[0], (q) => { orb(q, 25, 23, 11.5, 13, OLD, 0.3); });
    lock(p, [[11, 14], [26, 7], [37, 13], [30, 13], [22, 14], [14, 22]], WHITE, 2); lock(p, [[24, 7], [36, 11], [38, 21], [35, 16], [28, 12]], WHITE, 1); p.line(14, 15, 25, 9, WHITE[3]); p.line(16, 17, 26, 11, WHITE[1]); p.rect(12, 21, 2, 9, WHITE[1]); p.rect(11, 20, 1, 8, WHITE[3]);
    p.line(16, 17, 21, 16, WHITE[3], 2); p.line(27, 16, 33, 18, WHITE[2], 2); eye(p, 17, 21, '#5f8a94', OLD[1]); eye(p, 27, 21, '#5f8a94', OLD[1]); nose(p, 24, 23, OLD);
    p.line(16, 27, 20, 28, OLD[1]); p.line(28, 28, 32, 27, OLD[1]); p.line(18, 29, 19, 33, OLD[1]); p.line(32, 29, 31, 33, OLD[1]); p.line(22, 33, 28, 33, '#8a3c44'); p.set(21, 32, '#8a3c44'); p.set(29, 32, '#8a3c44'); p.rect(23, 34, 4, 1, OLD[1]); p.rect(15, 29, 2, 2, '#e29a80'); p.rect(33, 28, 2, 2, '#c97f6c');
  }),
  smith: smithFace(), brother: smithFace(MILLER),
  trainer: pic((p) => {
    part(p, INK, (q) => orb(q, 24, 16, 14, 13, GREY, 0.05)); part(p, SKIN[0], (q) => orb(q, 25, 20, 11.5, 13.5, SKIN, 0.28));
    lock(p, [[12, 18], [15, 7], [26, 4], [36, 9], [38, 18], [32, 11], [22, 11], [16, 15]], GREY, 2); p.line(16, 9, 25, 6, GREY[3], 2); p.rect(12, 16, 2, 10, GREY[1]); p.rect(36, 16, 2, 9, GREY[0]);
    p.line(16, 17, 21, 16, GREY[3], 2); p.line(28, 16, 33, 17, GREY[2], 2); eye(p, 17, 20, '#5a7a62', SKIN[1]); eye(p, 28, 20, '#5a7a62', SKIN[1]); nose(p, 24, 21, SKIN); p.line(33, 14, 35, 22, '#e8a88a');
    part(p, GREY[0], (q) => { q.poly([[14, 26], [20, 29], [30, 29], [36, 25], [34, 34], [28, 40], [22, 39], [16, 33]], GREY[1]); q.poly([[15, 28], [20, 30], [27, 30], [26, 37], [21, 37], [17, 32]], GREY[2]); q.line(18, 31, 21, 36, GREY[3]); q.line(23, 32, 24, 38, GREY[3]); q.line(31, 30, 29, 37, GREY[0]); }); p.line(22, 31, 28, 31, '#4a1a2a'); p.line(24, 28, 17, 30, GREY[3], 2); p.line(26, 28, 33, 29, GREY[2], 2);
    part(p, INK, (q) => { cloth(q, [[36, 9, 39], [41, 3, 45], [47, 1, 47]], CLOAK, 2); q.line(8, 40, 20, 45, CLOAK[3]); q.line(40, 40, 28, 46, CLOAK[0]); q.rect(6, 43, 5, 4, MUST[1]); q.line(6, 43, 10, 46, MUST[3]); }); part(p, INK, (q) => orb(q, 24, 43, 3, 3, BRASS, 0.2));
  }),
  get warden() { return wardenFace(); },
};
// Colson, in the cloak and the hat he wears by now (keys as in warden.js)
export const wardenFace = (dye = '', hat = '') => pic((p) => {
    const C = CLOAKS[dye] || CLOAKS[''], P = ['#3a3f5c', '#5f6a88', '#93a3b8', '#d3dfe2'], H = ['#2e1a28', '#4d2a2e', '#7a4334', '#a8653c'];
    part(p, INK, (q) => { cloth(q, [[34, 10, 37], [38, 4, 43], [47, 2, 45]], P); q.line(8, 41, 20, 44, P[3]); q.line(5, 45, 14, 47, BRASS[2]); q.line(42, 43, 34, 47, BRASS[1]); });
    part(p, INK, (q) => { cloth(q, [[31, 11, 36], [36, 6, 41], [41, 9, 38], [44, 18, 30]], C, 2); q.line(8, 36, 22, 43, C[3]); q.line(39, 36, 27, 43, C[0]); }); part(p, INK, (q) => { orb(q, 24.5, 43, 3, 3, BRASS, 0.2); q.rect(24, 42, 2, 2, '#ffd27a', true); });
    part(p, INK, (q) => { orb(q, 23, 18, 15, 15, H); if (!hat) { q.line(28, 4, 33, 1, H[2], 3); q.line(33, 7, 38, 6, H[1], 3); } q.line(10, 13, 7, 12, H[3], 2); });
    part(p, SKIN[0], (q) => orb(q, 25, 21.5, 11.5, 12.5, SKIN, 0.32));
    lock(p, [[11, 20], [17, 7], [30, 6], [24, 12], [16, 17], [14, 25]], H, 2); lock(p, [[21, 13], [29, 6], [36, 11], [38, 21], [34, 15], [28, 14], [26, 17]], H, 2); p.line(15, 14, 22, 8, H[3], 2); p.line(27, 9, 33, 12, H[3]); p.rect(11, 19, 3, 9, H[1]); p.rect(37, 17, 1, 8, H[0]);
    p.line(16, 17, 21, 17, H[0]); p.line(28, 17, 33, 16, H[0]); eye(p, 17, 20, '#2f8a80', SKIN[1]); eye(p, 28, 20, '#2f8a80', SKIN[1]); p.rect(25, 26, 2, 1, SKIN[1]); p.set(25, 25, SKIN[3]); p.line(23, 30, 29, 30, '#8a3c44'); p.set(30, 29, '#8a3c44'); p.rect(24, 31, 4, 1, SKIN[1]); p.rect(16, 26, 2, 1, '#e8906e'); p.rect(33, 25, 2, 1, '#d9805f'); p.line(32, 23, 34, 27, '#c98a72'); HATS[hat]?.(p);
});
