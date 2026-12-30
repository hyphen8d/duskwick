// How the game looks: a 3D world drawn at a low resolution from a fixed angle, so that world and sprites share one pixel grid.
//   PPU      pixels per world unit. Sprites are drawn 1:1
//   the camera moves in whole pixels, and the last pass adds the remainder back, so scrolling is smooth and nothing shimmers
//   lights   a fixed pool: the nearest ones are used, so the number never changes and shaders never rebuild
import * as THREE from 'three';
import { BREATH, BREATHE, D, DECLARE, FINGERS } from './dimfx.js';
import { WILD, water, WATER_HEAD } from './water.js';
export const PPU = 20, PITCH = 42 * Math.PI / 180, S = Math.SQRT1_2, COS = Math.cos(PITCH), SIN = Math.sin(PITCH);
export const RIGHT = { x: S, z: -S }, UP = { x: -S, z: -S }; // the screen's right and up, on the ground
const R3 = new THREE.Vector3(S, 0, -S), U3 = new THREE.Vector3(-S * SIN, COS, -S * SIN), F3 = new THREE.Vector3(-S * COS, -SIN, -S * COS);
const NEAR = 1, FAR = 90, DIST = 45, SLOTS = 7;

// uStain: the color of his lantern glass, w: how strong (0 = clear glass). uStainAt: his planted lantern, z: its reach, 0 = none
export const U = { uStain: { value: new THREE.Vector4(1, 1, 1, 0) }, uStainAt: { value: new THREE.Vector3() }, uHero: { value: new THREE.Vector3() }, uSafe: { value: new THREE.Vector4(0, 0, 999, 4) }, uPools: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, -999)) }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uCut: { value: new THREE.Vector2(1, 0) }, uWake: { value: new THREE.Vector4(0, 0, 0, 0) }, uSpot: { value: 0 }, uHome: { value: new THREE.Vector3(0, 0, -999) }, uGleam: { value: 0 }, uDim: { value: new THREE.Vector3(.012, .008, .03) }, uCloud: { value: 0 }, uEdge: { value: null }, uEdgeAt: { value: new THREE.Vector2(1, 1) } }; // uCut: how far open, 0 to 1, and 0 = wide (caves) or 1 = just round the hero (town)
// uWake: where color has come back. x, y: the tower it spreads from, z: how far it has come, w: how faded the land beyond is (0 = not at all, as everywhere so far). uHome: a circle that never lost its color (the square). uSpot: 1 while the first pool only clears the Dim for a scene, and shows no color. uGleam: how bright the edge shines. uDim: the color of the Dim and the mist. uCloud: shadows of clouds
Object.assign(U, { uGrey: { value: new THREE.Vector4(0, 0, 0, 0) }, uWarm: { value: new THREE.Vector3(0, 0, 1) } }); // see the end of patch
// How far every spot is from where a place ends, so that the Dim can lie over its edge (Area.mist). A place without one has no edge to hide: caves have rock all round
const OPEN = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat); OPEN.needsUpdate = true; U.uEdge.value = OPEN;
export const EDGE = 5; // the furthest it measures, in world units
export const edgeOf = (A) => { U.uEdge.value = A.edge || OPEN; U.uEdgeAt.value.set(A.w, A.h); };
const NOISE = `float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
// Most of the screen is either wholly in color or wholly without, so the noise (dear on a phone) is worked out only near an edge.
// how much color a spot has: all of it behind the edge that runs out from the tower, round a lit lamp, and round the hero's own lantern
const ALIVE = `float wakeAt(vec2 p){ return min(length(p - uWake.xy) - uWake.z, length(p - uHome.xy) - uHome.z) + (ns(p*.45) - .5)*4. + (ns(p*2.1) - .5)*1.2; }
  float alive(vec2 p){ if (uWake.w <= 0.) return 1.; float w = min(length(p - uWake.xy) - uWake.z, length(p - uHome.xy) - uHome.z); if (w < -4.) return 1.; float a = w > 3.6 ? 0. : 1. - smoothstep(-1.4, 1., wakeAt(p)), h = length(p - uHero.xz); bool near = h < 4.3; for (int i = 0; i < 4; i++) if (uPools[i].z > 0. && float(i) >= uSpot && length(p - uPools[i].xy) < uPools[i].z*.62 + .5) near = true;
    if (near) { float n = ns(p*1.3) - .5; a = max(a, 1. - smoothstep(1.4, 3.8, h + n)); for (int i = 0; i < 4; i++) if (uPools[i].z > 0. && float(i) >= uSpot) a = max(a, 1. - smoothstep(uPools[i].z*.3, uPools[i].z*.62, length(p - uPools[i].xy) + n)); } return mix(1., a, uWake.w); }`;
// kinds: 'world' (walls near the camera open up round the hero), 'flat' (never opens), 'soft' (ground whose edge crumbles pixel by pixel, see Area.patches), 'sprite', 'tuft' (sways, and lies low where the color is gone), 'bloom' (grows only where the color is back), 'water', 'stream' and 'pool' (water.js)
export function patch(mat, kind = 'world') {
  const grass = kind === 'tuft' || kind === 'bloom', wet = kind === 'water' || kind === 'stream' || kind === 'pool', soft = kind === 'soft' || kind === 'pool';
  mat.userData.u = kind === 'sprite' ? { uFlash: { value: 0 }, uShroud: { value: 0 }, uFade: { value: 1 } } : {};
  if (kind === 'sprite') Object.assign(mat.userData.u, { uSil: { value: 0 }, uKeep: { value: 0 }, uRim: { value: new THREE.Vector4(0, 0, 0, 0) } });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, D, mat.userData.u, wet ? WILD : null);
    s.vertexShader = 'varying vec3 vW; varying vec3 vV; varying vec3 vH; uniform vec3 uHero; uniform vec2 uRes; uniform float uTime;\n' + (grass ? `uniform vec4 uWake; uniform float uSpot; uniform vec3 uHome, uPools[4];\n${NOISE}\n${ALIVE}\n` : wet ? 'attribute vec2 lie; varying vec2 vLie;\n' : '') + s.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${grass ? `transformed.y *= ${kind === 'bloom' ? 'smoothstep(.45, 1., alive(position.xz))' : 'mix(.45, 1., alive(position.xz))'}; transformed.xz += vec2(.7071,-.7071) * floor(sin(uTime*1.6 + position.x*.7 + position.z*.5)*1.4 + .5) * .05 * uv.y;` : wet ? 'vLie = lie;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
        #endif
        vW = (modelMatrix * wp).xyz; vV = mvPosition.xyz; vH = (viewMatrix * vec4(uHero, 1.)).xyz;
        ${kind === 'sprite' ? `vec4 an = projectionMatrix * modelViewMatrix * vec4(0.,0.,0.,1.); vec2 px = (an.xy*.5+.5)*uRes; gl_Position.xy += (floor(px+.5)-px)/uRes*2.;
        gl_Position.z -= (max(0., -vW.y)/${SIN.toFixed(4)} + .12) * ${(2 / (FAR - NEAR)).toFixed(5)};` : ''}`);
    s.fragmentShader = `varying vec3 vW; varying vec3 vV; varying vec3 vH; uniform vec4 uSafe; uniform vec3 uPools[4]; uniform float uTime; uniform vec2 uCut; ${DECLARE} ${kind === 'sprite' ? '' : 'uniform vec4 uStain; uniform vec3 uStainAt, uHero; uniform sampler2D uEdge; uniform vec2 uEdgeAt; uniform vec4 uWake; uniform vec3 uHome; uniform float uGleam, uCloud, uSpot;'} uniform vec3 uDim; ${kind === 'sprite' ? 'uniform float uFlash, uShroud, uFade;' : ''}\n${NOISE}\n${kind === 'sprite' ? '' : ALIVE}\n${wet ? WATER_HEAD : ''}` + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        ${kind === 'world' ? `{ vec2 q = (vV.xy - vH.xy - vec2(0., mix(.5, .62, uCut.y))) / mix(vec2(2.5, 2.1), vec2(1.25, 1.4), uCut.y); float near = vV.z - vH.z; vec2 g = mod(floor(gl_FragCoord.xy), 2.); float bay = (g.x + g.y*2. - g.x*g.y*2.)*.25;
          if ((uCut.y > .5 ? near - vW.y * ${SIN.toFixed(4)} > .35 : near > .9) && vW.y > .35 && dot(q,q) < uCut.x * mix(.8 + bay*.45, .3 + bay*.95, uCut.y)) discard; }` : ''}
        ${kind === 'sprite' ? `{ vec2 g = floor(gl_FragCoord.xy); if (uFade < .99 && hs(g) > uFade) discard; }` : ''}`)
      .replace('#include <alphatest_fragment>', `${soft ? 'vec2 grit = floor(vW.xz * 20.); diffuseColor.a += (ns(grit * .23) - .5) * .5 + (hs(grit) - .5) * .3;' : ''}\n${kind === 'sprite' ? '' : `if (uWake.w > 0.) { /* worn paths stay lighter than the grass, so that the way can still be found */ vec2 q = floor(vW.xz*10.)/10.; float a = floor(alive(q)*5. + hs(floor(gl_FragCoord.xy))*.8)/5.; diffuseColor.rgb = mix(dot(diffuseColor.rgb, vec3(.35, .5, .15)) * vec3(.8, .86, 1.04)${kind === 'soft' ? ' * 1.5' : kind === 'flat' || wet ? ' * vec3(.3, .42, .6)' : ''}, diffuseColor.rgb, clamp(a, 0., 1.)); }`}\n#include <alphatest_fragment>`)
      .replace('#include <opaque_fragment>', `
        ${wet ? water(kind === 'stream', SIN.toFixed(5), COS.toFixed(5)) : ''}
        ${kind === 'sprite' ? '' : `if (uStain.w > 0.) { /* colored glass: green grass and brown earth would swallow most of it */ float g = 1. - smoothstep(1.5, 6., length(vW.xz - uHero.xz)); if (uStainAt.z > 0.) g = max(g, 1. - smoothstep(uStainAt.z*.5, uStainAt.z*1.5, length(vW.xz - uStainAt.xy))); outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(.4, .45, .3)) * uStain.rgb, g * uStain.w); }`}
        ${kind === 'sprite' ? '' : `if (uCloud > 0.) outgoingLight *= 1. - uCloud * smoothstep(.45, .75, ns(floor(vW.xz*10.)*.012 + uTime*vec2(.045, .02))); if (uGleam > 0.) { float g = wakeAt(floor(vW.xz*10.)/10.); outgoingLight += uGleam * (diffuseColor.rgb*1.5 + .1) * vec3(1., .72, .34) * exp(-g*g*(g > 0. ? 2. : .5)); }`}
        ${kind === 'sprite' ? `outgoingLight = min(outgoingLight + diffuseColor.rgb*.07, diffuseColor.rgb*1.05 + totalEmissiveRadiance); outgoingLight = mix(outgoingLight, outgoingLight*vec3(.42,.36,.78) + vec3(.012,.008,.035), uShroud); outgoingLight += uFlash * vec3(1.,.93,.8);` : ''}
        ${kind === 'sprite' ? '' : 'float misty = 0.;'}
        { vec2 p = floor(vW.xz*10.)/10.; float d = length(p - uSafe.xy) - uSafe.z; for (int i = 0; i < 4; i++) d = min(d, length(p - uPools[i].xy) - uPools[i].z); ${BREATHE} float e = ${kind === 'sprite' ? '9.' : `texture2D(uEdge, p / uEdgeAt).r * ${EDGE.toFixed(1)}`}, k = 0.;
          /* wholly dark or wholly lit, whatever the noise says: 6.9 is the most it can add up to */ if (d > uSafe.w + 6.9) k = 1.; else if (d > -6.9 || e < 4.95) { float n1 = ns(p*.55 + uTime*.12) - .5, n2 = ns(p*1.7 - uTime*.2) - .5; d += n1*5. + n2*2.; ${BREATH} k = smoothstep(0., uSafe.w, d); ${kind === 'sprite' ? '' : 'k = max(k, 1. - smoothstep(.5, 3.2, e + n1*2.4 + n2));'} } k = floor(k*6.+hs(floor(gl_FragCoord.xy))*.5)/6.;${kind === 'sprite' ? '' : ' misty = k > .99 ? 1. : k * step(.03, uDim.r); /* nothing has an edge where the Dim covers all of it */'}
          float wisp = k <= 0. || k >= 1. ? 0. : smoothstep(.62,.8, ns(p*.9 + vec2(uTime*.25,-uTime*.15))) * smoothstep(0.,.5,k)*(1.-smoothstep(.6,1.,k)); outgoingLight = mix(outgoingLight, uDim, k) + wisp*(uDim*.6 + vec3(.043,.025,.112)); ${FINGERS(kind !== 'sprite')} }
        #include <opaque_fragment>
        ${kind === 'sprite' ? 'gl_FragColor.a = .5;' : 'if (misty > .3) gl_FragColor.a = .5; /* no dark outlines in a pale mist */'}`);
    // only while a big boss comes in (cine.js). uGrey: a circle without color, x, z, how wide, how strong. uWarm: a small one inside it that keeps its color. uSil: only his shape is seen. uKeep: he keeps his color. uRim: light along his edge, w: from which side
    s.fragmentShader = `uniform vec4 uGrey; uniform vec3 uWarm; ${kind === 'sprite' ? 'uniform float uSil, uKeep; uniform vec4 uRim;' : ''}\n` + s.fragmentShader.replace('#include <opaque_fragment>', `
        ${kind === 'sprite' ? `if (uSil > 0.) outgoingLight = mix(outgoingLight, vec3(.010, .007, .024) + totalEmissiveRadiance, uSil); if (uRim.w != 0.) { vec2 tx = dFdx(vMapUv) * sign(uRim.w), ty = dFdy(vMapUv); float e1 = 1. - step(.5, texture2D(map, vMapUv + tx).a), e2 = 1. - step(.5, texture2D(map, vMapUv + ty).a), e3 = 1. - step(.5, texture2D(map, vMapUv + tx * 2.).a), e4 = 1. - step(.5, texture2D(map, vMapUv - tx).a); outgoingLight += uRim.rgb * (max(e1, max(e2 * .75, e4 * .5)) + e3 * .3); }` : ''}
        if (uGrey.w > 0.) { vec2 gp = floor(vW.xz*10.)/10.; float g = (1. - smoothstep(uGrey.z - .5, uGrey.z, length(gp - uGrey.xy))) * uGrey.w * smoothstep(uWarm.z * .55, uWarm.z, length(gp - uWarm.xy))${kind === 'sprite' ? ' * (1. - uKeep)' : ''}; outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(.32, .5, .18)) * vec3(.80, .82, .95), g); }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'dusk-' + kind; return mat;
}

const FS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class View {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap; r.info.autoReset = false; r.setPixelRatio(1);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color().setRGB(.012, .008, .03);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, NEAR, FAR); this.focus = new THREE.Vector3(); this.shakeAmt = 0; this.sub = new THREE.Vector2();
    this.hemi = new THREE.HemisphereLight('#8090c0', '#403040', 1); this.scene.add(this.hemi);
    const m = this.moon = new THREE.DirectionalLight('#a9b8ff', 1); m.castShadow = true; m.shadow.mapSize.set(1024, 1024); Object.assign(m.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 }); m.shadow.bias = -.004; m.shadow.normalBias = .04; this.scene.add(m, m.target); this.sun = new THREE.Vector3(11, 24, -6); // which way the moon or the sun stands
    const h = this.lantern = new THREE.PointLight('#ffc27a', 8, 9, 1.5); h.castShadow = true; h.shadow.mapSize.set(512, 512); h.shadow.camera.near = .15; h.shadow.camera.far = 10; h.shadow.bias = -.01; h.shadow.normalBias = .05; this.scene.add(h);
    this.pool = Array.from({ length: SLOTS }, () => { const p = new THREE.PointLight('#fff', 0, 1, 1.5); this.scene.add(p); return p; }); this.lights = new Set();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
    const mk = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: FS, fragmentShader: f, depthTest: false, depthWrite: false });
    this.bright = mk({ t: { value: null } }, 'uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.65, 1.5, l), 1.); }');
    this.blur = mk({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb*.227; for (int i=1;i<5;i++){ float w = i==1?.194:i==2?.121:i==3?.054:.016; c += (texture2D(t, vUv+d*float(i)).rgb + texture2D(t, vUv-d*float(i)).rgb)*w; } gl_FragColor = vec4(c,1.); }');
    this.post = mk({ t: { value: null }, z: { value: null }, b: { value: null }, k: { value: 1 }, sub: { value: this.sub }, res: U.uRes, hurt: { value: 0 }, fade: { value: 0 }, dark: { value: 0 }, exposure: { value: 1.15 }, rim: { value: .75 }, uTime: U.uTime }, `
      uniform sampler2D t, z, b; uniform float k, hurt, fade, dark, exposure, rim, uTime; uniform vec2 sub, res; varying vec2 vUv; ${NOISE}
      float dz(ivec2 p){ return texelFetch(z, p, 0).r * ${(FAR - NEAR).toFixed(1)}; }
      uniform float zm; void main(){ vec2 pf = gl_FragCoord.xy / k; if (zm != 1.) { vec2 mid = (res - 3.) * .5; pf = (pf - mid) / zm + mid; } pf += 1. + sub; ivec2 p = ivec2(floor(pf)); vec4 s = texelFetch(t, p, 0); vec3 c = s.rgb; float d0 = dz(p), e = 0.;
        bool lined = s.a > .75 && d0 < ${(FAR - NEAR - 1).toFixed(1)}; /* none on the empty sky */ if (lined) for (int i = 0; i < 4; i++) { ivec2 o = i==0?ivec2(1,0):i==1?ivec2(-1,0):i==2?ivec2(0,1):ivec2(0,-1); float dd = d0 - dz(p+o); if (dd > .55 && texelFetch(t, p+o, 0).a > .75) e = 1.; } // a dark line where something stands in front
        if (lined) c *= 1. - e*.45*smoothstep(.02, .07, max(c.r, max(c.g, c.b)));
        c += texture2D(b, pf / res).rgb * .85; c *= exposure;
        c = c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); // film curve
        float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, 1.16); c += vec3(.004,.002,.014) * (1. - smoothstep(0., .3, l));
        vec2 v = vUv - .5; float vg = dot(v, v); c *= 1. - vg*(rim + dark*1.5); c = mix(c, c*vec3(.7,.62,1.), dark*.5);
        c = mix(c, vec3(.55,.03,.07), hurt * smoothstep(.08,.5,vg) );
        if (fade > 0.) { float n = ns(floor(pf)*.05 + 3.); c *= 1. - smoothstep(n*.5, n*.5+.5, fade*1.001); }
        c = clamp(c, 0., 1.); c = mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); gl_FragColor = vec4(c, 1.); }`);
    this.post.uniforms.zm = { value: 1 }; // how much closer a scene looks
    this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 3), W = Math.max(2, Math.round(innerWidth * dpr)), H = Math.max(2, Math.round(innerHeight * dpr)), fit = Math.min(H / 320, W / 330);
    if (W !== this.W || Math.abs(fit - this.k) > .75) this.k = Math.max(1, Math.round(fit)); const k = this.k; // Safari's bars come and go on a phone held sideways: that must not change how near the world looks
    this.r.setSize(W, H, false); const w = Math.ceil(W / k) + 3, h = Math.ceil(H / k) + 3; this.w = w; this.h = h; this.W = W; this.H = H; this.dpr = dpr; U.uRes.value.set(w, h);
    for (const t of [this.rt, this.b1, this.b2]) t?.dispose(); const o = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.rt = new THREE.WebGLRenderTarget(w, h, { ...o, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); const l = { type: THREE.HalfFloatType, depthBuffer: false }; this.b1 = new THREE.WebGLRenderTarget(w >> 1, h >> 1, l); this.b2 = new THREE.WebGLRenderTarget(w >> 1, h >> 1, l);
    Object.assign(this.cam, { left: -w / 2 / PPU, right: w / 2 / PPU, top: h / 2 / PPU, bottom: -h / 2 / PPU }); this.cam.updateProjectionMatrix();
  }
  mood({ sky, ground, hemi, moon, moonI, lantern, lanternR, back = [.012, .008, .03] }) { this.scene.background.setRGB(...back); U.uHome.value.z = -999; U.uWake.value.w = U.uGleam.value = U.uCloud.value = 0; U.uDim.value.set(.012, .008, .03); this.sun.set(11, 24, -6); this.post.uniforms.rim.value = .75; this.hemi.color.set(sky); this.hemi.groundColor.set(ground); this.hemi.intensity = hemi; this.moon.color.set(moon); this.moon.intensity = moonI; this.base = lantern; this.lantern.distance = lanternR; }
  // l: { x, y, z, color, power, range, flicker }. Keep the object and change it; view.lights.delete(l) puts it out
  light(l) { l.color3 = new THREE.Color(l.color); l.seed = Math.random() * 99; l.y ??= 1.2; l.flicker ??= .08; this.lights.add(l); return l; }
  shake(a) { this.shakeAmt = Math.min(.5, Math.max(this.shakeAmt, a)); }
  // where a world point is on the page, in CSS px
  toPage(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.cam); return { x: ((v.x * .5 + .5) * this.w - 1 - this.sub.x) * this.k / this.dpr, y: innerHeight - ((v.y * .5 + .5) * this.h - 1 - this.sub.y) * this.k / this.dpr }; }
  // the ground point under a page position
  toGround(px, py) { const a = (px * this.dpr / this.k + 1 + this.sub.x - this.w / 2) / PPU, b = ((innerHeight - py) * this.dpr / this.k + 1 + this.sub.y - this.h / 2) / PPU, o = this.cam.position.clone().addScaledVector(R3, a).addScaledVector(U3, b), t = -o.y / F3.y; return { x: o.x + F3.x * t, z: o.z + F3.z * t }; }
  draw(dt, t, hero) {
    U.uTime.value = t; U.uHero.value.set(hero.x, 0, hero.z); this.shakeAmt = Math.max(0, this.shakeAmt - dt * 1.4);
    const f = this.focus, sh = this.shakeAmt ** 2 * 3, a = f.dot(R3) + Math.sin(t * 71) * sh, b = f.dot(U3) + Math.cos(t * 83) * sh, A = Math.round(a * PPU) / PPU, B = Math.round(b * PPU) / PPU; this.sub.set((a - A) * PPU, (b - B) * PPU);
    // the point on the plane through the origin that the camera looks at
    this.cam.position.copy(R3).multiplyScalar(A).addScaledVector(U3, B).addScaledVector(F3, f.dot(F3) - DIST); this.cam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(R3, U3, F3.clone().negate())); this.cam.updateMatrixWorld();
    const mx = Math.round(f.x), mz = Math.round(f.z); this.moon.target.position.set(mx, 0, mz); this.moon.position.set(mx + this.sun.x, this.sun.y, mz + this.sun.z);
    // houses and trees stand still, so the shadows of the moon are drawn anew when the picture moves on, and else only every second time, for creatures, sails, gates and the like
    const lie = `${mx},${mz},${this.sun.x},${this.sun.y},${this.sun.z},${this.w},${this.scene.children.length}`; this.moon.shadow.autoUpdate = false; if (lie !== this.lie || (this.moonT = (this.moonT || 0) + 1) > 1) { this.moon.shadow.needsUpdate = true; this.moonT = 0; } this.lie = lie;
    const near = [...this.lights].map(l => [l, (l.x - f.x) ** 2 + (l.z - f.z) ** 2 - l.range ** 2]).sort((p, q) => p[1] - q[1]);
    this.pool.forEach((p, i) => { const l = near[i]?.[0]; if (!l) { p.intensity = 0; return; } p.position.set(l.x, l.y, l.z); p.color.copy(l.color3); p.distance = l.range; p.intensity = l.power * (1 - l.flicker + l.flicker * (Math.sin(t * 9 + l.seed) * .5 + Math.sin(t * 23 + l.seed * 3) * .5)); });
    this.lantern.position.set(hero.x + .45, 1.7, hero.z + .45); if (this.every > 1) { this.lantern.shadow.autoUpdate = false; this.lantern.shadow.needsUpdate = (this.n = (this.n || 0) + 1) % this.every === 0; } this.lantern.intensity = this.base * (hero.glow ?? 1) * (.94 + Math.sin(t * 11) * .03 + Math.sin(t * 27) * .03);
    const r = this.r; r.info.reset(); r.setRenderTarget(this.rt); r.render(this.scene, this.cam); this.stats = { calls: r.info.render.calls, tris: r.info.render.triangles };
    const pass = (m, to) => { this.quad.material = m; r.setRenderTarget(to); r.render(this.qs, this.qc); };
    this.bright.uniforms.t.value = this.rt.texture; pass(this.bright, this.b1);
    for (let i = 1; i < 3; i++) { this.blur.uniforms.t.value = this.b1.texture; this.blur.uniforms.d.value.set(i / this.b1.width, 0); pass(this.blur, this.b2); this.blur.uniforms.t.value = this.b2.texture; this.blur.uniforms.d.value.set(0, i / this.b1.height); pass(this.blur, this.b1); }
    const u = this.post.uniforms; u.t.value = this.rt.texture; u.z.value = this.rt.depthTexture; u.b.value = this.b1.texture; u.k.value = this.k; pass(this.post, null);
  }
}

// ---- sprites: an upright card with one frame of a sheet (art/kit.js) on it
const src = new Map(); // the sheets that are drawn, the one used last at the end
const textures = (sh) => { const had = src.get(sh); src.delete(sh); if (had) src.set(sh, had); else src.set(sh, [sh.c, sh.g].map(d => { const t = new THREE.DataTexture(new Uint8Array(d.buffer), sh.tw, sh.th); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })); return src.get(sh); };
// lets go of the pictures nobody wears any more, the oldest first, until they take less than `keep` bytes. They are drawn again when they are needed
export const tidy = (keep = 6e7) => { let all = 0; for (const sh of src.keys()) if (!sh.live) all += sh.tw * sh.th * 8; for (const sh of [...src.keys()]) { if (all <= keep) return; if (sh.live) continue; all -= sh.tw * sh.th * 8; src.delete(sh); sh.free?.(); } };
export class Sprite {
  constructor(sh, { shadow = true, glow = 1.4 } = {}) {
    this.sh = sh; const [c, g] = textures(sh); sh.live = (sh.live || 0) + 1; [this.map, this.glowMap] = [c, g].map(t => { const v = t.source.version, o = t.clone(); t.source.version = v; return o; }); // clone() marks the picture itself as new, which would send the whole sheet to the graphics card again for every sprite
    const hgt = sh.h / PPU / COS, geo = new THREE.PlaneGeometry(sh.w / PPU, hgt, 1, 1); geo.translate(0, hgt / 2 - sh.foot / PPU / COS, 0); const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, .82, .57);
    this.mat = patch(new THREE.MeshLambertMaterial({ map: this.map, alphaTest: .5, emissive: '#ffffff', emissiveMap: this.glowMap, emissiveIntensity: glow, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }), 'sprite'); this.u = this.mat.userData.u;
    this.obj = new THREE.Mesh(geo, this.mat); this.obj.rotation.y = Math.PI / 4; this.obj.castShadow = shadow; this.obj.frustumCulled = false; this.dir = sh.dirs[0]; this.flip = false; this.done = false; this.play(Object.keys(sh.anims)[0]);
  }
  play(name, again = false) { if (this.name === name && !again) return; this.name = name; this.a = this.sh.anims[name]; this.t = 0; this.done = false; this.show(); }
  get frame() { return this.a.loop ? Math.floor(this.t * this.a.fps) % this.a.n : Math.min(this.a.n - 1, Math.floor(this.t * this.a.fps)); }
  face(x, z) { const r = x * RIGHT.x + z * RIGHT.z, u = x * UP.x + z * UP.z; if (Math.abs(r) > .12) this.flip = r < 0; if (Math.abs(u) > .12) this.dir = u > 0 && this.sh.dirs.includes('b') ? 'b' : 'f'; }
  step(dt) { this.t += dt; if (!this.a.loop && this.t * this.a.fps >= this.a.n) this.done = true; this.show(); }
  show() { const { cols, rows } = this.sh, c = this.frame, r = this.a.row[this.dir] ?? this.a.row.f; for (const m of [this.map, this.glowMap]) { m.repeat.set((this.flip ? -1 : 1) / cols, 1 / rows); m.offset.set((c + (this.flip ? 1 : 0)) / cols, 1 - (r + 1) / rows); } }
  at(x, z, y = 0) { this.obj.position.set(x, y, z); }
  dispose() { if (!this.over) { this.over = true; this.sh.live--; } this.obj.removeFromParent(); this.obj.geometry.dispose(); this.mat.dispose(); this.map.dispose(); this.glowMap.dispose(); }
}

// ---- sparks, dust and embers: square points, a few px each
const MAX = 700;
export class Sparks {
  constructor(scene) {
    this.p = []; const g = this.g = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['color', 3], ['size', 1]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(MAX * s), s).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec3 color; attribute float size; varying vec3 c; void main(){ c = color; gl_PointSize = size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 c; void main(){ gl_FragColor = vec4(c, 1.); }' });
    this.o = new THREE.Points(g, m); this.o.frustumCulled = false; scene.add(this.o);
  }
  add(o) { if (this.p.length < MAX) this.p.push({ vx: 0, vy: 0, vz: 0, g: 0, drag: 0, size: 2, life: 1, bright: 1, ...o, age: 0, c: new THREE.Color(o.color) }); }
  burst(x, y, z, n, colors, { speed = 3, up = 2, g = 6, life = .5, size = 2, bright = 1.6, drag = 2 } = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = speed * (.3 + Math.random() * .7); this.add({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: up * (.3 + Math.random()), g, drag, life: life * (.5 + Math.random() * .8), size: Math.random() < .3 ? size + 1 : size, color: colors[i % colors.length], bright }); } }
  step(dt) {
    const { position: P, color: C, size: Z } = this.g.attributes; let n = 0;
    for (const p of this.p) { p.age += dt; if (p.age >= p.life) continue; const k = Math.exp(-p.drag * dt); p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .04) { p.y = .04; p.vy *= -.3; } const f = 1 - p.age / p.life; P.setXYZ(n, p.x, p.y, p.z); C.setXYZ(n, p.c.r * p.bright * Math.min(1, f * 2), p.c.g * p.bright * Math.min(1, f * 2), p.c.b * p.bright * Math.min(1, f * 2)); Z.setX(n, f < .35 ? 1 : p.size); this.p[n++] = p; }
    this.p.length = n; this.g.setDrawRange(0, n); P.needsUpdate = C.needsUpdate = Z.needsUpdate = true;
  }
}

// ---- marks on the ground: where a blow will land, the ring of a planted lantern
export class Mark {
  // arc: half the angle in radians (Math.PI = a full circle). fill runs 0 to 1
  constructor(scene, { r = 1, arc = Math.PI, color = '#ff5a6a', soft = false }) {
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { r: { value: r }, arc: { value: arc }, fill: { value: 0 }, col: { value: new THREE.Color(color) }, a: { value: 1 }, uTime: U.uTime, soft: { value: soft ? 1 : 0 } }, vertexShader: 'varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 q; uniform float r, arc, fill, a, uTime, soft; uniform vec3 col; void main(){ float d = length(q), an = abs(atan(q.y, q.x)); if (d > r || an > arc) discard; float edge = step(r - .09, d) + step(arc - .06/max(d,.2), an)*step(arc, 3.1); float k = soft > 1.5 ? 1. : soft > .5 ? step(r-.07,d)*(.35+.25*step(.0, sin(atan(q.y,q.x)*14.+uTime*1.5))) + .05*step(r*fill, d) : clamp(edge,0.,1.)*.9 + step(d, r*fill)*.38 + .1; gl_FragColor = vec4(col, k*a); }' });
    const g = new THREE.PlaneGeometry(r * 2, r * 2); g.rotateX(-Math.PI / 2); this.o = new THREE.Mesh(g, this.m); this.o.position.y = .05; this.o.renderOrder = 2; scene.add(this.o);
  }
  at(x, z, angle = 0) { this.o.position.x = x; this.o.position.z = z; this.o.rotation.y = -angle; return this; }
  get fill() { return this.m.uniforms.fill.value; } set fill(v) { this.m.uniforms.fill.value = v; } set alpha(v) { this.m.uniforms.a.value = v; }
  dispose() { this.o.removeFromParent(); this.o.geometry.dispose(); this.m.dispose(); }
}
