// What the shaders need to know about a Dim that is awake (dim.js moves it). view.js puts these pieces into every material. With uAlive at 0 none of it runs.
import * as THREE from 'three';
export const REACH = 256, FINE = 10; // the picture of its fingers: so many texels wide, so many to a world unit. It wraps round, so a spot in the world always keeps its texel
const map = new THREE.DataTexture(new Uint8Array(REACH * REACH), REACH, REACH, THREE.RedFormat); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.magFilter = map.minFilter = THREE.NearestFilter; map.unpackAlignment = 1; map.needsUpdate = true;
// uAlive: how awake it is, 0 to 1. uFlinch: how bright its rim is while it shies away, 0 to 1. uRecoil: x, z, how far off it is felt, how far the edge draws back. uReach: how deep inside a finger every spot is, uReachAt: where he stands
export const D = { uAlive: { value: 0 }, uFlinch: { value: 0 }, uRecoil: { value: [new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0)] }, uReach: { value: map }, uReachAt: { value: new THREE.Vector2() } };
export const DECLARE = 'uniform float uAlive, uFlinch; uniform vec4 uRecoil[2]; uniform sampler2D uReach; uniform vec2 uReachAt;';
// it draws back from a new light, and breathes. Both change d (how far outside the light p is), shy is how much the light is felt here. BREATH holds the noise, for the spots near an edge
export const BREATHE = `float shy = 0.; if (uAlive > 0.) { d += uAlive * sin(uTime*1.25 + p.x*.2 - p.y*.13)*.45;
  for (int i = 0; i < 2; i++) if (uRecoil[i].w > 0.) { float w = 1. - smoothstep(uRecoil[i].z*.5, uRecoil[i].z, length(p - uRecoil[i].xy)); d -= w*uRecoil[i].w*uAlive; shy = max(shy, w*step(.001, uRecoil[i].w)); } shy *= uFlinch; }`;
export const BREATH = `if (uAlive > 0.) { d += uAlive * (ns(p*.32 + vec2(uTime*.1, uTime*.4)) - .5)*2.6; if (shy > .02) d += (ns(p*2.3 + uTime*.8) - .5)*4.*shy; }`;
// a bright, torn rim while it shies, and the fingers on the ground
export const FINGERS = (flat) => `if (uAlive > 0.) { if (shy > 0. && k > .1 && k < .98) { float g = hs(floor(gl_FragCoord.xy)), hem = smoothstep(.1, .5, k)*(1. - smoothstep(.6, .98, k)); hem = floor(hem*shy*(.55 + ns(p*1.4 - uTime*.6)*.9)*4. + g*.6)/4.; outgoingLight += hem*vec3(.13,.065,.36); }
  ${flat ? `vec2 o = abs(p - uReachAt); if (max(o.x, o.y) < ${(REACH / FINE / 2 - .3).toFixed(1)}) { float f = texture2D(uReach, (floor(vW.xz*${FINE}.) + .5)/${REACH}.).r - .5 - max(0., vW.y - .5)*.6; if (f > -.5) { float g = hs(floor(gl_FragCoord.xy)), in_ = step(0., f + (g - .5)*.05); outgoingLight = mix(outgoingLight, uDim, in_*.96);
    float lip = smoothstep(-.3, -.05, f)*(1. - smoothstep(0., .1, f)); lip = floor(lip*(.15 + ns(p*1.1 + vec2(uTime*.35, -uTime*.2))*1.3)*4. + g*.55)/4.; outgoingLight += lip*(1. - smoothstep(.3, .85, k))*mix(vec3(.06,.032,.165), vec3(.12,.06,.33), uFlinch); } }` : ''} }`;
