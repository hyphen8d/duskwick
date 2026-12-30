// How the five big bosses come in. Each scene: init(C) sets the hall, step(C, t, dt) plays it by the clock t (in seconds), C is the director (cine.js).
//   len: how long it is. card: his name and how it lands. stand: where he is at the end, [down the screen, to the right] from the middle of the hall
//   quick: where it starts after a lost fight. cuts: what is left out then, [from, to]
import * as THREE from 'three';
import { U } from './view.js';
import { block } from './rivals3.js';
import { Build, glow } from './geo.js';
import { Sound } from './audio.js';
import { Cine, key, lerp, clamp, smooth, out3, D } from './cine.js';
import { BOSS_CARD, COUNT, WOOD_CARDS, CHOIR_SAY, MOOR_CARDS, MERE_CARDS, LAST_CARDS, INN_SAY, WAY_SAY, WRIGHT_SAY } from './words.js';
const WARM = ['#ffe7a8', '#ffc25e', '#fff6dc'], DUST = ['#8a7a88', '#b5a6b8', '#6a5a78'];

// ==== the Foreman: he comes out of the dark, lamp by lamp, and the last light is yours
const foreman = {
  len: 8.2, stand: [.2, 0], quick: 4.3, cuts: [[6.6, 7.15]], card: [BOSS_CARD, { how: 'slam', ramp: ['#fff2c4', '#ffd877', '#f7a93c', '#d9722a', '#a8431f'], line: '#1a0b14' }],
  init(C) {
    const { G } = C; C.anim('walk'); C.lamps = [[-3.3, 2.2], [-1.2, -2.0], [1.0, 2.1]].map(([d, r]) => { const p = C.p(d, r); return C.hanging(p.x, p.z, 2.7); });
    C.keyL = C.light('key', { color: '#ffd08a', range: 13, flicker: .03 }); C.rimL = C.light('rim', { color: '#4a6cff', range: 7, flicker: 0 }); C.cry = C.light('cry', { ...C.p(-6, 2), y: 1.5, color: '#5a78e8', power: 5, range: 8, flicker: 0 });
  },
  step(C, t, dt) {
    const { V, u, G } = C, T = [1.35, 2.3, 3.25], down = key(t, [[0, -5.6], [.6, -5.4], [3.9, .2]]), at = C.p(down, 0); C.place(at.x, at.z);
    T.forEach((s, i) => C.at(s, 'out' + i, () => { C.lamps[i].out(); C.sound('snuff', { pitch: .8 }); C.sound('drum', { pitch: .8 - i * .06 }); C.shout(COUNT[i]); C.shake(.16); C.flash = 0; })); for (const l of C.lamps) { l.step(dt, G.t); l.lift(key(t, [[7, 0], [8.2, 9]])); }
    C.at(3.9, 'stand', () => { C.anim('idle'); }); for (const s of [.7, 1.4, 2.1, 2.8, 3.5]) C.at(s, 'foot' + s, () => C.sound('bossSlam', { vol: .3, pitch: 1.3 }));
    C.at(4.05, 'yours', () => { C.sound('drum', { pitch: .55 }); C.shout(COUNT[3], 50); C.shake(.12); }); C.at(4.35, 'lift', () => { C.anim('slam_w', true); }); C.at(4.8, 'swing', () => C.sound('swing3', { pitch: .8 })); C.at(5.0, 'down', () => { C.anim('slam', true); C.hush(); });
    if (t > 4.35 && t < 5) C.S.t = Math.min(C.S.t, .62);
    C.at(5.1, 'hit', () => { C.sound('bossSlam'); C.sound('bossRoar'); const p = C.p(1.0, 1.7); C.flash = 1; C.shake(.5); for (const n of [0, 1]) C.sparks(p.x, .1, p.z, 60, n ? ['#ffe7a8', '#ffc25e', '#ff8a3c'] : ['#8a7a88', '#b5a6b8', '#6a5a78'], { speed: n ? 8 : 6, up: n ? 5 : 3, life: n ? 1.1 : .8, size: 3, bright: n ? 2 : 1 }); C.ring(p.x, p.z, { color: '#ffb45e', r: 8, speed: 9 }); C.name(); C.music(); });
    C.at(6.1, 'idle', () => C.anim('idle')); if (t > 5.1 && t < 7 && Math.random() < dt * 30) { const p = C.p((Math.random() - .5) * 4, (Math.random() - .5) * 7); C.spark({ x: p.x, y: .1, z: p.z, vy: 1.2 + Math.random(), life: 1.4, color: WARM[Math.floor(Math.random() * 3)], size: 2, bright: 1.6 }); }
    const n = C.lamps.filter(l => l.on).length, lit = t > 5.1; V.hemi.intensity = lit ? key(t, [[5.1, 1.5], [5.6, 1.15], [7.3, 1.15], [8, 2.2]]) : key(t, [[0, .8], [1.3, .8], [3.4, .3]]); C.glow = key(t, [[0, .5], [3.2, .55], [3.7, 1.1], [5, 1.0], [5.2, .5]]);
    u.uSil.value = lit ? 0 : 1; C.dark = lit ? .1 : key(t, [[0, .1], [3.5, .8]]);
    const r = lit ? 1.1 : .5 + .25 * n; u.uRim.value.set(...(lit ? [.22, .42, .9] : [.18 * r, .34 * r, .95 * r]), -1);
    const k = lit ? key(t, [[5.1, 100], [5.5, 62], [7.2, 62], [8, 24]]) : 0, K = C.p(2.2, -.4); Object.assign(C.keyL, { x: K.x, y: 6.4, z: K.z, power: k }); const B = C.p(down - 1.6, -1.6); Object.assign(C.rimL, { x: B.x, y: 2, z: B.z, power: lit ? 3.5 : 5 });
    C.zoom = key(t, [[0, 1], [.7, 1], [3.6, 1.5], [4.1, 1.5], [4.3, 2, 'out'], [7.3, 2], [8.0, 1]]); C.shadeLow = key(t, [[5, 0], [5.3, 1], [7.1, 1], [7.5, 0]]);
    const f = key(t, [[0, [-2.4, -.3]], [.8, [-2.4, -.2]], [3.6, [-.6, -.7]], [4.1, [-.6, -.7]], [4.35, [-2.6, .45], 'out'], [5.05, [-2.6, .45]], [5.2, [-1.9, .45], 'out'], [7.2, [-1.75, .45]], [8, [.6, 0]]]), p = C.p(...f); C.look(p.x, p.z);
    C.at(7.2, 'away', () => { C.cardOff = C.t; });
  },
};

// ==== the Choirmaster: nothing moves. Then one stroke of the baton, and the color goes out of the hall
const choir = {
  len: 8.2, stand: [-1.6, 0], quick: 4.2, cuts: [[6.4, 7.05]], card: [WOOD_CARDS.choir, { how: 'hush', ramp: ['#ffffff', '#ece2ff', '#cdb8f4', '#a288d8', '#7a5fb8'], line: '#150c24' }],
  init(C) {
    C.anim('idle'); C.still = true; const c = C.p(-1.6, 0); C.place(c.x, c.z); C.mid = c; C.mouths = C.G.area.pipes.filter(o => o.room === 'choir').map((o, i) => ({ ...o, warm: o.m.material, L: C.light('m' + i, { x: o.x + .7, y: 1.1, z: o.z + .7, color: '#ffb858', range: 6.5, power: 10 }) })); C.cold = C.own(glow('#3a3450', .8)); C.undo.push(() => { for (const m of C.mouths) m.m.material = m.warm; });
    C.keyL = C.light('key', { color: '#ffd9a8', range: 13, flicker: 0 }); C.bat = C.light('bat', { color: '#b98cff', range: 6, flicker: .1 }); C.org = C.light('org', { color: '#9a6cff', range: 8, flicker: .1 }); C.u.uKeep.value = 1;
    C.voices = C.G.area.row.map((o, i) => { const b = C.beam(o.x, o.z, o.h + 2.6, { color: '#b48cff', w: .42, h: 2.6 / .74 }); b.o.scale.y = -1; b.o.position.y = o.h; return { ...o, b, k: 0 }; });
  },
  step(C, t, dt) {
    const { V, u, G, mid } = C, B = 2.75, N = [B, B + .8, B + 1.6];
    C.at(1.7, 'lift', () => { C.still = false; C.anim('ring_w', true); C.sound('wind', { pitch: .6, vol: .7 }); }); if (t > 1.7 && t < B - .08) C.S.t = Math.min(C.S.t, .62);
    C.at(B - .08, 'stroke', () => C.anim('ring', true)); C.at(B + .02, 'word', () => { C.shout(CHOIR_SAY.ring); C.sound('lanternOut'); }); C.at(B + 1.15, 'unword', () => C.hush()); C.at(B + 1.0, 'up', () => C.anim('idle'));
    N.forEach((s, i) => C.at(s, 'ring' + i, () => { C.ring(mid.x, mid.z, { r: 12, speed: 6.2, color: i ? '#7a4fd0' : '#b98cff' }); C.shake(i ? .14 : .3); C.sound('pipe', { pitch: 1 - i * .16, vol: 1 - i * .2 }); if (!i) { C.flash = .5; C.sparks(mid.x + .9, .3, mid.z - .4, 30, ['#cdb2ff', '#b06cff', '#ffffff'], { speed: 4, up: 2.5, g: 2, life: .8 }); } }));
    const r = t > B ? .5 + (t - B) * 6.2 : 0; U.uGrey.value.set(mid.x, mid.z, r, r > .1 ? 1 : 0); U.uWarm.value.set(G.hero.x, G.hero.z, 2.6);
    for (const m of C.mouths) { const d = Math.hypot(m.x - mid.x, m.z - mid.z); if (t > 7.3) m.m.material = m.warm; else if (r > d && !m.off) { m.off = true; C.sound('snuff', { vol: .5 }); m.m.material = C.cold; C.sparks(m.x + .4, 1.2, m.z + .4, 18, ['#8a8598', '#b0a6c8'], { speed: .8, up: 1.4, g: -1, life: 1, bright: .8 }); } m.L.power += ((m.off ? 0 : 10) - m.L.power) * Math.min(1, dt * 14); }
    // the stone pipes answer, from the middle outward
    const V0 = B + 1.25; C.voices.forEach((o, i) => { const s = V0 + Math.abs(i - (C.voices.length - 1) / 2) * .075; C.at(s, 'v' + i, () => { o.k = 1; C.sparks(o.x, o.h, o.z, 9, ['#cdb2ff', '#b06cff', '#8f7fe8'], { speed: .7, up: 4, g: 1, life: 1 }); }); if (o.k) o.k = Math.max(.45, o.k - dt * .5); o.b.set(o.k * (.9 + Math.sin(t * 14 + i * 1.7) * .2) * (1 - clamp((t - 7) / .6))); }); C.at(V0, 'answer', () => { C.shake(.34); [.5, .63, .75].forEach(p => C.sound('pipe', { pitch: p, vol: .8 })); }); const q = C.voices[Math.floor(C.voices.length / 2)]; Object.assign(C.org, { x: q.x, y: 3.6, z: q.z + 1.6, power: t > V0 ? 12 + 14 * Math.exp(-(t - V0) * 3) : 0 });
    const lit = t > B; u.uSil.value = lit ? 0 : 1; u.uRim.value.set(...(lit ? [.42, .3, .85] : [1.0, .62, .24]), -1); const K = C.p(.6, 1.2); Object.assign(C.keyL, { x: K.x, y: 6.4, z: K.z, power: lit ? 46 : 0 }); Object.assign(C.bat, { x: mid.x + 1.5, y: 4, z: mid.z - .5, power: key(t, [[1.7, 0], [2.4, 14], [B, 30], [B + .8, 5]]) });
    V.hemi.intensity = key(t, [[0, 1.05], [1.7, 1.05], [2.6, .6], [B, .75], [B + 1.6, 1.35], [7.2, 1.35], [8, 1.9]]); C.dark = key(t, [[0, .1], [2.6, .6], [B + .2, .3]]); C.glow = .9;
    C.at(5.0, 'call', () => { C.anim('call', true); C.sound('bossRoar', { pitch: .8 }); }); C.at(5.75, 'rest', () => C.anim('idle')); C.at(4.95, 'name', () => { C.name(); C.music(); });
    C.zoom = key(t, [[0, 1], [1.6, 1.15], [2.5, 1.5], [3.0, 1.5], [3.5, 1], [4.4, 1], [4.95, 2, 'out'], [7.2, 2], [8, 1]]); C.shadeLow = key(t, [[4.8, 0], [5.3, 1], [7, 1], [7.4, 0]]);
    const f = key(t, [[0, [-1.4, .3]], [1.6, [-2.4, .2]], [2.5, [-3.9, .5]], [3.0, [-3.8, .5]], [3.5, [-.9, .3]], [4.4, [-.9, .3]], [4.95, [-4.0, .5], 'out'], [7.2, [-4.1, .5]], [8, [-.4, 0]]]), p = C.p(...f); C.look(p.x, p.z); C.at(7.1, 'away', () => { C.cardOff = C.t; });
  },
};

// ==== the Waymaster: the walls slide, the signposts turn, and she is never where you looked
const POSTS = [[-2.6, -5.2], [-4.9, 4.9], [1.9, 4.9], [1.4, -5.4]];
const way = {
  len: 8.4, stand: [-.7, 0], quick: 4.3, cuts: [[6.5, 7.25]], card: [MOOR_CARDS.way, { how: 'turn', ramp: ['#fff8e2', '#fbe6b4', '#e4c07a', '#a98a5e', '#5f7f9a'], line: '#0f1220' }],
  init(C) {
    const { G } = C; C.anim('idle'); C.spots = [[-4.9, .4], [-1.6, 4.3], [-1.0, -4.4], [-.7, 0]].map(([d, r]) => C.p(d, r)); C.now = 0; C.place(C.spots[0].x, C.spots[0].z);
    C.posts = POSTS.map(([d, r], i) => { const g = new THREE.Group(), b = new Build(); b.whole(() => { b.box('beam', 0, 0, 0, .2, 2.5, .2, { tint: [1.5, 1.3, 1.1] }); b.box('stone', 0, 0, 0, .6, .18, .6); }); b.mesh(g); const arms = new THREE.Group(), q = new Build(); q.whole(() => { for (const [y, l, s] of [[2.0, 1.3, 1], [1.62, 1.1, -1]]) { q.box('plank', s * l * .42, y, 0, l, .3, .1, { tint: y > 1.9 ? [1.9, 1.6, 1.15] : [1.7, 1.0, .85] }); q.box('plank', s * (l * .92 + .06), y + .06, 0, .18, .18, .1, { tint: y > 1.9 ? [1.9, 1.6, 1.15] : [1.7, 1.0, .85] }); } }); q.mesh(arms); g.add(arms); const p = C.p(d, r); g.position.set(p.x, 0, p.z); C.add(g); return { ...p, g, arms, a: i * 1.9 + .4, v: 0 }; });
    // walls that cross in front of her: u: how far down the screen, from, to: sideways
    C.walls = [[-3.6, -9, 9, 1.35], [-.2, 10, -9, 2.65], [.6, -10, 10, 3.75]].map(([u, a, b, s]) => { const g = C.add(block(G, .9, 5.2, 3.6)); g.rotation.y = Math.PI / 4 + Math.PI / 2; g.position.y = -6; g.visible = false; return { g, u, a, b, s }; });
    C.keyL = C.light('key', { color: '#ffdca0', range: 13, flicker: 0 }); C.back = C.light('back', { color: '#6f8cff', range: 8, flicker: 0 }); C.fill1 = C.light('f1', { ...C.p(-5.5, 4), y: 2, color: '#6a7ce8', power: 8, range: 9, flicker: 0 }); C.fill2 = C.light('f2', { ...C.p(-3, -6), y: 2, color: '#6a7ce8', power: 7, range: 9, flicker: 0 }); C.mp = C.light('mp', { ...C.p(-4, 5.6), y: 2.4, color: '#ffcf8a', power: 2, range: 5, flicker: 0 });
  },
  step(C, t, dt) {
    const { V, u, G } = C, DUR = 1.05, LIT = 5.05;
    for (const [i, w] of C.walls.entries()) { const k = (t - w.s) / DUR; w.g.visible = k > -.35 && k < 1.3; if (!w.g.visible) continue; const r = lerp(w.a, w.b, smooth(clamp(k))), p = C.p(w.u, r); w.g.position.set(p.x, key(t, [[w.s - .35, -5.6], [w.s, 0], [w.s + DUR, 0], [w.s + DUR + .3, -5.8]]), p.z); if (k > 0) C.at(w.s, 'slide' + i, () => { C.sound('wallMove'); C.sound('creak', { pitch: 1 + i * .15 }); }); if (k > 0 && k < 1) { C.shake(.1); for (let j = 0; j < 2; j++) { const q = C.p(w.u + .5, r + (Math.random() - .5) * 3); C.spark({ x: q.x, y: .1, z: q.z, vy: 1.6, vx: Math.random() - .5, life: .6, color: DUST[j], size: 3, bright: 1.1 }); } }
      // as it passes her she is gone, and stands somewhere else
      const her = i === 0 ? .4 : i === 1 ? 4.3 : -4.4; C.at(w.s + DUR * (i === 0 ? .52 : i === 1 ? .36 : .33), 'gone' + i, () => { C.show(false); C.sparks(C.b.x, 1.6, C.b.z, 26, ['#5a4bb0', '#8f7fe8', '#b5a6b8'], { speed: 2, up: 2, life: .7, size: 3 }); }); }
    const back = (s, i) => C.at(s, 'back' + i, () => { C.now = i; const p = C.spots[i]; C.sound('swoop', { pitch: .8 + i * .1 }); C.place(p.x, p.z); C.show(true); C.S.flip = i === 1; C.sparks(p.x, 1.4, p.z, 22, ['#5a4bb0', '#8f7fe8', '#b5a6b8'], { speed: 2.4, up: 2.2, life: .7, size: 3 }); C.shake(.2); }); back(2.2, 1); back(3.35, 2); back(4.7, 3);
    C.at(.75, 'lost', () => { C.sound('windGust', { vol: .6 }); C.shout(WAY_SAY.step); }); C.at(1.7, 'q', () => C.hush());
    // the arms of the posts spin at each move, and at last all of them point at her
    for (const p of C.posts) p.g.position.y = key(t, [[7.3, 0], [8.2, -3.2]]); const spin = t < 4.4 ? [1.35, 2.65, 3.75].reduce((a, s) => a + (t > s ? 15 * Math.exp(-(t - s) * 2.6) : 0), .25) : 0; C.posts.forEach((p, i) => { if (t < 4.4) p.a += spin * dt * (i % 2 ? 1 : -1); else { const E = C.spots[3], w = Math.atan2(-(E.z - p.z), E.x - p.x), d = Math.atan2(Math.sin(w - p.a), Math.cos(w - p.a)); p.v += (d * 90 - p.v * 9) * dt; p.a += p.v * dt; } p.arms.rotation.y = p.a; });
    C.at(4.72, 'point', () => { C.anim('point_w', true); }); C.at(LIT, 'hit', () => { C.sound('bossSlam', { pitch: 1.2 }); C.sound('bossRoar', { pitch: 1.1 }); C.anim('point', true); C.flash = .8; C.shake(.45); const p = C.spots[3]; C.sparks(p.x + .8, .2, p.z + .8, 60, ['#ffe7a8', '#ffc25e', '#fff6dc', '#b5a6b8'], { speed: 6, up: 4, life: 1, size: 3, bright: 1.7 }); C.name(); C.music(); }); C.at(6.0, 'idle', () => C.anim('idle'));
    const lit = t > LIT, S = C.b; u.uSil.value = lit ? 0 : 1; u.uRim.value.set(...(lit ? [.3, .42, .85] : [.34, .5, 1.1]), -1); const K = C.p(.9, 1.2); Object.assign(C.keyL, { x: K.x, y: 6.4, z: K.z, power: lit ? key(t, [[LIT, 95], [LIT + .4, 52], [7.3, 52], [8.2, 22]]) : 0 }); Object.assign(C.back, { x: S.x - 1.2, y: 2, z: S.z - 1.2, power: lit ? 6 : 10 });
    V.hemi.intensity = key(t, [[0, 2.6], [1.2, 2.4], [4.1, 2.1], [4.7, .8], [LIT, 1.5], [7.4, 1.5], [8.2, 2.1]]); C.glow = key(t, [[0, .9], [5, .9], [5.2, .5]]); C.dark = key(t, [[0, .1], [4.1, .3], [4.6, .6], [LIT, .1]]);
    C.zoom = key(t, [[0, 1], [.8, 1.0], [2.3, 1.18], [4.3, 1.3], [4.75, 2, 'out'], [7.4, 2], [8.2, 1]]); C.shadeLow = key(t, [[LIT, 0], [LIT + .4, 1], [7.2, 1], [7.6, 0]]);
    const f = key(t, [[0, [-2.9, 0]], [1.4, [-2.9, .3]], [2.4, [-1.9, .8]], [3.6, [-1.7, -.8]], [4.3, [-1.8, -.4]], [4.75, [-3.35, .5], 'out'], [7.4, [-3.25, .5]], [8.2, [-.2, 0]]]), p = C.p(...f); C.look(p.x, p.z); C.at(7.3, 'away', () => { C.cardOff = C.t; });
  },
};

// ==== the Innkeeper: every door opens by itself, and she comes through the smallest
const inn = {
  len: 8.6, stand: [-1, .35], quick: 3.6, cuts: [[6.4, 7.35]], card: [MERE_CARDS.innkeeper, { how: 'door', ramp: ['#ffffff', '#ffeec4', '#ffd07a', '#5fd0cc', '#2a8f9c'], line: '#0c1a26' }],
  init(C) {
    const { G } = C, A = C.A; C.pool = A.pool; C.pool.level = 0; C.pool.draw(); C.undo.push(() => { C.pool.to = 0; }); /* it drains while she talks */ C.anim('idle'); C.show(false);
    const d = [...A.doors].sort((a, b) => (a.x - a.z) - (b.x - b.z)), mid = d.reduce((a, o) => (Math.abs(o.x - A.x) < Math.abs(a.x - A.x) && o.dz ? o : a), d.find(o => o.dz)); C.last = mid; const order = [...d.filter(o => o !== mid), mid]; const T = order.length > 3 ? [.9, 1.35, 1.7, 2.35] : [.9, 1.5, 2.3];
    C.doors = order.map((o, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.84).translate(.7, .92, 0), glow('#ffb85a', 1.35)), leaf = new THREE.Group(), b = new Build(); b.whole(() => { b.box('plank', .73, 0, 0, 1.44, 1.86, .1, { tint: [1.5, .95, .75] }); for (const y of [.35, 1.35]) b.box('iron', .73, y, .04, 1.44, .13, .1); b.box('brass', 1.25, .85, .06, .16, .2, .12, { tint: [1.4, 1.3, 1] }); }); b.mesh(leaf); const g = new THREE.Group(); m.position.set(-.7, .03, .02); leaf.position.set(-.73, .02, .06); g.add(m, leaf); g.position.set(o.x - o.dx * .72, 0, o.z - o.dz * .72); g.rotation.y = o.dx ? Math.PI / 2 : 0; C.add(g); m.visible = false; const L = C.light('d' + i, { x: o.x + o.dx * .5, y: 1.3, z: o.z + o.dz * .5, color: '#ffb45a', range: 7, flicker: .06 }); return { o, m, leaf, g, L, t: T[i], k: 0 }; });
    C.keyL = C.light('key', { color: '#ffd6a0', range: 13, flicker: .03 }); C.sea = C.light('sea', { ...C.p(1, 0), y: 1.4, color: '#3fc0d0', range: 9, flicker: .1 }); C.cold = C.light('cold', { ...C.p(-1, 0), y: 2.4, color: '#3f7f98', power: 6, range: 10, flicker: 0 });
  },
  step(C, t, dt) {
    const { V, u, G } = C, L = C.last, OUT = 4.15, last = C.doors.at(-1);
    for (const [i, d] of C.doors.entries()) { d.o.hot(t < d.t + .1 ? key(t, [[d.t - .55, 0], [d.t, .8]]) : 0); C.at(d.t, 'open' + i, () => { C.sound('doorSlam', { pitch: 1.15 - i * .1 }); d.m.visible = true; C.shake(d === last ? .4 : .22); C.sparks(d.o.x, 1, d.o.z, 22, ['#ffe7a8', '#ffc25e', '#8a7a88'], { speed: 3.4, up: 2, life: .7 }); }); const k = t < d.t ? 0 : 1 - Math.exp(-(t - d.t) * 13) * Math.cos((t - d.t) * 22); const shut = key(t, [[7.55, 1], [7.95, 0]]); if (t > 7.95) d.m.visible = false; C.at(7.95, 'shut' + i, () => C.sound('doorSlam', { vol: .4 })); d.leaf.rotation.y = -k * 1.95 * shut; d.L.power = t > d.t ? (15 + 16 * Math.exp(-(t - d.t) * 5)) * shut : 0; }
    // she fills the last doorway, sticks, and pops out
    const S = C.S; if (t > 2.75) { S.obj.visible = true; C.b.blob.o.visible = t > OUT + .1; } const y0 = key(t, [[2.75, -.9], [3.15, -.45]]), stuck = t > 3.1 && t < OUT ? Math.sin(t * 21) * .035 : 0, go = clamp((t - OUT) / .34), sx = t < OUT ? .38 + stuck * .7 : 1 + Math.sin((t - OUT) * 17) * .22 * Math.exp(-(t - OUT) * 5), sy = t < OUT ? .36 - stuck * .5 : 1 - Math.sin((t - OUT) * 17) * .16 * Math.exp(-(t - OUT) * 5), F = C.p(-1.0, .35);
    if (t > 2.75) { const e = out3(go), px = lerp(L.x + stuck * 1.5, F.x, e), pz = lerp(L.z + y0 * .8, F.z, e); C.place(px, pz, Math.sin(go * Math.PI) * 1.1); S.obj.scale.set(lerp(.38, sx, t < OUT ? 1 : go) , lerp(.36, sy, t < OUT ? 1 : go), 1); }
    C.at(3.0, 'stuck', () => { C.shout(INN_SAY.doors); C.sound('hull', { pitch: 1.3 }); }); C.at(3.6, 'creak', () => C.sound('creak')); if (t > 3.1 && t < OUT && Math.random() < dt * 20) C.sparks(L.x + (Math.random() < .5 ? -.8 : .8), 1.2, L.z, 2, DUST, { speed: 1.4, up: 1, life: .5, size: 1 });
    C.at(OUT, 'pop', () => { C.hush(); C.sound('pop', { pitch: .7 }); C.sparks(L.x, 1, L.z, 60, ['#ffe7a8', '#ffc25e', '#c08a58', '#b5a6b8'], { speed: 6, up: 3.4, life: .9, size: 3, bright: 1.5 }); C.shake(.3); }); C.at(OUT + .3, 'land', () => { C.sound('bossSlam'); C.sound('splash', { pitch: .7 }); C.sound('flood', { vol: .8 }); C.sound('bossRoar', { pitch: .7 }); C.shake(.5); C.flash = .5; const w = ['#bfe6e4', '#7fc4c8', '#e8fbf6']; C.sparks(F.x, .2, F.z, 70, w, { speed: 7, up: 5, life: 1, size: 3, bright: 1.5 }); C.ring(F.x, F.z, { color: '#62d8e4', r: 10, speed: 7 }); C.anim('call', true); C.name(); C.music(); });
    if (t > OUT + .3 && t < 7.4) { C.S.t = .22 + (Math.sin(t * 5) * .5 + .5) * .22; }
    // the water comes in through every door
    const wet = key(t, [[OUT + .2, 0], [OUT + 1.7, 1]]); if (Math.abs(wet - C.pool.level) > .004) { C.pool.level = wet; C.pool.draw(); } if (t > OUT - .1 && t < 7.6) for (const d of C.doors) for (let j = 0; j < 2; j++) if (Math.random() < .75) { const a = (Math.random() - .5) * 1.2; C.spark({ x: d.o.x + d.o.dz * a, y: .5 + Math.random() * .4, z: d.o.z + d.o.dx * a, vx: d.o.dx * 5 + (Math.random() - .5), vz: d.o.dz * 5 + (Math.random() - .5), vy: 1.4, g: 7, life: .8, color: ['#bfe6e4', '#7fc4c8', '#e8fbf6'][j], size: 3, bright: 1.2 }); } C.sea.power = wet * 18;
    const lit = t > OUT; u.uSil.value = lit ? 0 : 1; u.uRim.value.set(...(lit ? [.7, .45, .2] : [1.3, .8, .32]), -1); const K = C.p(.6, .6); Object.assign(C.keyL, { x: K.x, y: 6.4, z: K.z, power: lit ? 50 : 0 }); C.S.mat.emissiveIntensity = lit ? 1 : 2.2; C.cold.power = 6;
    V.hemi.intensity = key(t, [[0, 1.7], [.6, 1.5], [2.3, .9], [OUT, 1.2], [7.6, 1.3], [8.4, 2.0]]); C.glow = .7; C.dark = lit ? .05 : .35;
    C.zoom = key(t, [[0, 1], [2.2, 1.05], [2.9, 3], [OUT - .05, 3], [OUT + .3, 1.8, 'out'], [OUT + .8, 2], [7.6, 2], [8.4, 1]]); C.shadeLow = key(t, [[OUT + .2, 0], [OUT + .7, 1], [7.4, 1], [7.8, 0]]);
    const q = { d: ((L.x - C.A.x) + (L.z - C.A.z)) * D.x, r: ((L.x - C.A.x) - (L.z - C.A.z)) * D.x }, f = key(t, [[0, [-1.6, .4]], [2.2, [-1.8, .4]], [2.9, [q.d - .75, q.r - .2]], [OUT, [q.d - .75, q.r - .2]], [OUT + .45, [-3.55, .7], 'out'], [7.6, [-3.45, .7]], [8.4, [-.4, 0]]]), p = C.p(...f); C.look(p.x, p.z); C.at(7.5, 'away', () => { C.cardOff = C.t; });
  },
};

// ==== the Lampwright: he walks his ring of lamps, and each one bursts as he goes by. Last, his spectacles light
const HUES = [['#7ccfd8', '#a8f0f4'], ['#e0748a', '#ffb0c0'], ['#f0b850', '#ffe0a0'], ['#86cc98', '#c0f4cc'], ['#a98cf0', '#d8c8ff']];
const wright = {
  len: 9, stand: [-.9, 0], quick: 4.8, cuts: [[7.2, 7.8]], card: [LAST_CARDS.wright, { how: 'wick', ramp: ['#fffbe4', '#ffe9a8', '#ffc65a', '#e08a38', '#8a4a5a'], line: '#140a20' }],
  init(C) {
    const { G } = C; for (const l of G.area.ring) if (l.on) { l.set(false); C.undo.push(() => l.set(true)); } C.anim('walk'); C.lamps = HUES.map(([c], i) => { const a = lerp(-1.18, 1.18, i / 4), p = C.p(-Math.cos(a) * 5.0 + 1.0, Math.sin(a) * 5.6), l = C.hanging(p.x, p.z, 2.6); C.lights['hang' + p.x.toFixed(1) + p.z.toFixed(1)].color3.set(c); l.g.children.at(-1).material = l.lit = C.own(glow(c, 2.2)); l.hue = HUES[i]; l.a = a; return l; });
    C.keyL = C.light('key', { color: '#ffd8a4', range: 13, flicker: 0 }); C.eye = C.light('eye', { color: '#7ff0f0', range: 7, flicker: 0 });
  },
  step(C, t, dt) {
    const { V, u, G } = C, high = lerp(-4.1, -3.45, clamp((C.H - 300) / 80)) /* his hat clears the black bar on a phone held sideways */, A0 = -1.62, A1 = 1.35, ang = key(t, [[0, A0], [.4, A0 + .1, 'lin'], [3.6, A1, 'lin']]), W = 3.6, C1 = C.p(-.9, 0), pos = (a) => C.p(-Math.cos(a) * 4.3 + 1.0, Math.sin(a) * 4.9), LIT = 5.55;
    if (t < W) { const p = pos(ang), n = pos(ang + .05); C.place(p.x, p.z); C.S.face(n.x - p.x, n.z - p.z); C.S.dir = 'f'; } else { const s = pos(A1), k = smooth(clamp((t - W) / .75)); C.place(lerp(s.x, C1.x, k), lerp(s.z, C1.z, k)); C.S.dir = 'f'; C.S.flip = t < 4.35; }
    C.lamps.forEach((l, i) => { l.step(dt, G.t); l.lift(key(t, [[7.8, 0], [9, 9]])); if (ang > l.a - .12) C.at(0, 'burst' + i, () => { l.out(); l.swing = .1; C.sound('glass', { pitch: .8 + i * .12 }); for (const m of l.g.children) { const a = m.geometry.attributes.color; if (a) a.array = a.array.map(v => v * .4); } C.shake(.2); C.sparks(l.x, l.y + .2, l.z, 70, [...l.hue, '#ffffff', l.hue[0]], { speed: 3.4, up: 2.6, g: 8, life: 1.3, size: 3, bright: 1.7, drag: .6 }); }); });
    // glass goes on raining for a while, over the whole hall
    if (t > 1 && t < 7.4 && Math.random() < dt * (t < 4.2 ? 26 : 16)) { const p = C.p(-4 + Math.random() * 6, (Math.random() - .5) * 11), c = HUES[Math.floor(Math.random() * 5)]; C.spark({ x: p.x, y: 6, z: p.z, vy: -2, g: 5, life: 1.5, color: c[Math.random() < .3 ? 1 : 0], size: 3, bright: 1.7 }); }
    C.at(4.35, 'stop', () => C.anim('idle')); C.at(4.55, 'eyes', () => C.sound('mirror')); C.at(4.3, 'mine', () => { C.shout(WRIGHT_SAY.steal); }); C.at(5.1, 'lift', () => { C.anim('slam_w', true); C.hush(); }); if (t > 5.1 && t < 5.45) C.S.t = Math.min(C.S.t, .62); C.at(5.45, 'slam', () => C.anim('slam', true)); C.at(5.25, 'swing', () => C.sound('swing3'));
    C.at(LIT, 'hit', () => { C.flash = .9; C.sound('bossSlam'); C.sound('bossRoar', { pitch: .7 }); C.sound('flicker'); C.sound('lampLit', { vol: .7 }); C.shake(.5); const p = C.p(.2, 1.4); C.ring(p.x, p.z, { color: '#7fe8f0', r: 11, speed: 8 }); C.sparks(p.x, .2, p.z, 80, HUES.flat(), { speed: 7, up: 5, life: 1.2, size: 3, bright: 1.7 }); C.name(); C.music(); }); C.at(6.3, 'idle', () => C.anim('idle'));
    const lit = t > LIT; u.uSil.value = lit ? 0 : 1; const on = t < 4.55 ? 0 : key(t, [[4.55, 0], [4.7, 3.4], [5.3, 2.2], [LIT, 1.4]]); C.S.mat.emissiveIntensity = on; const near = clamp(1 - Math.max(0, t - 3.4)); u.uRim.value.set(...(lit ? [.28, .42, .8] : [lerp(.32, .8, near), lerp(.42, .62, near), lerp(.95, .8, near)]), C.S.flip ? 1 : -1); const K = C.p(.6, 1.1); Object.assign(C.keyL, { x: K.x, y: 6.4, z: K.z, power: lit ? key(t, [[LIT, 105], [LIT + .4, 62], [8, 62], [8.8, 24]]) : 0 }); Object.assign(C.eye, { x: C.b.x + .8, y: 3, z: C.b.z + .8, power: t > 4.55 ? (lit ? 3 : on * 4) : 0 });
    if (t > 4.55 && t < 5.2) C.glint = 1 - (t - 4.55) / .65; else C.glint = 0;
    V.hemi.intensity = key(t, [[0, 1.0], [3.4, .4], [LIT, .3], [LIT + .05, 1.25], [8, 1.2], [8.8, 1.9]]); C.dark = key(t, [[0, .1], [4.2, .9], [LIT, .9], [LIT + .1, .1]]); C.glow = .6;
    C.zoom = key(t, [[0, 1], [3.3, 1.12], [4.4, 2], [7.9, 2], [8.7, 1]]); C.shadeLow = key(t, [[LIT, 0], [LIT + .4, 1], [7.8, 1], [8.1, 0]]);
    const f = key(t, [[0, [-2.7, -.6]], [3.3, [-2.7, .4]], [4.4, [high, .4]], [7.9, [high + .1, .4]], [8.7, [-.4, 0]]]), p = C.p(...f); C.look(p.x, p.z); C.at(7.85, 'away', () => { C.cardOff = C.t; });
  },
  over(C, x) { if (!C.glint) return; const S = C.S, e = C.page(C.b.x, 5.25, C.b.z), k = C.glint, w = Math.round(150 * k); for (const [dx, a] of [[-6, 1], [8, 1]]) { x.fillStyle = `rgba(160,250,250,${.8 * k})`; x.fillRect(Math.round(e.x + dx - w / 2), Math.round(e.y), w, 1); x.fillStyle = `rgba(235,255,255,${k})`; x.fillRect(Math.round(e.x + dx - w / 6), Math.round(e.y) - 1, Math.round(w / 3), 3); x.fillRect(Math.round(e.x + dx) - 1, Math.round(e.y - w / 24), 3, Math.round(w / 12)); } },
};
const SCENES = { boss: foreman, choir, way, innkeeper: inn, wright };

// fades out, plays his scene, and leaves the camera and a light on him for what he says next. tune: his music, which starts when his name lands. It gives back the light
export async function entrance(G, b, tune, quick = G.lost[b.id] > 0) {
  const place = G.area, gone = () => G.area !== place, never = new Promise(() => {}); Sound.music(null); G.sound('rumble', { vol: .8 }); G.pan = { x: b.x - 1.5, z: b.z - 1.5 }; G.fadeTo = 1; await G.wait(.65); if (gone()) return never;
  const C = G.cine = new Cine(G, b, SCENES[b.id], { tune, quick }); G.fade = quick ? .6 : 1; G.fadeTo = 0; G.ui.film(() => C.skip()); await C.end; if (gone()) return never;
  G.pan = { x: b.x - 1.5, z: b.z - 1.5 }; return G.view.light({ x: b.x + .9, y: 3, z: b.z + .9, color: '#ffc06a', power: 9, range: 4 });
}
