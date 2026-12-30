// A mockup, not a part of the game: the Moor in three stages, to show how color could come back as towers are lit. mock.html loads it instead of main.js.
//   stages   0 swallowed by the Dim, 1 the tower has just been lit (the color sweeps out from it), 2 everything restored
//   sky      how many of the five towers burn. Each moves the light one step from night to dawn (SKY)
// The shader side is in view.js: uWake, uGleam, uDim, uCloud, and plants of the kind 'bloom'.
window.duskMock = true;
const { moor } = await import('./moor.js'), { hills } = await import('./roads.js'), { ZONES } = await import('./candle.js'), { MOCK } = await import('./words.js');
const { Px } = await import('./art/kit.js'), { drift, hash } = await import('./tex.js'), { Sprite, U } = await import('./view.js'), folk = await import('./art/road-folk.js');
const THREE = await import('three');
const len = Math.hypot, mix = (a, b, k) => a + (b - a) * k, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], PETALS = ['#f2768c', '#ffd45e', '#b48cf0', '#ffffff', '#ff9a5a'];

// ---- the light, from the darkest night to the morning. rim: how dark the corners of the picture are
const SKY = [
  { sky: '#7484b4', ground: '#34343f', hemi: .72, moon: '#9db2ff', moonI: .7, lantern: 8, dim: [.012, .008, .03], sun: [11, 24, -6], rim: .85, cloud: 0 },
  { sky: '#7f8fc0', ground: '#3f3d48', hemi: .85, moon: '#a8baff', moonI: .95, lantern: 8, dim: [.016, .011, .042], sun: [11, 24, -6], rim: .8, cloud: 0 },
  { sky: '#8c9ccc', ground: '#4c4650', hemi: 1, moon: '#b8c4ff', moonI: 1.25, lantern: 7.5, dim: [.022, .016, .06], sun: [12, 23, -6], rim: .75, cloud: 0 },
  { sky: '#a59fd6', ground: '#5a4a5c', hemi: 1.2, moon: '#d0beff', moonI: 1.6, lantern: 6.5, dim: [.045, .028, .1], sun: [13, 21, -7], rim: .65, cloud: .1 },
  { sky: '#c4a6cc', ground: '#6e5464', hemi: 1.35, moon: '#ffb49c', moonI: 2.3, lantern: 5, dim: [.17, .085, .17], sun: [15, 17, -8], rim: .5, cloud: .2 },
  { sky: '#c8d4ee', ground: '#8a7460', hemi: 1.6, moon: '#ffd49a', moonI: 3.4, lantern: 2.5, dim: [.5, .34, .34], sun: [17, 14, -9], rim: .3, cloud: .3 },
];
const C = new THREE.Color(), D = new THREE.Color(), blend = (a, b, k) => `#${C.set(a).lerp(D.set(b), k).getHexString()}`;
const skyAt = (n) => { const i = Math.min(4, Math.floor(n)), k = n - i, a = SKY[i], b = SKY[i + 1], o = {}; for (const p in a) o[p] = typeof a[p] === 'string' ? blend(a[p], b[p], k) : Array.isArray(a[p]) ? a[p].map((v, j) => mix(v, b[p][j], k)) : mix(a[p], b[p], k); return o; };
// what each stage is made of. see: how far the hero can see. color: how far color has come from the tower. sky: how many towers burn
const STAGES = [{ see: 9.5, color: 0, sky: 2 }, { see: 15, color: 75, sky: 3 }, { see: 60, color: 90, sky: 5 }];
// people and sheep who are back in the last stage. to: where they walk
const LIFE = [
  { who: 'sheep', x: 35.6, z: 33.4 }, { who: 'sheep', x: 32.6, z: 31.8 }, { who: 'sheep', x: 37.6, z: 31.6, to: [36.2, 31.2] }, { who: 'hamish', x: 34.2, z: 34.4 },
  { who: 'gil', x: 45, z: 27.4, to: [40.6, 28.8] }, { who: 'rosa', x: 42.6, z: 26.6 }, { who: 'ben', x: 41.4, z: 27 }, { who: 'traveller', x: 27, z: 38.4, to: [32, 31.6] },
];
// flowers that come back with the color
const flower = (stem, dots, col, eye) => { const p = new Px(14, 13); for (const [x, y] of dots) { p.line(x + 1, 12, x, y + 1, stem); p.set(x + 1, 10, '#6fa45c'); p.rect(x - 1, y - 1, 3, 1, col); p.rect(x - 1, y + 1, 3, 1, col); p.rect(x - 1, y, 3, 1, col); p.set(x, y, eye); } return p; };
const FLOWERS = [flower('#4c7a4a', [[3, 6], [8, 4], [11, 8]], '#e8505e', '#5a1a2a'), flower('#4c7a4a', [[2, 7], [6, 5], [10, 7]], '#fff6e6', '#ffc83a'), flower('#467048', [[3, 4], [7, 7], [11, 5]], '#6f8cf0', '#e0e8ff'), flower('#4c7a4a', [[4, 5], [8, 7], [12, 5]], '#ffc83a', '#c87818'), flower('#467048', [[3, 7], [7, 4], [11, 7]], '#f28ab8', '#fff0c8')];

ZONES.moor = {
  ...hills, apart: true, mood: { ...hills.mood },
  build(state) {
    const A = moor(state), spots = [], R = (i, k) => hash(i, k, 77); A.exits = []; A.nodes = []; A.suns = [];
    for (let i = 0; i < 9000; i++) { const x = 6 + R(i, 1) * 64, z = 10 + R(i, 2) * 62; if (A.solid(x, z) || A.under(x, z) !== 'grass' || A.round.some(c => len(c.x - x, c.z - z) < c.r + .2)) continue; const v = drift(x * .28, z * .28, 41); if (v < .5 && R(i, 3) > .12) continue; const k = Math.floor(drift(x * .16, z * .16, 42) * 7.5) % 5; spots.push([x, z, R(i, 4) < .82 ? k : Math.floor(R(i, 5) * 5)]); }
    A.plants(FLOWERS, spots, 'bloom'); return A;
  },
  enter(G, A) { this.G = G; G.things = []; A.follow = STAGES[0].see; this.now = { see: STAGES[0].see, sky: STAGES[0].sky, lift: 0, life: 0 }; this.life = LIFE.map(o => { const s = new Sprite(folk[o.who] || folk.sheep, { shadow: false }); s.u.uFade.value = 0; s.obj.visible = false; G.view.scene.add(s.obj); return { ...o, s, px: o.x, pz: o.z, t: hash(o.x * 9, o.z * 9) * 4, way: 1 }; }); this.stage(0); },
  // ---- one stage after another
  wake(on) { for (const l of this.G.area.lamps) if (l.on !== on) l.set(on); },
  stage(n) {
    const G = this.G, A = G.area, T = A.tower; this.run = (this.run || 0) + 1; if (this.film) { G.busy--; this.film = false; } G.pan = G.spot = null; this.n = n; this.sky = STAGES[n].sky; U.uGleam.value = 0; for (const f of G.foes.splice(0)) f.remove();
    if (n === 0) { T.set(false); this.wake(false); this.color = 0; for (const [k, x, z] of [['kite', 30.4, 33], ['stray', 34, 34.4], ['stray', 46.6, 26.4]]) G.spawn(k, x, z); }
    if (n === 1) { this.color = 0; T.set(false); this.wake(false); this.sweep(this.run); }
    if (n === 2) { T.set(true); this.wake(true); this.color = STAGES[2].color; } this.show?.(n);
  },
  // the tower is lit, and the color runs out from it across the hills. The camera follows its edge down the road and comes back
  async sweep(run) {
    const G = this.G, T = G.area.tower, over = () => run !== this.run, road = [[T.x, T.z + 3.4], [35, 29.6], [29.6, 35], [25, 38.6]]; G.busy++; this.film = true; this.sky = STAGES[0].sky; G.pan = { x: road[0][0], z: road[0][1] }; G.spot = { x: T.x, z: T.z + 1, r: 6 }; await G.wait(1.3); if (over()) return;
    T.set(true); G.sound('lampLit', { vol: 1.4 }); G.view.shake(.25); G.sparks.burst(T.x, 7, T.z, 90, GOLD, { speed: 7, up: 3, g: 1.5, life: 1.8, drag: 1 }); this.sky = STAGES[1].sky; await G.wait(.7); if (over()) return; G.sound('fogLift');
    for (let t = 0; t < 7.2; t += 1 / 60) {
      this.color = 1.5 + 2.4 * t + .55 * t * t; U.uGleam.value = Math.min(1, t * 2) * Math.min(1, (7.2 - t) / 1.6); G.spot.r = Math.max(6, this.color + 3); this.petals(this.color, 3);
      const k = Math.max(0, Math.min(2.999, (this.color - 5) / 5.4)), i = Math.floor(k), [a, b] = [road[i], road[i + 1]]; G.pan = { x: mix(a[0], b[0], k - i), z: mix(a[1], b[1], k - i) };
      for (const l of G.area.lamps) if (!l.on && len(l.x - T.x, l.z - T.z) < this.color) { l.set(true); l.grown = 0; G.sparks.burst(l.x, 2.2, l.z, 30, GOLD, { speed: 3, up: 2.6, g: 2, life: 1.2 }); } await G.wait(.001); if (over()) return;
    }
    U.uGleam.value = 0; await G.wait(1); if (over()) return; G.pan = null; for (let r = G.spot.r; r > 8; r -= 1) { G.spot.r = r; await G.wait(.02); if (over()) return; } G.spot = null; this.color = STAGES[1].color; this.film = false; G.busy--;
  },
  // petals and sparks thrown up where the edge passes, only where the camera looks
  petals(r, n) { const G = this.G, T = G.area.tower, F = G.view.focus; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r; if (len(x - F.x, z - F.z) < 15) G.sparks.add({ x, y: .3, z, vx: Math.cos(a) * 1.5, vz: Math.sin(a) * 1.5, vy: 1.6 + Math.random(), g: 1.4, drag: .6, life: 1.5, color: [...PETALS, ...GOLD][Math.floor(Math.random() * 8)], size: 3, bright: 1.2 }); } },
  step(G, A, dt) {
    const N = this.now, S = STAGES[this.n], go = (k, to, v) => { N[k] += Math.sign(to - N[k]) * Math.min(Math.abs(to - N[k]), dt * v); }, V = G.view; G.hero.hp = G.hero.max; go('sky', this.sky, 1.1); go('lift', this.n ? 1 : 0, .6); go('life', this.n > 1 ? 1 : 0, .8); N.see += (S.see - N.see) * Math.min(1, dt * 1.6); A.follow = N.see;
    const L = skyAt(N.sky); V.hemi.color.set(L.sky); V.hemi.groundColor.set(L.ground); V.hemi.intensity = L.hemi * mix(.85, 1, N.lift); V.moon.color.set(L.moon); V.moon.intensity = L.moonI * mix(.7, 1, N.lift); V.sun.set(...L.sun); V.base = L.lantern; V.lantern.distance = 9.5; V.post.uniforms.rim.value = L.rim; U.uCloud.value = L.cloud * N.lift;
    const dim = SKY[0].dim.map((v, i) => mix(v, L.dim[i], N.lift)); U.uDim.value.set(...dim); V.scene.background.setRGB(...dim); U.uWake.value.set(A.tower.x, A.tower.z, this.color, 1);
    if (this.n === 0 && Math.random() < dt * 7) { const h = G.hero, a = Math.random() * 6.28, r = A.follow * (.55 + Math.random() * .5); G.sparks.add({ x: h.x + Math.cos(a) * r, y: .3 + Math.random() * 1.6, z: h.z + Math.sin(a) * r, vx: .7, vz: .2, vy: .05, life: 3.4, color: '#a9b4c8', size: 3, bright: .4 }); }
    for (const f of this.life) {
      f.s.u.uFade.value = N.life; f.s.obj.visible = N.life > 0; if (!N.life) continue; f.t -= dt; let walks = false; if (f.to && f.t < 0) { const [x, z] = f.way > 0 ? f.to : [f.x, f.z], a = x - f.px, b = z - f.pz, d = len(a, b), v = (f.who === 'sheep' ? .7 : 1.5) * dt; if (d < v + .02) { f.way *= -1; f.t = 2 + Math.random() * 3; } else { walks = true; f.px += a / d * v; f.pz += b / d * v; f.s.face(a, b); } }
      f.s.play(walks ? 'walk' : f.who === 'rosa' || f.who === 'ben' ? (Math.sin(G.t * .8 + (f.who === 'ben' ? 3.1 : 0)) > 0 ? 'talk' : 'idle') : 'idle'); f.s.step(dt); f.s.at(f.px, f.pz);
    }
    // butterflies keep to their own patch of flowers, so they stay put while the hero walks
    if (N.life > .5) for (let i = 0; i < 26; i++) { const X = 20 + hash(i, 1, 5) * 28, Z = 22 + hash(i, 2, 5) * 20, t = G.t * (.5 + hash(i, 3) * .4) + i * 7, x = X + Math.sin(t) * 1.6 + Math.sin(t * 2.3) * .5, z = Z + Math.cos(t * .8) * 1.4; if (len(x - V.focus.x, z - V.focus.z) < 17) G.sparks.add({ x, y: .8 + Math.sin(t * 3) * .3, z, life: dt * 1.5, color: PETALS[i % 4], size: Math.sin(G.t * 16 + i) > 0 ? 4 : 2, bright: 1 }); }
  },
  arrive() {}, goal: () => null, died() {}, won() {}, rest: () => ({ x: 38.6, z: 28 }),
};

// ---- start: straight onto the Moor, without a title or a save
await import('./main.js'); const { G, NEW } = window.__dusk, S = structuredClone(NEW); Object.assign(S, { met: true, bridge: true, gate: true, done: 1, perrin: 3, heart: true, seed: 5, gear: { sword: 1, shield: 1, lantern: 1 } }); Object.assign(S.wood, { met: true, gate: true, done: 1, seed: 5 }); Object.assign(S.moor, { met: true, done: 1, found: ['gate'], finds: ['mile', 'post', 'hat'], heart: true, dyer: true, seed: 5 });
G.ui.close(); G.state = S; G.shown = new Set(); G.playing = true; G.fade = 1; G.fadeTo = 0; G.enter('moor', { x: 38.4, z: 28 }); G.ui.show(false); G.hero.look(1, .6); G.hint = () => {}; G.pause = () => {}; document.title = MOCK.title; const Z = ZONES.moor;

const el = (tag, cls, txt) => { const e = document.createElement(tag); e.className = cls || ''; if (txt) e.textContent = txt; return e; }, bar = el('div', 'stages'), row = el('div', 'three'), sky = el('div', 'sky');
const buttons = MOCK.stages.map((t, i) => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { b.blur(); Z.stage(i); }; row.append(b); return b; }); sky.append(el('span', '', MOCK.sky)); const dots = SKY.map((_, i) => { const b = el('button', 'dot', String(i)); b.type = 'button'; b.setAttribute('aria-label', MOCK.skyAt(i)); b.onclick = () => { b.blur(); Z.sky = i; mark(); }; sky.append(b); return b; });
const mark = () => { buttons.forEach((b, i) => b.classList.toggle('on', i === Z.n)); dots.forEach((b, i) => b.classList.toggle('on', i === Z.sky)); }; let was = ''; setInterval(() => { const k = `${Z.n} ${Z.sky}`; if (k !== was) { was = k; mark(); } }, 100); bar.append(row, sky); document.body.append(bar); window.__mock = Z;
