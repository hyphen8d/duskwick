// The Warden: teal cloak, brass-trimmed plate, round lamp shield, broad short sword, a lantern at the belt.
// One small rig draws every frame from a pose (see stand). Faces the camera and a little right ('f') or away and a little right ('b').
import { Px, sheet } from './kit.js';
const INK = '#1a1426';
// what Odo has made of his gear so far, 0 to 3 each. Only wardenOf() at the end changes it
let LOOK = { sword: 0, shield: 0, lantern: 0 };
export const CLOAKS = { '': ['#123040', '#1a4a56', '#257070', '#3d9688'], red: ['#3c1420', '#6e2230', '#a8383a', '#d8694e'], green: ['#14301f', '#24522c', '#3f7d3a', '#74ac55'], gold: ['#4a2c1c', '#85521f', '#c08a2c', '#ecc257'], plum: ['#2c1a3c', '#4e2e62', '#7a4a90', '#ac7cbc'], blue: ['#1a2a4a', '#2c4a78', '#4a76a8', '#84aed0'], gorse: ['#5a4410', '#9a7a14', '#dcb820', '#fae870'], patch: ['#2c1a3c', '#4e2e62', '#7a4a90', '#ac7cbc'] }; CLOAKS.patch.mix = ['red', 'gorse', 'blue', 'plum', 'green'].map(k => CLOAKS[k]); let CLOAK = CLOAKS[''], HAT = ''; // dyed at Mill Row (quests.js), and a hat from Bram's trunk (favours.js)
let FEET = null; // Marlo's boots, once he has bought them (market.js)
const PLATE = ['#3a3f5c', '#5f6a88', '#93a3b8', '#d3dfe2'], BRASS = ['#6b3b2a', '#a8642c', '#dc9c3c', '#ffe08a'];
const SKIN = ['#8a4a44', '#c07a58', '#e6a877', '#f8cf9e'], HAIR = ['#2e1a28', '#4d2a2e', '#7a4334', '#a8653c'], BOOT = ['#241a2c', '#3d2b38', '#5e4244', '#85604e'], SEA = ['#142a42', '#1c3c56', '#24506a', '#3a7090'], STEEL = ['#4a5270', '#7f8fa8', '#c2d2da', '#f4fbf6'], RUST = ['#4a1c26', '#7c2f2c', '#ae4c32', '#d97a44'], TEAL = CLOAKS[''], QUICK = ['#543020', '#7a4a2c', '#9a6238', '#c48a54'], MIRROR = ['#6d7a80', '#a3b1b2', '#d5dfdb', '#fbfff8'];
// a round thing lit from the upper left, in four tones
export function orb(p, cx, cy, rx, ry, ramp, lift = 0) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v; if (d > 1) continue;
    const l = -u * 0.5 - v * 0.62 + Math.sqrt(1 - d) * 0.6 + lift; p.set(x, y, ramp[l > 0.86 ? 3 : l > 0.42 ? 2 : l > -0.02 ? 1 : 0]);
  }
}
// draw a part on its own picture, give it a dark edge, then lay it on top: parts stay readable where they overlap
export function part(p, edge, draw) { const q = new Px(p.w, p.h); draw(q); if (edge) q.outline(edge); p.blit(q); }
const lerp = (a, b, t) => a + (b - a) * t;
// a hanging cloth between two edges. rows: [y, left, right], tones run from the lit left to the dark right, with folds
export function cloth(p, rows, ramp, fold = 0) {
  for (let k = 0; k + 1 < rows.length; k++) { const [y0, l0, r0] = rows[k], [y1, l1, r1] = rows[k + 1];
    for (let y = Math.round(y0); y < Math.round(y1) + (k === rows.length - 2 ? 1 : 0); y++) { const t = (y - y0) / Math.max(1, y1 - y0), l = Math.round(lerp(l0, l1, t)), r = Math.round(lerp(r0, r1, t));
      for (let x = l; x <= r; x++) { const u = (x - l) / Math.max(1, r - l); let s = u < 0.16 ? 3 : u < 0.5 ? 2 : u < 0.8 ? 1 : 0; const v = (y - rows[0][0]) / (rows[rows.length - 1][0] - rows[0][0]); if (fold && v > 0.35 && (x + Math.round(fold * v)) % 4 === 0) s = Math.max(0, s - 1); if (v > 0.9) s = Math.max(0, s - 1); p.set(x, y, (ramp.mix ? ramp.mix[(Math.floor((x + 1) / 4) + Math.floor(y / 5) * 2) % 5] : ramp)[s]); } } }
}
function sword(p, hx, hy, ang, len = 15) { // ang: 0 points right, 90 points down
  const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, up = nx * -0.5 + ny * -0.8 > 0 ? 1 : -1;
  const L = LOOK.sword, edge = L > 1 ? '#fff6cf' : STEEL[3], mid = L > 1 ? '#ffc85a' : L ? '#ffc23c' : STEEL[2], back = L > 1 ? '#e8963a' : STEEL[1]; len += L;
  part(p, INK, (q) => {
    for (let i = 3; i <= len; i += 0.5) { let w = Math.min(L > 1 ? 2 : 1.5, Math.max(0, (len - i) * 0.6)); if (L > 2 && i < len - 2) w += Math.sin(i * 1.15) * .8 + .3; for (let j = -w; j <= w; j += 0.5) { if (L > 2) { const e = w - Math.abs(j); q.set(hx + c * i + nx * j, hy + s * i + ny * j, e < .8 ? '#f0703a' : e < 1.5 ? '#ffb03a' : '#fff6cf', true); continue; } /* step 3: a blade edged with flames */ const k = j * up > 0.6 ? 2 : j * up > -0.6 ? 1 : 0; q.set(hx + c * i + nx * j, hy + s * i + ny * j, [back, mid, edge][k], L > 1 || (L && k === 1)); } } // step 1: a golden line down the blade
    q.line(hx + c * 2.6 - nx * 3, hy + s * 2.6 - ny * 3, hx + c * 2.6 + nx * 3, hy + s * 2.6 + ny * 3, BRASS[2], 2); q.set(hx + c * 2.6 + nx * 3 * up, hy + s * 2.6 + ny * 3 * up, BRASS[3]);
    q.line(hx - c * 2, hy - s * 2, hx + c * 2, hy + s * 2, BOOT[2], 1); q.set(hx - c * 3, hy - s * 3, BRASS[2]);
  });
}
function smear(p, cx, cy, r, a0, a1) { // the pale trail of a fast blade, widest at a1
  for (let a = Math.min(a0, a1); a <= Math.max(a0, a1); a += 1.5) { const k = (a - a0) / (a1 - a0), t = a * Math.PI / 180; for (let q = r - 4.5 * k; q <= r; q += 0.5) { const x = cx + Math.cos(t) * q, y = cy + Math.sin(t) * q * 0.72; p.set(x, y, ...(LOOK.sword ? [q > r - 1.2 ? '#fff6cf' : k > 0.6 ? '#ffd27a' : '#e8963a', true] : [q > r - 1.2 ? '#f4fbf6' : k > 0.6 ? '#bfe3dc' : '#7fb8b8'])); } }
}
function shield(p, x, y, sx = 1, back = false) { // sx squeezes it when it is seen from the side
  const L = LOOK.shield; part(p, INK, (q) => {
    if (!L) { // pointed, with a small lantern on it
      const at = (d, c) => q.poly([[-7, -7.4], [0, -8.2], [7, -7.4], [7, 0], [4.6, 5.4], [0, 9], [-4.6, 5.4], [-7, 0]].map(([a, b]) => [x + a * (1 - d / 7) * sx, y + b * (1 - d / 8) - (d ? 0.3 : 0)]), c); at(0, BRASS[2]); q.line(x - 6 * sx, y - 6.6, x - 6 * sx, y, BRASS[3]); at(2, back ? BOOT[1] : TEAL[1]); if (back) { q.line(x - 1, y - 4, x - 1, y + 3, BRASS[1]); return; } at(3, TEAL[2]); // always this color, whatever the cloak: so it matches its button (art/gear.js)
      q.rect(x - 1, y - 4, 3, 1, BRASS[2]); q.rect(x - (sx > 0.8 ? 2 : 1), y - 3, sx > 0.8 ? 5 : 3, 1, BRASS[3]); q.rect(x - 1, y - 2, 3, 4, '#ffb84a', true); q.rect(x, y - 1, 1, 2, '#fff6cf', true); q.rect(x - (sx > 0.8 ? 2 : 1), y + 2, sx > 0.8 ? 5 : 3, 1, BRASS[2]); return;
    }
    if (L < 3) for (const [a, b] of [[0, -8.6], [0, 8.6], [-7.8, 0], [7.8, 0], [-5.6, -6], [5.6, -6], [-5.6, 6], [5.6, 6]]) q.rect(x + a * sx - 1, y + b - 1, 2, 2, BRASS[a + b < 0 ? 3 : 2]); // studs round the rim
    orb(q, x, y, 6.6 * sx + 0.3, 7.2, L > 2 ? STEEL : BRASS, 0.3); if (back) { orb(q, x, y, 5 * sx + 0.3, 5.6, BOOT); q.line(x - 1, y - 3, x - 1, y + 3, BRASS[1]); return; }
    if (L > 2) { orb(q, x, y, 5.4 * sx + 0.3, 6, SEA, 0.1); for (let i = 0; i < 8; i++) q.line(x + Math.cos(i * 0.785) * 2.6 * sx, y + Math.sin(i * 0.785) * 2.8, x + Math.cos(i * 0.785) * 4.9 * sx, y + Math.sin(i * 0.785) * 5.3, '#ffb43c', 1, true); q.ellipse(x, y, 2.6 * sx + 0.3, 2.8, '#ffd968', true); q.set(x, y, '#ffffff', true); q.set(x - 1, y - 1, '#ffffff', true); return; } // one bold sun
    if (L > 1) { orb(q, x, y, 5.4 * sx + 0.3, 6, MIRROR, 0.15); for (const o of [0, 1, 4]) q.line(x - 3 * sx + o, y + 3 - o * 0.4, x + 1 * sx + o * 0.6, y - 4 + o * 0.5, '#ffffff'); return; }
    orb(q, x, y, 5 * sx + 0.3, 5.6, RUST, 0.1); for (let i = 0; i < 8; i++) q.line(x + Math.cos(i * 0.785) * 2 * sx, y + Math.sin(i * 0.785) * 2, x + Math.cos(i * 0.785) * 4.4 * sx, y + Math.sin(i * 0.785) * 4.6, BRASS[2]); q.ellipse(x, y, 2 * sx + 0.3, 2.2, '#ffe08a', true); q.set(x, y, '#fff6cf', true);
  });
}
export function lantern(p, x, y, on = 1) { // 5 wide, 7 tall, hangs from (x, y). on: below 1 it burns low, 0 is out
  if (on && on < 1) { const L = LOOK.lantern; part(p, INK, (q) => { q.set(x, y, BRASS[1]); q.rect(x - 2, y + 1, 5, 1, BRASS[2]); if (L) q.rect(x - 3, y + 2, 7, 5, BRASS[1]); else q.rect(x - 2, y + 2, 5, 3, BRASS[1]); q.rect(x - 1, y + 3, 2, 2, '#e8963a', true); q.rect(x - (L ? 3 : 2), y + (L ? 7 : 5), L ? 7 : 5, 1, BRASS[1]); if (L > 1) for (const s of [-1, 1]) q.line(x + s * 4, y + 4, x + s * 5, y + 6, BRASS[2]); }); return; }
  if (LOOK.lantern && on) { const G = LOOK.lantern > 1; part(p, INK, (q) => { q.set(x, y, BRASS[1]); q.rect(x - 2, y + 1, 5, 1, BRASS[3]); q.rect(x - 3, y + 2, 7, 5, G ? '#ffd27a' : '#ff9a3c', !G); q.rect(x - 2, y + 3, G ? 5 : 4, 3, G ? '#ffe08a' : '#fff3c4', true); q.set(x - 1, y + 2, '#fff3c4', !G); if (G) q.set(x, y + 4, '#fffbe6', true); q.rect(x - 3, y + 7, 7, 1, BRASS[2]); if (LOOK.lantern === 2) for (const s of [-1, 1]) { q.line(x + s * 4, y + 4, x + s * 6, y + 1, BRASS[3]); q.set(x + s * 5, y + 4, BRASS[2]); q.set(x + s * 6, y + 2, BRASS[2]); } /* the wings are brass: if they glowed, the shine would swallow them */ if (LOOK.lantern > 2) { q.rect(x - 3, y + 2, 7, 5, '#c8642c', true); q.rect(x - 2, y + 4, 5, 1, '#ffd24a', true); q.rect(x, y + 2, 1, 5, '#ffd24a', true); q.set(x, y + 4, '#ffffff', true); for (const [a, b] of [[-5, 1], [5, 1], [-6, 4], [6, 4], [-5, 7], [5, 7]]) q.set(x + a, y + b, '#ffc85a', true); } }); return; } // the best: a bright star in it, with rays outside
  part(p, INK, (q) => { q.set(x, y, BRASS[1]); q.rect(x - 1, y + 1, 3, 1, BRASS[2]); q.rect(x - 2, y + 2, 5, 3, on ? '#ffd27a' : '#6d7f8a', !!on); if (on) q.rect(x - 1, y + 2, 2, 2, '#fff3c4', true); q.set(x + 2, y + 3, on ? '#f09a3e' : '#4a5270', !!on); q.rect(x - 2, y + 5, 5, 1, BRASS[1]); });
}
// the turned-down top of Marlo's boots
const cuff = (p, x, y, w) => { p.rect(x, y, w, 1, TEAL[2]); p.rect(x, y, 2, 1, TEAL[3]); };
function boot(p, x, y, lift = 0, dir = 'f') { // x = middle of the foot, y = ground row
  const B = FEET || BOOT; y -= lift; p.rect(x - 2, y - 7, 4, 4, PLATE[0]); p.rect(x - 2, y - 7, 2, 4, PLATE[1]); p.rect(x - 2, y - 4, 5, 3, B[1]); p.rect(x - 2, y - 4, 2, 2, B[3]); p.set(x, y - 4, B[2]); if (FEET) cuff(p, x - 2, y - 5, 5);
  if (dir === 'f') { p.rect(x - 2, y - 1, 6, 1, BOOT[0]); p.rect(x, y - 2, 4, 1, B[2]); } else p.rect(x - 2, y - 1, 5, 1, BOOT[0]);
}
// a leg in the middle of a step. foot: [x, lift, tilt], tilt 1 = toes up (the heel comes down first), -1 = heel up (pushing off), 0 = flat. (hx, hy) is the hip
function stepLeg(p, hx, hy, x, y, tilt, dir) {
  const B = FEET || BOOT, ax = x - (tilt < 0 ? 1 : 0), ay = y - (tilt < 0 ? 6 : 4), kx = (hx + ax) / 2 + 1.5, ky = (hy + ay) / 2; // the knee bends the way he walks
  p.line(hx, hy, kx, ky, PLATE[1], 4); p.line(kx, ky, ax, ay, PLATE[0], 4); p.line(kx - 1, ky, ax - 1, ay, PLATE[1], 2);
  if (tilt < 0) { p.poly([[x - 4, y - 6], [x + 1, y - 7], [x + 4, y - 2], [x + 4, y], [x + 1, y]], B[1]); p.line(x - 3, y - 6, x + 1, y - 1, B[3], 1); p.line(x - 4, y - 5, x + 1, y, BOOT[0], 1); p.rect(x + 1, y, 4, 1, BOOT[0]); if (FEET) cuff(p, x - 4, y - 7, 5); }
  else { p.rect(x - 2, y - 4, 5, 4, B[1]); p.rect(x - 2, y - 4, 2, 3, B[3]); p.set(x, y - 4, B[2]); if (FEET) cuff(p, x - 2, y - 5, 5); if (dir === 'b' && !tilt) p.rect(x - 2, y, 6, 1, BOOT[0]); else { p.rect(x + 1, y - 2 - tilt, 4, 2, B[2]); p.rect(x - 2, y, 3, 1, BOOT[0]); p.rect(x + 1, y - tilt, 5, 1, BOOT[0]); } }
}
// a hat, on top of the hair. (x, y) is the middle of the head
export const FELT = ['#3a2028', '#5e3530', '#8a5038', '#b8784c'], TIN = ['#4a5270', '#7f8fa8', '#c2d2da', '#f4fbf6'], REED = ['#5a4a2c', '#8e7a48', '#c8b478', '#ece0b0'], NAVY = ['#141c34', '#22345c', '#345488', '#6488b8'], GILT = ['#8a4a20', '#cc8428', '#f4bc48', '#fff0a8'], PLUME = ['#6e2230', '#a8383a', '#d8694e', '#f4a07a'];
function hat(p, x, y, dir) {
  const b = dir === 'b', w = b ? -1 : 1; if (HAT === 'brim') { // a traveller's hat with a feather
    part(p, INK, (q) => { q.line(x - 4 * w, y - 6, x - 9 * w, y - 13, PLUME[1], 2); q.line(x - 5 * w, y - 8, x - 10 * w, y - 13, PLUME[2], 2); q.line(x - 7 * w, y - 11, x - 11 * w, y - 14, PLUME[3]); });
    part(p, INK, (q) => { orb(q, x, y - 3, 10, 2.6, FELT, 0.15); }); part(p, INK, (q) => { cloth(q, [[y - 10, x - 3, x + 4], [y - 8, x - 5, x + 5], [y - 4, x - 5, x + 6]], FELT); q.rect(x - 5, y - 5, 11, 1, GILT[2]); });
  } else if (HAT === 'miner') { // a tin helmet with a lamp on it
    part(p, INK, (q) => { orb(q, x, y - 4, 6.8, 5.2, TIN, 0.1); q.rect(x - 7, y - 2, 15, 5, null); q.rect(x - 8, y - 3, 17, 2, TIN[1]); q.rect(x - 8, y - 3, 8, 1, TIN[3]); q.line(x, y - 9, x, y - 4, TIN[3]); });
    if (!b) part(p, INK, (q) => { q.rect(x + 1, y - 6, 4, 4, GILT[1]); q.rect(x + 2, y - 5, 2, 2, '#fff6cf', true); });
  } else if (HAT === 'fisher') { // soft straw-coloured felt, with a fly hooked into the band
    part(p, INK, (q) => { cloth(q, [[y - 9, x - 4, x + 4], [y - 7, x - 5, x + 6], [y - 4, x - 6, x + 6], [y - 1, x - 10, x + 10]], REED); q.rect(x - 6, y - 5, 12, 1, REED[0]); if (!b) { q.rect(x + 2, y - 7, 2, 2, PLUME[2]); q.set(x + 4, y - 8, PLUME[3]); } });
  } else if (HAT === 'captain') { // the harbormaster's old one: dark blue, a white band, a brass anchor and a peak
    part(p, INK, (q) => { cloth(q, [[y - 10, x - 7, x + 7], [y - 8, x - 8, x + 8], [y - 6, x - 6, x + 7]], NAVY); q.rect(x - 6, y - 6, 13, 3, '#f2ece0'); q.rect(x + 3, y - 6, 4, 3, '#c9c0b4'); });
    if (!b) part(p, INK, (q) => { q.rect(x - 2, y - 3, 10, 2, NAVY[0]); q.line(x - 1, y - 3, x + 6, y - 3, NAVY[2]); }); if (!b) { p.rect(x + 1, y - 8, 1, 4, GILT[2]); p.rect(x, y - 5, 3, 1, GILT[2]); p.set(x + 1, y - 9, GILT[3]); }
  } else if (HAT === 'crown') part(p, INK, (q) => { q.rect(x - 6, y - 6, 13, 4, GILT[2]); q.rect(x - 6, y - 6, 5, 4, GILT[3]); q.rect(x - 6, y - 3, 13, 1, GILT[1]); for (const k of [-6, 0, 5]) { q.poly([[x + k - 1, y - 6], [x + k + 2, y - 6], [x + k + 0.5, y - 11]], GILT[k < 0 ? 3 : 2]); } q.rect(x, y - 5, 2, 2, PLUME[2]); }); // the king's, from an old play
}
function head(p, x, y, dir, mood = 'open') { // x, y = middle of the head
  part(p, INK, (q) => {
    if (mood === 'bowed' && dir === 'f') { // looking down: more hair, and the face low and small
      orb(q, x, y - 0.5, 6.3, 6.2, HAIR); orb(q, x + 0.5, y + 3, 4.6, 3.2, SKIN, 0.3); q.rect(x - 5, y - 1, 10, 2, HAIR[2]); q.rect(x - 4, y - 3, 7, 2, HAIR[3]); q.rect(x - 5, y + 1, 2, 3, HAIR[1]); q.rect(x - 2, y + 1, 2, 1, HAIR[2]); q.rect(x + 2, y + 1, 1, 1, HAIR[1]); q.rect(x + 4, y + 1, 2, 2, HAIR[1]);
      q.rect(x - 2, y + 3, 2, 1, INK); q.rect(x + 2, y + 3, 2, 1, INK); q.rect(x, y - 7, 2, 1, HAIR[2]); q.set(x + 2, y - 8, HAIR[2]); q.rect(x + 3, y - 6, 2, 1, HAIR[1]); q.rect(x - 6, y - 3, 1, 2, HAIR[3]); return;
    }
    if (dir === 'b') { orb(q, x, y - 0.5, 6.3, 6.2, HAIR); q.rect(x - 4, y + 4, 9, 2, HAIR[0]); q.set(x + 6, y + 2, SKIN[1]); q.set(x + 6, y + 1, SKIN[2]); for (const [a, b] of [[-3, -3], [0, -4], [3, -1], [-1, 1], [-4, 2], [2, 3]]) q.line(x + a, y + b, x + a - 1, y + b + 2, HAIR[a < 0 ? 3 : 1]); q.rect(x + 1, y - 7, 2, 1, HAIR[2]); q.set(x + 3, y - 8, HAIR[2]); q.rect(x + 4, y - 6, 2, 1, HAIR[1]); q.rect(x - 6, y - 3, 1, 2, HAIR[3]); return; }
    orb(q, x, y - 0.5, 6.3, 6.2, HAIR);
    orb(q, x + 1.5, y + 1.5, 4.7, 4.4, SKIN, 0.32); // the face looks a little right
    q.rect(x - 3, y - 3, 8, 2, HAIR[2]); q.rect(x - 4, y - 4, 6, 2, HAIR[3]); q.set(x - 3, y - 1, HAIR[2]); q.set(x - 2, y - 1, HAIR[1]); q.set(x + 2, y - 1, HAIR[2]); q.set(x + 5, y - 1, HAIR[1]); q.rect(x - 5, y - 1, 2, 4, HAIR[1]); q.rect(x + 1, y - 7, 2, 1, HAIR[2]); q.set(x + 3, y - 8, HAIR[2]); q.rect(x + 4, y - 6, 2, 1, HAIR[1]); q.rect(x - 6, y - 3, 1, 2, HAIR[3]);
    q.set(x - 3, y + 2, SKIN[2]); q.set(x - 3, y + 3, SKIN[1]);
    if (mood === 'shut') { q.rect(x - 1, y + 2, 2, 1, INK); q.rect(x + 3, y + 2, 2, 1, INK); }
    else { q.rect(x, y + 1, 1, 2, INK); q.rect(x + 4, y + 1, 1, 2, INK); q.set(x - 1, y + 1, '#fff4e4'); q.set(x + 3, y + 1, '#fff4e4'); if (mood === 'fierce') { q.rect(x - 1, y, 2, 1, HAIR[0]); q.rect(x + 3, y, 2, 1, HAIR[0]); } }
    q.set(x + 2, y + 3, SKIN[1]); q.set(x + 1, y + 5, SKIN[0]); q.set(x + 2, y + 5, SKIN[0]); q.set(x - 1, y + 4, '#e8906e'); q.set(x + 5, y + 4, '#d9805f');
  });
}
const stand = { y: 0, x: 0, sq: 0, lean: 0, L: [-3, 0], R: [3, 0], hand: [-10, -13], ang: 122, sh: [9, -14], sx: 0.9, sway: 0, head: [0, 0], mood: 'open', flap: 0 };
function pose(p, o, dir) {
  const s = { ...stand, ...o, ...(dir === 'b' ? o.B : null) }, G = 52, X = 36 + s.x, hip = G - 8 + s.sq + s.y, top = hip - 11, lx = s.lean, cx = X + lx, b = dir === 'b';
  const bx = b && !s.B ? -1 : 1, hand = [X + s.hand[0] * bx, G + s.hand[1] + s.y], sh = [X + s.sh[0] * bx, G + s.sh[1] + s.y], ang = b && !s.B ? 180 - s.ang : s.ang; // B: a pose of its own for the back view, in plain screen directions
  const w = b ? -1 : 1, shoulderW = [cx - 6 * w, top + 4], shoulderS = [cx + 6 * w, top + 4];
  const k = s.pool || 0, capeRows = [[top, cx - 6, cx + 6], [top + 4, cx - 8, cx + 8], [hip, X - 8 - k - s.sway, X + 8 + k - s.sway], [hip + 3 + s.flap, X - 9 - k * 2 - s.sway * 2, X + 8 + k * 2 - s.sway * 2]]; // pool: how far the cape spreads on the ground
  const arm = (from, to) => { part(p, INK, (q) => { const mx = (from[0] + to[0]) / 2 + (to[0] < from[0] ? -1 : 1), my = (from[1] + to[1]) / 2 + 1; q.line(from[0], from[1], mx, my, PLATE[1], 3); q.line(mx, my, to[0], to[1], PLATE[2], 3); }); part(p, null, (q) => { orb(q, to[0], to[1], 2.2, 2.2, BOOT, 0.2); }); };
  const blade = () => { arm(shoulderW, hand); sword(p, hand[0], hand[1], ang); orb(p, hand[0], hand[1], 1.9, 1.9, BOOT, 0.25); };
  if (s.smear && !s.smearTop) { const [r, a, c] = s.smear; smear(p, X, G - 15 + s.y, r, a, c); }
  if (b) { if (s.front !== false) { arm(shoulderS, sh); shield(p, sh[0], sh[1], s.sx, true); blade(); } }
  else part(p, INK, (q) => cloth(q, capeRows, CLOAK.map((_, i) => CLOAK[Math.max(0, i - 1)]), 3 + s.sway));
  if (s.kneel) { if (!b) part(p, INK, (q) => { orb(q, X - 9, G - 2, 3.4, 2.2, FEET || BOOT, 0.1); q.line(X - 6, G - 3, X - 1, G - 3, PLATE[1], 3); }); } // one leg back on the ground
  else if (s.far) for (const [f, h] of [[s.far, s.farHip], [s.near, -s.farHip]]) part(p, INK, (q) => stepLeg(q, X + h, hip - 1, X + f[0], G - f[1], f[2], dir));
  else { part(p, INK, (q) => { boot(q, X + s.L[0], G, s.L[1], dir); }); part(p, INK, (q) => { boot(q, X + s.R[0], G, s.R[1], dir); }); }
  if (!b) {
    part(p, INK, (q) => { // plate, belt, tassets
      cloth(q, [[top + 1, cx - 5, cx + 5], [hip - 2, (cx + X) / 2 - 5, (cx + X) / 2 + 5], [hip + 2, X - 6, X + 6]], PLATE); q.rect(X - 5, hip - 2, 11, 1, BOOT[1]); q.rect(X, hip - 2, 2, 1, BRASS[3]);
      q.line(cx + 1, top + 3, X + 1, hip - 3, PLATE[3]); q.line(cx - 4, top + 7, cx + 5, top + 7, BRASS[1]); q.rect(X - 6, hip + 2, 13, 1, BRASS[1]); q.set(X - 6, hip + 2, BRASS[3]); q.line(X, hip, X, hip + 2, PLATE[0]);
    });
    part(p, INK, (q) => { cloth(q, [[top - 1, cx - 6, cx + 6], [top + 2, cx - 7, cx + 7], [top + 4, cx - 7, cx + 7]], CLOAK); q.rect(cx - 2, top + 3, 6, 2, null); q.rect(cx, top + 2, 2, 2, BRASS[2]); q.set(cx, top + 2, BRASS[3]); }); // the hood lies round the shoulders
  }
  if (b) { part(p, INK, (q) => { cloth(q, capeRows, CLOAK, 3 + s.sway); for (let x = capeRows[3][1]; x <= capeRows[3][2]; x++) if (q.has(x, hip + 3 + s.flap)) q.set(x, hip + 3 + s.flap, BRASS[x < X - 2 ? 2 : 1]); }); part(p, CLOAK[0], (q) => { q.poly([[cx - 6, top + 1], [cx + 6, top + 1], [cx + 3, top + 6], [cx, top + 8], [cx - 3, top + 6]], CLOAK[1]); q.line(cx - 5, top + 1, cx - 1, top + 6, CLOAK[3]); q.rect(cx - 3, top + 1, 5, 2, CLOAK[2]); }); }
  if (s.kneel && !b) part(p, INK, (q) => { q.line(X, hip - 2, X + 5, G - 9, PLATE[1], 4); q.rect(X + 3, G - 8, 4, 5, PLATE[1]); q.rect(X + 3, G - 8, 2, 5, PLATE[2]); orb(q, X + 5, G - 9, 2.8, 2.6, PLATE, 0.3); q.rect(X + 2, G - 3, 7, 2, (FEET || BOOT)[2]); q.rect(X + 2, G - 1, 8, 1, BOOT[0]); }); // the other knee up
  lantern(p, X + (b ? 8 : -6) + (s.swing || 0) - (b && !s.far ? s.sway : 0) - (s.kneel && !b ? 1 : 0), Math.min(hip - 1 + (b ? 1 : 0), G - (LOOK.lantern ? 8 : 6)), s.lamp ?? 1); if (s.set) lantern(p, X + s.set[0] * bx, G - 7 + s.set[1]);
  if (!b && s.headLow) blade();
  head(p, cx + s.head[0], top - 5 + s.head[1], dir, s.mood); if (HAT) hat(p, cx + s.head[0], top - 5 + s.head[1], dir);
  if (!b) { if (!s.headLow) blade(); if (s.smear && s.smearTop) { const [r, a, c] = s.smear; smear(p, X, G - 13 + s.y, r, a, c); sword(p, hand[0], hand[1], ang); } arm(shoulderS, sh); shield(p, sh[0], sh[1], s.sx); }
}
const frames = (list, base = {}) => ({ n: list.length, draw(p, i, dir) { pose(p, { ...base, ...list[i] }, dir); p.outline(INK); } });
// The walk: eight pictures to a stride. The foot that is down slides back evenly while the other swings through, and the head stays nearly level.
// FOOT: one foot over the stride: [forward, lift, tilt]
const FOOT = [[7, 0, 1], [5, 0, 0], [1, 0, 0], [-3, 0, 0], [-7, 0, -1], [-7, 3, -1], [-1, 4, -1], [5, 2, 0]], SWING = [-1, -.8, -.1, .6, 1, .8, .1, -.6]; // SWING: his sword arm, against the leg on its side
const walk = FOOT.map((_, i) => {
  const a = FOOT[i], c = FOOT[(i + 4) % 8], w = SWING[i], at = (f, x, deep) => [x + f[0], f[1] + Math.round(f[0] / 7 * deep), f[2]], y = [-1, 0, -1, -2][i % 4], R = Math.round; // deep: a foot further from the camera stands higher up in the picture
  return { y, head: [0, [0, 0, 0, 1][i % 4]], lean: 1, sway: [1, 2, 3, 2][i % 4], flap: [0, 0, -1, -1][i % 4], swing: R(-w * 1.4), far: at(c, 2, -1), near: at(a, -2, -1), farHip: 2, hand: [-10 + R(w * 3), -14 + R(Math.abs(w))], ang: 126 - R(w * 12), sh: [9 - R(w * 2), -15],
    B: { far: at(c, -2, 1), near: at(a, 2, 1), farHip: -2, hand: [11 + R(w * 2), -14 + R(Math.abs(w))], ang: 44 - R(w * 8), sh: [-9 - R(w * 2), -15] } };
});
function tumble(p, i, dir) { // a dive, over one shoulder, up again, to the right
  if (i === 0) return pose(p, { sq: 3, y: 0, lean: 4, head: [2, 2], hand: [-7, -9], ang: 150, sh: [7, -10], mood: 'fierce', L: [-5, 0], sway: 3 }, dir); if (i === 5) return pose(p, { sq: 3, lean: 1, hand: [-9, -8], ang: 40, sh: [8, -10], sway: -2 }, dir);
  // seen from the side. Joints: shoulder, back, hip | knee and foot of each leg | head and where it looks | hand and blade | shield | cape
  const T = TUMBLE[i - 1], back = dir === 'b', limb = (pts, ramp, w) => part(p, INK, (q) => { for (let k = 0; k + 1 < pts.length; k++) q.line(...pts[k], ...pts[k + 1], ramp[k ? 1 : 2], w); });
  const leg = ([knee, foot]) => { limb([T.hip, knee, foot], PLATE, 4); part(p, INK, (q) => { orb(q, ...foot, 3.4, 2.7, FEET || BOOT, 0.25); }); };
  if (back) shield(p, ...T.sh, 0.8, true); leg(T.far);
  part(p, INK, (q) => { q.poly(T.cape, CLOAK[1]); q.line(...T.cape[1], ...T.cape[2], BRASS[1]); q.line(...T.cape[0], ...T.cape[1], CLOAK[2]); });
  part(p, INK, (q) => { for (let k = 0; k <= 12; k++) { const t = k / 12, m = (a) => (1 - t) ** 2 * T.top[a] + 2 * t * (1 - t) * T.mid[a] + t * t * T.hip[a]; orb(q, m(0), m(1), 5.6, 5.4, CLOAK, 0.02); } });
  leg(T.near); limb([T.top, T.hand], PLATE, 3); sword(p, ...T.hand, T.ang, 13); orb(p, ...T.hand, 2, 2, BOOT, 0.2); if (!back) shield(p, ...T.sh, 0.7); p.rect(T.hip[0] - 1, T.hip[1] - 1, 3, 3, '#ffd27a', true);
  part(p, INK, (q) => { const [x, y] = T.head, c = Math.cos(T.look), n = Math.sin(T.look); orb(q, x, y, 5.6, 5.4, HAIR, 0.1); if (!back) { orb(q, x + c * 2, y + n * 2, 3.7, 3.6, SKIN, 0.3); q.rect(x + c * 3 - n * 1.6, y + n * 3 + c * 1.6 - 1, 2, 1, INK); } for (const k of [2.4, 3.1, 3.8]) q.line(x + Math.cos(T.look + k) * 4, y + Math.sin(T.look + k) * 4, x + Math.cos(T.look + k) * 7, y + Math.sin(T.look + k) * 7, HAIR[2]); });
  if (HAT) part(p, INK, (q) => { const [x, y] = T.head, a = T.look - 1.6, R = { brim: FELT, miner: TIN, crown: GILT, fisher: REED, captain: NAVY }[HAT]; orb(q, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 4.6, 4.2, R, 0.1); }); // he holds on to it
  for (let k = 0; k < 3; k++) p.set(16 - k * 3 - i, 50 - (k + i) % 3, '#8d8a96');
}
const TUMBLE = [
  { top: [41, 40], mid: [36, 32], hip: [28, 38], near: [[23, 43], [16, 45]], far: [[21, 38], [14, 37]], head: [47, 41], look: 0.7, hand: [47, 50], ang: 4, sh: [35, 43], cape: [[40, 34], [22, 26], [16, 32], [30, 40]] },
  { top: [33, 46], mid: [26, 36], hip: [36, 33], near: [[45, 35], [46, 43]], far: [[43, 30], [51, 33]], head: [41, 46], look: -0.4, hand: [50, 48], ang: 8, sh: [31, 40], cape: [[28, 44], [20, 34], [26, 27], [37, 29]] },
  { top: [26, 43], mid: [32, 52], hip: [39, 45], near: [[43, 37], [50, 38]], far: [[39, 35], [46, 31]], head: [27, 36], look: -0.2, hand: [36, 36], ang: -75, sh: [31, 45], cape: [[23, 42], [16, 47], [18, 51], [36, 51]] },
  { top: [34, 36], mid: [25, 41], hip: [33, 46], near: [[42, 42], [41, 49]], far: [[39, 45], [33, 50]], head: [38, 30], look: 0.2, hand: [26, 45], ang: 165, sh: [40, 41], cape: [[31, 34], [17, 44], [18, 51], [32, 50]] },
];
const KNEEL = { kneel: true, sq: 3, lean: -3, pool: 1, flap: 1, head: [-2, 4], hand: [-14, -15], ang: 90, sh: [14, -8], sx: 0.55, lamp: 0.5, mood: 'bowed' };
const anims = {
  idle: { ...frames([{}, { y: 0, head: [0, 1], hand: [-10, -12], sh: [9, -13] }, { head: [0, 1], hand: [-10, -12], sh: [9, -13], flap: 1, sway: 1 }, { sway: 1 }]), fps: 5 },
  walk: { ...frames(walk), fps: 12.7 }, // two steps to a stride, in time with the sound of his boots (actors.js)
  atk1: { ...frames([
    { lean: -2, hand: [-12, -20], ang: 215, sh: [8, -13], L: [-4, 0], sway: -1, mood: 'fierce' }, { lean: -3, x: -1, hand: [-13, -22], ang: 235, sh: [7, -12], L: [-4, 0], R: [4, 0], sway: -2, mood: 'fierce' },
    { lean: 4, x: 2, hand: [10, -9], ang: 28, sh: [4, -16], sx: 0.6, L: [-6, 0], R: [5, 0], sway: 3, smear: [27, 150, -5], mood: 'fierce', sq: 1, B: { hand: [-3, -23], ang: 215, sh: [-10, -14], sx: 0.8, sway: 1, smear: [28, 10, -150] } }, { lean: 4, x: 2, hand: [12, -11], ang: -15, sh: [2, -15], sx: 0.6, L: [-6, 0], R: [5, 0], sway: 2, mood: 'fierce', sq: 1, B: { hand: [-9, -20], ang: 195, sh: [-9, -12], sx: 0.8, sway: 0 } }, { lean: 2, x: 1, hand: [9, -11], ang: -5, sh: [6, -14], sx: 0.8, L: [-4, 0], R: [4, 0], sway: 1 }]), fps: 16, loop: false },
  atk2: { ...frames([
    { lean: 3, x: 1, hand: [12, -14], ang: -40, sh: [3, -14], sx: 0.6, L: [-5, 0], R: [5, 0], sway: 1, mood: 'fierce' }, { lean: 2, x: 1, hand: [11, -19], ang: -65, sh: [3, -13], sx: 0.6, L: [-5, 0], R: [5, 0], sway: -1, mood: 'fierce', sq: 1 },
    { lean: 3, x: 3, hand: [-6, -9], ang: 165, sh: [9, -15], L: [-7, 0], R: [5, 0], sway: 3, smear: [27, 0, 160], mood: 'fierce', sq: 1, B: { hand: [11, -19], ang: -25, sh: [-9, -14], sway: 2, smear: [28, -165, -5] } }, { lean: 1, x: 3, hand: [-12, -13], ang: 195, sh: [9, -15], L: [-7, 0], R: [5, 0], sway: 1, mood: 'fierce', sq: 1 }, { lean: 0, x: 1, hand: [-12, -13], ang: 150, L: [-4, 0], R: [4, 0] }]), fps: 16, loop: false },
  atk3: { ...frames([
    { lean: -1, hand: [-9, -24], ang: 250, sh: [8, -13], mood: 'fierce' }, { lean: -2, y: -2, hand: [-6, -30], ang: 265, sh: [8, -15], sway: -1, L: [-3, 1], R: [3, 1], mood: 'fierce' }, { lean: -2, y: -4, hand: [-4, -31], ang: 255, sh: [8, -16], sway: -2, L: [-3, 4], R: [4, 3], flap: 1, mood: 'fierce' },
    { lean: 5, x: 3, sq: 4, hand: [13, -6], ang: 38, sh: [2, -10], sx: 0.7, L: [-8, 0], R: [5, 0], sway: 4, flap: -2, head: [1, 2], smear: [28, -110, 30], mood: 'fierce', B: { hand: [13, -13], ang: -22, sh: [-7, -9], sway: 3, smear: [28, -150, -20] } }, { lean: 5, x: 3, sq: 4, hand: [13, -5], ang: 40, sh: [2, -10], sx: 0.7, L: [-8, 0], R: [5, 0], sway: 1, head: [1, 2], mood: 'shut', B: { hand: [13, -12], ang: -18, sh: [-7, -9] } }, { lean: 2, x: 1, sq: 2, hand: [9, -9], ang: 45, sh: [6, -12], L: [-5, 0], R: [4, 0] }]), fps: 14, loop: false },
  roll: { n: 6, fps: 16, loop: false, draw(p, i, dir) { tumble(p, i, dir); p.outline(INK); } },
  bash: { ...frames([
    { lean: -2, x: -2, hand: [-11, -11], ang: 120, sh: [4, -14], sx: 0.9, sway: -2, sq: 1, mood: 'fierce' }, { lean: -3, x: -3, hand: [-12, -11], ang: 130, sh: [3, -13], sx: 1, sway: -2, sq: 2, L: [-5, 0], mood: 'fierce' },
    { lean: 5, x: 4, hand: [-9, -13], ang: 165, sh: [15, -14], sx: 1.1, sway: 5, sq: 1, L: [-9, 0], R: [6, 0], mood: 'fierce', B: { hand: [-9, -9], ang: 150, sh: [15, -19], sx: 1.1, sway: 4 } }, { lean: 5, x: 5, hand: [-9, -12], ang: 160, sh: [15, -14], sx: 1.1, sway: 3, sq: 1, L: [-9, 0], R: [6, 0], mood: 'fierce', B: { hand: [-9, -9], ang: 150, sh: [15, -19], sway: 3 } }, { lean: 2, x: 2, hand: [-10, -12], ang: 90, sh: [11, -14], L: [-5, 0], R: [4, 0], sway: 1 }]), fps: 14, loop: false },
  plant: { ...frames([
    { lean: 1, sq: 2, sh: [7, -11], hand: [-9, -9], ang: 70 }, { lean: 3, sq: 5, x: 0, head: [1, 1], hand: [-10, -6], ang: 150, sh: [-2, -9], sx: 0.7, set: [13, -5], B: { set: [13, -13], hand: [11, -8], ang: 60, sh: [-8, -8] }, L: [-5, 0], R: [5, 0] }, { lean: 5, sq: 6, head: [2, 2], hand: [-10, -6], ang: 155, sh: [-3, -8], sx: 0.7, set: [14, 0], B: { set: [13, -8], hand: [11, -7], ang: 60, sh: [-8, -7] }, L: [-6, 0], R: [5, 0], mood: 'shut' }, { lean: 4, sq: 6, head: [1, 1], hand: [-10, -6], ang: 155, sh: [-1, -8], sx: 0.7, set: [14, 0], B: { set: [13, -8], hand: [11, -7], ang: 60, sh: [-8, -7] }, L: [-6, 0], R: [5, 0] }, { lean: 1, sq: 2, hand: [-10, -10], ang: 90, sh: [7, -12], set: [14, 0], B: { set: [13, -8], hand: [11, -7], ang: 60, sh: [-8, -7] } }]), fps: 10, loop: false },
  hurt: { ...frames([{ lean: -4, x: -1, head: [-2, 0], hand: [-13, -17], ang: 160, sh: [10, -18], sway: -3, L: [-2, 0], R: [5, 2], mood: 'shut' }, { lean: -2, head: [-1, 1], hand: [-12, -13], ang: 100, sh: [9, -15], sway: -1, mood: 'shut' }]), fps: 10, loop: false },
  // down on one knee, held up by his sword, his head bowed and the lantern low
  fall: { ...frames([{ lean: -3, head: [-2, 0], hand: [-12, -14], ang: 120, sh: [9, -12], sway: -2, mood: 'shut' }, { lean: 1, sq: 3, head: [1, 1], hand: [-12, -18], ang: 100, sh: [9, -10], mood: 'shut', L: [-5, 0], R: [4, 0] }, { ...KNEEL, sq: 2, head: [0, 1], hand: [-14, -17], sh: [12, -9], sx: 0.8, lamp: 1, mood: 'shut' }, { ...KNEEL, sq: 4, head: [-2, 4] }, { ...KNEEL }, { ...KNEEL, head: [-2, 5] }]), fps: 7, loop: false },
};
// one of his hats by itself, for the journal: the same drawing that he wears. 24 px wide
export function hatPic(k, p, y = 19) { const was = HAT; HAT = k; hat(p, k === 'brim' ? 13 : 11, y, 'f'); HAT = was; }
const made = new Map();
// the hero with his gear as good as it is by now: { sword, shield, lantern }. Drawn the first time it is needed
export function wardenOf(gear, dye = '', hat = '', quick = false) { const k = `${gear.sword}${gear.shield}${gear.lantern}${dye}/${hat}${quick ? '+' : ''}`; if (!made.has(k)) {
  const look = { ...gear }, cloak = CLOAKS[dye] || CLOAKS[''], dressed = (draw) => (...a) => { const was = [LOOK, CLOAK, HAT, FEET]; [LOOK, CLOAK, HAT, FEET] = [look, cloak, hat, quick ? QUICK : null]; try { draw(...a); } finally { [LOOK, CLOAK, HAT, FEET] = was; } }; // a sheet is drawn long after it is made, so each picture puts his things on for itself
  made.set(k, sheet({ w: 72, h: 64, foot: 12, anims: Object.fromEntries(Object.entries(anims).map(([n, an]) => [n, { ...an, draw: dressed(an.draw) }])) }));
} return made.get(k); }
export const warden = wardenOf(LOOK), wardenBest = import.meta.url.startsWith('file:') ? wardenOf({ sword: 2, shield: 2, lantern: 2 }) : null, wardenBetter = wardenBest && wardenOf({ sword: 1, shield: 1, lantern: 1 }), wardenHats = wardenBest && ['brim', 'miner', 'crown', 'fisher'].map(h => wardenOf(LOOK, '', h)); export const [wardenBrim, wardenMiner, wardenCrown, wardenFisher] = wardenHats || []; // these only for tools/sheet.mjs
