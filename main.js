// The game itself: which place you are in, what can be used there, fights, the story's scenes and saving.
import * as THREE from 'three';
import { mat, glow } from './geo.js';
import { tidy, View, Sprite, Sparks, Mark, U, UP, RIGHT, edgeOf } from './view.js';
import { MILL_LIGHT, SQUARE_LIGHT, town } from './places.js';
import * as Gear from './gear.js';
import * as Light from './lightstep.js';
import { Beam } from './beam.js';
import { Shore } from './shore.js';
import { SUNS } from './sunstones.js';
import { Hero, Stray, Gutterwing, TUNE } from './actors.js';
import { bram, osric, posy, sorrel } from './art/wood-folk.js';
import { KINDS } from './foes2.js';
import { KINDS5 } from './foes5.js';
import { Last } from './night.js';
import { Home } from './home.js';
import { Roads } from './roads.js';
import { gil, nan, saffi, dozing, marlo, hamish, sheep, ben, rosa, traveller, walker1, walker2 } from './art/road-folk.js';
import { Quests } from './quests.js';
import { Dim } from './dim.js'; import { Water } from './water.js'; import { Journal } from './journal.js'; import { Stroll } from './stroll.js'; import { Trades } from './trades.js'; import { fresh } from './chat.js';
import { Street } from './street.js';
import { Dawn, TOWN as MOOD } from './dawn.js';
import { TOWN, ZONES } from './candle.js';
import { Input, pointers } from './input.js';
import { UI, clock } from './ui.js';
import { Sound } from './audio.js';
import { keeper, brother, smith, ada, hattie } from './art/folk.js';
import { child, joss } from './art/town-folk.js';
import { bea, dov, ilse, nell } from './art/mere-folk.js';
import { perrin } from './art/carter.js';
import { gloam, moth } from './art/creatures.js';
import { smudge, smudge2, smudge3 } from './art/hush.js';
import { boots1, boots2, boots3 } from './art/moor.js';
import { shardBig, shardMid, shardSmall } from './art/works.js';
import { dyed, goat } from './art/quests.js';
import { aldous, edda, kit, rafe } from './art/works-folk.js';
import { heart, bigHeart, stone } from './art/things.js';
import { dev, hasGame, loadGame, NEW, onOther, saveGame, saveSettings, settings, testing } from './save.js';
import { FOUND, GOALS, HINTS, HOW, INTRO, MENU, NAMES, PLACES, SECRET, TAGLINE, TALK, TITLE, UPGRADES } from './words.js';
document.title = TITLE; const RESTS = ['cartway', 'cave', 'cellar', 'wood', 'hush', 'moor', 'stair', 'market', 'mere', 'sumps', 'works', 'cooling', 'under']; // where Continue may start
 const len = Math.hypot, Q = new URLSearchParams(location.search);

const BRASS = mat('brass'), FLAME = glow('#ffd27a', 2.6), flameOut = glow('#ff9a3c', 1.5), LB = new THREE.BoxGeometry(.24, .3, .24), LC = new THREE.BoxGeometry(.36, .09, .36), BALL = new THREE.IcosahedronGeometry(.24, 0);
const ghost = (color, k, a) => Object.assign(glow(color, k), { transparent: true, opacity: a, depthWrite: false }), pale = ghost('#ffb04a', .95, .7), shine = ghost('#ffdf9a', 1.25, .6);
// a lantern. copy: the one made of light that the hero plants. The real one stays on his belt
const lanternShape = (x, z, copy) => { const [brass, flame] = copy ? [pale, shine] : [BRASS, FLAME]; const g = new THREE.Group(), add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); }; add(LC, brass, .05); add(LB, flame, .26); add(LC, brass, .46); if (copy) g.scale.setScalar(1.3); g.position.set(x, 0, z); return g; };

// the rooms that were emptied and the things that were broken on this trip. Each place has its own, for names such as 'first' or 'coffer' are used in more than one
const cleared = (G) => { const s = new Set(), k = (id, place) => `${place || G.area.name}:${id}`; return { has: (id, place) => s.has(k(id, place)), add: (id, place) => s.add(k(id, place)), clear: () => s.clear() }; };
const DEEP = [['hush', 'wood'], ['stair', 'moor'], ['sumps', 'mere'], ['under', 'works']]; // the later mines, and where each keeps its shape
class Game {
  // how many scenes hold the controls. It never falls below zero, so a scene that ends after unlock() can't lock them again
  get busy() { return this.held || 0; } set busy(n) { this.held = Math.max(0, n); }
  // a scene broke off with an error: the controls and the picture come back, so that nobody has to reload
  unlock() { if (!this.playing || !this.busy && this.fadeTo < 1) return; this.busy = 0; this.falling = false; this.fadeTo = 0; this.pan = null; this.ui.text(null); Input.clear(); }
  constructor() {
    this.view = new View(document.getElementById('view')); this.sparks = new Sparks(this.view.scene); this.state = loadGame(); this.ui = new UI(document.getElementById('ui'), this); this.t = 0; this.foes = []; this.bolts = []; this.drops = []; this.owed = 0; this.waits = []; this.busy = 0; this.freeze = 0; this.redness = 0; this.fade = 1; this.fadeTo = 0; this.lightIn = {}; this.wisps = []; this.flares = []; this.waves = []; this.cleared = cleared(this); this.playing = false; this.paused = false; this.remember(); onOther(() => this.other()); this.pan = null;
    pointers(document.getElementById('view')); Input.onMode = (m) => this.ui.mode(m); Input.onGesture = () => Sound.start(); Sound.muted = settings.muted;
    document.addEventListener('visibilitychange', () => { Sound.pause(document.hidden); if (document.hidden) { this.save(); this.pause(); } }); addEventListener('pagehide', () => this.save());
    // an iPad may take the picture away from a page that was left in the background. Then the game starts again from its save
    const V = document.getElementById('view'); V.addEventListener('webglcontextlost', () => this.save()); V.addEventListener('webglcontextrestored', () => location.reload());
    addEventListener('unhandledrejection', (e) => { if (e.reason instanceof TypeError || e.reason instanceof ReferenceError || e.reason instanceof RangeError) this.unlock(); }); // a mistake in the code, not a sound or a network that said no
    this.enter('town'); this.home(true);
  }
  sound(n, o) { Sound.play(n, o); }
  // tell: the player is told that it was saved
  save(tell) { if (this.playing) { this.state.hints = [...this.shown]; this.state.place = this.area.name; const ok = saveGame({ ...this.state, stone: this.state.stone + this.due }); if (ok && tell) this.ui.saved(); if (!ok && !this.unsaved) { this.unsaved = true; this.ui.hint(HINTS.noSave); } } }
  // another tab has saved the game. This one goes back to the title with that progress, so it can't write its older one over it
  other() { if (this.playing) { this.playing = false; /* so that leaving doesn't save */ location.reload(); return; } this.state = loadGame(); this.remember(); this.home(); }
  remember() { this.shown = new Set(this.state.hints); if (this.state.done || this.state.lamps.length) this.shown.add('caveIn').add('lamp1'); }
  // what is said before a fight. After a loss only the line of the one he fights, not the whole talk again
  brief(id, lines) { return this.pretend ? TALK.dimIn(NAMES[id]) : this.lost[id] ? lines.slice(...(lines.at(-1).who === 'warden' ? [0, 1] : [-1])) : lines; }
  // is he in a mine whose tower burns already? Then nobody in there is real: the Dim only looks like them, and nobody can be rescued twice
  get pretend() { const S = this.state, z = { cave: S, hush: S.wood, stair: S.moor, sumps: S.mere }[this.area.name]; return z?.done > 0; }
  // what he says with a spark or a flame in his hand (n: how many sparks he has, none for a flame)
  won(lines, n) { return this.pretend ? TALK[n ? 'dimSpark' + Math.min(n, 2) : 'dimOut'] : lines; }
  // how often he fell in each fight. It is saved, so the fights stay as easy as they have become
  get lost() { return this.state.lost; }
  stop(s) { this.freeze = Math.max(this.freeze, s); }
  hint(n) { if (this.shown.has(n) || !this.playing) return; this.shown.add(n); this.ui.hint(HINTS[n]); }
  // ---- places
  enter(name, at) {
    this.cine?.stop(true); Sound.ahead(); if (this.area) { this.area.edge?.dispose(); this.snuff(true); this.douse(); for (const w of this.wisps) this.quench(w); this.wisps = []; for (const s of this.area.sprites || []) s.dispose(); this.area.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of o.userData.own || []) { m.map?.dispose(); m.dispose(); } } }); this.area.group.removeFromParent(); for (const a of [this.hero, ...this.foes]) a?.remove(); for (const b of this.bolts) b.remove(); for (const p of this.folk) p.s.dispose(); for (const d of this.drops || []) d.s?.dispose(); this.view.lights.clear(); this.sparks.p.length = 0; }
    for (const f of this.flares) f.end(); this.flares = []; Beam.end(this); Gear.clear(this); this.glare = null; this.foes = []; this.bolts = []; this.folk = []; this.boss = null; this.rivals = []; this.fightOn = false; this.gateMove = null; const A = this.area = (name === 'town' ? town : ZONES[name].build)(this.state); A.lit = (l) => this.view.light(l); this.view.scene.add(A.group); edgeOf(A); for (const l of A.lights) this.view.light(l); this.zone = ZONES[name]; TOWN.leave(name); this.view.mood(this.zone ? this.zone.mood : MOOD); Dawn.enter(this, A); if (A.safe) U.uSafe.value.set(A.safe.x, A.safe.z, A.safe.r, 4); else U.uSafe.value.set(0, 0, 999, 4); this.pools(A.safe2 ? [A.safe2] : []);
    const p = at || A.start; this.hero = new Hero(this, p.x, p.z); this.ui.hearts(this.hero.hp, this.hero.max); this.ui.boss(null); this.ui.count(null); this.view.focus.set(p.x, .6, p.z); this.things = []; this.drops = []; this.owed = 0;
    if (name === 'town') { for (const f of A.people) this.person(f); if (this.state.done) this.millThings(); }
    else this.zone.enter(this, A);
    for (const n of A.nodes || []) if (this.cleared.has(n.id)) { n.gone = true; n.g.visible = false; n.l.power = 0; } this.ui.stones(this.state.stone, this.hasStone); this.ui.learned(this.state.flare); this.ui.geared(this.state.gear); if (name !== 'town') this.sunstones();
    for (const d of this.drops) if (!d.s) this.dress(d); if (this.state.bell || this.state.wood.flame || this.state.moor.flame || this.state.mere.flame || this.state.works.flame) this.kindle(p.x - .5, 1.6, p.z + .5); Home.enter(this, A); Roads.enter(this, A); Last.enter(this, A); Shore.roots(this, A); Quests.enter(this, A); Stroll.enter(); Water.enter(this, A); Sound.music(A.music || name); this.aims(); tidy();
  }
  sheets = { keeper, child, brother, smith, trainer: traveller, ada, joss, hattie, perrin, posy, bram, osric, sorrel, goat, dyed, gil, nan, saffi, dozing, marlo, hamish, sheep, ben, rosa, traveller, walker1, walker2, kit, edda, rafe, aldous, dov, bea, ilse, nell };
  // one sheep of many: nobody to talk to
  herd() { const s = new Sprite(this.sheets.sheep, { shadow: false }); this.view.scene.add(s.obj); return s; }
  person(f) { const s = new Sprite(this.sheets[f.who]); s.at(f.x, f.z); s.obj.castShadow = false; this.view.scene.add(s.obj); const p = { ...f, s }; this.folk.push(p); this.things.push({ x: f.x, z: f.z, r: 1.5, do: 'talk', tall: 2, use: () => this.talk(f.who) }); return p; }
  // gold fireflies gather wherever something is hidden. Call it every step
  fireflies(x, z, n = 7, wide = 1) { const h = this.hero; if (len(x - h.x, z - h.z) > 17) return; for (let i = 0; i < n; i++) { const a = this.t * (.5 + i * .09) * (i % 2 ? 1 : -1) + i * 2.4 + x, r = wide * (.55 + .4 * Math.sin(this.t * .7 + i * 1.9)); if (Math.sin(this.t * 1.7 + i * 2.1) > -.75) this.sparks.add({ x: x + Math.cos(a) * r, y: .9 + Math.sin(this.t * 1.1 + i * 1.3) * .55, z: z + Math.sin(a) * r, life: .16, color: '#ffd84a', size: i % 3 ? 2 : 3, bright: 2 }); } }
  // something lost, waiting to be found: fireflies gather there, it glows, and rings softly when the hero is close
  secret(o) { const l = this.view.light({ x: o.x + .4, y: 1.2, z: o.z + .4, color: '#ffdf8a', power: 5, range: 4.5, flicker: .15 }); this.things.push({ ...o, shine: true, l }); }
  // the moment something hidden turns up: a sound, a bright ring, and a title that says how many there are
  reveal(at, name, sub) {
    this.sound('secret'); this.view.shake(.08); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; this.sparks.burst(at.x + Math.cos(a) * .3, .7, at.z + Math.sin(a) * .3, 2, ['#fff6dc', '#c9e4ff', '#ffe7a8'], { speed: 4, up: 1.6, g: .6, life: 1.1, bright: 1.6 }); }
    const l = this.view.light({ x: at.x, y: 1.8, z: at.z, color: '#fff0c8', power: 22, range: 8 }); this.ui.text(name, sub); return this.wait(2).then(() => { this.view.lights.delete(l); this.ui.text(null); });
  }
  // ---- people who were lost find their own way home. Each carries a small light, and walks until out of sight
  leave(f, to) { this.things = this.things.filter(o => o.do !== 'talk' || o.x !== f.x || o.z !== f.z); f.path = this.area.route(f, to); f.age = 0; f.l = this.view.light({ x: f.x, y: 1.5, z: f.z, color: '#ffcf8a', power: 7, range: 5 }); this.sound('stepStone', { vol: .5 }); }
  walkers(dt) {
    for (const f of this.folk.filter(f => f.path)) {
      f.age += dt; let left = dt * 2.7; while (left > 0 && f.path.length) { const p = f.path[0], x = p.x - f.x, z = p.z - f.z, d = len(x, z); if (d <= left) { f.x = p.x; f.z = p.z; left -= d; f.path.shift(); } else { f.x += x / d * left; f.z += z / d * left; left = 0; f.s.face(x, z); } }
      f.s.at(f.x, f.z); f.l.x = f.x + .4; f.l.z = f.z + .4; const at = this.view.toPage(f.x, 1, f.z), seen = at.x > -80 && at.y > -80 && at.x < innerWidth + 80 && at.y < innerHeight + 80; if (!f.path.length) { f.out = (f.out ?? 1) - dt * 2; f.s.u.uFade.value = Math.max(0, f.out); f.l.power = 7 * Math.max(0, f.out); }
      if (f.out <= 0 || f.age > 3 && !seen) { this.view.lights.delete(f.l); f.s.dispose(); this.folk = this.folk.filter(p => p !== f); }
    }
  }
  // the hero must not hide who he talks to: he steps to the side, then looks at them
  async aside(f) {
    const h = this.hero, x = h.x - f.x, z = h.z - f.z, r = x * RIGHT.x + z * RIGHT.z, free = (s) => { const a = { x: f.x + RIGHT.x * s * 1.7 + UP.x * .1, z: f.z + RIGHT.z * s * 1.7 + UP.z * .1 }; return [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]].every(([i, j]) => !this.area.solid(a.x + i, a.z + j)) && !this.area.round.some(c => len(c.x - a.x, c.z - a.z) < c.r + .34) && a; };
    h.go('free'); if (Math.abs(r) < 1.3 && len(x, z) < 3.4) { const s = r < 0 ? -1 : 1, to = free(s) || free(-s) || { x: f.x + RIGHT.x * s * 1.7, z: f.z + RIGHT.z * s * 1.7 }; for (let t = 0; t < 1.2 && len(to.x - h.x, to.z - h.z) > .12; t += 1 / 60) { let a = to.x - h.x, b = to.z - h.z; const d = len(a, b), p = len(h.x - f.x, h.z - f.z); if (p < 1.1) { a += (h.x - f.x) / (p || 1) * .8; b += (h.z - f.z) / (p || 1) * .8; } const l = len(a, b) || 1, v = Math.min(.85, d * 3); h.led = { x: a / l * v, z: b / l * v }; await this.wait(.001); } h.led = null; }
    h.look(f.x - h.x, f.z - h.z); f.s.flip = (h.x - f.x) * RIGHT.x + (h.z - f.z) * RIGHT.z < 0;
  }
  get hasStone() { const S = this.state; return S.stone > 0 || S.carts.length > 0 || S.mined.length > 0 || S.bridge; }
  // had: it is in the purse already, put there with the find itself so that closing the game during the talk can't lose it
  earn(n, had) { if (!had) this.state.stone += n; this.sound('pickup', { pitch: 1 + Math.random() * .15 }); this.ui.stones(this.state.stone, true, true); this.save(); }
  // splinters of wickstone: they lie there for a moment, then fly to the hero
  // Wickstone he has earned but not in the purse yet: promised during a talk or a scene (owe), or still flying to him. Every save counts it, so closing the game never costs him any
  // owe(n) goes before the save that marks the reward as given, pay(x, z) lets all of it fall there. gift: the same for a talk, the pieces fall when it ends
  get due() { return this.owed + this.drops.filter(d => d.stone).length; }
  owe(n) { this.owed += n; }
  pay(x, z) { const n = this.owed; this.owed = 0; this.shards(x, z, n); }
  gift(who, n) { this.owe(n); this.save(); return () => { const f = this.folk.find(p => p.who === who); this.pay(f.x, f.z + .6); }; }
  // before he leaves a place: what is due goes straight into the purse
  bank() { const n = this.due; if (!n) return; this.owed = 0; for (const d of this.drops.filter(d => d.stone)) d.s.dispose(); this.drops = this.drops.filter(d => !d.stone); this.state.stone += n; this.ui.stones(this.state.stone, true); }
  shards(x, z, n) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random(), s = new Sprite(stone, { glow: .8, shadow: false }); this.view.scene.add(s.obj); this.drops.push({ x, z, stone: true, vx: Math.cos(a) * 2.4, vz: Math.sin(a) * 2.4, t: 0, s }); } }
  async fadeIn(s, a, z) { for (let k = 0; k <= 20; k++) { s.u.uFade.value = a + (z - a) * k / 20; await this.wait(.05); } } // whole steps, so that it ends at exactly z. Any less leaves holes in the picture
  // the circles of light besides the hero's own: { x, z, r }
  pools(list) { U.uPools.value.forEach((v, i) => { const o = list[i]; if (o) v.set(o.x, o.z, o.r); else v.set(0, 0, -999); }); }
  lampPools(dt) { return this.area.lamps.filter(l => l.on && l.pool).map(l => { l.grown = Math.min(1, (l.grown ?? 1) + dt * .5); return { x: l.x, z: l.z, r: l.pool * (1 - (1 - l.grown) ** 2) + Math.sin(this.t * .6 + l.x) * .25 }; }); }
  // ---- Mill Row, and the cellar under it. Perrin the carter sits behind a floor that fell in, by a lamp only a flare can reach
  // ---- sunstones (sunstones.js)
  sunstones() { for (const s of this.area.suns || []) if (this.state.suns.includes(s.id)) s.hide(); else this.secret({ x: s.x, z: s.z, r: 1.9, do: 'take', tall: 1.8, use: (o) => this.takeSun(s, o) }); }
  async takeSun(s, o) { const S = this.state; this.gone(o); this.busy++; this.hero.look(s.x - this.hero.x, s.z - this.hero.z); this.hero.go('free'); s.hide(); S.suns.push(s.id); S.sun++; this.ui.suns(true); this.save(); this.sound('memory'); await this.reveal(s, UPGRADES.sun, FOUND(S.suns.length, SUNS, 'suns')); await this.say(S.suns.length > 1 ? TALK.sunAgain : TALK.sunFirst); this.busy--; }
  millThings() { this.sunstones(); Street.lay(this, this.area); if (!this.state.wood.gate) this.things.push(this.farGate()); TOWN.gate(this, this.area); this.things.push({ ...this.area.hatchAt, z: this.area.hatchAt.z + .9, r: 1.5, do: 'enter', tall: 1.8, use: () => this.travel('cellar') }); }
  // ---- Flare: a ball of light flies the way the hero looks. Where it lands it bursts: creatures reel, and a dark lamp there begins to burn
  flare(h) {
    const T = TUNE.hero.flare, turn = (l) => { const d = Math.abs(Math.atan2(l.z - h.z, l.x - h.x) - h.angle) % 6.2832; return d > Math.PI ? 6.2832 - d : d; }, lamp = this.fighting && !this.zone?.flareInFight ? null : (this.area.lamps || []).filter(l => !l.on && this.canFlare(l) && len(l.x - h.x, l.z - h.z) < T.seek && turn(l) < (this.fighting ? .8 : 1.6)).sort((a, b) => turn(a) - turn(b))[0], a = lamp ? Math.atan2(lamp.z - h.z, lamp.x - h.x) : h.angle;
    const light = this.view.light({ x: h.x, y: 1.4, z: h.z, color: '#ffd68a', power: 14, range: 8 }), ball = new THREE.Mesh(BALL, FLAME); this.view.scene.add(ball); this.sound('bolt', { pitch: .7 }); this.sound('lampLit', { vol: .5, pitch: 1.5 }); this.flares.push({ x: h.x + Math.cos(a) * .5, z: h.z + Math.sin(a) * .5, dx: Math.cos(a), dz: Math.sin(a), left: lamp ? len(lamp.x - h.x, lamp.z - h.z) - .5 : T.far, lamp, light, ball, end: () => { this.view.lights.delete(light); ball.removeFromParent(); } });
  }
  // the bridge lamp on the Cartway wants wickstone, and a lamp whose gate is already open burns
  canFlare(l) { return this.zone?.canFlare ? this.zone.canFlare(l) : this.things.some(o => o.do === 'lamp' && o.x === l.x && o.z === l.z); }
  fly(dt) {
    for (const f of [...this.flares]) { const T = TUNE.hero.flare, v = T.speed * dt; f.x += f.dx * v; f.z += f.dz * v; f.left -= v; f.light.x = f.x; f.light.z = f.z; f.ball.position.set(f.x, 1.3, f.z); f.ball.rotation.y += dt * 9; this.sparks.burst(f.x, 1.3, f.z, 2, ['#ffe7a8', '#ff9a3c'], { speed: .8, up: .4, life: .4 }); const hit = !f.lamp && (this.foes.some(o => !o.gone && o.st !== 'wait' && len(o.x - f.x, o.z - f.z) < o.r + .5) || this.area.solid(Math.floor(f.x + f.dx * .4), Math.floor(f.z + f.dz * .4)) && !this.area.open?.(f.x, f.z)); if (f.left > 0 && !hit) continue; this.flares.splice(this.flares.indexOf(f), 1); f.end(); this.blaze(f.x, f.z); if (f.lamp && !f.lamp.on) { if (this.zone?.flared) this.zone.flared(this, f.lamp); else { const o = this.things.find(o => o.do === 'lamp' && o.x === f.lamp.x && o.z === f.lamp.z); if (o && !this.busy) o.use(o); } } }
    const g = this.glare; if (g) { g.t -= dt; const k = Math.max(0, g.t / TUNE.hero.flare.glow); g.l.power = 34 * k; g.m.alpha = k; if (g.t <= 0) { this.view.lights.delete(g.l); g.m.dispose(); this.glare = null; } }
  }
  blaze(x, z) {
    const T = TUNE.hero.flare; if (this.glare) { this.view.lights.delete(this.glare.l); this.glare.m.dispose(); } this.glare = { x, z, t: T.glow, l: this.view.light({ x, y: 1.8, z, color: '#ffe0a0', power: 34, range: 9 }), m: new Mark(this.view.scene, { r: T.r, color: '#ffdf9a', soft: true }).at(x, z) }; this.glare.m.fill = 1; this.sound('lampLit', { pitch: 1.25 }); this.view.shake(.15);
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; this.sparks.burst(x + Math.cos(a) * .4, .9, z + Math.sin(a) * .4, 2, ['#fff6dc', '#ffe7a8', '#ffc25e'], { speed: 5, up: 1.4, g: 1, life: .7, bright: 1.6 }); } for (const f of this.foes) if (!f.gone && f.st !== 'wait' && len(f.x - x, f.z - z) < T.r + f.r) { if (f.sturdy) f.bashed(); else f.stun(T.stun); }
  }
  // the gate at the far end of the mill's quarter, until his flare opens it (TOWN.gate in candle.js)
  farGate() { return { ...this.area.farAt, gate: true, r: 1.9, do: 'memory', tall: 2.4, use: async () => { await this.say(TALK.farGate); if (!this.shown.has('far')) { this.shown.add('far'); this.save(); this.aims(); } } }; }
  // which creatures wait in each room changes on every trip. A room that was cleared stays empty until the next one
  fill(A) { if (Dawn.calm(this)) return; const few = [['s', 's'], ['s', 'm']], more = [['s', 's', 's'], ['s', 's', 'm'], ['m', 'm', 's'], ['m', 'm']]; for (const r of A.rooms) { if (this.cleared.has(r.id)) continue; const all = r.mix ? r.mix.map(m => [...m]) : r.id === 'hall' ? few.slice(0, 1) : /0$/.test(r.id) ? few : more, mix = all[Math.floor(Math.random() * all.length)], a0 = Math.random() * 6.28; mix.forEach((k, i) => { const a = a0 + i / mix.length * 6.28, f = this.spawn({ s: 'stray', m: 'moth', b: 'smudge', h: 'coat', d: 'drum', l: 'mislaid', t: 'march', k: 'kite', u: 'undertow', o: 'oarlock', c: 'clanger', n: 'snuff', g: 'shardling', y: 'shardlet', j: 'splinter' }[k], r.x + Math.cos(a) * r.r * .55, r.z + Math.sin(a) * r.r * .5); f.room = r.id; }); } }
  spawn(kind, x, z, now) { const f = new ({ stray: Stray, moth: Gutterwing, ...KINDS, ...KINDS5 }[kind])(this, x, z); this.area.move(f, .01, .01); if (now) { f.awake = true; this.sparks.burst(x, .4, z, 18, ['#8f7fe8', '#5a4bb0'], { speed: 1.5, up: 2.5, g: 0, life: .7 }); } this.foes.push(f); return f; }
  changed = new Set(); // mines he has been in, whose tunnels have moved since
  // Every trip out of the town finds new tunnels, until the tower's lantern has been lit
  async travel(name, at) {
    const seeds = DEEP.map(([, k]) => this.state[k].seed), S = this.state, from = this.area.name, trip = this.trip = (this.trip || 0) + 1; this.busy++; Input.clear(); this.fadeTo = 1; await this.wait(.7); if (from === 'town') this.cleared.clear(); if (from === 'town' && name === 'cartway' || !S.seed) { const was = S.seed; if (!was || !S.done) S.seed = 1 + Math.floor(Math.random() * 1e6); this.news = was ? (S.done ? 'settled' : 'moved') : null; } if (name === 'wood' && from === 'town' && !(S.wood.done && S.wood.seed)) S.wood.seed = 1 + Math.floor(Math.random() * 1e6); if (name === 'moor' && from === 'town' && !(S.moor.done && S.moor.seed)) S.moor.seed = 1 + Math.floor(Math.random() * 1e6); Shore.seed(S, name, from); if (name === 'works' && from === 'town' && !(S.works.done && S.works.seed)) S.works.seed = 1 + Math.floor(Math.random() * 1e6); DEEP.forEach(([mine, k], i) => { if (seeds[i] && S[k].seed !== seeds[i] && !S[k].done && this.shown.has(mine + 'In')) this.changed.add(mine); }); this.bank(); this.enter(name, at); this.save(true); this.ui.text(PLACES[name]); this.fadeTo = 0; await this.wait(.4); this.busy--; await this.wait(1.3); if (trip !== this.trip) return; /* he has turned straight back: that trip has its own name card and arrival */ this.ui.text(null);
    this.zone?.arrive?.(); const said = name + 'Moved'; if (this.changed.delete(name) && !this.shown.has(said) && !this.ui.line) { this.shown.add(said); this.say(TALK[said]); }
  }
  // what the story wants next, wherever he is. A place with nothing left to do shows this too
  story() { const s = this.state; return TOWN.first(s) ? TOWN.first(s) : s.perrin === 1 ? GOALS.perrin : s.perrin === 2 ? GOALS.tam : s.done && !this.shown.has('far') && !this.shown.has('tam') ? (s.perrin ? GOALS.far : GOALS.look) : Roads.now(s) && Roads.goal(s, this.shown) ? Roads.goal(s, this.shown) : TOWN.goal(s, this.shown) || (s.done ? GOALS.still : GOALS.go); }
  aims() { const s = this.state, z = this.zone; this.ui.goal(z?.apart ? z.goal(s) : !s.met ? GOALS.talk : s.bell ? GOALS.back : s.wood.flame ? GOALS.woodFlame : s.moor.flame ? GOALS.moorFlame : s.mere.flame ? GOALS.mereFlame : s.works.flame ? GOALS.lastFlame : z && !(s.done && this.area.name === 'cartway') /* only a road by then: the story goes on elsewhere */ && z.goal(s) || this.story()); this.ui.side(this.fightOn || z?.apart ? null : Quests.now(s)); }
  // ---- fights
  litAt(x, z) { const L = this.lantern, F = this.flame, B = this.glare; if (B && len(B.x - x, B.z - z) < TUNE.hero.flare.r) return true; if (F && len(F.x - x, F.z - z) < 3) return true; if (this.area.bright) return true; if (L && !L.held && len(L.x - x, L.z - z) < L.r) return true; return !!this.area.lamps?.some(l => l.on && len(l.x - x, l.z - z) < 3.2) || !!this.area.fires?.some(l => len(l.x - x, l.z - z) < 2.8) || this.area.name === 'town'; }
  mayAttack(f) { return this.foes.filter(o => o !== f && (o.st === 'wind' || o.st === 'atk')).length < 2; }
  strike(h, reach, arc, dmg, kick) { let n = 0; const sharp = 1 + TUNE.gear.sword * Gear.steps(this, 'sword'); for (const o of this.area.nodes || []) if (!o.gone) { const x = o.x - h.x, z = o.z - h.z, l = len(x, z); if (l < reach + .5 && (l < .9 || Math.cos(Math.atan2(z, x) - h.angle) > .2)) { this.mine(o); n++; } } for (const f of this.foes) { if (f.gone) continue; const x = f.x - h.x, z = f.z - h.z, l = len(x, z); if (l > reach + f.r) continue; let d = Math.abs(Math.atan2(z, x) - h.angle) % 6.2832; if (d > Math.PI) d = 6.2832 - d; if (l < f.r + .5 || d < arc) if (f.hurt(f.sturdy ? dmg : dmg * sharp /* the big ones only feel what the steps can do */, h, kick)) { n++; Gear.mark(this, f); } } n += (this.zone?.strike?.(h, reach) || 0) + Quests.strike(this, h, reach); if (n) this.view.shake(.08); return n; }
  // a vein breaks open
  mine(o) { o.gone = true; o.g.visible = false; o.l.power = 0; if (o.keep) (o.keep === true ? this.state.mined : o.keep).push(o.id); else this.cleared.add(o.id); this.sound('bash', { pitch: 1.5, vol: .7 }); this.sparks.burst(o.x, .5, o.z, 26, ['#ffe7a8', '#ffb04a', '#a8602a'], { speed: 3.2, up: 3, life: .7, size: 2, bright: 1.4 }); this.shards(o.x, o.z, o.n); }
  bash(h, B) { const first = !h.hits; h.hits ||= new Set(); for (const f of this.foes) { if (f.gone || h.hits.has(f)) continue; const x = f.x - h.x, z = f.z - h.z; if (len(x, z) > B.reach * .8 + f.r + (f.sturdy ? .4 : 0)) continue; let d = Math.abs(Math.atan2(z, x) - h.angle) % 6.2832; if (d > Math.PI) d = 6.2832 - d; if (d > B.arc) continue; h.hits.add(f); this.sound('bash'); this.stop(.08); this.view.shake(.2); f.push(x, z, f.sturdy ? 1 : 11); if (f.sturdy) f.bashed(); else { f.hurt(B.dmg, h, 0); f.stun(B.stun + TUNE.gear.shield * Gear.steps(this, 'shield')); } } if (first) Gear.shove(this, h); const c = this.area.crack; if (c && !c.gone && len(this.area.crackAt.x - h.x, this.area.crackAt.z - h.z) < 2.2) { c.gone = true; c.open(true); for (const l of c.l) l.power = 0; this.reveal(this.area.crackAt, SECRET.name, SECRET.t); this.sound('bash'); this.sound('gate', { vol: .5 }); this.view.shake(.45); for (let i = -2; i < 2; i++) this.sparks.burst(this.area.crackAt.x + (c.side ? 0 : i + .5), .8, this.area.crackAt.z + (c.side ? i + .5 : 0), 12, ['#8a8598', '#5b5768', '#b0aabb'], { speed: 3.4, up: 3, life: .7, size: 3, bright: .8 }); } }
  plant(x, z) { this.snuff(true); if (this.fightOn) this.lightIn[this.fightOn] = true; const p = { x: this.hero.x, z: this.hero.z }; this.area.move(p, x - p.x, z - p.z, .2); const more = Gear.steps(this, 'lantern'), L = { ...TUNE.hero.lantern }; L.r += TUNE.gear.lantern * more + (this.state.quests.lamps > 2 ? TUNE.gear.clean : 0); L.last += more * 1.5; this.sound('plant'); this.lantern = { x: p.x, z: p.z, r: L.r, t: L.last, l: this.view.light({ x: p.x, y: 1.5, z: p.z, color: Home.tint(this.state)[1], power: 15, range: 8.5 + more, flicker: .08 }), mark: new Mark(this.view.scene, { r: L.r, color: this.state.wood.tint ? Home.tint(this.state)[1] : '#ffcf7a', soft: true }).at(p.x, p.z), o: lanternShape(p.x, p.z, true) }; shine.color.set(this.state.wood.tint ? Home.tint(this.state)[0] : '#ffdf9a').multiplyScalar(1.25); Gear.adorn(this, this.lantern.o); this.view.scene.add(this.lantern.o); this.lantern.mark.fill = 1; Light.planted(this, this.hero, this.lantern); this.sparks.burst(p.x, .5, p.z, 22, ['#ffe7a8', '#ffc25e'], { speed: 3.5, up: 1.5, life: .6 }); }
  snuff(quiet) { const L = this.lantern; if (!L) return; this.view.lights.delete(L.l); L.mark.dispose(); L.o.removeFromParent(); this.lantern = null; if (!quiet) { Gear.nova(this, L); this.sound('lanternOut'); for (const y of [.2, .5, .8]) this.sparks.burst(L.x, y, L.z, 12, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 1.6, up: 1.5, g: -.6, life: 1, bright: 1.6 }); } }
  died(f) { if (Quests.died(this, f)) return; if (f === this.boss) { this.zone.won(f); return; } if (f.room && !this.cleared.has(f.room) && !this.foes.some(o => o.room === f.room && !o.gone)) { this.cleared.add(f.room); if (!this.busy && !this.foes.some(o => !o.gone && o.awake && o.st !== 'wait' && len(o.x - f.x, o.z - f.z) < 9)) this.calm(f); }
    this.zone?.died?.(f); if (Math.random() < (this.hero.hp <= 4 ? .5 : .22) * (f.small ? .3 : 1)) this.drop(f.x, f.z);
    // every one leaves a splinter, once he knows what wickstone is. The small ones that get called in only now and then
    if (this.hasStone && (!f.small || Math.random() < .3)) this.shards(f.x, f.z, 1); if (f.kind === 'stray' && !this.shown.has('boot') && this.playing) { this.shown.add('boot'); this.boot = 1.2; } }
  // the last one in a room is beaten: a short chime, a ring of light, and a little more wickstone
  calm(f) { this.sound('clear'); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; this.sparks.burst(f.x + Math.cos(a) * .3, .5, f.z + Math.sin(a) * .3, 1, ['#fff6dc', '#ffe7a8', '#ffc25e'], { speed: 3.2, up: 1.2, g: .8, life: .8, bright: 1.5 }); } if (this.hasStone) this.shards(f.x, f.z, 2); }
  drop(x, z) { const d = { x, z }; this.drops.push(d); this.dress(d); }
  dress(d) { d.l = this.view.light({ x: d.x, y: .7, z: d.z, color: '#ff6a7a', power: d.big ? 3 : 1.4, range: 3 }); d.t = Math.random() * 6; d.s = new Sprite(d.big ? bigHeart : heart, { glow: .3, shadow: false }); this.view.scene.add(d.s.obj); }
  // where to wake after a fall, with that room empty: by the big gate, by the apprentice's lamp, or by the nearest lit lamp. None lit yet: on the road, or in the town
  wake(who) { return this.zone ? this.zone.rest(this, this.area, who) : null; }
  // something may keep him on his feet
  lifted() { return Home.saved(this); }
  fall() { const who = this.fightOn; Quests.fell(this); this.falling = true; this.busy++; this.snuff(true); Beam.end(this); Gear.clear(this); for (const b of this.bolts) b.dead = true; /* nothing of his may win the fight once he is down */ Sound.danger(0); (async () => { this.sound('fall'); await this.wait(1.3); this.fadeTo = 1; await this.wait(1); this.sound('lampLit', { vol: .8 }); this.ui.text(TALK.fall); await this.wait(2.6); if (who) this.lost[who] = (this.lost[who] || 0) + 1; const at = this.wake(who); if (at) this.cleared.add(at.room, at.name); this.bank(); this.save(); this.enter(at ? at.name || this.area.name : 'town', at); this.falling = false; this.ui.text(null); this.fadeTo = 0; await this.wait(.6); this.busy--; if (who && who !== 'prism' && !this.lightIn[who] && this.lost[who] % 2 === 0) this.say(TALK.fightDark); /* he never planted his lantern in that fight */ })(); }
  // the flame taken from the Foreman. It floats beside the hero, or goes to flame.to
  kindle(x, y, z) { this.douse(); this.flame = this.burning(x, y, z, 1, 8, 6); }
  douse() { if (this.flame) this.quench(this.flame); this.flame = null; }
  // an apprentice's spark: a small flame that floats along too, or burns in its bowl. It gives no light to fight in
  wisp(x, y, z, bowl) { const w = this.burning(x, y, z, .55, bowl ? 5 : 2, bowl ? 6 : 3.5); if (bowl) { w.to = { x: bowl.x, y: 1.3, z: bowl.z }; Object.assign(w, w.to); } this.wisps.push(w); return w; }
  burning(x, y, z, k, power, range) { const o = new THREE.Group(); for (const [r, h, m] of [[.2, .5, flameOut], [.11, .3, FLAME]]) { const a = new THREE.Mesh(new THREE.ConeGeometry(r * k, h * k, 6), m), b = new THREE.Mesh(new THREE.ConeGeometry(r * k, r * k, 6).rotateX(Math.PI), m); a.position.y = h * k / 2; b.position.y = -r * k / 2; o.add(a, b); } this.view.scene.add(o); return { x, y, z, o, to: null, l: this.view.light({ x, y, z, color: '#ffb45e', power, range, flicker: .12 }) }; }
  quench(F) { this.view.lights.delete(F.l); F.o.traverse(m => m.geometry?.dispose()); F.o.removeFromParent(); }
  float(F, home, dt, n = 0) { const to = F.to || home, k = 1 - Math.exp(-dt * (F.to ? 2.4 : 5)); for (const a of ['x', 'y', 'z']) F.l[a] = F[a] += (to[a] - F[a]) * k; F.o.position.set(F.x, F.y + Math.sin(this.t * 2.6 + n) * .07, F.z); F.o.scale.set(1, 1 + Math.sin(this.t * 17 + n) * .12, 1); if (Math.random() < dt * 10) this.sparks.add({ x: F.x, y: F.y + .3, z: F.z, vy: .9, life: .8, color: '#ffc25e', size: 1, bright: 1.6 }); }
  // gates sink into the ground, and come up again when a fight begins
  async raise(g) { g.open(); this.sound('gate'); this.view.shake(.3); this.gateMove = { slab: g, to: -2.4, v: 0 }; await this.wait(1.3); }
  bar(g) { g.shut(); g.g.position.y = -2.4; this.gateMove = { slab: g, to: 0, v: 0 }; this.sound('gate', { vol: .7 }); }
  gone(o) { if (o.l) this.view.lights.delete(o.l); this.things = this.things.filter(t => t !== o); this.near = null; this.ui.use(null); }
  async say(lines) { this.busy++; const before = this.saying; let done; this.saying = new Promise(r => { done = r; }); await before; /* one talk at a time */ Input.clear(); for (const l of lines) { this.ui.say(l); this.speaker = l.who; await new Promise(r => { this.onSaid = r; }); this.sound('ui', { vol: .5 }); } this.ui.hush(); this.speaker = null; Input.clear(); this.busy--; done(); }
  wait(s) { return new Promise(r => this.waits.push({ t: s, r })); }
  async talk(who) {
    const s = this.state, f = this.folk.find(p => p.who === who); this.hero.look(f.x - this.hero.x, f.z - this.hero.z); this.hero.go('free'); f.s.flip = (this.hero.x - f.x) * RIGHT.x + (this.hero.z - f.z) * RIGHT.z < 0;
    const once = (n) => !this.shown.has(n) && !!this.shown.add(n), about = Quests.talk(this, who, once, true) || TOWN.talk(this, who, once) || Quests.talk(this, who, once); if (about) { await this.say(fresh(this, who, about[0])); about[1]?.(); return; } const home = s.works.night; if (who === 'hattie') return this.say(fresh(this, who, home ? TALK.hattieLast : s.done ? TALK.hattieMill : TALK.hattieAfter));
    if (who === 'child') { if (s.finds.length > 2 && once('wrenPaid')) { const pay = this.gift(who, 5); await this.say(TALK.wrenAll); return pay(); } if (once('wrenMill' + (s.done > 0))) return this.say(s.done ? TALK.wrenAfter : TALK.wren); return this.say(fresh(this, who, s.finds.length > 2 ? TALK.wrenFull : s.finds.length ? TALK.wrenSome : TALK.wrenAsk)); }
    if (who === 'smith') { const full = Object.values(s.gear).every(n => n >= TUNE.gear.cost.length); if (!(s.stone && !this.shown.has('odoShop')) && once('odo' + (s.done > 0))) return this.say(s.done ? TALK.odoAfter : TALK.odo); if (full && !s.regear) return this.say(fresh(this, who, TALK.odoFull)); if (!this.hasStone) return this.say(TALK.odoWait); if (s.regear) { s.regear = false; this.save(); await this.say(TALK.odoRegear); } if (once('odoShop')) await this.say(TALK.odoShop); const last = Object.values(s.gear).every(n => n > 1); if (Object.values(s.gear).some(n => n > 1) && once('odoMore')) { await this.say(TALK.odoMore); this.save(); if (last && !s.sun) return; } /* nothing left that he could pay for without a sunstone */ if (last && !s.sun) return this.say(fresh(this, who, TALK.odoMoreWait)); return this.shop(); } if (who === 'perrin') return this.say(fresh(this, who, TALK.perrinAfter)); if (who === 'ada' || who === 'joss') return this.say(fresh(this, who, TALK[who === 'ada' && s.done ? 'adaDone' : s.bell && who === 'ada' ? 'foremanGone' : who + (s.sparks.length > 1 || s.done ? 'Both' : 'Home')]));
    if (who === 'brother') { if (s.perrin === 2) { await this.say(TALK.tamThanks); s.perrin = 3; this.owe(8); this.save(); this.pay(f.x, f.z); this.aims(); return; } if (s.perrin) return this.say(fresh(this, who, s.perrin === 1 ? TALK.tamWait : home ? TALK.tamHome : TALK.tamAfter)); if (once('tam')) await this.say(TALK.tamAfter); await this.say(TALK.tamAsk); s.perrin = 1; this.save(); this.aims(); return; } if (who !== 'keeper') return; if (s.bell) return this.ending();
    if (!s.met) { await this.say(TALK.bettFirst); s.met = true; this.save(); this.aims(); return; } if (s.bridge && once('leonaHattie')) return this.say(TALK.bettHattie); const L = home ? TALK.leonaHome : s.done ? [TALK.bettAgain, TALK.bettCord] : s.bridge ? [TALK.bettWhy, TALK.bettCord, TALK.bettLetter, TALK.bettWait] : [TALK.bettWait, TALK.bettBridge, TALK.bettWhy, TALK.bettLetter, TALK.bettCord]; this.asked = (this.asked ?? -1) + 1; return this.say(L[this.asked % L.length]);
  }
  shop() { this.paused = true; Input.clear(); const S = this.state, close = () => { this.paused = false; Input.clear(); this.ui.close(); this.ui.stones(S.stone, this.hasStone); }; this.ui.shop(S, TUNE.gear.cost, (k, cost) => { S.stone -= cost; if (S.gear[k]++) S.sun--; this.save(); close(); Gear.forge(this, k); }, close); }
  // the first line is still the apprentice's. Then the disguise falls apart, a person stands there in warm light, and the spark stays behind
  async freed(b, R) {
    const spark = async () => { const w = this.wisp(b.x, .5, b.z); w.to = { x: b.x, y: 1.7, z: b.z }; this.sparks.burst(b.x, .8, b.z, 26, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 1.6, up: 2.4, g: -.4, life: 1.2 }); await this.wait(1); w.to = null; this.sound('pickup'); await this.wait(.6); };
    if (this.pretend) { await this.wait(1); this.ui.boss(null); b.go('die', 'die'); this.sound('dieFoe'); this.sparks.burst(b.x, .8, b.z, 40, ['#8f7fe8', '#5a4bb0', '#3a2f78'], { speed: 2, up: 2.6, g: -1.5, life: 1.2 }); await this.wait(.7); b.hidden = true; await spark(); return; }
    const fade = (s, a, z) => this.fadeIn(s, a, z); await this.wait(1); this.ui.boss(null); await this.say(R.after.slice(0, 1)); b.go('die', 'die'); this.sound('dieFoe'); this.sparks.burst(b.x, .8, b.z, 30, ['#8f7fe8', '#5a4bb0', '#ffe7a8'], { speed: 2, up: 2.6, g: -1.5, life: 1 }); await this.wait(.7);
    const a = this.area.arenas[b.id], off = Math.hypot((b.x - a.x) / a.r, (b.z - a.z) / a.rz), k = Math.min(1, .5 / (off || 1)), at = { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, r: .4 }; this.area.move(at, .01, .01); /* never behind the rock in front */ const l = this.view.light({ x: at.x + .6, y: 1.8, z: at.z + .6, color: '#ffcf8a', power: 10, range: 6 }), f = this.person({ who: R.who, x: at.x, z: at.z }); this.things.pop(); f.s.u.uFade.value = 0; this.pan = { x: at.x, z: at.z }; await this.aside(f); this.sound('memory'); await fade(f.s, 0, 1); b.hidden = true; await this.say(R.after.slice(1)); this.view.lights.delete(l); await spark(); return f;
  }
  // ---- bringing the flame home
  // the flame wakes Leona's lantern, then leaps to the mill's. That one lights, and the Dim gives back the mill (the first time)
  async ending() {
    const s = this.state, A = this.area, first = !A.mill.on, flare = (T) => { T.surge = 1; T.power = 1; this.sound('lampLit', { vol: 1.4 }); this.view.shake(.25); this.sparks.burst(T.x, T.y, T.z, 90, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 7, up: 3, g: 1.5, life: 1.8, drag: 1 }); }, fly = async (T, t) => { this.flame.to = { x: T.x, y: T.y + .3, z: T.z }; this.sound('plant'); await this.wait(t); }, mid = (T, dx, dz) => { this.pan = { x: T.x + dx, z: T.z + dz }; };
    this.busy++; this.ui.goal(null); await this.say(TALK.bettBell); mid(A.great, 0, 0); Sound.music(null); await fly(A.great, 1.7); flare(A.great); await this.wait(1.4); s.done++;
    const time = s.time; s.best = s.best ? Math.min(s.best, time) : time; Object.assign(s, { bell: false, boss: false, gate: false, lamps: [], sparks: [], time: 0 }); this.save();
    if (first) { // the light runs along the road to the mill's tower, and its whole quarter comes out of the Dim
      const T = A.tower, M = A.mill, S = A.safe2; Object.assign(S, { x: T.x, z: T.z, r: -2 }); mid(T, 0, 0); await fly(T, 2.6); this.douse(); S.r = 1; T.light(); flare(T); Sound.music('ending'); await this.wait(1.2); M.set(); A.heart.lit = Dawn.sweep(this, A, [[T.x, T.z], [51, 27.6], [M.x + 1.5, M.z + 3]], 6); this.person(A.brother); this.millThings(); A.safeTo = SQUARE_LIGHT; A.safe2To = MILL_LIGHT; S.r = 0; this.sound('secret'); await A.heart.lit; mid(M, 1.5, 3); this.view.shake(.15); for (const y of [1, 3, 5]) this.sparks.burst(M.x + 1, y, M.z + 1, 30, ['#ffe7a8', '#ffc25e', '#b9a8ff'], { speed: 4, up: 1.6, g: .4, life: 1.8, drag: 1 }); this.ui.text(TALK.millBack); await this.wait(4); this.ui.text(null); const o = A.people.find(p => p.who === 'smith'); mid(o, -1.5, -1.2); await this.wait(1.6); await this.say(TALK.bettAfter); await this.say(TALK.bettNext); this.pan = null; await this.wait(.5); Sound.music('town'); this.aims(); this.busy--; return; }
    this.douse(); await this.wait(1.6); await this.say(TALK.bettQuiet); this.pan = null; Sound.music('town'); this.aims(); this.busy--;
  }
  // full: with the closing words. Then the last page, and back to the town
  async credits(full, words = TALK.end) {
    const s = this.state; this.busy++; this.ui.goal(null); Sound.music(full ? 'ending' : null); this.fadeTo = 1; await this.wait(1.2); this.ui.show(false); for (const l of words.slice(full ? 0 : 1, -1)) { this.ui.text(l); await this.wait(4.2); this.ui.text(null); await this.wait(.7); } Sound.music(null); if (!full) s.time = 0; /* the next time round starts with Go Again */ this.save(); this.playing = false; this.busy--; this.ui.show(false); const end = document.createElement('p'); end.textContent = words.at(-1); const h = document.createElement('h2'); h.textContent = TITLE; const g = document.createElement('div'); g.className = 'btns'; g.append(this.ui.button(MENU.again, () => { this.ui.close(); this.enter('town'); this.begin(); })); const tm = document.createElement('p'); tm.textContent = `${MENU.best}: ${clock(s.best)}`; this.ui.open('end', h, end, tm, g, this.ui.found(s));
  }
  // ---- menus
  home(first) { this.playing = false; this.paused = false; this.ui.show(false); if (!first) this.enter('town'); this.fadeTo = 0; const go = () => { this.ui.close(); this.begin(true); }, o = [[hasGame() || this.state.met ? MENU.go : MENU.play, go], [`${MENU.sound}: ${settings.muted ? MENU.off : MENU.on}`, () => { this.mute(); this.home(true); }]]; if (this.state.met) o.push([MENU.over, () => this.startOver()]); o.line = TAGLINE; this.ui.title(o); }
  // Start Over asks first, in a place of its own, so that two quick taps on one spot can't erase a game
  startOver() { const U1 = this.ui, p = document.createElement('p'), g = document.createElement('div'), t = performance.now(); p.textContent = MENU.sureQ; g.className = 'btns'; g.append(U1.button(MENU.keep, () => this.home(true)), U1.button(MENU.erase, () => { if (performance.now() - t > 700) this.fresh(); }, 'quiet')); U1.open('ask', p, g); }
  // the whole story from the beginning. Only the best time is kept
  fresh() { this.state = { ...structuredClone(NEW), best: this.state.best }; this.shown = new Set(); this.seen = false; this.walked = null; this.asked = undefined; this.lightIn = {}; this.ui.goalText = null; this.ui.clearTips(); this.enter('town'); this.playing = true; this.save(); this.ui.close(); this.begin(); }
  // on: with Continue, from where he was
  begin(on) { this.sure = false; this.fadeTo = 0; Sound.start(); const back = on && this.resume(); if (!testing) navigator.storage?.persist?.().catch(() => {}); Sound.music(this.area.music || this.area.name); this.playing = true; this.ui.show(true); this.aims(); Input.clear(); if (back) { this.ui.text(PLACES[this.area.name]); this.wait(1.7).then(() => this.ui.text(null)); } if (!this.state.met && !this.seen) this.intro(); }
  // beside the last lamp he lit in the place he was in, with nothing waiting there. No lamp lit yet: in the town, or before the mine
  resume() {
    const S = this.state, n = S.place; if (!S.met || !RESTS.includes(n) || n === 'stair' && !S.moor.met /* once the name of a test room */) return false; this.enter(n); const at = this.wake({ cave: S.lamps, wood: S.wood.lamps, hush: S.wood.tunnels, moor: S.moor.lamps, stair: S.moor.tunnels, mere: S.mere.lamps, sumps: S.mere.tunnels, works: S.works.lamps, under: S.works.tunnels }[n]?.at(-1)); if (!at) { this.enter('town'); return false; }
    if (at.name && at.name !== n) this.enter(at.name, at); else { this.hero.x = at.x; this.hero.z = at.z; this.view.focus.set(at.x, .6, at.z); } for (const f of this.foes) if (f.room === at.room) f.remove(); this.foes = this.foes.filter(f => f.room !== at.room); this.fade = 1; return true;
  }
  // the opening: the Dim swallows the town, then the trainer sends the hero down the Old Road. Skip goes straight to the town
  async intro() {
    this.seen = true; this.busy++; let over = false; this.ui.film(() => { over = true; this.onSaid?.(); this.onSaid = null; }); const wait = async (t) => { for (; t > 0 && !over; t -= .1) await this.wait(.1); }, tell = async (lines) => { for (const l of lines) if (!over) await this.say([l]); };
    this.hero.s.obj.visible = false; this.pan = { x: 23, z: 25.5 }; Sound.music(null); await wait(.4); for (const [i, t] of INTRO.entries()) { if (i && !over) { this.area.safeTo = -7; this.sound('lanternOut'); } await wait(i ? .5 : 0); await tell([{ who: null, t }]); }
    if (!over) { this.fadeTo = 1; await wait(.8); }
    if (!over) {
      this.enter('road'); const A = this.area, h = this.hero, H = { x: h.x + 1.1, z: h.z - 1.5 }; this.view.base = 0; h.look(H.x - h.x, H.z - h.z); this.person({ who: 'trainer', ...H }); this.things = this.things.filter(o => o.do !== 'talk'); A.round.push({ ...H, r: .4 }); const L = lanternShape(H.x + .5, H.z - .5), l = this.view.light({ x: L.position.x, y: 1.1, z: L.position.z + .4, color: '#ffb45e', power: 9, range: 8, flicker: .1 }); L.position.y = .75; A.group.add(L);
      this.pan = { x: h.x + .5, z: h.z - .7 }; this.view.focus.set(this.pan.x, .6, this.pan.z); this.ui.text(PLACES.road); this.fadeTo = 0; await wait(2); this.ui.text(null); await wait(.4); await tell(TALK.road); await tell(TALK.roadLantern.slice(0, 1));
      for (let k = 0; k < 1 && !over; k += .04) { L.position.set(H.x + .5 + (h.x - H.x - .5) * k, .75 + Math.sin(k * 3.14) * .5, H.z - .5 + (h.z - H.z + .5) * k); l.x = L.position.x; l.z = L.position.z; await this.wait(.025); } L.visible = false; this.view.lights.delete(l); this.view.base = ZONES.road.mood.lantern; A.road.lit = true; if (!over) { this.sound('lampLit'); this.sparks.burst(h.x, 1, h.z, 34, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 3, up: 2, g: 1, life: 1 }); Sound.music('cartway'); } await wait(1); await tell(TALK.roadLantern.slice(1));
    }
    this.pan = null; this.ui.film(null); this.ui.goalText = null; this.busy--; if (over) this.arrive(); else this.aims();
  }
  // out of the Dim and into the town
  async arrive() { if (this.arriving) return; this.arriving = true; this.busy++; Input.clear(); this.ui.goal(null); this.fadeTo = 1; await this.wait(.8); this.enter('town'); this.ui.goal(null); this.ui.text(PLACES.town); this.fadeTo = 0; await this.wait(1.8); this.ui.text(null); this.aims(); this.busy--; this.arriving = false; }
  // wickstone sparkles, and whatever is hidden close by rings softly now and then
  glints(A, h, dt) {
    let best = null, near = 7; for (const n of A.nodes || []) { if (n.gone) continue; const d = len(n.x - h.x, n.z - h.z); n.l.power = 4.5 + Math.sin(this.t * 2.4 + n.x) * 1.5; if (d < 15 && Math.random() < dt * 5) this.sparks.add({ x: n.x + Math.random() - .5, y: .5 + Math.random() * .7, z: n.z + Math.random() - .5, vy: .6, life: 1.1, color: '#ffd27a', size: 2, bright: 1.6 }); if (d < near) { near = d; best = n; } }
    for (const o of this.things) if (o.shine) { const d = len(o.x - h.x, o.z - h.z); if (d < near) { near = d; best = o; } } if (this.busy || this.fighting) return;
    this.ring = (this.ring || 0) - dt; if (best && this.ring < 0) { this.ring = 2.6; this.sound('memory', { vol: .45 * (1 - near / 8), pitch: best.shine ? 1.3 : 1.7 }); } if (best?.shine && near < 6) this.hint('fireflies'); if (best && !best.shine && near < 4 && !this.shown.has('vein')) { this.shown.add('vein'); this.say(TALK.veinFirst); }
    if (this.hasStone && !this.ui.hinting && !this.shown.has('odoShop')) this.hint('stone'); // with the first piece, wherever it was, as soon as nobody is talking
    if (A.pot && Math.random() < dt * 6) this.sparks.add({ x: A.pot.x + (Math.random() - .5) * .5, y: .8, z: A.pot.z + (Math.random() - .5) * .5, vy: .9, vx: .12, life: 2, color: '#b8b4c8', size: 2, bright: .8 }); if (A.signs?.some(s => len(s.x - h.x, s.z - h.z) < 5)) this.hint('sign');
  }
  // on the Cartway the hero's own lantern keeps the Dim off. A lit lamp holds a place open for good
  follow(A, h, dt) {
    const c = U.uSafe.value, k = 1 - Math.exp(-dt * 6); if (len(c.x - h.x, c.y - h.z) > 12) c.set(h.x, h.z, A.follow, 4); c.set(c.x + (h.x - c.x) * k, c.y + (h.z - c.y) * k, A.follow + Math.sin(this.t * .9) * .25, 4); U.uSpot.value = this.spot ? 1 : 0; this.pools([...(this.spot ? [this.spot] : []), ...this.lampPools(dt), ...this.folk.filter(f => f.path).map(f => ({ x: f.x, z: f.z, r: 2.4 }))]); this.zone?.along?.(this, A);
  }
  mute() { settings.muted = !settings.muted; Sound.muted = settings.muted; saveSettings(); }
  // the journal (journal.js). Its strip has the ways on that are open just now
  pause() { if (!this.playing || this.paused || this.falling) return; this.paused = true; Input.clear(); const back = () => { this.paused = false; Input.clear(); this.ui.close(); };
    Journal.open(this, { resume: back, skip: this.area.name === 'road' && !this.busy && (() => { back(); this.arrive(); }), home: (this.area.wild || this.area.name === 'night') && !this.busy && !this.fightOn && (() => { back(); this.travel('town', { x: 22.5, z: 9.4 }); }) }); }
  // on the Old Road, before anything else: how to walk, in the words of what he plays on. It stays until he has walked
  howTo() { if (this.walked === true || !this.playing || this.busy || this.area.name !== 'road' || this.state.met) return; const h = this.hero, U1 = this.ui, t = HOW[Input.mode], w = this.walked ||= { x: h.x, z: h.z }; if (Math.hypot(h.x - w.x, h.z - w.z) > 1.5) { this.walked = true; if (U1.hintEl.textContent === t) U1.hintT = Math.min(U1.hintT, .8); } else if (!U1.hinting && !U1.line && !U1.tips.length) U1.tip(t, 600); else if (U1.hinting && U1.hintT > 500 && U1.hintEl.textContent !== t) U1.tip(t, 600); /* the keys were swapped for a controller */ }
  gates(dt) { if (this.gateMove) { const g = this.gateMove, y = g.slab.g.position.y; g.v += dt * 3; const n = y + Math.sign(g.to - y) * Math.min(Math.abs(g.to - y), dt * Math.min(2.4, g.v)); g.slab.g.position.y = n; if (n === g.to) { if (g.to < 0) g.slab.g.visible = false; this.gateMove = null; } } }
  // ---- one step of time
  step(dt) {
    Input.step(dt); if (this.ui.menu) this.ui.nav(Input.nav?.x || 0, Input.nav?.y || 0, Input.padUse); Journal.step(); /* a question has to be answered: the menu key doesn't close it */ if (Input.take('menu')) { if (this.cine && !this.paused) this.cine.skip(); else if (!this.paused) this.pause(); else if (!this.ui.panel.classList.contains('ask')) { this.paused = false; this.ui.close(); Input.clear(); } } if (this.paused) return;
    this.t += dt; for (const w of [...this.waits]) if ((w.t -= dt) <= 0) { this.waits.splice(this.waits.indexOf(w), 1); w.r(); } this.ui.hintStep(dt); this.howTo(); if (this.ui.step(dt)) { const r = this.onSaid; this.onSaid = null; r?.(); }
    this.fade += Math.sign(this.fadeTo - this.fade) * Math.min(Math.abs(this.fadeTo - this.fade), dt * 1.7); this.redness = Math.max(0, this.redness - dt * 2.2); if (this.freeze > 0) { this.freeze -= dt; return; }
    if (this.cine) { this.gates(dt); this.cine.step(dt); return; } // a big boss comes in, and everything else waits
    const A = this.area, h = this.hero; if (this.playing && this.state.met) this.state.time += dt; if (!this.playing) { h.s.play('idle'); h.end(dt); } else h.update(dt); for (const k of A.ticks) k(dt, this.t); this.zone?.step(this, A, dt); Dawn.step(this, A, dt); Home.step(this, A, dt); Roads.step(this, A, dt); Last.step(this, A, dt); Street.step(this, A); Quests.step(this, A, dt); Water.step(this, A, dt);
    if (!this.busy && this.playing) for (const e of A.exits || []) if (e.test(h)) { if (A.name === 'town' && !this.state.met) { h.z = 7.1; if ((this.dimT || 0) < this.t) { this.dimT = this.t + 9; this.ui.hint(HINTS.dim, 2.5); } } else if (A.name === 'town' && !this.state.bridge && !this.shown.has('odofalse') && !this.shown.has('odoCall')) { this.shown.add('odoCall'); h.z = 7.1; this.say(TALK.odoCall); } else this.travel(e.to, e.at); break; }
    if (A.wild) { this.ft = (this.ft || 0) - dt; if (this.ft < 0) { this.ft = .2; A.flow(h.x, h.z); } if (this.playing) this.glints(A, h, dt); }
    if (A.follow) this.follow(A, h, dt); if (A.bridge?.falling && A.bridge.up > 0) { const B = A.bridge; B.v = (B.v || 0) + dt * 1.1; B.up = Math.max(0, B.up - B.v * dt); B.set(B.up); } this.fly(dt); Light.float(this, dt); Beam.step(this, dt); Gear.step(this, dt);
    if (A.crack && !A.crack.gone) { const c = A.crackAt, d = len(c.x - h.x, c.z - h.z); this.fireflies(c.x, c.z, 9, 1.7); if (d < 5 && !this.busy && !this.fighting && !this.shown.has('crack') && A.near(c, 7)) { this.shown.add('crack'); this.say(TALK.crackSeen); } }
    for (const f of [...this.foes]) f.update(dt); for (const f of this.foes) if (f.dead && f !== this.boss) f.remove(); this.foes = this.foes.filter(f => !(f.dead && f !== this.boss)); for (const b of this.bolts) if (!b.dead) b.update(dt); else if (b.s.obj.parent) b.remove(); this.bolts = this.bolts.filter(b => !b.dead);
    const angry = this.foes.filter(f => f.awake && !f.gone && f.st !== 'wait' && len(f.x - h.x, f.z - h.z) < 10).length; this.fighting = angry > 0; Sound.danger(this.fightOn ? .4 : Math.min(1, angry * .4)); if (this.foes.some(f => f.st === 'wind' && len(f.x - h.x, f.z - h.z) < 2.4)) this.hint(this.shown.has('roll') ? 'bash' : 'roll'); if (this.foes.some(f => f.kind === 'moth' && f.st === 'wind')) this.hint('moth');
    const L = this.lantern; if (L) { L.t -= dt; L.l.power = 15 * Math.min(1, L.t * .8); L.mark.alpha = Math.min(1, L.t); L.o.position.y = .12 + Math.sin(this.t * 3) * .05 + (L.held ? 2.5 : 0); L.o.visible = L.t > 1.6 || Math.sin(L.t * 30) > -.3; if (Math.random() < dt * 9) this.sparks.add({ x: L.x + (Math.random() - .5) * 5, y: .1, z: L.z + (Math.random() - .5) * 5, vy: .7, life: 1.2, color: '#ffc25e', size: 1, bright: 1.2 }); if (L.t <= 0) this.snuff(); }
    if (this.boot > 0 && !this.fighting && !this.busy) { this.boot -= dt; if (this.boot <= 0) this.say(TALK.boot); }
    for (const d of this.drops.filter(d => d.stone)) { d.t += dt; const x = h.x - d.x, z = h.z - d.z, l = len(x, z) || 1; if (d.t < .55) { d.x += d.vx * dt; d.z += d.vz * dt; } else { const v = Math.min(l / dt, 4 + d.t * 9); d.x += x / l * v * dt; d.z += z / l * v * dt; } d.s.step(dt); d.s.at(d.x, d.z, .2 + Math.max(0, Math.sin(d.t * 5.7) * (d.t < .55 ? .8 : .2))); if (d.t > .55 && l < .5) { d.s.dispose(); this.drops.splice(this.drops.indexOf(d), 1); this.earn(1); this.zone?.earned?.(this); } }
    for (const d of this.drops.filter(d => !d.stone)) { d.t += dt; d.s.step(dt); d.s.at(d.x, d.z, .25 + Math.sin(d.t * 3) * .1); if (Math.random() < dt * 7) this.sparks.add({ x: d.x + (Math.random() - .5) * .4, y: .4, z: d.z + (Math.random() - .5) * .4, vy: 1, life: .7, color: d.big ? '#ffb0b8' : '#ff6a7a', size: 2, bright: 1.7 }); if (len(d.x - h.x, d.z - h.z) < .8 && (d.big || h.hp < h.max)) { if (d.big) { (d.of || this.state).heart = true; h.max += 2; h.heal(20); this.ui.hint(HINTS.heart); this.sound('secret'); this.save(); } else { h.heal(2); this.sound('heart'); } this.view.lights.delete(d.l); d.s.dispose(); this.drops.splice(this.drops.indexOf(d), 1); } }
    if (this.flame) this.float(this.flame, { x: h.x - .5, y: 1.6, z: h.z + .5 }, dt); this.wisps.forEach((w, i) => { const a = this.t * .9 + i * 3.14; this.float(w, { x: h.x + Math.cos(a) * .8, y: 1.5, z: h.z + Math.sin(a) * .8 }, dt, i * 2); });
    // the edge of the light
    if (this.zone?.light) this.zone.light(this, A, dt); else if (A.safe) { // two circles of light: the square's, and the mill's once it is lit
      const near = [A.safe, A.safe2].map(o => ({ o, x: h.x - o.x, z: h.z - o.z })).map(o => ({ ...o, d: len(o.x, o.z) })).sort((a, b) => (a.d - a.o.r) - (b.d - b.o.r))[0], S = near.o, { x, z, d } = near, m = S.r + 1.4; if (A.safeTo) A.safe.r += (A.safeTo - A.safe.r) * Math.min(1, dt * .8); if (A.safe2To) for (const a of ['x', 'z', 'r']) A.safe2[a] += (A.safe2To[a] - A.safe2[a]) * Math.min(1, dt * .75); U.uSafe.value.z = A.safe.r + Math.sin(this.t * .6) * .3; this.pools([{ ...A.safe2, r: A.safe2.r + Math.sin(this.t * .6 + 1) * .3 }, ...(A.lee ? [{ ...A.lee, r: A.safe.r - A.lee.less }] : [])]);
      if (d > m && !(z < 0 && Math.abs(h.x - 22.5) < 3)) { h.x -= x / d * (d - m); h.z -= z / d * (d - m); if (!this.busy && (this.dimT || 0) < this.t) { this.dimT = this.t + 9; this.ui.hint(HINTS.dim, 2.5); } } this.dark = Math.max(0, Math.min(1, (d - S.r + 3) / 4)); if (Math.random() < dt * 5) { const a = Math.random() * 6.28, r = Math.random() * S.r; this.sparks.add({ x: S.x + Math.cos(a) * r, y: .3 + Math.random(), z: S.z + Math.sin(a) * r, vx: Math.random() - .5, vz: Math.random() - .5, vy: .15, life: 3, color: '#d8e87a', size: 1, bright: 1.5 }); } } else { this.dark = this.litAt(h.x, h.z) ? 0 : .3; if (Math.random() < dt * 6) this.sparks.add({ x: h.x + (Math.random() - .5) * 14, y: 1 + Math.random(), z: h.z + (Math.random() - .5) * 14, vy: -.12, vx: .1, life: 3, color: '#8a86a8', size: 1, bright: .5 }); } Sound.dark(A.dim ? 0 : this.dark);
    this.gates(dt);
    for (const o of this.things) if (o.shine) this.fireflies(o.x, o.z); for (const p of this.folk) { p.s.play(p.path || p.stroll ? 'walk' : p.anim ? p.anim : this.speaker === p.who && this.ui.line && this.ui.shown < this.ui.full.length || p.s.name === 'talk' && p.s.frame /* the hand comes down first */ ? 'talk' : 'idle'); p.s.step(dt); } this.walkers(dt); Stroll.step(this, dt); Trades.step(this, dt);
    // what is close enough to use
    let near = null, best = 9; if (this.playing && !this.busy) for (const o of this.things) { const d = len(o.x - h.x, o.z - h.z); if (d < o.r && d < best && !(o.do === 'lamp' && this.fighting)) { near = o; best = d; } } this.near = near; this.ui.use(near); if (near && Input.take('use')) { this.near = null; this.ui.use(null); near.use(near); }
    Dim.step(this, dt); this.sparks.step(dt); const P = this.pan || (this.fightOn && this.boss && !this.boss.gone ? { x: h.x * .68 + this.boss.x * .32, z: h.z * .68 + this.boss.z * .32 } : this.playing ? h : { x: 24.5, z: 25.5 }), k = 1 - Math.exp(-dt * (this.pan ? 3 : 6)), F = this.view.focus; F.x += (P.x - F.x) * k; F.z += (P.z - F.z) * k; F.y = .6;
    this.ui.rest(h.rest.lantern > 0 && Light.canStep(this, h) ? { ...h.rest, lantern: 0 } : h.rest.lantern > 0 && Gear.canCall(this) ? { ...h.rest, lantern: h.rest.call / TUNE.gear.call.rest * TUNE.hero.lantern.rest } : h.rest, { bash: TUNE.hero.bash.rest, lantern: TUNE.hero.lantern.rest, flare: TUNE.hero.flare.rest });
  }
  draw(dt) { const p = this.view.post.uniforms; p.hurt.value = Math.max(this.redness * .5, this.hero.hp <= 2 && this.playing ? .22 + Math.sin(this.t * 5) * .08 : 0); p.fade.value = this.fade; p.dark.value += ((this.dark || 0) - p.dark.value) * Math.min(1, dt * 4); const A = this.area, cut = U.uCut.value; if (A.covers.length) { cut.y = 1; cut.x += ((A.hides(this.hero) ? 1 : 0) - cut.x) * Math.min(1, dt * 9); if (cut.x < .02) cut.x = 0; } else cut.set(1, 0); const C = this.cine; this.view.draw(dt, this.t, C ? C.lens(p) : this.hero); C?.draw(); const n = this.near; if (n) this.ui.place(this.ui.prompt, this.view.toPage(n.x, n.tall, n.z)); if (this.ui.countAt) this.ui.place(this.ui.countEl, this.view.toPage(this.ui.countAt.x, 4.6, this.ui.countAt.z)); this.ui.stick(); }
}
const G = new Game(); let last = 0, slow = 0, usual = .016, since = 0, hold = 20;
// The lantern's shadows are drawn less often while frames come late, and as often as before once they have been on time for a while (hold: seconds, longer each time that didn't last).
// Late is measured against the device's own usual frame, so a screen that is held at 30 frames a second isn't taken for a slow one
export const pace = (raw, view) => { usual = Math.min(usual * 1.0005, Math.max(raw, .008)); since += raw; slow += ((raw > .024 && raw > usual * 1.4 ? 1 : 0) - slow) * .02; const every = view.every || 1;
  if (slow > .7 && every < 4) { view.every = every + 1; slow = 0; if (since < hold * 2) hold = Math.min(600, hold * 2); since = 0; } else if (slow < .05 && every > 1 && since > hold) { view.every = every - 1; slow = .3; since = 0; } };
const loop = (now) => { if (!G.manual) { requestAnimationFrame(loop); const raw = (now - last) / 1000 || .016; last = now; const dt = Math.min(.05, raw); G.step(dt); G.draw(dt); pace(raw, G.view); } };
// the small creatures that are called into a fight are drawn while nothing else happens, not when they first turn up. The big ones are drawn with their place
(function warm(list) { const sh = list.shift(); if (sh) setTimeout(() => { sh.c; warm(list); }, 120); })([heart, stone, gloam, moth, smudge, smudge2, smudge3, boots1, boots2, boots3, shardBig, ...shardMid, ...shardSmall]);
requestAnimationFrame(loop); window.__dusk = { G, Sound, Input, TUNE, testing, NEW, UP, RIGHT, RESTS, pace, resume: () => { G.manual = false; requestAnimationFrame(loop); } };
if (dev) import('./dev.js').then(({ Dev }) => { window.__dusk.dev = new Dev(G); });
