// Pictures for the journal (journal.js): what the lantern has learned, and what is in the bag. 24 px each. Gear is in art/gear.js, wickstone and sunstones in art/things.js
import { Px } from './kit.js';
import { CLOAKS } from './warden.js';
const pic = (f) => { const p = new Px(28, 28), q = new Px(24, 24); f(q); p.blit(q, 2, 2); p.outline('#1a1426'); return p; };
const lamp = (p, x, y) => { p.rect(x - 3, y, 7, 8, '#ffd27a'); p.rect(x - 1, y + 1, 3, 6, '#fff6dc'); p.rect(x - 4, y - 2, 9, 2, '#c08a3c'); p.rect(x - 4, y + 8, 9, 2, '#c08a3c'); };
const gem = ([light, mid, dark]) => (p) => { p.poly([[12, 2], [20, 8], [17, 21], [7, 21], [4, 8]], mid); p.poly([[12, 2], [12, 12], [4, 8]], light); p.poly([[12, 12], [17, 21], [7, 21]], dark); };
export const POWER = {
  flare: pic(p => { p.ellipse(12, 12, 4, 4, '#ffc25e'); p.ellipse(12, 12, 2, 2, '#fff6dc'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.line(12 + Math.cos(a) * 7, 12 + Math.sin(a) * 7, 12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10, '#ff9a3c', 2); } }),
  truelight: pic(p => { const lid = (w, h, c) => { for (let x = -w; x <= w; x++) { const v = h * (1 - (x / w) ** 2) ** .8; p.rect(11 + x, Math.round(14 - v), 1, Math.max(1, Math.round(v * 2)), c); } }; lid(11, 7, '#8fe0cf'); lid(9, 5.4, '#ffffff'); p.ellipse(11.5, 13.5, 4.8, 4.8, '#1f6a64'); p.ellipse(11.5, 13.5, 3.4, 3.4, '#4ec0ac'); p.ellipse(11.5, 13.5, 2, 2, '#1a1426'); p.rect(9, 11, 2, 2, '#ffffff'); for (const [x, y, u, v] of [[11, 4, 11, 0], [5, 6, 3, 2], [17, 6, 19, 2]]) p.line(x, y, u, v, '#ffd27a', 2); }),
  lightstep: pic(p => { lamp(p, 18, 9); p.line(3, 19, 6, 12, '#9fd8ff', 2); p.line(6, 12, 11, 9, '#9fd8ff', 2); p.line(1, 14, 3, 11, '#5c9ad0', 2); p.line(11, 9, 9, 6, '#9fd8ff', 2); p.line(11, 9, 8, 12, '#9fd8ff', 2); }),
  beam: pic(p => { p.line(3, 20, 20, 5, '#ff7a3c', 5); p.line(3, 20, 20, 5, '#ffd27a', 3); p.line(4, 19, 20, 5, '#fff6dc'); p.ellipse(20, 5, 3, 3, '#fff6dc'); }),
};
export const GLASS_PIC = Object.fromEntries(Object.entries({ berry: ['#f0a0c0', '#d86a9a', '#a84478'], fern: ['#b4e08a', '#6cae5a', '#3f7d3a'], honey: ['#d0a4e4', '#9a64b8', '#6a3e88'], five: ['#ffd27a', '#e0607a', '#4a8ac0'], star: ['#ffffff', '#ffeec0', '#d8b46a'] }).map(([k, c]) => [k, pic(gem(c))]));
export const BAG = {
  loaf: pic(p => { p.ellipse(12, 13, 9, 6, '#b8692c'); p.ellipse(11, 12, 7, 4, '#dd9a48'); p.ellipse(10, 11, 4, 2, '#f4c878'); for (const x of [7, 12, 17]) p.line(x, 9, x - 1, 14, '#8a4a22'); }),
  hat: pic(p => { p.ellipse(12, 16, 10, 4, '#8a5a34'); p.rect(7, 7, 11, 9, '#a8703e'); p.rect(7, 13, 11, 3, '#ae4c32'); p.rect(8, 7, 4, 5, '#c08a52'); }),
  boots: pic(p => { const boot = (x, y, [dark, mid, light]) => { p.rect(x, y, 7, 12, mid); p.rect(x, y, 2, 12, light); p.rect(x + 5, y, 2, 11, dark); p.poly([[x, y + 10], [x + 7, y + 9], [x + 11, y + 12], [x + 12, y + 16], [x, y + 16]], mid); p.line(x + 6, y + 11, x + 10, y + 13, light); p.rect(x, y + 16, 13, 2, '#3a2a28'); p.rect(x, y + 16, 3, 3, '#3a2a28'); p.rect(x - 1, y - 1, 9, 3, '#2f7f7c'); p.rect(x - 1, y - 1, 5, 1, '#5cb8a8'); }; boot(1, 1, ['#543020', '#7a4a2c', '#96603a']); p.outline('#1a1426'); boot(9, 4, ['#6e4228', '#9a6238', '#c48a54']); }),
  jar: pic(p => { p.rect(6, 6, 12, 15, '#4a7f8a'); p.rect(7, 7, 10, 13, '#23424e'); p.rect(8, 7, 2, 11, '#8fc4c8'); p.rect(7, 2, 10, 4, '#c08a3c'); p.rect(7, 2, 10, 1, '#ffd27a'); for (const [x, y] of [[13, 10], [11, 14], [15, 16]]) { p.ellipse(x, y, 1, 1, '#ffc25e'); p.set(x, y, '#fff6dc'); } }),
};
const cut = {}; export const cloakPic = (dye) => (cut[dye] ||= pic(p => { const c = CLOAKS[dye] || CLOAKS['']; p.poly([[9, 3], [15, 3], [20, 21], [4, 21]], c[2]); p.poly([[9, 3], [12, 3], [9, 21], [4, 21]], c[3]); p.line(15, 8, 17, 20, c[1], 2); if (c.mix) c.mix.forEach((m, i) => p.rect(8 + (i % 2) * 5, 6 + i * 3, 4, 3, m[2])); p.rect(9, 3, 7, 3, '#ffd27a'); }));
