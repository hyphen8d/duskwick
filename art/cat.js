// The baker's cat, curled up asleep. She breathes, and now and then an ear twitches.
import { sheet } from './kit.js'; import { orb, part } from './warden.js';
const INK = '#1a1426', PINK = '#e08a88', G = 24, X = 24, GINGER = ['#7a3420', '#b85c28', '#e88c3c', '#ffc070'], WHITE = ['#8a86a0', '#c0bccc', '#ece8e4', '#ffffff'], P = (p, f) => part(p, INK, f);
const stripes = (q, L) => { for (const [a, b, c, d] of L) { const n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let i = 0; i <= n; i++) { const x = Math.round(a + (c - a) * i / n), y = Math.round(b + (d - b) * i / n); if (q.has(x, y)) q.set(x, y, GINGER[1]); } } };
const asleep = (p, i) => { const b = [0, .5, 1, .5][i % 4], x = X - 8, y = G - 6;
  P(p, q => { orb(q, X, G - 7 - b / 2, 14, 7.6 + b, GINGER, .15); stripes(q, [[X - 3, G - 16, X - 5, G - 9], [X + 2, G - 16, X + 1, G - 9], [X + 7, G - 14, X + 7, G - 8], [X - 8, G - 13, X - 10, G - 7]]); });
  P(p, q => { q.line(X + 13, y, X + 10, G - 2, GINGER[2], 4); q.line(X + 10, G - 2, X - 2, G - 1, GINGER[2], 4); q.rect(X - 4, G - 3, 4, 4, WHITE[2]); q.line(X + 11, G - 4, X, G - 3, GINGER[3]); }); // the tail, right round to her nose
  P(p, q => { for (const s of [-1, 1]) { q.poly([[x + s * 5 - 2, y - 4], [x + s * 6 + (s > 0 && i === 13 ? 1 : 0), y - 10], [x + s * 5 + 2, y - 4]], GINGER[s < 0 ? 3 : 2]); q.set(x + s * 5, y - 6, PINK); } orb(q, x, y, 7, 5.6, GINGER, .3); orb(q, x + 1, G - 3.6, 3.6, 2.6, WHITE, .3); stripes(q, [[x - 1, G - 11, x - 1, G - 9], [x + 2, G - 11, x + 2, G - 9]]); });
  for (const k of [-3, 3]) p.rect(x + k - 1, y, 3, 1, INK); p.rect(x - 1, y + 2, 2, 1, PINK); p.set(x - 2, y + 3, INK); p.set(x + 1, y + 3, INK); };
export const cat = sheet({ w: 48, h: 32, foot: 8, dirs: ['f'], anims: { idle: { n: 16, fps: 2.5, draw: asleep } } });
