// What comes after the Choirmaster: the way home with his flame, the people who come back, Truelight and the places it shows, coloured lantern glass and Osric's bread.
import { Sound } from './audio.js';
import { oak } from './oak.js';
import { GLASS, MENU, PLACES, SECRET, TALK } from './words.js';
import { U } from './view.js';
import { Color } from 'three';
const FIVE = ['#ffb040', '#ff80bc', '#62ee6c', '#6ab8ff', '#c868ff'].map(c => new Color(c)); // Aldous's glass goes slowly from one to the next
const len = Math.hypot, GOLD = ['#ffe7a8', '#ffc25e', '#fff6dc'], TINT = { berry: ['#ff80bc', '#ff70b2'], fern: ['#62ee6c', '#52e85e'], honey: ['#c868ff', '#c05aff'], star: ['#fff2d0', '#ffeec0'], get five() { const t = performance.now() / 2600, i = Math.floor(t), k = Math.min(1, (t - i) * 2.5), c = '#' + FIVE[0].clone().lerpColors(FIVE[i % 5], FIVE[(i + 1) % 5], k).getHexString(); return [c, c]; } }; // the hero's own light, the planted one's. honey is the purple one: its name in saved games is from before
const SHOW = { wood: 'oak', hush: 'shimmerHush', cave: 'shimmerCut', cartway: 'shimmerWay' }; // one hidden spot in each area

// the nearest free floor to a spot. It may be behind a gate that is still shut
function free(A, o) {
  for (let r = 0; r < 9; r += .5) for (let i = 0; i < 16; i++) { const x = o.x + Math.cos(i * .393) * r, z = o.z + Math.sin(i * .393) * r; if (A.solid(x, z) || A.round.some(c => len(c.x - x, c.z - z) < c.r + 1)) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => !A.solid(x + i, z + j))) return { x, z }; } return { x: o.x, z: o.z };
}

export const Home = {
  tint: (S) => TINT[S.wood.tint] || ['#ffc27a', '#ffbe6a'],
  // the glass he has on now colors his light, and the ground and walls it falls on (uStain in view.js)
  color(G) { const c = G.view.lantern.color.set(this.tint(G.state)[0]); U.uStain.value.set(c.r * 2, c.g * 2, c.b * 2, TINT[G.state.wood.tint] ? .65 : 0); },
  // ---- every place, each time it is entered
  enter(G, A) {
    const S = G.state, W = S.wood; this.spot = null; this.color(G); if (W.found.includes('trio') && !W.glass.includes('fern')) W.glass.push('fern');
    if (A.name === 'town') { if (W.glass.length) G.things.push({ x: A.rack.x, z: A.rack.z, r: 1.4, do: 'glass', tall: 1.9, use: () => this.pick(G) }); return; }
    const id = SHOW[A.name]; if (A.name === 'wood') { if (W.found.includes('oak')) this.door(G, A); if (W.sorrel) G.person({ who: 'sorrel', x: 73.6, z: 30.6 }); }
    if (!id || W.found.includes(id) || !W.met) return; const at = id === 'oak' ? A.oakDoor : A.name === 'cartway' ? { x: A.mouthAt.x - 5, z: A.mouthAt.z + 7 } : A.plan.rooms.find(r => r.id === (A.name === 'hush' ? 'west1' : 'east1')) || A.start; this.spot = { ...(id === 'oak' ? at : free(A, at)), id };
  },
  // Edda's Starlight Glass: small stars stay behind where he walks, and circle his planted lantern
  stars(G, dt) {
    const h = G.hero, C = G.lantern, star = (x, y, z, life) => { const color = GOLD[Math.floor(Math.random() * 3)]; G.sparks.add({ x, y, z, vy: .25, life, color, size: 3, bright: 2.2 }); G.sparks.add({ x, y, z, vy: .25, life: life * .5, color: '#ffffff', size: 5, bright: 1.6 }); }; if (h.s.obj.visible === false) return;
    const d = this.was ? len(h.x - this.was.x, h.z - this.was.z) : 9; if (d > .45) { this.was = { x: h.x, z: h.z }; if (d < 3) star(h.x + (Math.random() - .5) * .6, .2 + Math.random() * .9, h.z + (Math.random() - .5) * .6, .8 + Math.random() * .9); } if (C && Math.random() < dt * 8) { const a = G.t * 2 + Math.floor(Math.random() * 3) * 2.09; star(C.x + Math.cos(a) * 1.3, .9, C.z + Math.sin(a) * 1.3, .7); }
  },
  // a shimmer that only the planted lantern can turn into something
  step(G, A, dt) {
    const C = G.lantern; if (G.state.wood.tint === 'five') this.color(G); if (G.state.wood.tint === 'star') this.stars(G, dt); U.uStainAt.value.set(C?.x || 0, C?.z || 0, C ? C.r * Math.min(1, C.t) : 0);
    const P = this.spot, h = G.hero, W = G.state.wood; if (!P) return; const d = len(P.x - h.x, P.z - h.z); if (d > 17) return;
    G.fireflies(P.x, P.z, 4, 1.1); if (Math.random() < dt * 16) { const a = Math.random() * 6.283; G.sparks.add({ x: P.x + Math.cos(a) * .7, y: .1 + Math.random() * .4, z: P.z + Math.sin(a) * .4, vy: 1.3 + Math.random(), life: 1.1, color: ['#fff6dc', '#ffe08a', '#c9f0e8'][Math.floor(Math.random() * 3)], size: 2, bright: 2 }); }
    if (!G.playing || G.busy) return; const L = G.lantern; if (W.truelight && L && len(L.x - P.x, L.z - P.z) < L.r + .4) { this.show(G, A, P); return; } if (d < 3.6 && !G.fighting) { if (W.truelight) G.hint('truelight'); else if (!G.shown.has('shimmer')) { G.shown.add('shimmer'); G.say(TALK.shimmer); } }
  },
  async show(G, A, P) {
    const W = G.state.wood; this.spot = null; G.busy++; W.found.push(P.id); G.save(); G.pan = { x: P.x, z: P.z }; await G.wait(.4); if (P.id === 'oak') this.door(G, A); const l = G.view.light({ x: P.x, y: 1.6, z: P.z, color: '#fff0c0', power: 16, range: 7 }); await G.reveal(P, P.id === 'oak' ? PLACES.oak : SECRET.found, ''); G.view.lights.delete(l);
    if (P.id === 'oak') await G.say(TALK.oakDoor); else { if (!G.shown.has('hiddenFound')) { G.shown.add('hiddenFound'); await G.say(TALK.hiddenFound); } if (P.id === 'shimmerCut') await this.glass(G, 'honey', P); G.shards(P.x, P.z, P.id === 'shimmerCut' ? 3 : 7); } G.pan = null; G.busy--;
  },
  door(G, A) { A.showDoor(); const D = A.oakDoor; G.things.push({ x: D.x, z: D.z + .3, r: 1.7, do: 'enter', tall: 2.4, use: () => G.travel('oak') }); },
  // ---- coloured glass for the lantern. It only changes the colour
  async glass(G, k) { const W = G.state.wood; if (W.glass.includes(k)) return; W.glass.push(k); G.save(); G.busy++; G.sound('memory'); G.ui.text(GLASS[k].name, GLASS[k].t); await G.wait(2.4); G.ui.text(null); if (!G.shown.has('glass')) { G.shown.add('glass'); await G.say(TALK.glass); } G.busy--; },
  async pick(G) {
    if (!G.shown.has('odoGlass')) { G.shown.add('odoGlass'); await G.say(TALK.odoGlass); } const W = G.state.wood, el = (t, c, x) => { const e = document.createElement(t); e.className = c || ''; if (x) e.textContent = x; return e; }, close = () => { G.paused = false; G.ui.close(); G.playing && G.save(); }; G.paused = true;
    const list = el('div', 'btns glass'); for (const k of ['', ...['berry', 'fern', 'honey', 'five', 'star'].filter(k => W.glass.includes(k))]) { const b = G.ui.button(k ? GLASS[k].name : GLASS.plain, () => { W.tint = k; this.color(G); if (G.lantern) G.snuff(true); close(); G.sound('lampLit', { vol: .6 }); G.sparks.burst(G.hero.x, 1.2, G.hero.z, 24, [this.tint(G.state)[0], '#fff6dc'], { speed: 2, up: 2, life: .9 }); }, W.tint === k ? '' : 'quiet'), dot = el('i'); dot.style.background = this.tint({ wood: { tint: k } })[0]; b.prepend(dot); list.append(b); }
    G.ui.open('glasses', el('h2', '', GLASS.title), list, G.ui.button(MENU.done, close, 'quiet'));
  },
  // ---- Osric's bread: one loaf for each trip. It is eaten at the last moment
  saved(G) { const W = G.state.wood, h = G.hero; if (!W.loaf || G.area.name === 'town') return false; W.loaf = false; G.save(); h.hp = 0; h.safe = 2.4; h.go('hurt', 'hurt'); h.heal(G.state.quests.dough > 2 ? h.max : 6); G.sound('secret'); G.sparks.burst(h.x, 1, h.z, 40, GOLD, { speed: 3.4, up: 3, life: 1 }); G.ui.hint(TALK.loafEaten[0].t, 3.5); return true; },
  bread(G) { const W = G.state.wood; if (W.loaf) return; W.loaf = true; G.save(); G.sound('pickup'); G.ui.hearts(G.hero.hp, G.hero.max); G.hint('loaf'); },
  // ---- what the people in town say once the forest sings again. null: nothing new
  talk(G, who, once) {
    const S = G.state, W = S.wood; if (who === 'osric') return [once('osricFirst') ? TALK.osricFirst : TALK.osricAfter, () => { this.bread(G); G.aims(); }]; if (who === 'posy') return !W.done || W.sorrel ? [TALK.posyAfter] : once('posyAsk') ? [TALK.posyAsk] : [TALK.posyWait]; if (who === 'bram') return [W.done ? TALK.bramAfter : TALK.copyOut.slice(1, 2)];
    if (who === 'sorrel') return G.area.name === 'oak' ? [TALK.sorrelFound, () => this.wakeSorrel(G)] : [TALK.sorrelAfter, () => { if (once('sorrelPaid')) { const f = G.folk.find(p => p.who === 'sorrel'); G.shards(f.x - .8, f.z + .8, 8); G.save(); } }];
    if (who === 'keeper' && W.flame && !S.bell) return [W.done ? TALK.leonaFlameAgain : TALK.leonaFlame, () => this.bring(G)]; if (!W.done || S.bell) return null;
    if (who === 'child') { if (once('wrenDad')) return [TALK.wrenDad]; if (S.finds.length > 2 && once('wrenPaid')) return [TALK.wrenAll, () => { const f = G.folk.find(p => p.who === 'child'); G.shards(f.x, f.z + .6, 5); G.save(); }]; if (S.memories.includes('drawing') && once('wrenDrawing')) return [TALK.wrenDrawing]; if (W.finds.length > 2 && once('wrenWoodPaid')) return [TALK.wrenWoodAll, () => { const f = G.folk.find(p => p.who === 'child'); G.shards(f.x, f.z + .6, 6); G.save(); }]; return [S.works.night ? TALK.wrenLast : W.finds.length > 2 ? TALK.wrenDad : W.finds.length ? TALK.wrenWoodSome : TALK.wrenWoodAsk]; }
    if (who === 'smith' && once('odoWoodAfter')) return [TALK.odoWoodAfter]; if (who === 'brother' && S.perrin !== 2 && once('tamBaker')) return [TALK.tamBaker]; if (who === 'hattie' && once('hattieWood')) return [TALK.hattieWood]; return null;
  },
  async wakeSorrel(G) {
    const W = G.state.wood, A = G.area, f = G.folk.find(p => p.who === 'sorrel'); if (!f) return; G.busy++; W.sorrel = true; G.save(); A.awake = true; G.sound('secret'); await G.wait(.8); await G.say(TALK.sorrelOut); G.leave(f, A.out); await G.wait(2.6); G.aims(); G.busy--;
  },
  // ---- the flame's way home
  async bring(G) {
    const W = G.state.wood, again = W.done > 0; let A = G.area; const flare = (T, y = T.y) => { G.sound('lampLit', { vol: 1.4 }); G.view.shake(.25); G.sparks.burst(T.x, y, T.z, 90, GOLD, { speed: 7, up: 3, g: 1.5, life: 1.8, drag: 1 }); };
    G.busy++; G.ui.goal(null); Sound.music(null); G.pan = { ...A.great }; G.flame.to = { x: A.great.x, y: A.great.y + .3, z: A.great.z }; G.sound('plant'); await G.wait(1.7); A.great.surge = A.great.power = 1; flare(A.great); G.douse();
    W.done++; Object.assign(W, { flame: false, boss: false, big: false, tunnels: [], sparks: [], seed: again ? W.seed : 0 }); G.save(); await G.wait(1.5); if (again) { Sound.music('town'); await G.say(TALK.leonaAfter.slice(2)); G.pan = null; G.aims(); G.busy--; return; }
    // the forest: the chapel's lantern lights, and the Dim draws back from the trees
    G.fadeTo = 1; await G.wait(1); G.enter('wood', { x: 46.8, z: 12.6 }); Sound.music(null); G.ui.goal(null); A = G.area; const C = A.chapel, h = G.hero; C.set(false); h.s.obj.visible = h.blob.o.visible = false; for (const f of G.foes.splice(0)) f.remove(); G.kindle(47, 2.4, 14); G.flame.to = { x: 47.2, y: 3, z: 14 }; G.spot = { x: C.x, z: C.z + 1, r: 4 }; G.pan = { x: C.x - .5, z: C.z + 2 }; G.view.focus.set(C.x - .5, .6, C.z + 2); G.fadeTo = 0; await G.wait(1.4);
    G.flame.to = { x: C.x + C.at[0], y: C.at[1], z: C.z + C.at[2] }; G.sound('plant'); await G.wait(1.9); G.douse(); C.set(true); flare({ x: C.x + C.at[0], z: C.z + C.at[2] }, C.at[1]); Sound.music('ending'); for (let k = 0; k < 1; k += .025) { G.spot.r = 4 + k * 7.5; await G.wait(.05); } for (let i = 0; i < 40; i++) G.sparks.add({ x: C.x + (Math.random() - .5) * 16, y: .4 + Math.random() * 3, z: C.z + 3 + (Math.random() - .5) * 12, vy: .5, life: 2 + Math.random() * 2, color: GOLD[i % 3], size: 2, bright: 1.7 }); G.ui.text(TALK.woodBack); await G.wait(3.6); G.ui.text(null);
    // the square: the bakery opens
    G.fadeTo = 1; await G.wait(1.1); G.spot = null; const n = W.done; W.done = 0; G.enter('town', { x: 21.4, z: 30.2 }); W.done = n; Sound.music('ending'); G.ui.goal(null); A = G.area; const B = A.shop, O = A.baker, K = A.wrenHome; G.pan = { x: B.x + 1.4, z: B.z + .6 }; G.view.focus.set(B.x + 1.4, .6, B.z + .6); G.fadeTo = 0; await G.wait(1.5);
    B.set(); G.sound('gate', { vol: .7 }); G.view.shake(.2); G.sparks.burst(B.x, 1.3, B.z, 40, GOLD, { speed: 3, up: 2.4, life: 1.2 }); await G.wait(.9); const o = G.person(O); o.s.u.uFade.value = 0; for (let k = 0; k <= 1; k += .06) { o.s.u.uFade.value = k; await G.wait(.05); } o.s.u.uFade.value = 1; await G.wait(.4); const w = G.folk.find(p => p.who === 'child'); G.things = G.things.filter(t => t.do !== 'talk' || t.x !== w.x || t.z !== w.z); A.round = A.round.filter(c => len(c.x - w.x, c.z - w.z) > .1);
    G.pan = { x: (B.x + w.x) / 2 + .6, z: (B.z + w.z) / 2 }; await G.say(TALK.osricBack.slice(0, 2)); G.pan = { x: B.x + 1.4, z: B.z + .6 };
    const way = A.route(w, K); way.push(K); for (const p of way) while (len(p.x - w.x, p.z - w.z) > .06) { const x = p.x - w.x, z = p.z - w.z, d = len(x, z), s = Math.min(d, .125); w.x += x / d * s; w.z += z / d * s; w.s.face(x, z); w.s.at(w.x, w.z, Math.abs(Math.sin(G.t * 11)) * .16); await G.wait(.02); } w.s.at(w.x, w.z, 0); w.s.face(O.x - w.x, O.z - w.z); G.sound('heart'); G.sparks.burst((w.x + O.x) / 2, 1.5, (w.z + O.z) / 2, 24, ['#ffb0b8', '#ffe7a8', '#ff8a96'], { speed: 1.4, up: 2, g: .3, life: 1.4 }); await G.say(TALK.osricBack.slice(2));
    G.things.push({ x: w.x, z: w.z, r: 1.3, do: 'talk', tall: 2, use: () => G.talk('child') }); A.round.push({ x: w.x, z: w.z, r: .4 }, { x: O.x, z: O.z, r: .4 }); for (const p of A.singers) if (!G.folk.some(f => f.who === p.who)) { G.person(p); A.round.push({ x: p.x, z: p.z, r: .4 }); } await G.wait(.8); const L = G.folk.find(p => p.who === 'keeper'); G.pan = { x: L.x - .6, z: L.z + .6 }; await G.wait(1); await G.say(TALK.leonaAfter); G.pan = null; Sound.music('town'); G.aims(); G.save(); G.busy--;
  },
};
// ---- the Hollow Oak plugs into main.js like the other wild places
export const hollow = {
  build: oak, mood: { sky: '#c8a878', ground: '#4a3224', hemi: 1.7, moon: '#8090ff', moonI: 0, lantern: 7, lanternR: 9, back: [.008, .005, .003] },
  enter(G, A) { Sound.layers?.(3); G.things.push({ ...A.out, r: 1.6, do: 'leave', tall: 1.6, use: () => G.travel('wood', { x: 75.4, z: 46.6 }) }); if (!G.state.wood.sorrel) G.person({ who: 'sorrel', ...A.keeperAt }); },
  arrive() {}, step() {}, first() {}, rest: (G, A) => ({ ...A.start, room: 'oak' }), goal: () => null,
};
