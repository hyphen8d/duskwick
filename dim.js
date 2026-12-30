// The Dim is awake: it reaches for him, shies away from light, and there are things standing in it. All of it is only to be seen: no rule of the game asks this file anything.
// Where a tower burns it sleeps, and there it is only the quiet mist it always was.
// It draws its luck from a well of its own (R), so that the rest of the game plays out the same with it and without.
import * as THREE from 'three';
import { COS, EDGE, PPU, SIN, U, UP } from './view.js';
import { Dawn } from './dawn.js';
import { D, FINE, REACH } from './dimfx.js';
import { CELL, FRAMES, HERE, KINDS, atlas } from './art/lost.js';
let seed = 90210; const R = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ease = (x) => x * x * (3 - 2 * x), clamp = (x) => Math.max(0, Math.min(1, x)), len = Math.hypot;
const TUNE = { fingers: 4, tick: 1 / 15, stop: 2.5, far: 6.6, cell: 4.3, lost: 26 };
const data = D.uReach.value.image.data, HALF = REACH / FINE / 2 - .6;
const slots = Array.from({ length: TUNE.fingers }, (_, i) => ({ wait: .3 + i * .45, on: false, crook: new Float32Array(6) })), scraps = Array.from({ length: 26 }, () => ({ left: 0, bits: new Float32Array(24) })), jolts = [0, 1].map(i => ({ v: D.uRecoil.value[i], t: 99, peak: 0, hold: 0, last: 0 }));
let area = null, alive = 0, tick = 0, still = 0, dirty = false, lantern = null, glare = null, rimT = 0, px = 0, pz = 0, cx = 0, cz = 0, lost = null, look = 0;

// how deep in the Dim a spot is: 0 = lit, 1 = dark. As view.js has it, without the wisps
function deep(A, x, z) {
  const S = U.uSafe.value; let d = len(x - S.x, z - S.y) - S.z; for (const p of U.uPools.value) d = Math.min(d, len(x - p.x, z - p.y) - p.z); for (const j of jolts) if (j.v.w > 0) d -= j.v.w * (1 - ease(clamp((len(x - j.v.x, z - j.v.y) / j.v.z - .5) * 2))); let k = clamp(d / S.w); const e = A.edge;
  if (e) { const w = e.image.width, h = e.image.height, i = Math.max(0, Math.min(w - 1, Math.floor(x / A.w * w))), j = Math.max(0, Math.min(h - 1, Math.floor(z / A.h * h))); k = Math.max(k, 1 - ease(clamp((e.image.data[j * w + i] / 255 * EDGE - .5) / 2.7))); } return k;
}
// one round spot of dark, r wide. Overlapping ones melt together
function dab(x, z, r) {
  if (r < .04 || Math.abs(x - cx) > HALF || Math.abs(z - cz) > HALF) return; const m = r + .45, a = Math.floor((x - m) * FINE), b = Math.ceil((x + m) * FINE), c = Math.floor((z - m) * FINE), e = Math.ceil((z + m) * FINE);
  for (let j = c; j <= e; j++) for (let i = a, row = (j & REACH - 1) * REACH, dz = (j + .5) / FINE - z; i <= b; i++) { const dx = (i + .5) / FINE - x, v = 128 + (r - Math.sqrt(dx * dx + dz * dz)) * 255; if (v > 0) { const q = row + (i & REACH - 1); if (v > data[q]) data[q] = v > 255 ? 255 : v; } }
}
// a crooked finger from its root to as far as it has come out. Drawn in short steps, thinner and thinner, bent at the joints, hooked at the end
function finger(f, t) {
  const L = f.len * f.out; if (L < .15) return; let x = f.x - Math.cos(f.a) * .8, z = f.z - Math.sin(f.a) * .8; const all = L + .8, STEP = .13; let bx = 0, bz = 0, ba = 0, bs = -1;
  const walk = (x, z, a, from, to, w0, side) => { for (let s = from; s < to; s += STEP) {
    const u = s / to, j = Math.min(4.99, s / f.len * 5), i = Math.floor(j), bend = f.crook[i] + (f.crook[i + 1] - f.crook[i]) * ease(j - i), hook = Math.max(0, 1 - (to - s) / 1.5), h = a + side + bend * Math.min(1, s) + Math.sin(s * 1.15 - t * 2.1 + f.ph) * .3 * u + hook * hook * f.hook * (f.side || 1);
    const knuckle = 1 + .28 * Math.max(0, Math.cos((j - i) * 6.283)) * u; dab(x, z, (w0 * (1 - u) ** 1.05 + .11) * knuckle); x += Math.cos(h) * STEP; z += Math.sin(h) * STEP; if (!side && bs < 0 && s > all * f.fork) { bs = s; bx = x; bz = z; ba = h - f.side * .1; } } };
  walk(x, z, f.a, 0, all, f.w, 0); if (bs > 0) { const s0 = f.side; walk(bx, bz, ba, bs, bs + (all - bs) * .85, f.w * .42, -.5 * s0); if (f.hand) { f.side = -s0; walk(bx, bz, ba, bs, bs + (all - bs) * .7, f.w * .36, .62 * s0); f.side = s0; } }
}
// where the dark begins as seen from him, in direction a. Null if there is only light, or if it is all round him
function edge(A, x, z, a) { for (let r = 2.4; r < 11.5; r += .4) if (deep(A, x + Math.cos(a) * r, z + Math.sin(a) * r) > .62) return r < 3 ? null : r; return null; }
function reach(G, A, h, dt, t, vx, vz) {
  const moving = len(vx, vz) > 1; still = moving ? Math.max(0, still - dt * 1.5) : Math.min(3, still + dt);
  for (const f of slots) {
    if (!f.on) { if ((f.wait -= dt * (1 + still * .4)) > 0 || rimT > .25 || G.fighting || G.fightOn) continue; let best = null, score = -9; for (let i = 0; i < 6; i++) { const a = R() * 6.283, e = edge(A, h.x, h.z, a); if (!e) continue; let s = R() * .7 - e * .09; for (const o of slots) if (o.on) { const q = Math.abs(Math.atan2(Math.sin(o.b - a), Math.cos(o.b - a))); if (q < .75) s -= (.75 - q) * 3; } if (s > score) { score = s; best = [a, e]; } } if (!best || score < -1.6) { f.wait = .3; continue; }
      const [a, e] = best; Object.assign(f, { on: true, b: a, x: h.x + Math.cos(a) * (e + .5), z: h.z + Math.sin(a) * (e + .5), a: a + Math.PI, t: 0, out: 0, back: 0, ph: R() * 6.3, w: .72 + R() * .3, side: R() < .5 ? -1 : 1, fork: .5 + R() * .2, hand: R() < .6, hook: .8, life: 2.6 + R() * 1.6, slow: .85 + R() * .4 }); for (let i = 0; i < 6; i++) f.crook[i] = (i & 1 ? 1 : -1) * f.side * (.3 + R() * .5); f.len = 1; }
    const dx = h.x - f.x, dz = h.z - f.z, d = len(dx, dz) || 1, toward = -(vx * dx + vz * dz) / d; f.t += dt; // toward: how fast he comes at it
    const L = G.lantern && !G.lantern.held ? G.lantern : null, room = L ? len(L.x - f.x, L.z - f.z) - L.r - .5 : 99; const to = Math.atan2(dz, dx), turn = Math.atan2(Math.sin(to - f.a), Math.cos(to - f.a)); f.a += Math.max(-1, Math.min(1, turn)) * dt * .9; if (!f.back) f.len += (Math.max(.6, Math.min(TUNE.far, (d - TUNE.stop) * 1.12, room)) - f.len) * Math.min(1, dt * 2.5);
    if (!f.back && (f.t > f.life || rimT > .5 || room < .6 || G.fighting || G.fightOn || d < 2.6 || toward > 2 && d - f.len * f.out < 2 || d > 13)) f.back = rimT > .5 || toward > 2 || d < 2.6 ? 3.2 : .8;
    if (f.back) { f.out -= dt * f.back * (.35 + f.out); f.hook = Math.min(3.6, f.hook + dt * 3.4 * Math.max(1, f.back * .8)); if (f.out <= 0) { f.on = false; f.wait = .3 + R() * 1.3; } } else { const g = clamp(f.t / 1.5 * f.slow); f.out = ease(g) * (.93 + .07 * Math.sin(t * 2.3 + f.ph)) * (moving ? .94 : 1); f.hook = .8 + Math.sin(t * 1.7 + f.ph) * .5; }
  }
}
// a new light at x, z. peak: how far the edge jumps back. hold: how far it stays back while the light lasts. bits: how many scraps are torn off
function jolt(G, x, z, peak, hold, last, bits, felt = 15) {
  const j = jolts[0].t > jolts[1].t ? jolts[0] : jolts[1]; Object.assign(j, { t: 0, peak, hold, last }); j.v.set(x, z, felt, 0); rimT = Math.min(1, .35 + bits / 20);
  let torn = 0; const A = area, h = G.hero; for (const s of scraps) { if (bits <= 0) break; if (s.left > 0) continue; const a = R() * 6.283, e = edge(A, h.x, h.z, a); if (!e || len(h.x + Math.cos(a) * e - x, h.z + Math.sin(a) * e - z) > felt * .8) { bits -= .34; continue; } bits--; torn++;
    const r = e - .8 - R() * 1.2, v = 1.8 + R() * 2.4; Object.assign(s, { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r, vx: Math.cos(a + R() - .5) * v, vz: Math.sin(a + R() - .5) * v, spin: (R() - .5) * 2.4, a: a + R() - .5, left: 1, slow: .45 + R() * .5 }); { const w = .1 + R() * .1, L = .16 + R() * .1, up = R() - .5; for (let i = 0; i < 8; i++) { s.bits[i * 3] = (i - 3.5) * L; s.bits[i * 3 + 1] = Math.sin(i * 1.3 + up * 9) * .1 + (i - 3.5) ** 2 * up * .05; s.bits[i * 3 + 2] = w * Math.sin((i + .6) / 8.2 * Math.PI) * (i & 1 ? .75 : 1.2); } /* a shred, not a drop: round ones look like eyes */ }
    for (let i = 0; i < 3; i++) G.sparks.add({ x: s.x, y: .3 + R() * .7, z: s.z, vx: s.vx * (.6 + R()), vz: s.vz * (.6 + R()), vy: .5 + R(), g: 1.2, drag: 1.4, life: .7 + R() * .8, size: R() < .5 ? 3 : 2, color: i ? '#4a2f96' : '#7a56d0', bright: 1 }); }
  if (torn && G.playing) G.sound('shy', { vol: felt > 10 ? .8 : .3, pitch: felt > 10 ? 1 : 1.25 });
}
function shrink(G, A, h, dt) {
  const L = G.lantern && !G.lantern.held ? G.lantern : null, B = G.glare; if (L && L !== lantern) jolt(G, L.x, L.z, 4.6, 2.4, L.t, 15); lantern = L; if (B && B !== glare) jolt(G, B.x, B.z, 5.6, 1.6, 2, 20); glare = B;
  if (A.safe && !G.zone?.light) { const S = [A.safe, A.safe2].sort((a, b) => len(h.x - a.x, h.z - a.z) - a.r - len(h.x - b.x, h.z - b.z) + b.r)[0], x = h.x - S.x, z = h.z - S.z, d = len(x, z) || 1; if (d > S.r + .9 && jolts.every(j => j.t > 3)) jolt(G, h.x + x / d, h.z + z / d, 3, .8, 1, 7, 6.5); }
  for (const j of jolts) { j.t += dt; const { t, peak, hold, last } = j; let w = t < .2 ? peak * (1 - (1 - t / .2) ** 3) : hold + (peak - hold) * Math.exp(-(t - .2) * .9); if (t > last) w *= 1 - ease(clamp((t - last) / 3.5)); if (t > last + 3.5) w = 0; j.v.w = w; if (t < .2 && w > 0) rimT = Math.max(rimT, .3); }
  if (lantern && lantern !== L) rimT = 0; rimT = Math.max(0, rimT - dt * (rimT > .5 ? .55 : .3)); D.uFlinch.value = Math.min(1, rimT * 1.25);
  for (const s of scraps) if (s.left > 0) { s.left -= dt * s.slow; const k = Math.exp(-dt * 1.3); s.vx *= k; s.vz *= k; s.x += s.vx * dt; s.z += s.vz * dt; s.a += s.spin * dt; }
}
// what stands in the Dim. Where, is written in the ground: every square of the land has its own chance, so it is there again when he comes back
const hash = (i, j, n) => { const s = Math.sin(i * 127.1 + j * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
class Lost {
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), w = CELL / PPU, H = CELL / PPU / COS, q = new THREE.PlaneGeometry(w, H).translate(0, H / 2, 0); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const n = TUNE.lost;
    this.spot = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); this.look = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('spot', this.spot); g.setAttribute('look', this.look); g.instanceCount = 0;
    const t = new THREE.DataTexture(atlas(), CELL * FRAMES, CELL, THREE.RedFormat); t.unpackAlignment = 1; t.flipY = false; t.needsUpdate = true;
    // spot: x, z, how much of it is there. look: frame, flipped, its own time, how far it sways
    this.m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uRes: U.uRes, uAlive: D.uAlive, uDim: U.uDim, t: { value: t } },
      vertexShader: `attribute vec3 spot; attribute vec4 look; varying vec2 q; varying float there; flat varying vec4 lk; uniform float uAlive; uniform vec2 uRes;
        void main(){ vec2 a = spot.xy; there = spot.z*uAlive; lk = look; q = uv*${CELL}.; vec3 v = vec3(a.x + position.x*.7071, position.y, a.y - position.x*.7071);
          gl_Position = projectionMatrix*viewMatrix*vec4(v, 1.); vec4 an = projectionMatrix*viewMatrix*vec4(a.x, 0., a.y, 1.); vec2 px = (an.xy*.5 + .5)*uRes; gl_Position.xy += (floor(px + .5) - px)/uRes*2.; if (there < .02) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: `uniform sampler2D t; uniform vec3 uDim; varying vec2 q; varying float there; flat varying vec4 lk; float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
        void main(){ vec2 p = floor(q); float gone = 1. - there, n = ns(vec2(p.x*.16, p.y*.07 - lk.z*1.1)); // it goes up in wisps: strands of it rise and lean, and thin out
          p.y -= floor(gone*n*34.); p.x += floor(sin(lk.z*.9 + p.y*.035)*lk.w*p.y/${CELL}. + .5 + gone*(sin(p.y*.17 + lk.z*2.)*5.)*n); if (p.y < 0. || p.x < 0. || p.x >= ${CELL}.) discard; if (lk.y > .5) p.x = ${CELL - 1}. - p.x;
          float c = floor(texture2D(t, vec2((p.x + .5 + lk.x*${CELL}.)/${CELL * FRAMES}., (p.y + .5)/${CELL}.)).r*255. + .5); if (c < .5) discard; vec2 g = mod(q - fract(q), 4.); float bay = fract(dot(floor(mod(g, 2.)), vec2(.5, .75)) + dot(floor(g*.5), vec2(.125, .1875))) + .03;
          float thin = smoothstep(0., 20., p.y + n*7.)*1.; if (n*.75 + bay*.25 > there*1.06 || bay > thin) discard; vec3 col = c > 2.5 ? uDim : uDim + (c > 1.5 ? vec3(.063,.042,.14) : vec3(.021,.014,.046)); gl_FragColor = vec4(col, .5); }` });
    this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.visible = false; this.list = [];
  }
  step(G, A, h, dt) {
    if ((look -= dt) < 0) { look = .3; const C = TUNE.cell, ci = Math.floor(h.x / C), cj = Math.floor(h.z / C); for (let i = ci - 4; i <= ci + 4; i++) for (let j = cj - 4; j <= cj + 4; j++) { if (hash(i, j, 1) > .42 || this.list.some(l => l.i === i && l.j === j) || this.list.length >= TUNE.lost) continue; const x = (i + .2 + hash(i, j, 2) * .6) * C, z = (j + .2 + hash(i, j, 3) * .6) * C; if (len(x - h.x, z - h.z) > 17) continue;
        const own = HERE[A.name] || HERE.mine, K = KINDS[own[Math.floor(hash(i, j, 4) * own.length)]]; this.list.push({ i, j, x, z, K, there: 0, t: hash(i, j, 5) * 40, flip: hash(i, j, 6) > .5, turned: 0, next: 2 + hash(i, j, 7) * 5 }); } }
    let n = 0; const all = this.list; for (let i = all.length - 1; i >= 0; i--) if (len(all[i].x - h.x, all[i].z - h.z) > 18.5) all.splice(i, 1);
    for (const l of all) { l.t += dt; const d = len(l.x - h.x, l.z - h.z); const up = l.K.tall / PPU / SIN, k = Math.min(deep(A, l.x, l.z), deep(A, l.x + UP.x * up * .5, l.z + UP.z * up * .5), deep(A, l.x + UP.x * up, l.z + UP.z * up), l.K.wide ? Math.min(deep(A, l.x + 1.3, l.z - 1.3), deep(A, l.x - 1.3, l.z + 1.3)) : 1); /* no part of it may stand before lit ground */ let lit = d < 7.5 || rimT > .55 && d < 15 || k < (l.lit ? .75 : .5); for (const f of G.flares) if (len(f.x - l.x, f.z - l.z) < 6) lit = true; l.lit = lit; l.there = clamp(l.there + (lit ? -dt / .7 : dt / 2.6)); if (l.K.turn && (l.next -= dt) < 0) { l.turned ^= 1; l.next = l.turned ? 1.6 + R() * 2.5 : 3 + R() * 5; if (l.turned) l.flip = (h.x - l.x) * Math.SQRT1_2 - (h.z - l.z) * Math.SQRT1_2 < 0; }
      this.spot.setXYZ(n, l.x, l.z, l.there); this.look.setXYZW(n++, l.K.at + l.turned, l.flip ? 1 : 0, l.t, l.K.sway); }
    this.o.geometry.instanceCount = n; this.o.visible = n > 0; this.spot.needsUpdate = this.look.needsUpdate = true;
  }
}
const clear = () => { if (dirty) { data.fill(0); D.uReach.value.needsUpdate = true; dirty = false; } };
// small places without a color of their own lie under somebody else's tower
const UNDER = { night: 'works', fold: 'moor', oak: 'wood' };
export const Dim = {
  level: (G, A) => G.state[UNDER[A.name]]?.done > 0 || A.heart && Dawn.now && (Dawn.now.whole || Dawn.now.color > 0) ? 0 : 1,
  step(G, dt) {
    if (!lost) { lost = new Lost(); G.view.scene.add(lost.o); } const A = G.area, h = G.hero, want = this.level(G, A);
    if (A !== area) { area = A; alive = want; still = 0; rimT = 0; lost.list.length = 0; look = 0; slots.forEach((f, i) => { f.on = false; f.wait = .3 + i * .45; }); for (const s of scraps) s.left = 0; for (const j of jolts) { j.t = 99; j.v.w = 0; } px = h.x; pz = h.z; lantern = G.lantern; glare = G.glare; }
    alive = alive + Math.max(-dt * .4, Math.min(dt * .4, want - alive)); if (U.uSafe.value.z > 500 && !A.edge) { D.uAlive.value = 0; lost.o.visible = false; return; } D.uAlive.value = alive; if (!alive) { lost.o.visible = false; clear(); return; }
    const vx = (h.x - px) / dt, vz = (h.z - pz) / dt, jump = len(vx, vz) > 40; px = h.x; pz = h.z; shrink(G, A, h, dt); reach(G, A, h, dt, G.t, jump ? 0 : vx, jump ? 0 : vz); lost.step(G, A, h, dt);
    if ((tick -= dt) > 0) return; tick = TUNE.tick; cx = h.x; cz = h.z; D.uReachAt.value.set(cx, cz); data.fill(0); for (const f of slots) if (f.on) finger(f, G.t); for (const s of scraps) if (s.left > 0) { const k = Math.min(1, s.left * 1.6), c = Math.cos(s.a), q = Math.sin(s.a); for (let i = 0; i < 24; i += 3) dab(s.x + s.bits[i] * c - s.bits[i + 1] * q, s.z + s.bits[i] * q + s.bits[i + 1] * c, s.bits[i + 2] * k); } D.uReach.value.needsUpdate = true; dirty = true;
  },
};
