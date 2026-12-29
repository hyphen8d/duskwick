// Colson's sword, shield and lantern as pictures, at each step of Odo's work (0 to 3): on the workshop's cards and on the buttons.
// How they look on Colson himself is in warden.js. Keep the two alike.
//   node tools/sheet.mjs art/gear.js gearSheet out.png 6
import { Px, sheet } from './kit.js';
const INK = '#1a1426', BRASS = ['#6b3b2a', '#a8642c', '#dc9c3c', '#ffe08a'];
const DRAW = {
  sword(p, n) {
    if (n > 2) { // a blade edged with flames. u runs along it from the guard, v across
      const L = 19.5, s = Math.SQRT1_2; for (let y = -1; y < 25; y++) for (let x = -1; x < 25; x++) { const u = (x - 7 + 16 - y) * s, v = (x - 7 - 16 + y) * s, a = Math.abs(v), w = (u < L - 6 ? 2.9 : (L - u) * .5) + (u < L - 2.5 ? Math.sin(u * 1.15 + (v > 0 ? 1.6 : 0)) * .95 : 0), up = v < 0; let c = null;
        if (u > 0 && u < L && a < w) c = w - a < 1.05 ? '#f0703a' : w - a < 1.9 ? '#ffb03a' : a < .6 && u < L * .65 ? '#ffd968' : '#fff6cf'; else if (u > -2 && u <= .5 && a < 6 || u > -.5 && u < 3.4 && a > 4.4 && a < 6.2 - u * .3) c = up ? BRASS[3] : '#d08a2c'; else if (u > -6.4 && u <= -2 && a < 1.3) c = Math.floor(u) % 2 ? '#6e4a34' : '#a8642c'; else if (Math.hypot(u + 7.4, v) < 1.9) c = Math.hypot(u + 7.4, v) < .9 ? '#ff7a4a' : up ? BRASS[3] : BRASS[2];
        if (Math.hypot(u + .8, v) < 1.3) c = '#ff5a3a'; if (c) p.set(x, y, c); }
      p.outline(INK); for (const [x, y] of [[9, 2], [21, 11], [17, 0]]) { p.set(x, y, '#ffffff', true); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + i, y + j, '#ffc85a', true); } return;
    }
    const [edge, mid, back] = [['#f4fbf6', '#c2d2da', '#7f8fa8'], ['#f4fbf6', '#c2d2da', '#7f8fa8'], ['#fff6cf', '#ffc85a', '#e8963a']][n];
    p.line(8, 14, 19, 3, mid, n ? 4 : 3); p.line(7, 13, 18, 2, edge); if (n) p.line(8, 13, 19, 2, edge); if (n === 1) { p.line(8, 14, 19, 3, '#ffb52e'); p.line(9, 14, 19, 4, '#ffe08a'); } /* a golden line down the blade */ p.line(9, 16, 20, 5, back); p.set(20, 3, edge); if (n) p.set(21, 2, edge);
    p.line(5, 11, 11, 17, BRASS[2], 2); p.set(5, 11, BRASS[3]); p.set(12, 18, BRASS[1]); p.line(3, 19, 6, 16, '#6e4a34', 2); p.rect(2, 19, 2, 2, n ? BRASS[3] : BRASS[2]);
    p.outline(INK); if (n) for (const [x, y] of n > 1 ? [[13, 2], [21, 9], [9, 6], [17, 14], [22, 0]] : [[13, 3], [20, 10]]) { p.set(x, y, '#ffe7a8', true); if (n > 1) { p.set(x - 1, y, '#e8963a', true); p.set(x + 1, y, '#e8963a', true); p.set(x, y - 1, '#e8963a', true); p.set(x, y + 1, '#e8963a', true); } }
  },
  shield(p, n) {
    if (n === 0) { // pointed, with a small lantern on it
      const at = (d, c) => p.poly([[1 + d, 1 + d], [11.5, d * .8 - .5], [22 - d, 1 + d], [22 - d, 11], [18 - d * .8, 18 - d * .5], [11.5, 24 - d * 1.4], [5 + d * .8, 18 - d * .5], [1 + d, 11]], c); at(0, BRASS[2]); at(2, '#1a4a56'); at(3, '#2f8078');
      p.rect(10, 5, 3, 1, BRASS[2]); p.rect(9, 6, 5, 1, BRASS[2]); p.rect(8, 7, 7, 2, BRASS[3]); p.rect(9, 9, 5, 6, '#ffb84a'); p.rect(10, 10, 3, 4, '#fff6cf'); p.rect(8, 15, 7, 2, BRASS[2]); p.outline(INK); return;
    }
    if (n > 2) { // one bold sun
      p.ellipse(11.5, 11.5, 10.5, 11, '#8b9a9c'); p.ellipse(11, 11, 10, 10.5, '#e6eeea'); p.ellipse(11.5, 11.5, 8.5, 9, '#24506a'); const at = (a, r, k = 1) => [11.5 + Math.cos(a) * r, 11.5 + Math.sin(a) * r * k];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.poly([at(a - .32, 4), at(a, 8.4, 1.02), at(a + .32, 4)], '#ffb43c'); } p.ellipse(11.5, 11.5, 4.4, 4.4, '#ffd968'); p.ellipse(11, 11, 2.4, 2.4, '#ffffff'); p.outline(INK); return;
    }
    for (let i = 0; i < 8; i++) p.rect(Math.round(11.5 + Math.cos(i * .785) * 9.8) - 1, Math.round(11.5 + Math.sin(i * .785) * 9.8) - 1, 3, 3, BRASS[i > 3 ? 3 : 2]);
    p.ellipse(11.5, 11.5, 9, 9.5, BRASS[1]); p.ellipse(11, 11, 8.5, 9, BRASS[3]);
    if (n === 1) { p.ellipse(11.5, 11.5, 7, 7.5, '#7c2f2c'); p.ellipse(11, 11, 6, 6.5, '#ae4c32'); for (let i = 0; i < 8; i++) p.line(11.5, 11.5, 11.5 + Math.cos(i * .785) * 6, 11.5 + Math.sin(i * .785) * 6.4, BRASS[2]); p.ellipse(11.5, 11.5, 3, 3, '#ffe08a'); p.ellipse(11, 11, 1.5, 1.5, '#fff6cf'); }
    if (n === 2) { p.ellipse(11.5, 11.5, 7, 7.5, '#8b9a9c'); p.ellipse(11, 11, 6.5, 7, '#c3d0cd'); p.ellipse(10, 9.5, 4.5, 5, '#e6eeea'); p.line(6, 15, 14, 6, '#ffffff', 2); p.line(10, 17, 17, 9, '#ffffff'); }
    p.outline(INK);
  },
  lantern(p, n) {
    if (n > 2) { // a bright star burns in it, and its rays reach outside
      p.line(8, 5, 9, 3, BRASS[2]); p.line(9, 3, 14, 3, BRASS[2]); p.line(14, 3, 15, 5, BRASS[1]); p.rect(6, 6, 12, 2, BRASS[3]); p.rect(7, 5, 10, 1, BRASS[2]); p.rect(7, 8, 10, 10, '#c8642c'); p.rect(6, 18, 12, 2, BRASS[2]); p.rect(6, 18, 5, 1, BRASS[3]); p.rect(5, 20, 14, 1, BRASS[1]); for (const x of [7, 16]) p.rect(x, 8, 1, 10, BRASS[1]);
      p.poly(Array.from({ length: 8 }, (_, i) => { const a = (i / 4 - .5) * Math.PI, r = i % 2 ? 2.5 : 5.6; return [11.5 + Math.cos(a) * r, 13 + Math.sin(a) * r]; }), '#ffd24a'); p.ellipse(11.5, 13, 1.8, 1.8, '#ffffff'); p.outline(INK); for (const [x, y, u, v] of [[2, 6, 0, 4], [1, 13, -1, 13], [2, 20, 0, 22], [21, 6, 23, 4], [22, 13, 24, 13], [21, 20, 23, 22]]) p.line(x, y, u, v, '#ffc85a', 2); return;
    }
    const y = n ? 0 : 1; if (n > 1) for (const s of [-1, 1]) { const x = s < 0 ? 0 : 23; for (let i = 0; i < 5; i++) p.line(x - s * i, 4 + i * 2, x - s * 5, 9 + i, i % 2 ? '#ffd27a' : '#fff3c4', 2); }
    p.line(8, y + 3, 9, y + 1, BRASS[2]); p.line(9, y + 1, 14, y + 1, BRASS[2]); p.line(14, y + 1, 15, y + 3, BRASS[1]);
    p.rect(6, y + 4, 12, 2, BRASS[n ? 3 : 2]); p.rect(7, y + 3, 10, 1, BRASS[2]); p.rect(7, y + 6, 10, n ? 12 : 10, ['#ffd27a', '#ff9a3c', '#ffe08a'][n]); const b = y + (n ? 18 : 16);
    if (n === 1) { p.poly([[11.5, y + 7], [15, y + 13], [14, b - 1], [9, b - 1], [8, y + 13]], '#ffd27a'); p.poly([[11.5, y + 11], [13, y + 14], [13, b - 1], [10, b - 1], [10, y + 14]], '#fff6cf'); } else { p.rect(9, y + 8, 6, b - y - 10, n ? '#fff6cf' : '#fff0c0'); if (n) p.rect(10, y + 7, 4, b - y - 8, '#ffffff'); }
    p.rect(6, b, 12, 2, BRASS[2]); p.rect(6, b, 5, 1, BRASS[3]); p.rect(5, b + 2, 14, 1, BRASS[1]); if (n) for (const x of [7, 16]) p.rect(x, y + 6, 1, 12, BRASS[1]);
    p.outline(INK);
  },
};
const made = {};
// drawn on 24 x 24, with room to spare all round, so that nothing loses its dark line at the edge
const PAD = 2, SIZE = 24 + PAD * 2;
class Roomy extends Px {
  constructor() { super(SIZE, SIZE); }
  has(x, y) { return super.has(x + PAD, y + PAD); }
  set(x, y, col, glow) { super.set(x + PAD, y + PAD, col, glow); }
  outline(col) { const add = [], on = (x, y) => this.has(x, y); for (let y = -PAD; y < SIZE - PAD; y++) for (let x = -PAD; x < SIZE - PAD; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) add.push([x, y]); for (const [x, y] of add) this.set(x, y, col); }
}
export const gear = (kind, n) => (made[kind + n] ||= (() => { const p = new Roomy(); DRAW[kind](p, Math.min(3, n)); return p; })());
export const gearSheet = import.meta.url.startsWith('file:') ? sheet({ w: SIZE, h: SIZE, foot: 0, dirs: ['f'], anims: Object.fromEntries(Object.keys(DRAW).map(k => [k, { n: 4, draw: (p, i) => p.blit(gear(k, i)) }])) }) : null; // only for tools/sheet.mjs
// a sunstone, beside the number in the workshop
export const SUN = ['..kkkkkkkk..', '.kbwwwwwwbk.', 'kbbwwwwwwbbk', 'kyyyyyyyyyyk', 'koobyyyybddk', '.koobyybddk.', '.koobyybddk.', '..koobbddk..', '..koobbddk..', '...kobbdk...', '....kbdk....', '.....kk.....'], GOLD = { k: INK, w: '#fff6cf', y: '#ffe08a', b: '#ffb52e', o: '#e8861f', d: '#c8601c' };
