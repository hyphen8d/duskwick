// What Nell's fishing brings up (errands.js). Drawn by code.
//   catches   a boot, a kettle, and the big one
//   node tools/sheet.mjs art/errands.js catches out.png 4      to look at them
import { sheet } from './kit.js';
import { ball, BRASS, CLOTH, limb, part } from './hush.js';
const S = Math.sin, C = Math.cos, LINE = '#0e1420', SCALE = ['#1c3a4c', '#2c5a6c', '#4a8a94', '#84c0b4', '#d8f0d8'], FIN = ['#7a3a3c', '#b0584a', '#dc8a5c', '#f4bc84', '#fff0c8'];
const G = (p) => p.h - 10, wet = (p, i) => { for (const [x, y] of [[-12, 4], [9, 8], [14, -3], [-6, 12]]) p.rect(p.w / 2 + x, G(p) - 12 + ((y + i * 3) % 16), 1, 2, '#bfe6e4'); };
function boot(p, i) { const x = p.w / 2, y = G(p); part(p, q => { limb(q, x - 3, y - 17, x - 3, y - 5, 4.6, 4.4, CLOTH); limb(q, x - 3, y - 4, x + 7, y - 3, 4, 3.4, CLOTH); q.rect(x - 8, y - 20, 11, 3, CLOTH[4]); q.rect(x - 7, y, 18, 2, CLOTH[0]); for (const k of [-14, -11, -8]) q.rect(x + 1, y + k, 3, 1, BRASS[3]); }); part(p, q => limb(q, x - 3, y - 20, x - 9, y - 25, 1, .6, SCALE)); wet(p, i); p.outline(LINE); }
function kettle(p, i) { const x = p.w / 2, y = G(p) - 10, A = ['#22283a', '#3a4458', '#5a6880', '#a8b8c8'];
  for (let a = 3.39; a < 6.03; a += .04) p.rect(x + C(a) * 8 - .5, y - 5 + S(a) * 10, 2, 2, '#8a5a34'); p.line(x + 6, y + 3, x + 11, y - 2, A[1], 4); p.line(x + 11, y - 2, x + 14, y - 5, A[2], 3); p.rect(x + 13, y - 7, 4, 2, A[3]); p.ellipse(x, y + 1, 10, 8.5, A[1]); p.ellipse(x - 1, y, 8.5, 7, A[2]); p.ellipse(x - 4, y - 3, 3, 2.4, A[3]); p.rect(x - 7, y + 9, 15, 2, A[0]); p.rect(x - 5, y - 8, 11, 2, A[1]); p.rect(x - 4, y - 9, 9, 1, A[3]); p.rect(x - 1, y - 11, 3, 2, A[0]);
  p.line(x - 8, y + 3, x - 5, y + 7, '#4a8a5c', 2); p.line(x - 5, y + 7, x - 5, y + 12, '#3a7a50', 2); p.line(x - 8, y + 3, x - 10, y + 9, '#6ab07a'); wet(p, i); p.outline(LINE); } // old black iron, with a bit of weed on it
function fish(p, i) {
  const x = p.w / 2, y = G(p) - 13, w = [0, 3, 0, -3][i]; // it bends as it flaps
  part(p, q => { q.poly([[x - 20, y + w], [x - 34, y - 12 + w * 2], [x - 30, y + w * 1.6], [x - 34, y + 11 + w * 2]], FIN[2]); q.line(x - 22, y + w, x - 32, y - 9 + w * 2, FIN[3]); q.line(x - 22, y + w, x - 32, y + 9 + w * 2, FIN[1]); });
  part(p, q => { q.poly([[x - 8, y - 9], [x - 2, y - 19], [x + 8, y - 15], [x + 11, y - 8]], FIN[2]); for (const k of [-3, 2, 7]) q.line(x + k, y - 9, x + k + 1, y - 15, FIN[3]); q.poly([[x - 2, y + 8], [x - 8, y + 16], [x + 5, y + 10]], FIN[1]); });
  part(p, q => { limb(q, x - 22, y + w, x - 4, y, 3, 10.4, SCALE); limb(q, x - 4, y, x + 14, y + 1, 10.4, 8, SCALE); ball(q, x + 17, y + 1, 9.6, 8.4, SCALE, .1); q.ellipse(x + 2, y + 7, 15, 3, SCALE[4]); for (let a = -14; a < 9; a += 5) for (const b of [-4, 1]) { q.rect(x + a + (b > 0 ? 2 : 0), y + b, 3, 1, SCALE[3]); q.rect(x + a + (b > 0 ? 2 : 0), y + b + 1, 1, 1, SCALE[1]); } });
  part(p, q => q.poly([[x + 6, y + 3], [x - 3, y + 9 + w * .6], [x + 3, y + 1]], FIN[2])); p.ellipse(x + 20, y - 3, 3, 3, '#fff6dc'); p.ellipse(x + 21, y - 3, 1.6, 1.8, LINE); p.line(x + 19, y + 5, x + 26, y + 4, SCALE[0]); p.line(x + 17, y - 8, x + 22, y - 7, SCALE[0], 2); for (const k of [0, 3]) p.line(x + 22, y + 7, x + 19 + k * 2, y + 13, SCALE[3]); wet(p, i); p.outline(LINE);
}
export const catches = sheet({ w: 80, h: 56, foot: 10, dirs: ['f'], anims: { boot: { n: 4, fps: 6, draw: boot }, kettle: { n: 4, fps: 6, draw: kettle }, fish: { n: 4, fps: 9, draw: fish } } });
