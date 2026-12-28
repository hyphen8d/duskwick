// Colson's sword, shield and lantern as pictures, at each step of Odo's work (0 to 3): on the workshop's cards and on the buttons.
// How they look on Colson himself is in warden.js. Keep the two alike.
//   node tools/sheet.mjs art/gear.js gearSheet out.png 6
import { Px, sheet } from './kit.js';
const INK = '#1a1426', BRASS = ['#6b3b2a', '#a8642c', '#dc9c3c', '#ffe08a'];
const DRAW = {
  sword(p, n) {
    const [edge, mid, back] = [['#f4fbf6', '#c2d2da', '#7f8fa8'], ['#ffe08a', '#dfe6e2', '#8fa0b8'], ['#fff6cf', '#ffc85a', '#e8963a'], ['#ffffff', '#ffeeb0', '#ff9a6a']][n];
    p.line(8, 14, 19, 3, mid, n > 1 ? 4 : 3); p.line(7, 13, 18, 2, edge); if (n > 1) p.line(8, 13, 19, 2, edge); p.line(9, 16, 20, 5, back); p.set(20, 3, edge); if (n) p.set(21, 2, edge);
    p.line(5, 11, 11, 17, BRASS[2], 2); p.set(5, 11, BRASS[3]); p.set(12, 18, BRASS[1]); p.line(3, 19, 6, 16, '#6e4a34', 2); p.rect(2, 19, 2, 2, n ? BRASS[3] : BRASS[2]);
    if (n > 2) for (const [x, y, u, v] of [[6, 10, 9, 4], [13, 17, 19, 14]]) { p.line(x, y, u, v, '#ffc85a', 2); p.set(u, v, '#fff6cf'); } // two rays beside the blade
    p.outline(INK); if (n) for (const [x, y] of n > 1 ? [[13, 2], [21, 9], [9, 6], [17, 14], [22, 0]] : [[13, 3], [20, 10]]) { p.set(x, y, '#ffe7a8', true); if (n > 1) { p.set(x - 1, y, '#e8963a', true); p.set(x + 1, y, '#e8963a', true); p.set(x, y - 1, '#e8963a', true); p.set(x, y + 1, '#e8963a', true); } }
  },
  shield(p, n) {
    if (n) for (let i = 0; i < 8; i++) p.rect(Math.round(11.5 + Math.cos(i * .785) * 9.8) - 1, Math.round(11.5 + Math.sin(i * .785) * 9.8) - 1, 3, 3, BRASS[i > 3 ? 3 : 2]);
    p.ellipse(11.5, 11.5, 9, 9.5, BRASS[1]); p.ellipse(11, 11, 8.5, 9, BRASS[n ? 3 : 2]);
    if (n === 0) { p.ellipse(11.5, 11.5, 7, 7.5, '#1a4a56'); p.ellipse(11, 10.5, 5.5, 6, '#257070'); p.ellipse(10, 9, 3, 3.5, '#3d9688'); p.rect(10, 8, 3, 7, '#ffd27a'); p.rect(11, 9, 1, 5, '#fff6cf'); p.rect(9, 15, 5, 1, BRASS[2]); }
    if (n === 1) { p.ellipse(11.5, 11.5, 7, 7.5, '#7c2f2c'); p.ellipse(11, 11, 6, 6.5, '#ae4c32'); for (let i = 0; i < 8; i++) p.line(11.5, 11.5, 11.5 + Math.cos(i * .785) * 6, 11.5 + Math.sin(i * .785) * 6.4, BRASS[2]); p.ellipse(11.5, 11.5, 3, 3, '#ffe08a'); p.ellipse(11, 11, 1.5, 1.5, '#fff6cf'); }
    if (n === 2) { p.ellipse(11.5, 11.5, 7, 7.5, '#8b9a9c'); p.ellipse(11, 11, 6.5, 7, '#c3d0cd'); p.ellipse(10, 9.5, 4.5, 5, '#e6eeea'); p.line(6, 15, 14, 6, '#ffffff', 2); p.line(10, 17, 17, 9, '#ffffff'); }
    if (n > 2) { p.ellipse(11.5, 11.5, 7, 7.5, '#a3b1b2'); p.ellipse(11, 11, 6.5, 7, '#d5dfdb'); for (let i = 0; i < 12; i++) p.line(11.5, 11.5, 11.5 + Math.cos(i * .5236) * (i % 2 ? 5 : 6.6), 11.5 + Math.sin(i * .5236) * (i % 2 ? 5 : 7), i % 2 ? '#e8963a' : '#ffc85a', i % 2 ? 1 : 2); p.ellipse(11.5, 11.5, 3.6, 3.8, '#ffe08a'); p.ellipse(11, 11, 2, 2.2, '#ffffff'); }
    p.outline(INK);
  },
  lantern(p, n) {
    const y = n ? 0 : 1; if (n > 1) for (const s of [-1, 1]) { const x = s < 0 ? 0 : 23; for (let i = 0; i < 5; i++) p.line(x - s * i, 4 + i * 2, x - s * 5, 9 + i, i % 2 ? '#ffd27a' : '#fff3c4', 2); }
    p.line(8, y + 3, 9, y + 1, BRASS[2]); p.line(9, y + 1, 14, y + 1, BRASS[2]); p.line(14, y + 1, 15, y + 3, BRASS[1]);
    p.rect(6, y + 4, 12, 2, BRASS[n ? 3 : 2]); p.rect(7, y + 3, 10, 1, BRASS[2]); p.rect(7, y + 6, 10, n ? 12 : 10, ['#ffd27a', '#ff9a3c', '#ffe08a', '#ffe08a'][n]); const b = y + (n ? 18 : 16);
    if (n === 1) { p.poly([[11.5, y + 7], [15, y + 13], [14, b - 1], [9, b - 1], [8, y + 13]], '#ffd27a'); p.poly([[11.5, y + 11], [13, y + 14], [13, b - 1], [10, b - 1], [10, y + 14]], '#fff6cf'); } else { p.rect(9, y + 8, 6, b - y - 10, n ? '#fff6cf' : '#fff0c0'); if (n) p.rect(10, y + 7, 4, b - y - 8, '#ffffff'); }
    p.rect(6, b, 12, 2, BRASS[2]); p.rect(6, b, 5, 1, BRASS[3]); p.rect(5, b + 2, 14, 1, BRASS[1]); if (n) for (const x of [7, 16]) p.rect(x, y + 6, 1, 12, BRASS[1]);
    p.outline(INK); if (n > 2) for (const [x, k] of [[11, 14], [3, 19], [20, 19]]) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { p.set(x + i, k + j, '#ffc85a', true); if (x !== 11) p.set(x + i * 2, k + j * 2, '#e8963a', true); } p.set(x, k, '#ffffff', true); } // stars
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
export const SUN = ['....a....', '...aba...', '..abwba..', '.abwwwba.', 'abwwwwwba', '.abwwwba.', '..abwba..', '...aba...', '....a....'], GOLD = { a: '#c9762a', b: '#ffd24a', w: '#fffbe0' };
