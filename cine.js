// The director of a scene in the game world: how each of the five big bosses comes in (their scenes are in entrances.js).
//   new Cine(G, b, scene, { tune, quick })    plays b's scene and gives the hall back as it was. The boss then stands where his scene leaves him. await .end
// While it plays, the rest of the game waits (Game.step). It keeps its own lights, props and letters, and puts everything back at the end, also when it is skipped.
// After a lost fight only its last seconds are played (quick), so nobody has to sit through it twice.
import * as THREE from 'three';
import { U, RIGHT } from './view.js';
import { Build, cyl, cone, glow } from './geo.js';
import { Ring } from './foes2.js';
import { Sound } from './audio.js';
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (k) => k * k * (3 - 2 * k), out3 = (k) => 1 - (1 - k) ** 3;
// keyframes [[second, value], ...], eased. A third entry 'cut' jumps, 'out' arrives softly
export const key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, v] = K[i - 1], [b, w, how] = K[i], k = (t - a) / (b - a), e = how === 'cut' ? 0 : how === 'out' ? out3(k) : how === 'lin' ? k : smooth(k); return Array.isArray(v) ? v.map((x, j) => lerp(x, w[j], e)) : lerp(v, w, e); } return K.at(-1)[1]; };
export const D = { x: Math.SQRT1_2, z: Math.SQRT1_2 };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, NAMEFONT = '"Pixel"', TEXT = '"Text"', RISE = 1; // RISE: how many seconds at the end the hall takes to look as before
for (const f of ['700 40px Pixel', '56px Text']) document.fonts?.load(f).catch(() => {});

// ---- letters in the game's own fonts, cut to hard pixels, then shaded by hand
const hard = (font, size, str) => { if (font === TEXT) { // its own grid is 3 px at size 56
    const c = cv(1600, 80), x = c.getContext('2d'), m = size; x.font = '56px ' + font; x.fillStyle = '#fff'; x.fillText(str, 0, 60); const adv = Math.round(x.measureText(str).width / 3), d = x.getImageData(0, 0, adv * 3 + 3, 80), w = adv * m + 8, h = 16 * m + 4, a = new Uint8Array(w * h); for (let j = 0; j < 16 * m; j++) for (let i = 0; i < adv * m; i++) { const sy = 24 + Math.floor(j / m) * 3 + 1, sx = Math.floor(i / m) * 3 + 1; a[j * w + i + 4] = d.data[(sy * d.width + sx) * 4 + 3] > 127 ? 1 : 0; } return { a, w, h, adv: adv * m, base: 12 * m }; } const c = cv(8, 8), x = c.getContext('2d'); x.font = `${size}px ${font}`; const w = Math.ceil(x.measureText(str).width) + 8; c.width = w; c.height = Math.ceil(size * 1.3) + 6; x.font = `${size}px ${font}`; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.fillText(str, 4, Math.round(size) + 2); const d = x.getImageData(0, 0, c.width, c.height), a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d.data[i * 4 + 3] > 127 ? 1 : 0; return { a, w: c.width, h: c.height, adv: x.measureText(str).width }; };
const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// ramp: colors from top to bottom of the letter. line: the outline
const glyph = (font, size, ch, { ramp, line = '#120a1c', edge, thick = 2, drop = 3 }) => {
  const g = hard(font, size, ch), P = 6, w = g.w + P * 2, h = g.h + P * 2, c = cv(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), at = (i, j) => i >= 0 && j >= 0 && i < g.w && j < g.h && g.a[j * g.w + i], put = (i, j, c, a = 255) => { const o = (j * w + i) * 4; im.data.set([...c, a], o); };
  let lo = 1e9, hi = 0; for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (at(i, j)) { lo = Math.min(lo, j); hi = Math.max(hi, j); } const L = hex(line), R = ramp.map(hex), E = edge ? hex(edge) : null;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = i - P, Y = j - P; if (at(X, Y)) { const k = (Y - lo) / (hi - lo || 1) * (R.length - 1), n = Math.min(R.length - 1, Math.floor(k + ((X + Y) % 2 ? .25 : .75) * 1)); let c = R[clamp(n, 0, R.length - 1)]; if (!at(X, Y - 1) || !at(X - 1, Y)) c = R[0].map(v => Math.min(255, v + 26)); else if (!at(X, Y + 1) || !at(X + 1, Y)) c = R.at(-1).map(v => v * .72); put(i, j, c); } else { let near = false; for (let a = -thick; a <= thick && !near; a++) for (let b = -thick - drop; b <= thick; b++) if (at(X + a, Y + b)) { near = true; break; } if (near) put(i, j, E && at(X, Y - 1) ? E : L); } }
  x.putImageData(im, 0, 0); return { c, adv: g.adv, w, h, lo: lo + P, hi: hi + P, ox: P + 4, base: P + (g.base ?? Math.round(size) + 2) };
};

export class Cine {
  constructor(G, boss, sc, { tune, quick }) {
    Object.assign(this, { G, b: boss, sc, tune, quick, V: G.view, A: G.area.arenas[boss.id], S: boss.s, u: boss.s.u, t: 0, did: new Set(), props: [], mats: [], undo: [], rings: [], lights: {}, zoom: 1, shadeLow: 0, flash: 0, word: null, dust: 0, cuts: [...(sc.cuts || [])] }); const V = this.V;
    // what it changes, and gives back
    this.was = { lights: [...V.lights].map(l => [l, l.power]), hemi: V.hemi.intensity, exposure: V.post.uniforms.exposure.value, safe: U.uSafe.value.clone(), pools: U.uPools.value.map(v => v.clone()), wisps: G.wisps.map(w => w.o).filter(o => o?.visible) }; V.lights.clear(); for (const o of this.was.wisps) o.visible = false; U.uSafe.value.set(this.A.x, this.A.z, 40, 4); G.pools([]); G.near = null; G.ui.use(null);
    this.focus = { x: this.A.x, z: this.A.z }; this.hero = G.hero; this.hero.look(boss.x - this.hero.x, boss.z - this.hero.z); this.hero.go('free', 'idle'); this.hero.s.face(boss.x - this.hero.x, boss.z - this.hero.z); boss.unmark?.();
    this.pic = cv(2, 2); this.pic.className = 'cine'; this.ctx = this.pic.getContext('2d'); G.ui.root.prepend(this.pic); this.size(); this.end = new Promise(r => { this.finish = r; }); sc.init(this);
  }
  // the picture of letters has one dot for each dot of the world
  size() { const V = this.V; if (this.of === V.rt) return; this.of = V.rt; this.W = this.pic.width = V.w - 3; this.H = this.pic.height = V.h - 3; Object.assign(this.pic.style, { width: this.W * V.k / V.dpr + 'px', height: this.H * V.k / V.dpr + 'px' }); if (this.word) this.word.pic = null; const t = this.card?.t; this.title(); if (t !== undefined) { this.card = this.cards; this.card.t = t; } }
  at(t, name, f) { if (this.t >= t && !this.did.has(name)) { this.did.add(name); f(); } }
  own(m) { this.mats.push(m); return m; }
  light(id, o) { return (this.lights[id] ||= this.V.light({ y: 1.2, power: 0, range: 6, color: '#ffb45e', ...o })); }
  add(o) { this.V.scene.add(o); this.props.push(o); return o; }
  // nothing is seen or heard of what is passed over
  sparks(...a) { if (!this.quiet) this.G.sparks.burst(...a); }
  spark(o) { if (!this.quiet) this.G.sparks.add(o); }
  shake(a) { if (!this.quiet) this.V.shake(a); }
  sound(n, o) { if (!this.quiet) this.G.sound(n, o); }
  music() { if (!this.playing) { this.playing = true; Sound.music(this.tune); } }
  // a spot by how far down the screen and to the right it is from the middle of the hall
  p(down, right, o = this.A) { return { x: o.x + D.x * down + RIGHT.x * right, z: o.z + D.z * down + RIGHT.z * right }; }
  place(x, z, y = 0) { const b = this.b; b.x = x; b.z = z; this.S.at(x, z, y); b.blob.at(x, z); }
  show(on) { this.S.obj.visible = this.b.blob.o.visible = on; }
  anim(n, again) { this.S.play(n, again); }
  look(x, z) { this.focus = { x, z }; } // the middle of the picture
  beam(x, z, y, { color = '#ffb45e', w = 1.1, h = 3 } = {}) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(color) }, k: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; uniform float k; varying vec2 q; void main(){ float d = 1. - q.y, half_ = mix(.10, .5, d), s = abs(q.x - .5) / half_; if (s > 1.) discard; float a = (1. - s*s) * (1. - d*.8) * .5; a = floor(a*9. + mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y), 2.)*.5) / 9.; gl_FragColor = vec4(c * a * k, 0.); }' }), g = new THREE.PlaneGeometry(w * 2, h); g.translate(0, -h / 2, 0); const o = this.add(new THREE.Mesh(g, m)); o.position.set(x, y, z); o.rotation.y = Math.PI / 4; o.frustumCulled = false; o.renderOrder = 3; return { o, set: (k) => { m.uniforms.k.value = k; o.visible = k > .01; } }; }
  // a lamp on a chain that hangs from the dark above
  hanging(x, z, y = 2.5) {
    const g = new THREE.Group(), b = new Build(); b.whole(() => { b.shape('brass', cyl(.30, .36, .1, 6), 0, -.02, 0, { tint: [1.3, 1.2, 1] }); b.shape('brass', cone(.42, .34, 6), 0, .5, 0, { tint: [1.35, 1.2, 1] }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.box('brass', Math.cos(a) * .28, .06, Math.sin(a) * .28, .05, .46, .05, { tint: [1.3, 1.2, 1] }); } for (let i = 0; i < 26; i++) b.box('iron', 0, .84 + i * .24, 0, i % 2 ? .12 : .06, .2, i % 2 ? .06 : .12, { tint: [2.2, 2, 1.9] }); }); b.mesh(g); g.traverse(m => { m.castShadow = false; });
    const lit = this.own(glow('#ffc25e', 2.6)), dead = this.own(glow('#232038', .8)), core = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .4, 6).translate(0, .28, 0), lit); g.add(core); const T = 5; g.children.forEach(m => m.geometry.translate(0, -T, 0)); g.position.set(x, y + T, z); this.add(g); const L = this.light('hang' + x.toFixed(1) + z.toFixed(1), { x, y: y - .5, z, color: '#ffb052', range: 7.5, flicker: .08 }), B = this.beam(x, z, y + .1, { w: 1.7, h: y / Math.cos(.733) * .98 }); const o = { x, z, y, g, k: 1, swing: 0, on: true, lift: (h) => { g.position.y = y + T + h; g.visible = h < 8; }, step: (dt, t) => { o.swing *= Math.exp(-dt * .9); const a = Math.sin(t * 3.1 + x) * (.015 + o.swing); g.rotation.set(a * .7, 0, -a * .7); const s = Math.sin(a) * T; o.k += ((o.on ? 1 : 0) - o.k) * Math.min(1, dt * (o.on ? 6 : 22)); L.power = 13 * o.k; L.x = x - s * .7; L.z = z + s * .7; B.set(o.k * .55); core.material = o.k > .3 ? (o.lit || lit) : dead; },
      out: () => { o.on = false; for (const m of g.children) { const a = m.geometry.attributes.color; if (a) { for (let i = 0; i < a.array.length; i++) a.array[i] *= .3; a.needsUpdate = true; } } o.swing = .07; this.sparks(x, y + .2, z, 26, ['#8a8598', '#5b5768', '#b0a6c8'], { speed: .7, up: 1.6, g: -1.2, life: 1.3, bright: .8, size: 2 }); this.sparks(x, y + .1, z, 10, ['#ffc25e', '#ff8a3c'], { speed: 1.4, up: .6, g: 7, life: .7 }); } }; return o;
  }
  ring(x, z, o = {}) { if (!this.quiet) this.rings.push(new Ring(this.G, x, z, { r: 9, speed: 7, color: '#b06cff', ...o })); }
  shout(text, right = 0) { this.word = { text, t: 0, right }; } hush() { this.word = null; }
  step(dt) {
    if (this.over) return; const { V } = this; if (!this.t && this.quick) { this.quiet = true; while (this.t < this.sc.quick) this.beat(1 / 20); this.quiet = false; this.flash = 0; }
    const c = this.quick && this.cuts.find(c => this.t >= c[0]); if (c) { this.t = c[1]; this.cuts.splice(this.cuts.indexOf(c), 1); }
    this.beat(dt); if (this.t >= this.sc.len) { this.stop(); return; }
    // the hall slowly looks as it did before
    const e = smooth(clamp((this.t - this.sc.len + RISE) / RISE)); if (e > 0) { for (const l of Object.values(this.lights)) l.power *= 1 - e; for (const [l, p] of this.was.lights) { l.power = p * e; V.lights.add(l); } V.hemi.intensity = lerp(V.hemi.intensity, this.was.hemi, e); this.dark = lerp(this.dark, this.G.dark || 0, e); this.glow = lerp(this.glow, 1, e); this.u.uRim.value.multiplyScalar(1 - e); U.uGrey.value.w *= 1 - e; }
    for (const l of Object.values(this.lights)) l.power > .05 ? V.lights.add(l) : V.lights.delete(l);
  }
  beat(dt) {
    this.t += dt; const { G, V, t } = this; this.flash = Math.max(0, this.flash - dt * 5); this.sc.step(this, t, dt); for (const r of this.rings) { r.r += r.speed * dt; r.l.power = 5 * Math.max(0, 1 - r.r / r.far); if (r.r < r.far) r.draw(); else { r.remove(); r.gone = true; } } this.rings = this.rings.filter(r => !r.gone);
    if (!this.still) this.S.step(dt); this.hero.s.step(dt); if (this.word) this.word.t += dt; if (this.card) this.card.t += dt; if (this.quiet) return; G.sparks.step(dt); V.focus.set(this.focus.x, .6, this.focus.z);
    if ((this.dust += dt * 9) > 1) { this.dust = 0; const F = V.focus; this.spark({ x: F.x + (Math.random() - .5) * 12, y: .5 + Math.random() * 2.5, z: F.z + (Math.random() - .5) * 12, vy: -.1, vx: .12, life: 3, color: '#8a86a8', size: 1, bright: .6 }); }
  }
  skip() { if (this.over) return; this.G.fade = 1; this.G.fadeTo = 0; this.stop(); }
  // gives everything back. gone: he has left the place, so there is no boss and no hall to put in order
  stop(gone = false) {
    if (this.over) return; this.over = true; const { G, V, b, was } = this, p = V.post.uniforms; G.cine = null; for (const l of Object.values(this.lights)) V.lights.delete(l); for (const r of this.rings) r.remove(); for (const o of this.props) { o.traverse(m => m.geometry?.dispose()); o.removeFromParent(); } for (const m of this.mats) m.dispose(); this.pic.remove(); p.zm.value = 1; p.exposure.value = was.exposure; U.uGrey.value.w = 0; G.ui.film(null); if (gone) return;
    for (const [l, power] of was.lights) { l.power = power; V.lights.add(l); } for (const f of this.undo) f(); V.hemi.intensity = was.hemi; U.uSafe.value.copy(was.safe); U.uPools.value.forEach((v, i) => v.copy(was.pools[i])); for (const o of was.wisps) o.visible = true;
    const u = this.u, s = this.p(...this.sc.stand); u.uSil.value = u.uKeep.value = 0; u.uRim.value.set(0, 0, 0, 0); this.S.obj.scale.set(1, 1, 1); this.show(true); this.S.flip = false; this.S.dir = 'f'; this.anim('idle'); this.place(s.x, s.z); G.area.move(b, .01, .01); G.sparks.p.length = Math.min(G.sparks.p.length, 200); this.music(); this.finish();
  }
  // how the world is drawn this moment (Game.draw)
  lens(p) { p.zm.value = this.zoom; p.hurt.value = 0; p.dark.value = this.dark ?? .15; p.exposure.value = this.was.exposure + this.flash * 1.2; return { x: this.hero.x, z: this.hero.z, glow: this.glow ?? 1 }; }
  // where a spot in the world is in the picture of letters
  page(x, y, z) { const V = this.V, q = V.toPage(x, y, z), f = V.dpr / V.k; return { x: (q.x * f - this.W / 2) * this.zoom + this.W / 2, y: ((q.y - innerHeight) * f + this.H / 2) * this.zoom + this.H / 2 }; }
  draw() {
    this.size(); this.pic.style.opacity = 1 - this.G.fade; const x = this.ctx, { W, H } = this; x.clearRect(0, 0, W, H); if (this.shadeLow > 0) for (let j = 0; j < 130; j++) { x.fillStyle = `rgba(10,5,20,${(smooth(j / 130) * .8 * this.shadeLow).toFixed(3)})`; x.fillRect(0, H - 130 + j, W, 1); }
    this.sc.over?.(this, x); if (this.card) this.drawCard(x); if (this.word) this.drawWord(x);
  }
  // what he says stands like a line under a film
  drawWord(x) { const w = this.word, q = w.pic ||= glyph(TEXT, 2, w.text, { ramp: ['#fff6dc', '#ffe7a8', '#ffd27a'], thick: 2, drop: 1 }); if (w.t < .04) return; x.drawImage(q.c, Math.round((this.W - q.w) / 2 + Math.min(w.right, (this.W - q.w) / 2 - 4)), Math.round(this.H * .91 - 14 - q.base) + (w.t < .1 ? Math.round((1 - w.t / .1) * 6) : 0)); }
  // the name card, drawn before it is needed. how: slam, hush, turn, door, wick. The line under the name stands on the black bar
  title() {
    const [{ name, t: sub }, { how, ramp, line }] = this.sc.card, m = /^The (.+)$/.exec(name), big = (m ? m[1] : name).toUpperCase(), gap = 1; let L, tot; for (const size of [72, 60, 48, 36, 24]) { L = [...big].map(c => glyph(NAMEFONT, size, c, { ramp, line, thick: size > 40 ? 3 : 2, drop: size > 40 ? 4 : 2 })); tot = L.reduce((a, g) => a + g.adv + gap, -gap); if (tot < this.W - 30) break; }
    let X = Math.round((this.W - tot) / 2); const li = L.map((g, i) => { const o = { g, x: X, i }; X += g.adv + gap; return o; }), bar = Math.round(this.H * .09); for (const o of li) { o.hot = tint(o.g.c, '#fffbe8'); if (how === 'wick') o.dead = tint(o.g.c, 'rgba(30,22,44,.86)'); }
    this.cards = { li, how, t: 0, y: bar + 9, sub0: Math.max(5, Math.round(bar / 2) - 6), sub: glyph(TEXT, 1, sub, { ramp: ['#fff6dc', '#f0e2cc', '#d6cdea'], thick: 2, drop: 1 }), the: m ? glyph(NAMEFONT, 24, 'THE', { ramp, thick: 2, drop: 2 }) : null, x0: li[0].x, tot, n: li.length };
  }
  name() { this.card = this.cards; this.card.t = 0; }
  drawCard(x) {
    const C = this.card, t = this.card.t, off = this.cardOff ? clamp((this.t - this.cardOff) / .35) : 0; x.globalAlpha = 1 - off; const base = this.H - C.y, blit = (g, X, Y) => x.drawImage(g.c, Math.round(X - g.ox), Math.round(Y - g.base)); let subAt = .45;
    for (const o of C.li) {
      const { g, i } = o; let dx = 0, dy = 0, a = 1, white = 0, sx = 1;
      if (C.how === 'slam') { const k = clamp((t - i * .035) / .1); if (k <= 0) continue; dy = -(1 - k * k) * 90; const s = t - i * .035 - .1; if (s > 0) { dy += Math.round(Math.sin(s * 38) * 5 * Math.exp(-s * 9)); white = Math.max(0, 1 - s * 5); } }
      else if (C.how === 'hush') { const k = clamp((t - i * .06) / .28); if (k <= 0) continue; a = Math.ceil(k * 4) / 4; white = 1 - k; subAt = 1; }
      else if (C.how === 'turn') { const k = clamp((t - (i % 3) * .09) / .42), e = out3(k); if (k <= 0) continue; const from = C.li[(i * 5 + 3) % C.n].x; dx = (from - o.x) * (1 - e) + (i % 2 ? .54 : -.54) * this.W * (1 - out3(clamp(k * 1.6))); subAt = .7; white = k > .95 ? Math.max(0, 1 - (t - .5) * 4) : 0; }
      else if (C.how === 'door') { const k = clamp((t - i * .07) / .16); if (k <= 0) continue; sx = k; const s = t - i * .07 - .16; if (s > 0) { sx = 1 + Math.sin(s * 30) * .12 * Math.exp(-s * 8); white = Math.max(0, 1 - s * 5); } subAt = .95; }
      else if (C.how === 'wick') { const k = (t - .1 - i * .085); if (t < 0) continue; subAt = 1.25; if (k < 0) { x.globalAlpha = .9 * (1 - off); blit({ ...g, c: o.dead }, o.x, base); continue; } white = Math.max(0, 1 - k * 4); }
      x.globalAlpha = a * (1 - off); if (sx !== 1) { const w = g.w * sx, cx = o.x - g.ox + g.w / 2; x.imageSmoothingEnabled = false; x.drawImage(g.c, Math.round(cx - w / 2), Math.round(base - g.base), Math.max(1, Math.round(w)), g.h); } else blit(g, o.x + dx, base + dy);
      if (white > .02) { x.globalAlpha = Math.min(1, white) * a * (1 - off); if (sx === 1) blit({ ...g, c: o.hot }, o.x + dx, base + dy); }
      if (C.how === 'wick') { const k = t - .1 - i * .085; if (k > 0 && k < 1.6) flame(x, Math.round(o.x + g.adv / 2), base - (g.hi - g.lo) - 2, this.t * 13 + i * 3, Math.min(1, k * 8) * (1 - clamp((k - .9) / .7))); }
    }
    const k = clamp((t - subAt) / .25) * (1 - off); if (k > 0) { x.globalAlpha = Math.ceil(k * 4) / 4; const s = C.sub; x.drawImage(s.c, Math.round((this.W - s.w) / 2), Math.round(this.H - C.sub0 - s.base + (1 - k) * 4)); if (C.the) blit(C.the, C.x0 + 2, base - (C.li[0].g.hi - C.li[0].g.lo) - 9); } x.globalAlpha = 1;
  }
}
const tint = (c, color) => { const o = cv(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = color; x.fillRect(0, 0, o.width, o.height); return o; };
const flame = (x, X, Y, f, k) => { if (k <= .05) return; const h = Math.round((9 + Math.sin(f) * 2) * k), dot = (a, b, w, hh, c) => { x.fillStyle = c; x.fillRect(X + a, Y + b, w, hh); }; dot(-3, -h * .55, 6, h * .55, '#ff8a3c'); dot(-2, -h * .85, 4, h * .8, '#ffc25e'); dot(-1 + Math.round(Math.sin(f * .7)), -h, 2, h, '#fff6dc'); };
