// Water that is never still: small waves, rings where something touches it, and the lights near it hanging upside down in it. Lakes, streams and pools all use it (kinds 'water', 'stream' and 'pool' in view.js).
//   everything lies in the world, not on the screen: view.js moves the camera in whole pixels, so each pixel keeps its place in a wave or a ring
import * as THREE from 'three';
import { Lives } from './lives.js';
const len = Math.hypot, RINGS = 10, GLOWS = 6, many = (n, V) => Array.from({ length: n }, () => new V());
// uRings: x, z, age, strength. uGlow: x, z, height and strength of what shines on the water, uGlowC its color
export const WILD = { uRings: { value: many(RINGS, THREE.Vector4) }, uGlow: { value: many(GLOWS, THREE.Vector4) }, uGlowC: { value: many(GLOWS, THREE.Color) } };
for (const r of WILD.uRings.value) r.z = 99;

// ---- water. px: which pixel of the world this is, counted from the world's middle. Everything is one to two pixels high and as wide as a dash
// flow: a stream carries its waves along; 'lie' says how far down the stream a spot is, and how far from its middle
export const WATER_HEAD = `uniform vec4 uRings[${RINGS}], uGlow[${GLOWS}]; uniform vec3 uGlowC[${GLOWS}]; varying vec2 vLie;\n`;
export const water = (flow, sin, cos) => `{ vec2 R = vec2(.7071, -.7071), V = vec2(-.7071, -.7071), px = floor(vec2(dot(vW.xz, R), dot(vW.xz, V)*${sin} + vW.y*${cos})*20. + .25); float T = uTime, by = (mod(px.x, 2.) + mod(px.y, 2.)*2. - mod(px.x, 2.)*mod(px.y, 2.)*2.)*.25, warm = 0.; vec3 lit = vec3(0.), sheen = vec3(0.);
    // slow broad bands, one step lighter or darker
    ${flow ? 'float n = ns(vec2(vLie.x*.55 - T*.5, vLie.y*2.1)) * .7 + ns(vec2(vLie.x*1.7 - T*1.3, vLie.y*4.)) * .3;' : 'vec2 b = px*vec2(.022, .075); float n = ns(b + vec2(T*.12, T*.1))*.65 + ns(b*2.1 - vec2(T*.16, -T*.07))*.35;'} n = floor(n*5. + by*.7); outgoingLight *= .62 + n*.17;
    // what shines near the water: its light lies on it, and hangs in it upside down as a broken streak
    for (int i = 0; i < ${GLOWS}; i++) { vec4 L = uGlow[i]; if (L.w <= 0.) continue; float d = length(L.xy - vW.xz), near = floor(max(0., 1. - d/(4.5 + 2.5*L.w))*4. + by)*.25; warm = max(warm, near*L.w); lit += uGlowC[i]*near*.026*L.w;
      vec2 m = vec2(dot(L.xy, R), dot(L.xy, V)*${sin} + (vW.y*2. - L.z)*${cos})*20.; float y = floor(m.y) - px.y, tall = 30. + 26.*L.w; if (y < -7. || y > tall) continue; float row = floor(px.y*.5), f = y < 0. ? 1. + y/8. : 1. - y/tall, q = hs(vec2(row, floor(T*4. + hs(vec2(row, 3.)))));
      float x = abs(px.x + .5 - m.x - floor(sin(row*1.9 + T*3.1)*(1. + y*.05) + .5)), w = (1.5 + 6.5*q)*sqrt(f)*(.6 + .4*L.w); if (x < w && q > .16 + .5*(1. - f)) sheen = max(sheen, uGlowC[i]*(x < w*.45 ? 1.05 : .42)*(f > .45 ? 1. : .6)*min(1., L.w)); }
    // small waves: a dash that grows, bows at its ends and is gone
    float dash = 0.; ${flow ? `for (int k = 0; k < 2; k++) { vec2 s = vec2(vLie.x - T*(k == 0 ? .95 : 1.35), vLie.y + float(k)*.13), c = floor(s / vec2(1.9, .3)); c.x = floor((s.x + hs(vec2(c.y, 7.))*1.9)/1.9); float h = hs(c + float(k)*31.), f = fract(T*.45 + h*9.); vec2 u = vec2(fract((s.x + hs(vec2(c.y, 7.))*1.9)/1.9)*1.9 - .95, fract(s.y/.3)*.3 - .06 - h*.1); float w = (.12 + .34*fract(h*17.))*sin(f*3.1416); if (h < .42 && abs(u.x) < w && abs(u.y) < .034) dash = max(dash, abs(u.x) < w*.55 ? 1. : .5); }`
    : `for (int k = 0; k < 2; k++) { vec2 s = px + vec2(-floor(T*(k == 0 ? 2.2 : 3.4)), float(k)*6.), z = k == 0 ? vec2(31., 9.) : vec2(43., 13.); float r = floor(s.y/z.y); s.x += floor(hs(vec2(r, 5. + float(k)))*z.x); vec2 c = vec2(floor(s.x/z.x), r); float h = hs(c + float(k)*31.), a = T*(.2 + .16*fract(h*7.)) + h*9., f = fract(a), g = hs(c + floor(a)*1.7); vec2 u = s - c*z; u -= vec2(9. + g*(z.x - 18.), 1. + floor(fract(g*13.)*(z.y - 3.))); float w = floor((3. + 6.*fract(g*29.))*sin(f*3.1416)), x = abs(u.x); if (fract(g*41.) < .62 && x < w && u.y == (x > w*.6 ? 1. : 0.)) dash = max(dash, x > w*.6 ? .5 : 1.); }`}
    // rings
    float ring = 0.; for (int i = 0; i < ${RINGS}; i++) { vec4 r = uRings[i]; if (r.z > 2.2) continue; vec2 d = vW.xz - r.xy; float l = length(d), o = .1 + r.z*(1.15 - r.z*.18), t = .024 + .015*abs(dot(d, V))/max(l, .01), k = (1. - r.z/2.2)*r.w, a = hs(vec2(floor(atan(d.y, d.x)*5.), float(i))); if (l < o + .1) { if (abs(l - o) < t && a < k*2.2) ring = max(ring, k > .4 ? 1. : .6); else if (o > .42 && abs(l - o + .3) < t && a < k*1.5) ring = max(ring, .5); } }
    vec3 cold = vec3(.075, .19, .235), hot = vec3(.62, .36, .13); outgoingLight += lit; outgoingLight += mix(cold, hot, min(1., warm*(ring > dash ? .6 : 1.1))) * max(dash, ring*1.05); outgoingLight = max(outgoingLight, sheen); }`;

let at = 0, wait = 0, idle = 0, seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, glows = [];
export const Water = {
  rnd,
  ring(x, z, k = 1) { const r = WILD.uRings.value[at = (at + 1) % RINGS]; r.set(x, z, 0, k); },
  // is there water to step in, or to fall into? A.water covers lakes and streams, A.wet the shallow pools
  wet: (A, x, z) => !!(A.water?.(x, z) || A.wet?.(x, z)),
  enter(G, A) { seed = 77; idle = 1; wait = 0; for (const r of WILD.uRings.value) r.z = 99; G.lives = Lives; Lives.enter(G, A); this.step(G, A, 0); },
  step(G, A, dt) {
    const h = G.hero; for (const r of WILD.uRings.value) r.z += dt;
    if (A.water || A.pools) this.shine(G, A, h, dt); Lives.step(G, A, dt);
  },
  shine(G, A, h, dt) {
    const moved = len(h.x - this.x, h.z - this.z) > dt * .8; this.x = h.x; this.z = h.z;
    if ((wait -= dt) < 0 && moved) { if (A.wet?.(h.x, h.z)) { this.ring(h.x, h.z, 1); wait = .26; } else { const a0 = rnd() * 6.283; for (let i = 0; i < 16; i++) { const a = a0 + i * 2.4, r = .8 + (i % 3) * .4; if (this.wet(A, h.x + Math.cos(a) * r, h.z + Math.sin(a) * r)) { this.ring(h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, .85); break; } } wait = .3; } }
    // now and then something small touches the water by itself
    if ((idle -= dt) < 0) { idle = .5 + rnd() * .9; for (let i = 0; i < 6; i++) { const x = h.x + (rnd() - .5) * 17, z = h.z + (rnd() - .5) * 17; if (A.water?.(x, z)) { this.ring(x, z, .4 + rnd() * .25); break; } } }
    // the lights that matter: his own first, then the nearest ones that burn
    const L = WILD.uGlow.value, C = WILD.uGlowC.value, F = G.view.focus; glows.length = 0; for (const l of G.view.lights) if (l.power > 1 && l.y < 8.5) { l.off = (l.x - F.x) ** 2 + (l.z - F.z) ** 2; if (l.off < 260) glows.push(l); } glows.sort((a, b) => a.off - b.off);
    L[0].set(h.x + .2, h.z + .2, .85, .95); C[0].setRGB(1, .56, .2); for (let i = 1; i < GLOWS; i++) { const l = glows[i - 1]; if (l) { L[i].set(l.x, l.z, l.y, Math.min(1.25, l.power / 9)); C[i].copy(l.color3); } else L[i].w = 0; }
  },
};
