// Everybody has something to do. People of the town work while nobody needs them: they hammer, sweep, throw dough, thump sacks, or have a chat.
// When the hero comes near, they finish the movement, put the tool down and turn to him. They go back to it once he has left. Where they stand, what they say and what can be bumped into stays the same.
// To give somebody else a trade: a sheet in art/crafts.js (single pictures of the work, and what is put down while they talk), and a line in TRADES. For a chat a line in CHATS is enough.
import { TUNE } from './actors.js';
import { ready } from './lane.js';
import { bakerTrade, keeperTrade, millerTrade, smithTrade } from './art/trades.js';
import { beaTrade, dovTrade, hattieTrade, ilseTrade, saffiTrade, wrenTrade } from './art/crafts.js';
import { RIGHT, Sprite } from './view.js';
const len = Math.hypot, EMBER = ['#fff6cf', '#ffc25e', '#ff8a34', '#ff6a2a'], DUST = ['#a8988c', '#c4b4a0', '#8a7c78'], FLOUR = ['#fbf8ee', '#e4dfd6', '#c8c2c0'];
// moves: the pictures of the sheet and how long each stays, in seconds. day: what is done one after the other, with how often (from, to). calm: moves that can be left at any moment
// on: what happens when a picture comes up: sparks { from: right and up of his feet in px, n, colors, and the rest as in Sparks.burst }, glow: how much the fire next to him flares, sound
// carry: what he put down stays at the same side of him when he turns round. over: how far the picture is moved towards the camera, so that it lies over what stands in front of him. by: only while he stands next to this
const TRADES = {
  smith: { art: smithTrade, by: 'anvil', over: 2.2, calm: ['wipe', 'show', 'wait'], day: [['strike', 3, 5], ['wait', 1, 1], ['strike', 2, 4], ['wipe', 1, 1], ['strike', 3, 4], ['show', 1, 1]],
    moves: { strike: [[0, .1], [1, .13], [2, .07], [3, .2], [4, .05], [5, .1], [6, .13]], wait: [[0, .3], [10, .7]], wipe: [[10, .3], [7, .22], [8, .3], [7, .2], [8, .3], [10, .5]], show: [[10, .2], [9, 1.1], [11, .3], [9, .6], [0, .2]] },
    on: { 5: { glow: 15, sound: ['anvil', .22], bits: [{ at: [1, 10], n: 20, colors: EMBER, speed: 3, up: 3.6, g: 8, life: .6, bright: 2 }] } } },
  keeper: { art: keeperTrade, carry: true, calm: ['lean'], day: [['sweep', 4, 6], ['lean', 1, 1], ['sweep', 3, 4], ['look', 1, 1]],
    moves: { sweep: [[0, .12], [1, .2], [2, .1], [3, .09], [4, .13], [5, .22], [6, .14]], lean: [[7, 1], [8, .14], [7, .8], [8, .5], [7, .5]], look: [[7, .5], [9, 1.5], [8, .2], [7, .4]] },
    on: { 3: { bits: [{ at: [14, 0], n: 7, colors: DUST, speed: 1.4, up: 1, g: 1.2, life: .7, bright: .8 }] }, 4: { bits: [{ at: [24, 0], push: 2.4, n: 16, colors: DUST, speed: 1.6, up: 1.4, g: 1, life: 1, bright: 1.1 }] } } },
  osric: { art: bakerTrade, carry: true, calm: ['proud'], day: [['knead', 3, 4], ['throw', 2, 3], ['proud', 1, 1]],
    moves: { knead: [[0, .16], [1, .22], [0, .07], [2, .26], [3, .16]], throw: [[0, .1], [4, .24], [5, .1], [6, .3], [7, .12], [8, .13], [9, .24]], proud: [[10, .9], [11, .35], [10, .6], [11, .35], [10, .5]] },
    on: { 3: { bits: [{ at: [0, 15], n: 12, colors: FLOUR, speed: 1.8, up: .8, g: .8, life: .8, bright: .8 }] }, 8: { bits: [{ at: [0, 17], n: 10, colors: FLOUR, speed: 2, up: .8, g: 1, life: .6, bright: .8 }] } } },
  brother: { art: millerTrade, calm: ['clap', 'back'], day: [['thump', 2, 3], ['clap', 1, 1], ['thump', 2, 3], ['back', 1, 1]],
    moves: { thump: [[0, .22], [1, .26], [2, .09], [3, .28], [4, .05], [5, .12], [6, .24]], clap: [[7, .12], [8, .13], [7, .1], [8, .13], [7, .4]], back: [[10, .3], [9, .9], [10, .6]] },
    on: { 5: { sound: ['stepGrass', .5], bits: [{ at: [10, 0], n: 40, colors: FLOUR, speed: 5, up: 2.6, g: .6, life: .9, bright: .8, drag: 4.2 }] }, 8: { bits: [{ at: [0, 15], n: 9, colors: FLOUR, speed: 1.7, up: .6, g: .7, life: .7, bright: .8 }] } } },
  child: { art: wrenTrade, calm: ['hold'], day: [['toss', 3, 5], ['hold', 1, 1]], moves: { toss: [[1, .12], [2, .07], [3, .09], [4, .16], [5, .1], [6, .08], [7, .12], [0, .16]], hold: [[0, 1.2]] } },
  hattie: { art: hattieTrade, carry: true, calm: ['knit', 'show'], day: [['knit', 5, 8], ['show', 1, 1]], moves: { knit: [[0, .2], [1, .12], [2, .24], [1, .12], [0, .2], [3, .16]], show: [[4, .16], [5, 1.3], [4, .2]] } },
  saffi: { art: saffiTrade, carry: true, calm: ['stir'], day: [['stir', 4, 6], ['lift', 1, 1]], moves: { stir: [[0, .16], [1, .16], [2, .16], [3, .16], [4, .16], [5, .16]], lift: [[6, .2], [7, .25], [8, .7], [7, .5], [8, .4], [6, .2]] } },
  ilse: { art: ilseTrade, calm: ['rest'], day: [['rest', 1, 2], ['look', 1, 1]], moves: { rest: [[0, 1.6], [5, .14], [0, 1]], look: [[1, .16], [2, .9], [3, 1.1], [2, .4], [4, 1.2], [2, .5], [1, .16]] } },
  bea: { art: beaTrade, carry: true, calm: [], day: [['haul', 4, 7], ['rest', 1, 1]], moves: { haul: [[0, .2], [1, .14], [2, .24], [3, .1], [4, .1], [5, .1], [6, .1]], rest: [[2, .8]] } },
  dov: { art: dovTrade, calm: ['rest'], day: [['rest', 1, 1], ['read', 1, 1], ['rub', 2, 3], ['read', 1, 1]], moves: { rest: [[0, 2]], read: [[1, 1], [2, .15], [1, .7]], rub: [[3, .16], [4, .16], [5, .16], [4, .16]] } },
};
const PLACES = ['town', 'mere'];
// two people who stand close enough to talk
const CHATS = [['posy', 'bram'], ['joss', 'ada'], ['perrin', 'gil'], ['kit', 'edda']], TURN = [1.6, 3.2], LEAVE = .9, CAMERA = { x: .5255, y: .6691, z: .5255 };
const between = ([a, b]) => a + Math.random() * (b - a), side = (x, z) => x * RIGHT.x + z * RIGHT.z;

class Work {
  constructor(G, f, T) {
    this.G = G; this.f = f; this.T = T; this.s = new Sprite(T.art); this.s.obj.castShadow = false; G.view.scene.add(this.s.obj); f.trade = true; this.mix = 1; this.day = Math.floor(Math.random() * T.day.length); this.away = 0; this.fire = null; this.flare = 0;
    if (T.by) { const at = G.area[T.by]; let best = 3; for (const l of G.area.lights) { const d = len(l.x - at.x, l.z - at.z); if (d < best) { best = d; this.fire = l; } } this.base = this.fire?.power; }
    this.at(); this.next(); this.busy(true);
  }
  at() { const { f, T } = this, o = T.over || 0; this.s.at(f.x + CAMERA.x * o, f.z + CAMERA.z * o, CAMERA.y * o); this.x = f.x; this.z = f.z; }
  next() { const [name, a, b] = this.T.day[this.day]; if (!this.left) this.left = a + Math.floor(Math.random() * (b - a + 1)); this.move = name; this.i = 0; this.t = 0; this.show(); }
  show() { const [n] = this.T.moves[this.move][this.i]; this.s.play('work'); this.s.t = n + .5; this.s.show(); if (this.on) this.happens(this.T.on?.[n]); }
  // yes: at work. Otherwise he stands there as always, and what he has put down lies next to him
  busy(yes) { const { f, s } = this; this.on = yes; this.mix = f.s.obj.visible ? 0 : yes ? 1 : 0; f.s.obj.visible = true; if (yes) { f.s.flip = false; f.s.dir = 'f'; s.flip = false; this.next(); } }
  // the two pictures of him melt into each other, so that no tool jumps into or out of his hands
  melt(dt) { const { f, s } = this; if (this.mix > 1) return; this.mix += dt / .18; const k = Math.min(1, this.mix); s.u.uFade.value = this.on ? k : 1 - k; if (this.mix < 1) return; this.mix = 2; s.u.uFade.value = 1; if (this.on) f.s.obj.visible = false; else { s.play('hold'); s.show(); } }
  happens(o) {
    if (!o) return; const { G, f } = this, h = G.hero, d = len(h.x - f.x, h.z - f.z); if (d > 16) return; if (o.glow) this.flare = o.glow; if (o.sound && G.playing && d < 11) G.sound(o.sound[0], { vol: o.sound[1] * (1 - d / 11), pitch: .95 + Math.random() * .1 });
    const v = (this.T.over || .9) + .8 /* in front of his own picture */; for (const b of o.bits || []) { const r = b.at[0] / 20, x = f.x + RIGHT.x * r + v * CAMERA.x, z = f.z + RIGHT.z * r + v * CAMERA.z; G.sparks.burst(x, .06 + b.at[1] / 14.9 + v * CAMERA.y, z, b.n, b.colors, b); if (b.push) for (const p of G.sparks.p.slice(-b.n)) { p.vx += RIGHT.x * b.push; p.vz += RIGHT.z * b.push; } }
  }
  step(dt, rest) {
    const { G, f, T } = this, h = G.hero, dx = h.x - f.x, dz = h.z - f.z, d = len(dx, dz), near = G.playing && d < TUNE.stroll.near, called = f.anim || f.path || f.out || rest || G.speaker === f.who || T.by && len(G.area[T.by].x - f.x, G.area[T.by].z - f.z) > 1.6; if (this.x !== f.x || this.z !== f.z) this.at();
    if (this.fire) { this.flare *= Math.exp(-dt * 13); this.fire.power = this.base + this.flare; }
    this.melt(dt); this.s.obj.visible = !(f.path || f.out && this.mix > 1 || T.by && called && !G.speaker); // walking home or in a scene, nothing is left lying there
    if (!this.on) { if (T.carry && this.s.flip !== f.s.flip) { this.s.flip = f.s.flip; this.s.show(); } this.away = near || called ? 0 : this.away + dt; if (near && !called && !G.busy) f.s.face(dx, dz); if (this.away > LEAVE) this.busy(true); return; }
    if (called) { this.busy(false); return; } if (near && T.calm.includes(this.move)) { this.end(); this.busy(false); f.s.face(dx, dz); return; }
    this.t += dt; const M = T.moves[this.move]; while (this.t >= M[this.i][1]) { this.t -= M[this.i][1]; if (++this.i < M.length) { this.show(); continue; } this.end(); if (near) { this.busy(false); f.s.face(dx, dz); return; } const t = this.t; this.next(); this.t = t; return; }
  }
  end() { if (--this.left <= 0) { this.left = 0; this.day = (this.day + 1) % this.T.day.length; } }
  stop() { this.s.dispose(); if (this.fire) this.fire.power = this.base; const { f } = this; f.trade = false; f.s.obj.visible = true; }
}
// one tells, with her hands, and the other listens. Then the other way round. Now and then both talk at once
class Chat {
  constructor(G, a, b) { this.G = G; this.two = [a, b]; this.turn = Math.random() < .5 ? 0 : 1; this.t = between(TURN); for (const f of this.two) f.trade = true; }
  step(dt, rest) {
    const { G, two } = this, h = G.hero, near = two.find(f => len(h.x - f.x, h.z - f.z) < TUNE.stroll.near), off = rest || G.playing && near || two.some(f => f.path || f.out || f.who === G.speaker);
    if (off) { this.away = 0; for (const f of two) { f.anim = null; if (near && !G.busy && !rest) f.s.face(h.x - f.x, h.z - f.z); } return; } if ((this.away = (this.away ?? 9) + dt) < LEAVE) return;
    if ((this.t -= dt) < 0) { this.t = between(TURN); this.turn = this.turn > 1 ? Math.floor(Math.random() * 2) : Math.random() < .2 ? 2 : 1 - this.turn; if (this.turn > 1) this.t = 1; }
    two.forEach((f, i) => { const o = two[1 - i]; f.s.dir = 'f'; f.s.flip = side(o.x - f.x, o.z - f.z) < 0; f.anim = this.turn > 1 || this.turn === i ? 'talk' : 'idle'; });
  }
  stop() { for (const f of this.two) { f.trade = false; f.anim = null; } }
}

export const Trades = {
  all: [], folk: null, n: 0,
  clear() { for (const w of this.all) w.stop(); this.all = []; this.folk = null; },
  step(G, dt) {
    const on = PLACES.includes(G.area.name) && !(ready(G.state) && !G.state.works.met); if (!on) { if (this.folk) this.clear(); return; }
    if (this.folk !== G.folk || this.n !== G.folk.length) { this.clear(); this.folk = G.folk; this.n = G.folk.length; const by = (who) => G.folk.find(p => p.who === who); for (const f of G.folk) if (TRADES[f.who] && (!TRADES[f.who].by || G.area[TRADES[f.who].by])) this.all.push(new Work(G, f, TRADES[f.who])); for (const [a, b] of CHATS) { const p = by(a), q = by(b); if (p && q && len(p.x - q.x, p.z - q.z) < 3) this.all.push(new Chat(G, p, q)); } }
    const rest = G.busy && G.pan; for (const w of this.all) w.step(dt, rest); // in the scenes of the story everybody stands and listens
  },
};
