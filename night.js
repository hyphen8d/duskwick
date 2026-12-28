// The town's part of the last zone: how it begins, the way home, and after. candle.js asks here first (TOWN).
import * as THREE from 'three';
import { Sound } from './audio.js';
import { wrenMap } from './art/map.js';
import { Build, cyl, glow } from './geo.js';
import { Input } from './input.js';
import { Home } from './home.js';
import { KILN } from './wright.js';
import { LANE, ready } from './lane.js';
import { town, SQUARE_LIGHT } from './places.js';
import { GOALS, MENU, TALK } from './words.js';
import { patch } from './view.js';
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], COLORS = ['#ffb83a', '#ff6a3a', '#3ab8e8', '#ff5a90', '#5ad06a'];

export const Last = {
  // ---- the square, while its lantern is failing
  enter(G, A) {
    const S = G.state, W = S.works; if (A.name !== 'town' || !ready(S)) return; A.great.power = W.done ? 1 : .8; if (!W.met) { A.great.power = .3; A.safe.r = 10.5; } if (W.done) G.things.push({ x: A.great.x - 1.4, z: A.great.z + 1.9, r: 1.5, do: 'night', tall: 2.4, use: () => this.revisit(G) });
    A.exits.push({ test: (h) => h.x < LANE.out && Math.abs(h.z - LANE.z) < 3.4, to: 'works' });
  },
  step(G, A, dt) {
    const S = G.state, W = S.works; if (A.name !== 'town' || !ready(S) || W.done) return; const T = A.great; this.t = (this.t || 0) - dt; if (this.t < 0) { this.t = W.met ? 7 + Math.random() * 6 : 2.5 + Math.random() * 2.5; this.low = .5 + Math.random() * .5; if (G.playing && !G.busy) G.sound('flicker', { vol: W.met ? .5 : 1 }); } if (this.low > 0) { this.low -= dt; T.power = (W.met ? .35 : .05) + Math.random() * .3; if (!W.met) A.safe.r = 9.8 + Math.random() * .4; } else { T.power = W.met ? .8 : .4; if (!W.met) A.safe.r = 10.5; }
  },
  goal(S) { const W = S.works; if (W.flame) return GOALS.lastFlame; if (!ready(S)) return null; if (W.done) return W.night ? null : GOALS.goNight; return W.met ? (W.doors.length > 3 ? GOALS.under : GOALS.toWorks) : GOALS.leonaWorks; },
  talk(G, who, once) {
    const S = G.state, W = S.works; if (G.area.name === 'night') return this.party(G, who); if (who === 'rafe' && !W.rafe) return once('rafeFound') ? [TALK.rafeFound, () => { G.asked5 = 1; G.aims(); }] : [TALK.rafeWait, () => G.ui.hint(TALK.rafeTip)]; if (!ready(S)) return null; if (W.flame && who === 'keeper') return [TALK.leonaLast, () => this.home(G)];
    if (!W.met) { if (who === 'keeper') { W.met = true; G.save(); return [TALK.leonaWorks, () => this.calm(G)]; } return { child: [TALK.closeWren], smith: [TALK.closeOdo], brother: [TALK.closeTam] }[who] || (TALK.closeAll[who] ? [TALK.closeAll[who]] : null); }
    if (who === 'child') { if (W.finds.length > 2 && once('wrenWorksFull')) return [TALK.wrenWorksFull, () => { const f = G.folk.find(p => p.who === 'child'); G.shards(f.x, f.z, 10); }]; if (!W.finds.length && !W.done && once('wrenWorksAsk')) return [TALK.wrenWorksAsk]; if (W.finds.length && W.finds.length < 3 && once('wrenWorks' + W.finds.length)) return [TALK.wrenWorksSome]; }
    if (who === 'edda' && W.done && !W.kiln && once('eddaKiln')) return [TALK.eddaKiln(KILN)]; if (who === 'edda' && W.kiln && !S.wood.glass.includes('star')) return [TALK.eddaStar, () => Home.glass(G, 'star')];
    const won = W.done || W.flame, now = { kit: won ? 'kitAfter' : 'kitHome', edda: won ? 'eddaAfter' : 'eddaHome', rafe: won ? 'rafeAfter' : 'rafeHome', aldous: W.kept && once('aldousMap') ? (W.kept === 'yes' ? 'aldousYes' : 'aldousNo') : 'aldousAfter' }[who]; if (now) return [TALK[now]];
    if (who !== 'keeper') return null; if (!W.done) return [once('leonaWorksWait') ? TALK.leonaWorksWait : once('leonaWorksWhy') ? TALK.leonaWorksWhy : TALK.leonaWorksOn]; if (!W.night) return [TALK.leonaNight, () => G.travel('night')]; return once('nightBack') ? [TALK.nightBack] : null;
  },
  // she has told him what is wrong. The light holds a little better now
  calm(G) { const A = G.area; A.safeTo = SQUARE_LIGHT; this.low = 0; G.aims(); },
  revisit(G) { G.travel('night'); },
  // ---- bringing the flame home
  async home(G) {
    const S = G.state, W = S.works; let A = G.area; const T = A.great, flare = (x, y, z) => { G.sound('lampLit', { vol: 1.4 }); G.view.shake(.25); G.sparks.burst(x, y, z, 90, GOLD, { speed: 7, up: 3, g: 1.5, life: 1.8, drag: 1 }); }; G.busy++; G.ui.goal(null); Sound.music(null); G.pan = { x: T.x, z: T.z }; G.flame.to = { x: T.x, y: T.y + .3, z: T.z }; G.sound('plant'); await G.wait(1.8); G.douse(); W.done++; W.flame = false; W.big = false; T.power = 1; T.surge = 1; flare(T.x, T.y, T.z); G.save(); await G.wait(2);
    G.fadeTo = 1; await G.wait(1.1); const C = { x: 18.6, z: 12.2 }; W.done--; G.enter('works', { x: C.x - 4, z: C.z + 4 }); W.done++; Sound.music(null); G.ui.goal(null); A = G.area; const h = G.hero; h.s.obj.visible = h.blob.o.visible = false; for (const f of G.foes.splice(0)) f.remove(); G.kindle(C.x + 7, 4, C.z + 9); G.flame.to = { ...A.tower, y: 10 }; G.spot = { x: C.x - 2, z: C.z + 3, r: 5 }; const V = { x: C.x - 5.6, z: C.z - 3.6 }; G.pan = V; G.view.focus.set(V.x, .6, V.z); G.fadeTo = 0; await G.wait(2.6);
    G.douse(); A.tower.set(true); flare(C.x, 9.7, C.z); Sound.music('ending'); for (let k = 0; k < 1; k += .025) { G.spot.r = 5 + k * 13; await G.wait(.05); } G.ui.text(TALK.lastBack); await G.wait(3.6); G.ui.text(null); G.fadeTo = 1; await G.wait(1.1); G.spot = G.pan = null;
    G.enter('town', { x: 22.6, z: 30.2 }); Sound.music('ending'); G.ui.goal(null); G.fadeTo = 0; const L = G.folk.find(p => p.who === 'keeper'); G.pan = { x: L.x, z: L.z }; G.view.focus.set(L.x, .6, L.z); await G.wait(1.4); await G.say(TALK.leonaNight); G.pan = null; G.save(); G.busy--; G.travel('night');
  },
  // ---- Lantern Night
  party(G, who) { if (who === 'keeper') return [TALK.nightLeona, () => this.ask(G, [[MENU.now, () => this.last(G)], [MENU.later, () => {}]])]; const t = TALK.party[who]; return t ? [t] : null; },
  ask(G, list, pic) { G.paused = true; Input.clear(); const g = document.createElement('div'); g.className = 'btns'; for (const [i, [t, f]] of list.entries()) g.append(G.ui.button(t, () => { G.paused = false; Input.clear(); G.ui.close(); f(); }, i ? 'quiet' : '')); G.ui.open('ask', ...(pic ? [pic] : []), g); },
  async last(G) {
    const S = G.state, W = S.works, A = G.area, h = G.hero, K = A.lastLamp, by = (w) => G.folk.find(p => p.who === w), go = async (f, x, z) => { G.things = G.things.filter(o => o.do !== 'talk' || o.x !== f.x || o.z !== f.z); A.round = A.round.filter(c => len(c.x - f.x, c.z - f.z) > .05); for (let t = 0; t < 4 && len(x - f.x, z - f.z) > .1; t += .02) { const u = x - f.x, v = z - f.z, d = len(u, v); f.x += u / d * Math.min(d, .06); f.z += v / d * Math.min(d, .06); f.s.face(u, v); f.anim = f.s.sh.anims.walk ? 'walk' : 'idle'; f.s.at(f.x, f.z); await G.wait(.02); } f.anim = null; };
    G.busy++; G.ui.goal(null); const L = by('keeper'), M = by('trainer'), N = by('child'); G.pan = { x: L.x, z: L.z }; await G.say(TALK.knots.slice(0, 1)); for (let i = 0; i < 5; i++) { G.sound('untie', { pitch: 1 + i * .06 }); G.sparks.burst(L.x + .3, 1, L.z + .3, 10, [COLORS[i], '#fff6dc'], { speed: 1.2, up: 2, g: -.4, life: 1.2 }); await G.wait(.55); } await G.say(TALK.knots.slice(1));
    G.fadeTo = 1; await G.wait(.8); h.x = K.x - 1; h.z = K.z + .9; h.look(1, -1); await go(M, K.x + 1.1, K.z + .5); M.s.face(-1, 0); await go(L, K.x - 1.9, K.z - .9); await go(N, K.x + 1.9, K.z - 1); L.s.face(1, 1); N.s.face(-1, 1); G.pan = { x: K.x, z: K.z - .3 }; G.view.focus.set(K.x, .6, K.z - .3); G.fadeTo = 0; await G.wait(1); await G.say(TALK.lastLight); h.go('free', 'plant'); G.sound('plant'); await G.wait(.6);
    K.set(true); G.sound('lampLit', { vol: 1.5 }); G.view.shake(.2); G.sparks.burst(K.x, 2, K.z, 90, GOLD, { speed: 6, up: 4, g: 1.4, life: 1.8, drag: 1 }); A.shine(1); for (let i = 0; i < 60; i++) { G.sparks.add({ x: K.x + (Math.random() - .5) * 18, y: .3 + Math.random() * 2, z: K.z + (Math.random() - .5) * 14, vy: .8 + Math.random() * .6, life: 3 + Math.random() * 2, color: COLORS[i % 5], size: 3, bright: 1.8 }); if (i % 6 === 0) await G.wait(.2); } await G.wait(1.2);
    const pic = (kept) => { const p = wrenMap(kept), c = document.createElement('canvas'); c.width = p.w; c.height = p.h; c.className = 'map'; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.c), p.w, p.h), 0, 0); return c; }; await G.say(TALK.wrenMap); const kept = await new Promise(r => this.ask(G, [[MENU.yes, () => r('yes')], [MENU.no, () => r('no')]], pic(''))); W.kept = kept; W.night = true; G.save(); if (kept === 'yes') G.sound('secret');
    const a = by('aldous'); if (a) { G.pan = { x: (N.x + a.x) / 2, z: (N.z + a.z) / 2 }; } await G.say(TALK[kept === 'yes' ? 'mapYes' : 'mapNo'].slice(0, 1)); if (a) G.pan = { x: a.x, z: a.z }; await G.wait(.4); await G.say(TALK[kept === 'yes' ? 'mapYes' : 'mapNo'].slice(1)); G.pan = { x: 24, z: 27.6 }; await G.wait(2.4); G.busy--; await G.credits(true, TALK.end5); G.pan = null;
  },
};

// ---- the square on that evening: tables, strings of lanterns, and A.seats for the people in folk5.js missing()
function evening(state) {
  const A = town(state, true), q = new Build(), g = new THREE.Group(), R = (i) => (Math.sin(i * 91.7) * 43758.5) % 1; A.name = 'night'; A.exits = [];
  const food = [[1.4, 1, .7], [1.5, .8, .45], [.8, .45, .35], [1.1, .3, .25], [.6, .9, .4]], tables = A.tables; q.whole(() => { for (const [n, [x, z]] of tables.entries()) { q.box('plank', x, .72, z, 3.2, .1, 1, { tint: [1.35, 1.15, 1] }); q.box('plaster', x, .82, z, 2.4, .02, 1.04, { tint: n % 2 ? [.75, 1.05, 1.1] : [1.25, .7, .6] }); for (const [i, k] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) q.box('beam', x + i * 1.4, 0, z + k * .36, .14, .72, .14); for (let i = 0; i < 7; i++) { const u = x - 1.3 + i * .43, v = z + (i % 2 ? .22 : -.2); if (i % 3 === 0) q.shape('plaster', cyl(.17, .1, .12, 7), u, .84, v, { tint: [1.2, 1.15, 1.1] }); q.shape('plaster', new THREE.SphereGeometry(.12, 6, 4), u, .97, v, { tint: food[(i + n) % 5] }); } } });
  const seats = A.seats, lampAt = []; q.whole(() => { for (const [i, { x, z, t }] of seats.entries()) { q.box('plank', x, .4, z, .52, .08, .52, { turn: t, tint: [1.3, 1.1, .95] }); for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) q.box('beam', x + u * .2, 0, z + v * .2, .07, .4, .07); q.box('plank', x - .02, .48, z - .24, .52, .6, .07, { tint: [1.3, 1.1, .95] }); lampAt.push([x, .62, z, '#ffc25e', .16]); q.box('brass', x, .48, z, .2, .05, .2); q.box('brass', x, .74, z, .2, .05, .2); } });
  // strings from post to post, each with lanterns in five colors
  const posts = [[17.2, 24.4], [17, 30.4], [21.4, 34], [26.6, 33.6], [30.6, 29.8]], cords = [], H = 3; q.whole(() => { for (const [x, z] of posts) { q.box('beam', x, 0, z, .16, H, .16, { tint: [1.3, 1.1, 1] }); q.box('stone', x, 0, z, .34, .2, .34); } }); for (const [x, z] of posts) A.round.push({ x, z, r: .22 }); for (let i = 0; i < posts.length; i++) { cords.push([posts[i], [A.great.x, A.great.z], 4.9]); if (i) cords.push([posts[i - 1], posts[i], H]); }
  const cord = new THREE.MeshBasicMaterial({ color: '#1c1624' }), segs = []; let c = 0; for (const [a, b, top] of cords) { const l = len(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.05); let was = null; for (let i = 0; i <= n; i++) { const t = i / n, end = top > H ? 1 - 1 / l : 1, x = a[0] + (b[0] - a[0]) * t * end, z = a[1] + (b[1] - a[1]) * t * end, y = H + (top - H) * t - Math.sin(t * Math.PI) * .7; if (was) segs.push([was, [x, y, z]]); was = [x, y, z]; if (i && i < n) lampAt.push([x, y - .24, z, COLORS[c++ % 5], .19]); } }
  const O = new THREE.Object3D(), box = new THREE.BoxGeometry(1, 1, 1), line = new THREE.InstancedMesh(box, cord, segs.length); segs.forEach(([p, r], i) => { const d = Math.hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]); O.position.set((p[0] + r[0]) / 2, (p[1] + r[1]) / 2, (p[2] + r[2]) / 2); O.scale.set(.05, .05, d + .02); O.lookAt(...r); O.updateMatrix(); line.setMatrixAt(i, O.matrix); }); line.frustumCulled = false; g.add(line);
  const mat = patch(glow('#ffffff', 1), 'flat'), all = new THREE.InstancedMesh(box, mat, lampAt.length), col = new THREE.Color(); O.rotation.set(0, 0, 0); lampAt.forEach(([x, y, z, k, s], i) => { O.position.set(x, y, z); O.scale.set(s, s * 1.4, s); O.updateMatrix(); all.setMatrixAt(i, O.matrix); all.setColorAt(i, col.set(k)); }); all.frustumCulled = false; g.add(all);
  // A.lastLamp, in the middle of the square
  const K = A.lastLamp; q.whole(() => { q.shape('stone', cyl(.6, .75, .4, 8), K.x, 0, K.z); q.shape('brass', cyl(.42, .5, .14, 8), K.x, .4, K.z); q.shape('brass', cyl(.5, .42, .12, 8), K.x, 1.36, K.z); q.shape('brass', cyl(.08, .4, .3, 8), K.x, 1.48, K.z); for (let i = 0; i < 6; i++) q.box('brass', K.x + Math.cos(i * 1.047) * .4, .5, K.z + Math.sin(i * 1.047) * .4, .07, .9, .07); }); const off = glow('#4a5270', .8), on = glow('#ffd58a', 2.3), core = new THREE.Mesh(new THREE.IcosahedronGeometry(.34, 1), off); core.position.set(K.x, .94, K.z); g.add(core); const shine = A.light({ x: K.x + .6, y: 2, z: K.z + .9, color: '#ffc06a', power: 0, range: 14, flicker: .05 }); K.set = (v) => { core.material = v ? on : off; shine.power = v ? 24 : 0; };
  let k = .8; const glows = [[19.4, 27.4, '#ffc890'], [24.6, 31.8, '#ffb0a0'], [28.6, 29.4, '#ffd8a0'], [21, 32.6, '#ffc890']].map(([x, z, color]) => A.light({ x, y: 2.6, z, color, power: 7, range: 8.5, flicker: .03 })); A.shine = (v) => { k = 1.2 * v; for (const l of glows) l.power = 10; }; A.ticks.push((dt, t) => mat.color.setScalar(k + Math.sin(t * 2) * .06)); q.mesh(g); A.group.add(g); A.group.traverse(o => { const n = o.geometry && (o.geometry.index || o.geometry.attributes.position).count; if (n < 200) o.castShadow = false; }); /* so many people cost draws: small things go without a shadow */ return A;
}
export const lanternNight = {
  build: evening, apart: true, mood: { sky: '#a898c8', ground: '#5a4048', hemi: 1.25, moon: '#c8b8ff', moonI: 1.2, lantern: 3, lanternR: 7 },
  enter(G, A) { const S = G.state; A.great.power = 1; for (const f of A.people) if (G.sheets[f.who]) G.person(f); for (const s of A.seats) G.things.push({ x: s.x, z: s.z, r: 1.3, do: 'read', tall: 1.6, use: () => G.say(TALK.chair) }); G.view.focus.set(23, .6, 28); if (S.works.night) this.again = true; },
  arrive() {}, rest: () => null, goal: () => GOALS.night,
  step(G, A, dt) { if (!G.playing || G.busy) return; if (!G.shown.has('nightIn')) { G.shown.add('nightIn'); G.say(TALK.nightIn); } if (Math.random() < dt * 7) G.sparks.add({ x: 16 + Math.random() * 15, y: .2, z: 23 + Math.random() * 11, vy: .5, life: 4, color: COLORS[Math.floor(Math.random() * 5)], size: 1, bright: 1.6 }); },
};
