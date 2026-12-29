// The Lampwright and his two apprentices: shade (a hooded lamp on long legs) and prism (a lady of coloured glass).
import { sheet } from './kit.js'; import { S, C, PI, noise, tone, light, ball, limb, part, dissolve, flash, trail, eye, wave } from './choir.js';
const LINE = '#0e0a1e', DARK = '#120d26', VIO = ['#6a35c8', '#a05cf0', '#d9a2ff', '#fff0ff'], BRASS = ['#3b2430', '#6e4430', '#a8713a', '#dba650', '#ffe39a'];
const CLOTH = ['#10202c', '#183644', '#265664', '#3f8088', '#7cb8b0'], SUIT = ['#141020', '#221a38', '#362a54', '#544478', '#8472ae'], CUFF = ['#5a5670', '#8a88a0', '#bcbccc', '#e4e4ea', '#ffffff'];
const lerp = (a, b, t) => a + (b - a) * t;
// ---- shade. All is measured from the feet at (cx, G)
function hood(p, dir, o) {
  const { step = 0, bob = 0, lean = 0, tilt = 0, crouch = 0, h1 = [13, -24], h2 = [-12, -24], e = 2, flame = 0, up = 0, arc = null } = o, f = dir === 'f', G = 84, cx = 48, hipY = G - 24 + bob + crouch - up, sx = cx + lean, shY = G - 42 + bob + crouch - up, R = SUIT;
  const leg = (s) => part(p, (q) => { const k = step ? S(step + (s > 0 ? PI : 0)) : 0, l = step ? Math.max(0, C(step + (s > 0 ? PI : 0))) * 6 : 0, fx = cx + s * 6 + k * 9, fy = G - l - up, kx = (cx + fx) / 2 + 4 + crouch * .4 * s, ky = (hipY + fy) / 2 - 2; limb(q, cx + s * 3, hipY, kx, ky, 2.6, 2, R); limb(q, kx, ky, fx, fy - 2, 2, 1.6, R); q.rect(fx - 3, fy - 2, 9, 3, R[1]); q.rect(fx - 3, fy - 2, 5, 1, R[3]); });
  const arm = (s, h) => part(p, (q) => { const ax = sx + s * 7, ay = shY + 3, X = sx + h[0], Y = G + h[1] + bob + crouch - up, ex = (ax + X) / 2 + s * 4, ey = (ay + Y) / 2 + 4; limb(q, ax, ay, ex, ey, 2.4, 2, R); limb(q, ex, ey, X, Y, 2, 1.8, R); ball(q, X, Y, 3, 2.8, CUFF, .1); q.line(X + 2, Y, X + 5, Y - 1, CUFF[2]); q.line(X + 1, Y + 1, X + 4, Y + 3, CUFF[1]); });
  if (arc) trail(p, sx, G - 26, ...arc, VIO); leg(-1); arm(-1, h2); leg(1);
  part(p, (q) => { limb(q, cx, hipY, sx, shY + 2, 5, 7.4, R, .05); if (f) { q.poly([[sx - 2, shY], [sx + 5, shY], [cx + 2, hipY - 2]], CUFF[1]); for (const k of [6, 11]) q.set(sx + 1, shY + k, LINE); } }); // a neat dark suit
  const hx = sx + 1 + S(tilt) * 12, hy = shY - 13;
  part(p, (q) => { const P = [[hx - 7, hy - 2], [hx + 7, hy - 2], [hx + 8, hy + 10], [hx - 8, hy + 10]]; q.poly(P, flame ? '#ffb95a' : '#191430', !!flame); if (flame) q.ellipse(hx, hy + 5, 3.4, 4.6, '#fff3c4', true); for (const x of [-8, -1, 7]) q.line(hx + x * .9, hy - 2, hx + x, hy + 10, BRASS[x < 0 ? 3 : 1], x === -1 && f ? 0 : 1); q.rect(hx - 9, hy + 10, 19, 3, BRASS[2]); q.rect(hx - 9, hy + 10, 8, 1, BRASS[4]); }); // his head is a lantern
  if (f) { eye(p, hx - 3, hy + 4, e); eye(p, hx + 5, hy + 4, e); }
  part(p, (q) => { // a soft hood pulled over the lamp: open in front, with a drooping tip behind
    limb(q, hx - 3, hy - 9, hx - 13 - S(tilt) * 6, hy - 9 + S(step) * 1.5, 6, 1.6, CLOTH); for (let y = -13; y <= 15; y++) for (let x = -13; x <= 13; x++) { const u = x / 12.4, v = (y + 1) / (y < 0 ? 12.4 : 17), d = u * u + v * v; if (d > 1) continue; if (f && y > -5 && Math.abs(x - 1) < 8 - Math.max(0, -y) * .5 && y < 13) continue; q.set(hx + x, hy + y, tone(CLOTH, light(u, v, Math.sqrt(1 - d)) + (f && y > -7 && Math.abs(x - 1) < 9.6 ? .45 : 0))); } q.rect(hx - 9, hy + 13, 19, 2, CLOTH[1]); if (f) { q.rect(hx - 1, hy + 13, 4, 4, BRASS[3]); q.set(hx - 1, hy + 13, BRASS[4]); } });
  arm(1, h1);
}
// what he leaves behind: a dark lamp with its hood on. (x, y): the middle of its foot
function hooded(q, x, y, a) {
  const R = (u, v) => [x + u * C(a) - v * S(a), y + u * S(a) + v * C(a)], fill = (u0, v0, u1, v1, c) => { for (let v = v0; v <= v1; v += .5) for (let u = u0; u <= u1; u += .5) q.set(...R(u, v), typeof c === 'string' ? c : c(u, v)); };
  fill(-8, -20, 8, -3, '#1d1838'); q.line(...R(-5, -6), ...R(-3, -13), '#46406e'); q.line(...R(3, -6), ...R(5, -13), '#46406e'); for (const u of [-8, 0, 7]) fill(u, -20, u + 1, -3, BRASS[u < 0 ? 3 : u ? 1 : 2]); fill(-10, -3, 10, 0, (u, v) => BRASS[v < -2 ? (u < 0 ? 4 : 3) : u < 2 ? 2 : 1]);
  limb(q, ...R(-3, -23), ...R(-14, -19), 4.4, 1.3, CLOTH); for (let v = -28; v <= -14; v += .5) for (let u = -11; u <= 11; u += .5) { const n = u / 10.2, m = (v + 18) / 10, r = n * n + (m < 0 ? m * m : 0); if (r > 1 || v > -16 + S(u * .9) * 1.5) continue; q.set(...R(u, v), tone(CLOTH, light(n, m, Math.sqrt(1 - r)) + (v > -18 ? -.25 : .15))); }
}
export const shade = sheet({ w: 96, h: 96, foot: 12, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => hood(p, d, { bob: Math.round(wave(i)), tilt: wave(i) * .06 }) },
  walk: { n: 6, fps: 11, draw: (p, i, d) => hood(p, d, { step: i / 6 * 2 * PI + .01, lean: 4, bob: Math.round(Math.abs(wave(i)) * -2), h1: [12 - wave(i) * 5, -26], h2: [-10 + wave(i) * 5, -26], tilt: .1 }) },
  carry: { n: 6, fps: 13, draw: (p, i, d) => hood(p, d, { step: i / 6 * 2 * PI + .01, lean: 1, bob: Math.round(Math.abs(wave(i)) * -2), h1: [10, -58], h2: [-9, -58], tilt: wave(i) * .1, e: 2.6 }) }, // both hands above his head, round what he took
  swipe_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => hood(p, d, { lean: -i * 2, crouch: i, h1: [12 - i * 8, -34 - i], h2: [-13, -28], tilt: -.05 * i, e: 2 + i * .2 }) },
  swipe: { n: 4, fps: 14, loop: false, draw: (p, i, d) => hood(p, d, [{ lean: 3, h1: [0, -36], arc: [30, 3.6, 2.4, 6, .7] }, { lean: 9, crouch: 3, h1: [16, -24], arc: [36, 3.2, .7, 11, .6], e: 2.6 }, { lean: 10, crouch: 3, h1: [20, -30], arc: [38, 1.4, -.2, 8, .6], e: 2.4 }, { lean: 4, h1: [15, -28] }][i]) },
  throw_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => hood(p, d, { lean: -i, h1: [14, -34 - i * 7], h2: [-12, -30 - i * 7], tilt: -.04 * i, flame: 0, e: 2 + i * .3 }) },
  throw: { n: 3, fps: 12, loop: false, draw: (p, i, d) => hood(p, d, [{ lean: 6, h1: [22, -36], h2: [-8, -40], e: 2.8 }, { lean: 8, crouch: 2, h1: [22, -28], h2: [-10, -32], e: 2.6 }, { lean: 3 }][i]) },
  stun: { n: 4, fps: 6, draw: (p, i, d) => hood(p, d, { crouch: 9, lean: 4, tilt: .4 + S(i * PI / 2) * .12, h1: [14, -14], h2: [-12, -14], e: i === 2 ? 0 : 1 }) },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => { // the suit comes apart, and the lamp rocks to rest, dark
    if (i < 6) { hood(p, d, { crouch: 9, lean: 4, tilt: .4, h1: [14, -14], h2: [-12, -14], e: 0 }); dissolve(p, [.05, .22, .4, .58, .76, .9][i], 18, SUIT); }
    const [x, y, a] = [[58, 51, .1], [59, 53, .15], [62, 60, .3], [65, 73, .4], [68, 82, .24], [70, 78, -.2], [71, 83, .08], [71, 84, 0]][i]; part(p, (q) => hooded(q, x, y, a)); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { hood(p, d, { lean: -5, tilt: -.3, h1: [14, -36], h2: [-14, -34], e: 1 }); if (!i) flash(p); } },
} });

// ---- prism
const SKY = ['#12304c', '#1f5c80', '#3f98b4', '#86d6de', '#e8fdff'], ROSE = ['#38163a', '#6c2654', '#ac4270', '#e67e92', '#ffdcdc'], AMBER = ['#40280f', '#7c4a1a', '#c08030', '#f4bc58', '#fff2c8'], LEAF = ['#143a2c', '#246048', '#46946e', '#8ad0a0', '#e6ffe8'], PLUM = ['#24143e', '#3e2468', '#643e9c', '#9670cc', '#dcc4ff'], PANES = [SKY, ROSE, AMBER, LEAF, PLUM], LEAD = '#1a1530';
function lady(p, dir, o) {
  const { ph = 0, bob = 0, lean = 0, tilt = 0, kneel = 0, h1 = [17, -36], h2 = [-17, -36], e = 2, spread = 1, arc = null, ring = 0, gleam = -1 } = o, f = dir === 'f', G = 96, cx = 56, sx = cx + lean, top = G - 48 + bob + kneel;
  const arm = (s, h) => part(p, (q) => { const ax = sx + s * 7, ay = top + 4, X = sx + h[0], Y = G + h[1] + bob + kneel * .8, ex = (ax + X) / 2 + s * 2, ey = (ay + Y) / 2 + 4, R = s > 0 ? ROSE : PLUM; limb(q, ax, ay, ex, ey, 2.8, 2.2, R, .1); limb(q, ex, ey, X, Y, 2.2, 1.6, SKY, .1); for (const k of [-.5, 0, .5]) { const a = Math.atan2(Y - ey, X - ex) + k; q.line(X, Y, X + C(a) * 5, Y + S(a) * 5, SKY[k ? 3 : 4]); } }); // long glass fingers
  if (arc) trail(p, sx, G - 32, ...arc, ['#3f98b4', '#e67e92', '#fff2c8']); arm(-1, h2);
  part(p, (q) => { // a gown of leaded panes, wide at the floor
    for (let y = Math.round(top); y <= G; y++) { const t = (y - top) / (G - top), w = (t < .3 ? 7.6 - t * 9 : 4.9 + (t - .3) ** 1.25 * 25 * spread), mx = lerp(sx, cx, t ** .7) + S(ph + t * 3) * t * 1.4; for (let x = Math.round(mx - w); x <= mx + w; x++) { const u = (x - mx) / w, row = Math.floor(t * 6 - Math.abs(u) * .5), col = Math.floor((u + 1) * (2 + row * .4) + row * .5), a = (u + 1) * (2 + row * .4) + row * .5 - col, b = t * 6 - Math.abs(u) * .5 - row; if (y > G - 1 - Math.abs(S(u * 9)) * 3) continue; const R = PANES[(col * 2 + row * 3 + 10) % 5]; q.set(x, y, a < .1 || b < .13 ? LEAD : tone(R, -u * .5 + .25 + (a + b < .75 ? .4 : -.15) + (gleam >= 0 && Math.abs(t - gleam + u * .15) < .09 ? .7 : 0))); } }
  });
  part(p, (q) => { for (const s of [-1, 1]) q.poly([[sx + s * 3, top - 1], [sx + s * 13, top - 5], [sx + s * 8, top + 5]], PANES[s > 0 ? 1 : 4][s > 0 ? 2 : 3]); q.line(sx - 12, top - 4, sx - 4, top, PLUM[4]); }); // pointed shoulders
  const hx = sx + 1 + S(tilt) * 10, hy = top - 9;
  part(p, (q) => { for (let k = 0; k < 7; k++) { const a = -PI + .2 + k / 6 * (PI - .4) + tilt, R = PANES[(k * 2 + 1) % 5], L = 13 + (k % 2 ? 0 : 5) + S(ph + k) * .8, x = hx + C(a) * 5, y = hy - 2 + S(a) * 5, X = hx + C(a) * L * .95, Y = hy - 2 + S(a) * L; q.poly([[x - S(a) * 2.6, y + C(a) * 2.6], [X, Y], [x, y]], R[3]); q.poly([[x + S(a) * 2.6, y - C(a) * 2.6], [X, Y], [x, y]], R[1]); q.line(x, y, X, Y, R[4]); } }); // a crown of splinters
  part(p, (q) => { q.poly([[hx - 7, hy - 5], [hx + 7, hy - 5], [hx + 8, hy + 1], [hx + 1, hy + 9], [hx - 7, hy + 2]], SKY[2]); q.poly([[hx - 7, hy - 5], [hx, hy - 5], [hx - 2, hy + 2], [hx - 7, hy + 2]], SKY[3]); q.poly([[hx + 8, hy + 1], [hx + 1, hy + 9], [hx + 2, hy + 1]], SKY[1]); q.line(hx - 6, hy - 4, hx - 1, hy - 4, SKY[4]); q.line(hx - 2, hy + 2, hx + 1, hy + 9, SKY[1]); }); // a face cut like a gem
  if (f) { p.rect(hx - 5, hy - 2, 12, 4, DARK); eye(p, hx - 2, hy, e); eye(p, hx + 5, hy, e); } arm(1, h1);
  for (let k = 0; k < ring; k++) { const a = k / ring * 2 * PI + ph, x = sx + C(a) * 30, y = G - 38 + S(a) * 24; p.line(x - 2, y + 2, x + 2, y - 2, PANES[k % 5][3], 2, true); p.set(x + 2, y - 2, '#ffffff', true); }
}
// what she leaves behind: her crown of splinters. (x, y): the middle of its lower edge
function crown(q, x, y, a) {
  const R = (u, v) => [x + u * C(a) - v * S(a), y + u * S(a) + v * C(a)]; [-3, 3, -2, 2, -1, 1, 0].forEach((k) => { const g = -PI / 2 + k * .24, L = k % 2 ? 13 : 19 - Math.abs(k), T = PANES[(k + 10) % 5], b = [k * 3.1, -3], t = [b[0] + C(g) * L, b[1] + S(g) * L]; q.poly([R(b[0] - 2.6, b[1]), R(...t), R(...b)], T[3]); q.poly([R(...b), R(...t), R(b[0] + 2.6, b[1])], T[2]); q.line(...R(b[0] - 2.4, b[1]), ...R(...t), T[4]); q.line(...R(b[0] + 2.8, b[1]), ...R(...t), LEAD); });
  for (let u = -12; u <= 12; u += .5) for (let v = -4; v <= -.5; v += .5) q.set(...R(u, v + (1 - (u / 12) ** 2) * 1.5 - 1), v < -3 ? SKY[u < 2 ? 4 : 3] : SKY[u < -5 ? 3 : u < 6 ? 2 : 1]);
}
export const prism = sheet({ w: 112, h: 108, foot: 12, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => lady(p, d, { ph: i * PI / 3, bob: Math.round(wave(i)), gleam: i / 5 * 1.4 - .2 }) },
  walk: { n: 6, fps: 8, draw: (p, i, d) => lady(p, d, { ph: i * PI / 3, bob: Math.round(-1 + wave(i)), lean: 3, h1: [15, -32], h2: [-19, -32], gleam: i / 5 * 1.4 - .2 }) },
  fan_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => lady(p, d, { ph: i, lean: -i, h1: [15 - i * 3, -40 - i * 3], h2: [-15 + i * 2, -40 - i * 3], ring: i * 2, e: 2 + i * .2 }) },
  fan: { n: 4, fps: 12, loop: false, draw: (p, i, d) => lady(p, d, [{ ph: 1, lean: 4, h1: [27, -44], h2: [-24, -40], e: 2.8 }, { ph: 2, lean: 6, h1: [29, -36], h2: [-26, -36], e: 2.8 }, { ph: 3, lean: 4, h1: [25, -32], h2: [-22, -34] }, { ph: 4, lean: 1 }][i]) },
  rain_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => lady(p, d, { ph: i, bob: -i, h1: [16, -44 - i * 9], h2: [-16, -44 - i * 9], ring: i * 3, spread: 1 + i * .06, e: 2 + i * .2 }) },
  rain: { n: 3, fps: 10, loop: false, draw: (p, i, d) => lady(p, d, [{ ph: 1, h1: [22, -74], h2: [-22, -74], ring: 10, e: 3 }, { ph: 2, kneel: 2, h1: [24, -46], h2: [-24, -46], e: 2.8 }, { ph: 3 }][i]) },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => lady(p, d, { ph: i, lean: -i * 1.4, h1: [17 - i * 9, -40], h2: [-18, -32], tilt: -.04 * i, e: 2 + i * .2 }) },
  sweep: { n: 4, fps: 14, loop: false, draw: (p, i, d) => lady(p, d, [{ ph: 1, h1: [-10, -40], arc: [38, 3.6, 2.6, 6, .7] }, { ph: 2, lean: 5, h1: [20, -28], arc: [44, 3, .8, 12, .62], e: 2.8, spread: 1.1 }, { ph: 3, lean: 7, h1: [25, -36], arc: [46, 1.6, -.2, 9, .62], spread: 1.12 }, { ph: 4, lean: 2 }][i]) },
  stun: { n: 4, fps: 6, draw: (p, i, d) => lady(p, d, { ph: i, kneel: 10, lean: 4, tilt: .35 + S(i * PI / 2) * .08, h1: [17, -20], h2: [-15, -20], e: i === 2 ? 0 : 1, spread: 1.25 }) },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => { // the glass comes apart, but not her crown
    if (i < 6) { lady(p, d, { ph: i, kneel: 12, lean: 3, tilt: .2, h1: [14, -22], h2: [-14, -22], e: 0 }); dissolve(p, [.05, .22, .4, .58, .76, .9][i], 20, ROSE); }
    const [x, y, a] = [[62, 48, .2], [63, 50, .24], [66, 58, .4], [71, 77, .6], [76, 94, .3], [79, 89, -.25], [81, 95, .12], [81, 96, 0]][i]; part(p, (q) => crown(q, x, y, a)); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { lady(p, d, { lean: -5, tilt: -.25, h1: [18, -46], h2: [-18, -44], e: 1 }); if (!i) flash(p); } },
} });

// ---- the lampwright: very tall, in a long sooty coat, an iron workman's mask with brass rings, five little lanterns at his belt and a long pole with a snuffer
const COAT = ['#120e1c', '#1e182c', '#322840', '#4e4056', '#7e6c78'], COAT2 = ['#0e0b17', '#171222', '#262034', '#3a3046', '#5c4e60'], HIDE = ['#1e1420', '#38242a', '#5a3c34', '#82593f', '#b98a58'], ASH = ['#24222e', '#3a3844', '#5c5a62', '#86848a', '#b8b8b4'], WICKS = ['#ffb95a', '#b48cff', '#7ce0d0', '#8ab8ff', '#ff8ab0'];
// his pole with the snuffer, from (bx, by) at the foot to (ex, ey) at the hook
function rod(p, bx, by, ex, ey, a) {
  const dx = C(a), dy = S(a); part(p, (q) => { q.line(bx, by, ex, ey, HIDE[2], 3); q.line(bx - 1, by - 1, ex - 1, ey - 1, HIDE[4]); limb(q, bx, by, bx + dx * 4, by + dy * 4, 2, 2, BRASS); });
  part(p, (q) => { q.line(ex, ey, ex + 7, ey - 3, BRASS[2], 2); for (let v = 0; v < 13; v++) { const w = 1.5 + v * .62; for (let x = -w; x <= w; x++) { const u = x / w; q.set(ex + 8 + x, ey - 3 + v, tone(BRASS, light(u, -.3, Math.sqrt(1 - u * u)))); } } }); // the snuffer hangs from a hook
}
function wright(p, dir, o) {
  const { ph = 0, sway = 0, bob = 0, lean = 0, kneel = 0, tilt = 0, e = 2.4, h1 = [18, -40], h2 = [-15, -34], a = -1.45, len = 46, back = 24, tip = 0, arc = null, lit = 0, doors = 0 } = o, f = dir === 'f', G = 128, cx = 80, sx = cx + lean, top = G - 66 + bob + kneel, H1 = [sx + h1[0], G + h1[1] + bob + kneel * .8], H2 = [sx + h2[0], G + h2[1] + bob + kneel * .8];
  const arm = (s, H, R) => part(p, (q) => { const ax = sx + s * 13.5, ay = top + 8, ex = (ax + H[0]) / 2 + s * 3, ey = (ay + H[1]) / 2 + 5; limb(q, ax, ay, ex, ey, 5.4, 4.4, R); limb(q, ex, ey, H[0], H[1], 4.4, 4, R); const wx = lerp(ex, H[0], .8), wy = lerp(ey, H[1], .8); limb(q, wx, wy, H[0], H[1], 4.4, 4, ASH, .05); ball(q, H[0], H[1], 3.6, 3.4, ASH, .3); }); // grey work gloves
  const pole = () => { const dx = C(a), dy = S(a), ex = H1[0] + dx * len, ey = H1[1] + dy * len, bx = H1[0] - dx * back, by = Math.min(G + 2, H1[1] - dy * back); rod(p, bx, by, ex, ey, a);
    if (tip) { const x = ex + 8, y = ey + 11; p.ellipse(x, y, tip * 1.6 + 2, tip + 1, VIO[1], true); p.ellipse(x, y, tip + 1, tip * .6 + .6, VIO[2], true); p.ellipse(x, y, tip * .6 + .4, tip * .3 + .5, VIO[3], true); } };
  if (arc) trail(p, sx + 2, G - 38, ...arc, VIO); arm(-1, H2, f ? COAT2 : COAT); if (!f) { pole(); arm(1, H1, COAT2); }
  part(p, (q) => { for (const s of [-1, 1]) { q.rect(cx + s * 6 - 4 + sway, G - 5, 9, 6, HIDE[1]); q.rect(cx + s * 6 - 4 + sway, G - 5, 4, 2, HIDE[3]); } });
  part(p, (q) => { // the coat: broad shoulders, ragged hem
    for (let y = Math.round(top); y <= G; y++) { const t = (y - top) / (G - top), w = 13.4 * Math.sqrt(Math.min(1, (y - top + 2) / 6)) - S(Math.min(1, t * 2) * PI) * 1.6 + 5 * t ** 2 + kneel * .3 * t, mx = lerp(sx, cx - sway, t ** .8) + S(ph + t * 3) * t * 1.2; for (let x = Math.round(mx - w); x <= mx + w; x++) { const n = (x - mx) / w; if (y > G - 1 - Math.abs(S(n * 7 + 1)) * 4 - (noise(Math.floor(x / 2), 3) > .6 ? 2 : 0)) continue; let l = -n * .6 + .05 + S(n * 8 + ph * .4) * t * .3 - t * .12; if (f && Math.abs(n + .02) < .05 + t * .16) { q.set(x, y, tone(HIDE, .3 - n * 2 - t * .3)); continue; } if (f && Math.abs(Math.abs(n + .02) - (.09 + t * .16)) < .05) l = n < 0 ? .95 : -.35; q.set(x, y, noise(x, y, 7) > .985 ? ASH[2] : tone(COAT, l)); } }
  });
  const by = top + 27; part(p, (q) => { q.rect(sx - 13, by, 27, 4, HIDE[2]); q.rect(sx - 13, by, 11, 1, HIDE[4]); if (f) q.rect(sx - 2, by - 1, 5, 6, BRASS[3]); });
  if (f) [-11, -6.5, 5.5, 10, 14].forEach((x, k) => part(p, (q) => { const X = Math.round(sx + x), Y = Math.round(by + 4 + S(ph + k) * .6 + (k % 2)); q.rect(X - 1, Y, 3, 1, BRASS[3]); q.rect(X - 1, Y + 1, 3, 4, k < 4 + lit ? WICKS[k] : '#4e4056', true); q.set(X, Y + 2, '#ffffff', true); q.rect(X - 1, Y + 5, 3, 1, BRASS[1]); })); // the light he took, one little lantern for each tower
  const tuck = f && H1[1] > top + 8; if (tuck) arm(1, H1, COAT); // the shoulder goes under the cape, unless the hand is up
  part(p, (q) => { for (let y = 0; y < 9; y++) { const w = 9 + y * .85; for (let x = -w; x <= w; x++) { const u = x / w; if (y > 7 - Math.abs(S(u * 9)) * 2) continue; q.set(sx + x, top - 2 + y, tone(COAT, light(u, -.6, Math.sqrt(1 - u * u)) - .1)); } } }); // a short cape
  const hx = sx + 1 + S(tilt) * 14, hy = top - 12 + Math.abs(tilt) * 3;
  part(p, (q) => { ball(q, hx, hy, 9, 10.4, ASH, f ? .25 : -.1); if (f) { q.line(hx - 8, hy + 3, hx - 2, hy + 10, ASH[1]); q.line(hx + 9, hy + 3, hx + 3, hy + 10, ASH[0]); for (let k = 0; k < 4; k++) q.rect(hx - 2 + k * 2, hy + 4, 1, 4, DARK); for (const [x, y] of [[-7, -3], [8, -3], [-5, 5], [7, 5]]) q.set(hx + x, hy + y, BRASS[4]); } else { q.line(hx - 9, hy, hx + 9, hy, BRASS[2], 2); } });
  if (f) { part(p, (q) => { for (const x of [-3, 5]) { q.ellipse(hx + x, hy - 1, 4, 4, BRASS[3]); q.ellipse(hx + x, hy - 1, 3, 3, DARK); } }); eye(p, hx - 2, hy, e); eye(p, hx + 6, hy, e); }
  part(p, (q) => { q.poly([[hx - 7 + tilt * 8, hy - 22], [hx + 8 + tilt * 8, hy - 21], [hx + 9, hy - 6], [hx - 8, hy - 7]], COAT[2]); q.poly([[hx - 7 + tilt * 8, hy - 22], [hx - 2 + tilt * 8, hy - 22], [hx - 3, hy - 7], [hx - 8, hy - 7]], COAT[3]); q.rect(hx - 8, hy - 10, 17, 3, HIDE[2]); q.rect(hx - 8, hy - 10, 7, 1, HIDE[4]); for (let x = -15; x <= 16; x++) { const u = x / 16, y = hy - 6 + u * u * 2.4 + u * tilt * 8; q.rect(hx + x, y - 1, 1, 3, COAT[u < -.3 ? 3 : u < .5 ? 2 : 1]); } }); // a tall, crooked hat
  part(p, (q) => { q.rect(hx + 6 + tilt * 6, hy - 27, 4, 7, CUFF[2]); q.rect(hx + 6 + tilt * 6, hy - 27, 1, 7, CUFF[4]); q.rect(hx + 9 + tilt * 6, hy - 24, 2, 5, CUFF[1]); q.rect(hx + 8 + tilt * 6, hy - 29, 1, 2, LINE); }); // a stub of candle on it, long out
  if (f) { pole(); if (tuck) part(p, (q) => ball(q, H1[0], H1[1], 3.6, 3.4, ASH, .3)); else arm(1, H1, COAT); }
}
export const lampwright = sheet({ w: 160, h: 148, foot: 20, anims: {
  idle: { n: 6, fps: 6, draw: (p, i, d) => wright(p, d, { ph: i * PI / 3, bob: Math.round(wave(i)), tilt: wave(i) * .04 }) },
  walk: { n: 6, fps: 8, draw: (p, i, d) => wright(p, d, { ph: i * PI / 3, bob: Math.round(-Math.abs(wave(i)) * 2), sway: wave(i) * 4, lean: 4, tilt: .06, h1: [20, -40 + wave(i) * 2], a: -1.35, h2: [-16, -32 + wave(i) * 2] }) },
  sweep_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => wright(p, d, { ph: i, lean: -i * 1.6, tilt: -.05 * i, h1: [[16, -44], [6, -42], [-8, -42], [-14, -44]][i], a: [-1.7, -2.6, -2.9, -3.05][i], len: 38, tip: i * .5, e: 2.4 + i * .2 }) },
  sweep: { n: 5, fps: 14, loop: false, draw: (p, i, d) => wright(p, d, [{ ph: 1, h1: [-12, -38], a: 2.7, len: 38, tip: 1, arc: [50, 3.7, 2.7, 6, .7] }, { ph: 2, lean: 5, h1: [8, -30], a: 1.1, len: 26, back: 34, tip: 1.5, e: 3, arc: [56, 3.1, 1.15, 13, .62] }, { ph: 3, lean: 9, h1: [20, -34], a: .15, len: 40, tip: 1.5, e: 3, tilt: .1, arc: [68, 2.4, .1, 15, .6] }, { ph: 4, lean: 7, h1: [21, -42], a: -.4, len: 38, tip: 1, tilt: .08, arc: [68, .7, -.35, 8, .6] }, { ph: 5, lean: 3, a: -.9, tilt: .04 }][i]) },
  slam_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => wright(p, d, { ph: i, bob: -i, tilt: -.05 * i, lean: -i, h1: [[18, -52], [18, -66], [12, -80], [8, -84]][i], h2: [-14, -38 - i * 9], a: [-1.5, -1.6, -1.9, -2.1][i], len: 34, tip: i, e: 2.4 + i * .3 }) },
  slam: { n: 4, fps: 14, loop: false, draw: (p, i, d) => { wright(p, d, [{ ph: 1, lean: 5, h1: [22, -60], a: -.5, len: 40, tip: 3, e: 3, tilt: .1, arc: [64, -1.7, -.6, 9, 1] }, { ph: 2, lean: 9, kneel: 7, h1: [24, -28], a: .55, len: 34, tip: 3.4, e: 3.2, tilt: .2, arc: [62, -.8, .5, 12, 1] }, { ph: 3, lean: 9, kneel: 8, h1: [24, -28], a: .55, len: 34, tip: 2, e: 3, tilt: .2 }, { ph: 4, lean: 5, kneel: 4, h1: [21, -34], a: .2, len: 38, tilt: .1 }][i]); } },
  point_w: { n: 4, fps: 6, loop: false, draw: (p, i, d) => wright(p, d, { ph: i, h1: [18 + i * 2, -44 - i * 3], h2: [-15 - i * 5, -40 - i * 5], a: -1.45, tip: i * .7, tilt: -.03 * i, e: 2.4 + i * .2 }) },
  point: { n: 4, fps: 10, loop: false, draw: (p, i, d) => wright(p, d, [{ ph: 1, lean: 6, h1: [27, -50], h2: [-28, -46], a: -.1, len: 26, back: 40, tip: 2, e: 3.2 }, { ph: 2, lean: 8, h1: [29, -46], h2: [-30, -44], a: 0, len: 26, back: 40, tip: 2, e: 3.2 }, { ph: 3, lean: 7, h1: [28, -46], h2: [-28, -44], a: 0, len: 26, back: 40, tip: 1 }, { ph: 4, lean: 3, h1: [22, -42], a: -.7 }][i]) },
  call: { n: 6, fps: 8, loop: false, draw: (p, i, d) => { const u = [.25, .7, 1, 1, 1, .45][i]; wright(p, d, { ph: i, bob: -u * 3, tilt: -.1 * u, h1: [18 + u * 10, -44 - u * 26], h2: [-15 - u * 13, -36 - u * 36], a: -1.45 + u * .2, len: 40, tip: u * 2, e: 2.4 + u }); } },
  stun: { n: 4, fps: 6, draw: (p, i, d) => { const s = S(i * PI / 2); wright(p, d, { ph: i, kneel: 16, lean: 6, tilt: .35 + s * .07, bob: Math.round(s), h1: [22, -26], h2: [-10, -24], a: 1.2, len: 14, back: 20, e: i === 2 ? 0 : 1 }); } },
  die: { n: 8, fps: 8, loop: false, draw: (p, i, d) => { // the coat comes apart, and his pole topples over and rests on its snuffer
    if (i < 6) { wright(p, d, { ph: i, kneel: 16, lean: 6, tilt: .3 }); dissolve(p, [.05, .2, .38, .56, .74, .9][i], 26, SKY); }
    const [x, a] = [[101, -1.45], [99, -1.38], [94, -1.18], [82, -.8], [64, -.32], [53, -.12], [51, -.2], [50, -.12]][i]; rod(p, x, 126, x + C(a) * 70, 126 + S(a) * 70, a); } },
  hurt: { n: 2, fps: 10, loop: false, draw: (p, i, d) => { wright(p, d, { ph: i, lean: -6 + i * 2, tilt: -.2 + i * .1, h1: [18, -48], h2: [-18, -46], e: 1 }); if (!i) flash(p); } },
} });
