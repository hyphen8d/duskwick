// Perrin the carter: his sprite and his portrait. Drawn the same way as the people in folk.js.
import { Px, sheet } from './kit.js'; import { orb, part, cloth } from './warden.js'; import { STEPS, walker } from './folk.js';
const INK = '#1a1426', SKIN = ['#8a4a44', '#c07a58', '#e6a877', '#f8cf9e'], WOOD = ['#36232c', '#5a3a34', '#85583e', '#b07c4e'], BRASS = ['#6b3b2a', '#a8642c', '#dc9c3c', '#ffe08a'];
const COAT = ['#3a2022', '#603628', '#8a5232', '#b87a46'], CAP = ['#26303a', '#3c4c50', '#5a6e66', '#8a9c84'], HAIR = ['#2a1a22', '#46292a', '#6a4034', '#946048'], ROPE = ['#7a5a34', '#b08a4c', '#dcb870', '#f8e2a4'], VEST = ['#5e3430', '#93582c', '#c98a30', '#f0bf52'], SCARF = ['#5c1c36', '#962c3c', '#cf4a3e', '#f0805a'];
// a loop of rope: light and dark strands by turns
const loop = (q, cx, cy, rx, ry, thick = 2) => { for (let a = 0; a < 6.283; a += .04) for (let k = 0; k < thick; k++) { const s = Math.floor(a * (rx + ry) / 5) % 2; q.set(cx + Math.cos(a) * (rx - k), cy + Math.sin(a) * (ry - k), ROPE[k ? s : s + 2]); } };
function perrinAt(p, i, talk, walk = false, back = false) {
  const G = 48, x = 23, st = walk ? STEPS[i] : [0, 0, 0, 0], d = walk ? [1, 0, 1, 0][i] : [0, 0, 1, 1][i], hy = G - 26 + d, t = talk ? [0, -3, -1, -2][i] : 0, puff = talk ? [0, 1, 0, 1][i] : 0;
  part(p, INK, (q) => { for (const s of [-1, 1]) { const a = x + s * 4 - 2 + st[s < 0 ? 0 : 2], y = G - st[s < 0 ? 1 : 3]; q.rect(a, y - 6, 5, 6, WOOD[1]); q.rect(a, y - 6, 2, 5, WOOD[2]); q.rect(a, y - 1, 6, 1, WOOD[0]); } }); // tall boots
  part(p, INK, (q) => { q.line(x + 10, G - 16 + d, x + 13, G - 10 + d, COAT[1], 4); q.rect(x + 12, G - 9 + d, 4, 1, COAT[0]); orb(q, x + 13, G - 7 + d, 2, 2, SKIN, .2); });
  part(p, INK, (q) => { // a wide coat, open over a waistcoat
    cloth(q, [[G - 19 + d, x - 8, x + 8], [G - 15 + d, x - 11, x + 11], [G - 9, x - 10, x + 10], [G - 4, x - 11, x + 11]], COAT); if (back) { q.line(x, G - 9, x, G - 4, COAT[0]); q.rect(x - 9, G - 9, 19, 1, WOOD[0]); return; }
    cloth(q, [[G - 18 + d, x - 1, x + 5], [G - 8, x - 2, x + 6]], VEST); for (const k of [-15, -12, -9]) q.set(x + 2, G + k + (k < -9 ? d : 0), BRASS[3]); q.rect(x - 1, G - 7, 7, 3, WOOD[0]); q.line(x - 2, G - 17 + d, x - 3, G - 4, COAT[3]); q.line(x + 6, G - 17 + d, x + 7, G - 4, COAT[0]); q.rect(x - 8, G - 8, 4, 1, COAT[0]);
  });
  part(p, INK, (q) => { q.line(x - 10, G - 16 + d, x - 13, G - 11 + d, COAT[2], 4); q.set(x - 13, G - 14 + d, COAT[3]); if (talk) { q.line(x - 13, G - 11 + d, x - 14, G - 13 + d + t, COAT[2], 3); orb(q, x - 14, G - 15 + d + t, 2, 2, SKIN, .25); } else orb(q, x - 13, G - 7 + d, 2, 2, SKIN, .25); });
  part(p, INK, (q) => { loop(q, x - 6, G - 12 + d, 5, 7, 2); q.rect(x - 8, G - 6 + d, 4, 2, ROPE[0]); q.rect(x - 8, G - 6 + d, 4, 1, ROPE[1]); }); // the coil hangs from his shoulder
  part(p, INK, (q) => { cloth(q, [[G - 19 + d, x - 4, x + 7], [G - 16 + d, x - 3, x + 6]], SCARF); });
  if (back) { part(p, INK, (q) => { orb(q, x, hy, 6.2, 5.8, HAIR, .05); }); part(p, INK, (q) => { q.poly([[x - 7, hy - 3], [x - 5, hy - 7], [x + 4, hy - 7], [x + 7, hy - 3]], CAP[2]); q.rect(x - 5, hy - 7, 7, 1, CAP[3]); q.rect(x - 7, hy - 3, 14, 1, CAP[1]); }); return; }
  part(p, INK, (q) => {
    orb(q, x, hy, 6.2, 5.8, HAIR, 0); orb(q, x + 1.3, hy + .6, 5.4, 5.4, SKIN, .28); q.rect(x - 4, hy - 1, 2, 3, HAIR[1]);
    if (!talk && i === 2) { q.rect(x, hy, 2, 1, INK); q.rect(x + 4, hy, 2, 1, INK); } else for (const k of [1, 5]) { q.rect(x + k, hy - 1, 1, 2, INK); q.set(x + k - 1, hy - 1, '#fff4e4'); }
    q.rect(x + 2, hy + 1, 3, 2, SKIN[2]); q.set(x + 2, hy + 1, SKIN[3]); if (puff) q.rect(x + 1, hy + 5, 4, 1, '#5a2030');
  });
  part(p, HAIR[0], (q) => { const y = hy + 3 - puff; q.rect(x - 1, y, 9, 2, HAIR[2]); q.rect(x - 3, y + 1, 3, 1, HAIR[2]); q.rect(x + 7, y + 1, 3, 1, HAIR[1]); q.set(x - 4, y, HAIR[3]); q.set(x + 10, y, HAIR[2]); q.rect(x, y, 3, 1, HAIR[3]); q.set(x + 3, y + 1, HAIR[0]); }); // the moustache lifts when he speaks
  part(p, INK, (q) => { q.poly([[x - 7, hy - 4], [x - 5, hy - 7], [x + 4, hy - 7], [x + 8, hy - 4]], CAP[2]); q.rect(x - 5, hy - 7, 7, 1, CAP[3]); q.rect(x - 7, hy - 4, 14, 1, CAP[1]); q.rect(x + 1, hy - 3, 10, 1, CAP[0]); q.rect(x + 2, hy - 4, 9, 1, CAP[2]); }); // flat, with a peak
}
export const perrin = sheet({ w: 48, h: 56, foot: 8, dirs: ['f', 'b'], anims: walker(perrinAt, 3, 7) });

// ---- the portrait, 48 x 48
function eye(q, x, y, iris, lid, w = 5) { q.rect(x, y, w, 4, '#fff4e4'); q.rect(x, y - 1, w, 1, INK); q.set(x + w, y, INK); q.rect(x + 2, y, 3, 4, iris); q.rect(x + 3, y + 1, 1, 2, INK); q.set(x + 2, y, '#ffffff'); q.rect(x, y + 4, w, 1, lid); }
export const perrinFace = (() => {
  const p = new Px(48, 48);
  part(p, INK, (q) => { cloth(q, [[34, 7, 41], [39, 1, 46], [47, 0, 47]], COAT); q.poly([[18, 38], [32, 38], [29, 48], [20, 48]], VEST[2]); q.line(18, 38, 20, 47, COAT[3], 2); q.line(33, 38, 30, 47, COAT[0], 2); q.rect(24, 45, 2, 2, BRASS[3]); });
  part(p, INK, (q) => { for (const k of [0, 5]) { for (let j = 0; j < 15; j++) { const x = 3 + k + j * .55, y = 48 - j * 1.05; q.line(x, y, x + 3, y - 1, ROPE[j % 3 ? 2 : 0]); q.set(x, y - 1, ROPE[3]); } } }); // the rope over his shoulder
  part(p, INK, (q) => { cloth(q, [[33, 14, 35], [38, 13, 36], [41, 19, 30]], SCARF); q.line(15, 35, 25, 39, SCARF[3]); });
  part(p, INK, (q) => { orb(q, 11, 23, 3, 4, SKIN); orb(q, 24, 20, 14, 13, HAIR, .05); }); part(p, SKIN[0], (q) => orb(q, 25, 22.5, 12.8, 13.5, SKIN, .22));
  p.rect(12, 16, 3, 10, HAIR[1]); p.rect(12, 17, 1, 8, HAIR[2]); p.rect(37, 16, 1, 8, HAIR[0]);
  p.line(16, 17, 21, 16, HAIR[1], 2); p.line(28, 16, 34, 17, HAIR[1], 2); eye(p, 17, 20, '#5a3a28', SKIN[1]); eye(p, 28, 20, '#5a3a28', SKIN[1]); p.rect(15, 27, 4, 2, '#e8906e'); p.rect(33, 27, 3, 2, '#d9805f');
  orb(p, 25.5, 26, 3.2, 2.8, SKIN, .35); p.rect(23, 28, 5, 1, SKIN[1]); p.rect(22, 34, 7, 1, '#5a2030'); p.rect(23, 35, 5, 1, SKIN[1]);
  part(p, HAIR[0], (q) => { q.poly([[25, 28], [18, 29], [11, 32], [8, 29], [10, 35], [17, 35], [24, 33]], HAIR[2]); q.poly([[26, 28], [33, 29], [39, 31], [42, 28], [40, 34], [33, 35], [27, 33]], HAIR[1]); q.line(23, 29, 14, 32, HAIR[3]); q.line(23, 31, 16, 34, HAIR[1]); q.line(28, 29, 36, 32, HAIR[2]); q.line(25, 29, 25, 33, HAIR[0]); });
  part(p, INK, (q) => { q.poly([[6, 13], [9, 6], [18, 2], [31, 2], [39, 6], [42, 13]], CAP[1]); q.poly([[8, 12], [11, 6], [19, 3], [28, 3], [25, 12]], CAP[2]); q.line(12, 6, 24, 3, CAP[3], 2); q.line(26, 3, 27, 11, CAP[0]); q.rect(23, 1, 3, 2, CAP[3]); q.rect(7, 12, 35, 2, CAP[0]); }); part(p, INK, (q) => { q.poly([[15, 13], [36, 12], [45, 15], [40, 17], [18, 16]], CAP[2]); q.line(16, 13, 34, 12, CAP[3]); q.line(20, 16, 42, 16, CAP[0]); });
  return p;
})();
