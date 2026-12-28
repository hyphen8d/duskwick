// The middle of the last fight. all: he has seen it. It lasts until the fight is won, so after a fall he goes on from here.
import * as THREE from 'three';
import { Sound } from './audio.js';
import { Input } from './input.js';
import { glow } from './geo.js';
import { home } from './folk5.js';
import { TALK } from './words.js';
const len = Math.hypot, GOLD = ['#fff6dc', '#ffe7a8', '#ffc25e'], O = new THREE.Object3D(), BOX = new THREE.BoxGeometry(1, 1, 1);

export const together = {
  all: false,
  enter(G, A) { this.G = G; this.A = A; this.lamps = null; this.here = []; this.throws = []; this.next = 5; this.black = null; if (G.state.works.boss || G.state.works.done) this.all = false; if (this.all) { this.order(G, A).forEach((o) => this.come(o)); this.bright(1); } },
  // from the middle of the gallery outwards
  order(G, A) { const n = A.stands.length, mid = 13, list = home(G.state).slice(0, n), step = list.length > 13 ? 1 : 2; return list.map((who, i) => { const k = Math.ceil(i / 2) * (i % 2 ? -1 : 1) * step + mid; return { who, ...A.stands[Math.max(0, Math.min(n - 1, k))] }; }); },
  come({ who, x, z }) {
    const G = this.G, a = G.area.arenas.wright, f = G.person({ who, x, z }); G.things.pop(); f.s.face(a.x - x, a.z - z); this.here.push(f); if (!this.lamps) { const mk = (m) => { const o = new THREE.InstancedMesh(BOX, m, 40); o.count = 0; o.frustumCulled = false; G.area.group.add(o); return o; }; this.lamps = { flame: mk(glow('#ffd27a', 2.4)), brass: mk(glow('#a8783c', .7)) }; }
    const L = this.lamps, i = L.flame.count++, d = len(a.x - x, a.z - z) || 1, u = x + (a.x - x) / d * .45, v = z + (a.z - z) / d * .45, put = (m, k, y, w, h) => { O.position.set(u, y, v); O.scale.set(w, h, w); O.updateMatrix(); m.setMatrixAt(k, O.matrix); m.instanceMatrix.needsUpdate = true; }; put(L.flame, i, 1.02, .2, .26); put(L.brass, i * 2, 1.2, .3, .08); put(L.brass, i * 2 + 1, .85, .3, .08); L.brass.count = i * 2 + 2; f.lamp = { x: u, z: v }; if (i % 4 === 0 && i < 16) G.view.light({ x: u, y: 1.6, z: v + .4, color: '#ffc06a', power: 8, range: 8.5, flicker: .08 }); return f;
  },
  // how much light there is in the hall, 0 to 1
  bright(k) { const G = this.G, V = G.view; this.k = k; V.hemi.intensity = .1 + k * 2.5; V.hemi.color.set('#ffdca8').lerp(new THREE.Color('#9a94c0'), 1 - k); this.A.bright = k > .9; },
  begin(G, b) { if (!this.all) return; b.hp = Math.max(1, b.max * b.T.below); b.end3 = true; G.ui.boss(b.hp / b.max); this.next = 4; },
  // a scene. Nothing attacks until it is over
  async darken(b) {
    const G = this.G, A = this.A, V = G.view, h = G.hero; if (this.busy) return; this.busy = true; G.busy++; b.unmark(); b.chain = []; b.st = 'wait'; b.s.play('idle'); G.ui.count(null); for (const o of G.bolts) if (!o.dead) { o.dead = true; o.remove(); } for (const f of G.foes) if (f !== b && !f.gone && len(f.x - b.x, f.z - b.z) < 14) { f.whole = true; f.die(); } h.go('free', 'idle'); Sound.music(null); Sound.danger(0); G.ui.goal(null);
    G.pan = { x: b.x - .6, z: b.z - .6 }; await G.wait(1); b.go('wait', 'call'); await G.say(TALK.wrightDark.slice(0, 1)); for (const l of A.ring) { l.set(false); G.sound('snuff'); G.sparks.burst(l.x, 1.9, l.z, 14, ['#8a8598', '#ffc25e'], { speed: 1, up: 1.6, g: -1, life: .9 }); await G.wait(.35); } await G.say(TALK.wrightDark.slice(1)); G.snuff(); G.pan = null; G.sound('flicker'); const base = V.base, from = V.hemi.intensity; for (let k = 1; k > 0; k -= .05) { V.base = base * k * (k > .5 && Math.random() < .3 ? .2 : 1); V.hemi.intensity = from * k * k; await G.wait(.06); }
    this.shining(false); V.base = 0; V.hemi.intensity = .06; G.sound('lanternOut'); A.fires = null; G.wisps.forEach(w => { w.l.power = 0; w.o.visible = false; }); for (const l of A.lights) { l.was = l.power; l.power = 0; } b.hidden = true; b.shade(0); const o = A.arenas.wright; b.x = b.home.x; b.z = b.home.z; this.black = true; G.ui.boss(null); A.dim = this.dim = true; Sound.layers?.(0); Sound.music('dark'); await G.wait(2.2); await G.say(TALK.darkColson); G.busy--; await G.wait(2.4); G.busy++; h.go('free', 'idle'); Input.clear();
    const all = this.order(G, A), said = { keeper: 'darkBett', child: 'darkWren', trainer: 'darkMathias' }, n = all.length; G.sparks.o.visible = true; G.pan = { x: o.x, z: o.z - o.rz * .45 }; await G.wait(1);
    for (const [i, p] of all.entries()) { const f = this.come(p); f.s.u.uFade.value = 0; G.sound('raise', { pitch: [1, 1.12, 1.26, 1.5][i % 4] }); G.sparks.burst(f.lamp.x, 1.1, f.lamp.z, 16, GOLD, { speed: 1.4, up: 1.6, g: -.2, life: 1.1 }); Sound.layers?.(i < 1 ? 1 : i < 3 ? 2 : 3); this.up = (i + 1) / n; this.lift(.1 + .75 * this.up); for (let k = 0; k <= 1; k += .125) { f.s.u.uFade.value = k; await G.wait(.03); } if (said[p.who]) { await G.wait(.5); await G.say(TALK[said[p.who]]); } else await G.wait(i < 6 ? .35 : .2); }
    await G.wait(.6); await G.say(TALK.darkAll); G.pan = null; this.shining(true); for (let k = 0; k <= 1; k += .05) { V.base = base * k * 1.15; await G.wait(.04); } G.sound('lampLit', { vol: 1.3 }); G.sparks.burst(h.x, 1, h.z, 50, GOLD, { speed: 4, up: 2.6, g: 1, life: 1.2 }); this.bright(1); A.dim = this.dim = false; h.heal(20); Sound.music('together'); await G.say(TALK.together);
    this.all = true; b.hidden = false; b.end3 = true; b.max = b.max; G.ui.boss(b.hp / b.max, 'wright'); G.pan = { x: b.x, z: b.z }; b.go('idle', 'idle'); G.sparks.burst(b.x, 1, b.z, 30, ['#8f7fe8', '#5a4bb0'], { speed: 2.4, up: 2, g: -.6, life: .8 }); await G.wait(.8); G.pan = null; this.next = 3; b.rest = 1.4; b.deaf = 0; this.black = null; G.aims(); G.busy--; this.busy = false;
  },
  // all that shines by itself: crystals, small fires, eyes and the hero's own lantern
  shining(on) {
    const G = this.G, glow = G.hero.s.mat.emissive; if (on) { for (const [o, k] of this.dark || []) o[k] = !o[k]; this.dark = null; glow.set('#ffffff'); G.sparks.o.visible = true; return; }
    glow.set('#000000'); G.sparks.o.visible = false; this.dark = []; const flip = (o, k) => { o[k] = !o[k]; this.dark.push([o, k]); }; G.area.group.traverse((o) => { if (o.isMesh && o.visible && o.material.isMeshBasicMaterial) flip(o, 'visible'); }); for (const f of G.foes) if (f !== G.boss && !f.hidden) flip(f, 'hidden');
  },
  lift(k) { this.goal = k; },
  step(G, A, dt) {
    if (this.dim) { Sound.dark?.(0); if (this.goal != null) this.bright(this.k = (this.k || 0) + ((this.goal || 0) - (this.k || 0)) * Math.min(1, dt * 1.5)); } const b = G.boss; if (!this.all || !b || b.id !== 'wright' || b.gone || G.busy) return;
    // now and then a light flies in from the gallery
    if ((this.next -= dt) < 0 && this.here.length) { this.next = 3.4; const f = this.here[Math.floor(Math.random() * this.here.length)], l = G.view.light({ x: f.lamp.x, y: 1.4, z: f.lamp.z, color: '#ffd68a', power: 8, range: 5 }); G.sound('raise', { pitch: 1.5, vol: .6 }); this.throws.push({ x: f.lamp.x, z: f.lamp.z, t: 0, from: { ...f.lamp }, l }); }
    for (const p of this.throws) { p.t += dt * 1.6; const k = Math.min(1, p.t); p.x = p.from.x + (b.x - p.from.x) * k; p.z = p.from.z + (b.z - p.from.z) * k; const y = 1.1 + Math.sin(k * 3.14) * 2; p.l.x = p.x; p.l.z = p.z; p.l.y = y; G.sparks.burst(p.x, y, p.z, 3, GOLD, { speed: .6, up: .4, life: .5, size: 3, bright: 2 }); if (k < 1) continue; p.done = true; G.view.lights.delete(p.l); G.sound('lampLit', { vol: .6, pitch: 1.4 }); G.sparks.burst(b.x, 1.2, b.z, 20, GOLD, { speed: 3, up: 2, life: .7 }); b.burn(3, GOLD); }
    this.throws = this.throws.filter(p => !p.done);
  },
  async end(G) { for (const p of this.throws) G.view.lights.delete(p.l); this.throws = []; await G.wait(.6); this.all = false; },
};
