// Small things to pick up. HEART is also drawn at the top of the screen.
//   node tools/sheet.mjs art/things.js heart out.png 6      to look at it
import { Px, sheet } from './kit.js';
export const HEART = ['.aa...aa.', 'abba.abba', 'abwbabbba', 'abbbbbbba', 'abbbbbbca', '.abbbbca.', '..abbca..', '...aca...', '....a....'];
export const RED = { a: '#2a1420', b: '#e0475a', c: '#a8304e', w: '#ffd0c8', d: '#3c2a3c' };
const LIT = { a: '#fff0d8', b: '#ff5468', c: '#d83a58', w: '#ffffff' };
// k: how large one dot is. A pale edge keeps it readable on dark stone
const draw = (p, k, i) => { const w = 9 * k, x0 = Math.round((p.w - w) / 2), y0 = p.h - w - 2; HEART.forEach((r, y) => [...r].forEach((c, x) => { if (LIT[c]) p.rect(x0 + x * k, y0 + y * k, k, k, i % 4 === 1 && c === 'b' ? '#ff7a86' : LIT[c], true); })); p.outline('#1a0c18'); };
export const heart = sheet({ w: 24, h: 24, foot: 2, dirs: ['f'], anims: { idle: { n: 4, fps: 5, draw: (p, i) => draw(p, 1.5, i) } } });
export const bigHeart = sheet({ w: 36, h: 36, foot: 2, dirs: ['f'], anims: { idle: { n: 4, fps: 5, draw: (p, i) => draw(p, 3, i) } } });
