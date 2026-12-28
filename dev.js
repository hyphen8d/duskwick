// Dev mode, for testing: a menu that goes straight to any place, fight or story moment, and sets what the hero has.
//   ?dev         loads this file and shows a Dev button. The ` key opens the menu too
//   ?dev=<id>    also goes straight to that jump, such as ?dev=foreman. The ids are in JUMPS
// It plays on a save of its own (see save.js). Nothing else in the game knows about it.
import { Hero, TUNE } from './actors.js';
import { BRIDGE } from './cartway.js';
import { Input } from './input.js';
import { DEV, MENU, NAMES, PLACES, UPGRADES } from './words.js';
import { NEW } from './save.js';

// ---- how far the story is. Each adds to a new game, and to the one before it
const seen = ['odofalse', 'odoCall', 'odoShop', 'odoAdvice', 'cartwayIn', 'vein', 'stone', 'bridge', 'boot', 'sign', 'crack'], TOWN = { met: true }, CUT = { ...TOWN, bridge: true, hints: seen }, LAMPS = { ...CUT, lamps: ['hall', 'west', 'east'] };
const BOSS = { ...LAMPS, sparks: ['west', 'east'], gate: true }, FLAME = { ...BOSS, boss: true, bell: true, flare: true }, MILL = { ...CUT, done: 1, flare: true }, PERRIN = { ...MILL, perrin: 3, hints: [...seen, 'tam', 'perrin'] };
// the same for Candlewood: what is new in wood, hints on top of the ones above
const trees = ['path', 'stream', 'stage'], wood = (o, ...hints) => ({ ...PERRIN, hints: [...PERRIN.hints, 'far', ...hints], wood: { met: true, gate: true, ...o } }), HUSH = { lamps: trees, tunnels: ['hall', 'west', 'east'] };
const SPARKS = { ...HUSH, sparks: ['shush', 'copycat'], big: true }, SUNG = { lamps: trees, done: 1, truelight: true }, by = (id, x, z) => (G, A) => { const l = A.lamps.find(l => l.id === id); return { x: l.x + x, z: l.z + z }; };
// and for the Moor. Everybody from Candlewood is home
const hillLamps = ['near', 'far', 'stones'], moor = (o, ...hints) => ({ ...wood({ ...SUNG, found: ['oak'], sorrel: true, heart: true }, 'osricFirst', 'wrenDad', 'posyAsk', 'odoWoodAfter', 'tamBaker', 'hattieWood', 'truelight', ...hints), heart: true, stone: 20, moor: { met: true, found: ['gate'], ...o } }), STAIR = { lamps: hillLamps, tunnels: ['hall', 'west', 'east'] }, WAY = { ...STAIR, sparks: ['wrong', 'dead'], big: true }, OPEN = { lamps: hillLamps, done: 1, lightstep: true, dyer: true }, home = ['mathiasTells'];
// and for the Mere, which comes after two more powers. LAKE: its three lamps
const LAKE = ['jetty', 'boats', 'pier'], mere = (o, hints = [], more = {}) => { const S = wood({ ...SUNG, sorrel: true, island: true, heart: true, found: ['oak'] }, 'osricFirst', 'woodIn', 'bash', 'flare', 'truelight', ...hints); return { ...S, moor: { met: true, found: ['gate'], done: 1, lightstep: true, dyer: true }, mere: { met: true, ...o }, heart: true, ...more }; }, SUMPS = { lamps: LAKE, tunnels: ['hall', 'west', 'east'], beam: false };
const INN = { ...SUMPS, sparks: ['latch', 'puddle'], big: true };
// what a player has made by the time he gets to Candlewood
const ready = { sword: 1, shield: 1, lantern: 1 };
// everything before the last zone, with all that a player has by then, and how far he is in it
const FOUR = ['flare', 'truth', 'step', 'burn'], YARDS = ['gate', 'glass', 'stacks', 'cast', 'last'], last = (o) => ({ ...wood({ ...SUNG, heart: true, sorrel: true, found: ['oak'], finds: ['x'] }, 'osricFirst', 'wrenPaid'), heart: true, moor: { met: true, found: ['gate'], done: 1, lightstep: true, dyer: true, sheep: true }, mere: { met: true, done: 1, sparks: ['latch', 'puddle'], lamps: LAKE, beam: true, nell: true }, works: o });
const DEEP = { met: true, doors: FOUR, lamps: YARDS }, WING = { ...DEEP, tunnels: ['hall', 'west', 'east'] }, BOTH = { ...WING, sparks: ['shade', 'prism'], big: true, rafe: true }, best = { sword: 2, shield: 2, lantern: 2 };
// one of the townspeople's quests under way
const helping = (quests, o) => ({ ...PERRIN, quests, ...o });

const HOME2 = (quests, o) => ({ ...wood({ ...SUNG, found: ['oak'], sorrel: true, ...o }, 'osricFirst', 'sorrelPaid'), quests: { lunch: 3, wheel: 3, flour: 3, meadow: 3, ...quests }, trail: 3 });

// Where the menu can go. To add a place, add a line:
//   id: for the address. group: the heading. name: the button. area: which place to build
//   state: what differs from a new game. at(G, A): where to stand, { x, z }; without it, the area's own start. room: this room is empty
//   gear: what he wears if the menu hasn't set anything. then(G, A): anything else, once he stands there
export const JUMPS = [
  { id: 'new', group: DEV.story, name: DEV.opening, go: (G) => G.fresh() },
  { id: 'road', group: DEV.story, name: PLACES.road, area: 'road', then: (G, A) => { A.road.lit = true; } },
  { id: 'arrive', group: DEV.story, name: DEV.arrive, area: 'town' },
  { id: 'flame', group: DEV.story, name: DEV.flame, area: 'town', state: FLAME },
  { id: 'mill', group: DEV.story, name: DEV.mill, area: 'town', state: MILL },
  { id: 'end', group: DEV.story, name: DEV.end, area: 'town', state: PERRIN, then: (G) => G.credits(true) },
  { id: 'town', group: DEV.places, name: PLACES.town, area: 'town', state: { ...TOWN, hints: seen } },
  { id: 'cartway', group: DEV.places, name: PLACES.cartway, area: 'cartway', state: TOWN },
  { id: 'bridge', group: DEV.places, name: DEV.bridge, area: 'cartway', state: { ...TOWN, stone: BRIDGE, hints: ['cartwayIn', 'odoCall', 'stone', 'bridge'] }, at: (G, A) => ({ x: A.lamps[0].x, z: A.lamps[0].z + 1.6 }) },
  { id: 'cut', group: DEV.places, name: PLACES.cave, area: 'cave', state: CUT },
  { id: 'street', group: DEV.places, name: DEV.street, area: 'town', state: { ...MILL, stone: 30 }, at: () => ({ x: 40.6, z: 26.6 }) },
  { id: 'row', group: DEV.places, name: PLACES.mill, area: 'town', state: MILL, at: (G, A) => A.back || { x: 59.4, z: 21.8 } },
  { id: 'cellar', group: DEV.places, name: PLACES.cellar, area: 'cellar', state: { ...MILL, perrin: 1, hints: [...seen, 'tam'] } },
  { id: 'nip', group: DEV.fights, name: NAMES.west, area: 'cave', state: { ...LAMPS, lamps: ['hall', 'west'] }, at: (G) => G.wake('west') },
  { id: 'tally', group: DEV.fights, name: NAMES.east, area: 'cave', state: { ...LAMPS, sparks: ['west'] }, at: (G) => G.wake('east') },
  { id: 'foreman', group: DEV.fights, name: NAMES.boss, area: 'cave', state: BOSS, at: (G) => G.wake('boss') },
  { id: 'iron', group: PLACES.wood, name: DEV.iron, area: 'town', state: { ...wood({ gate: false }), heart: true }, gear: ready, at: () => ({ x: 67.4, z: 27 }) },
  { id: 'wood', group: PLACES.wood, name: DEV.woodIn, area: 'wood', state: { ...wood({}), heart: true }, gear: ready, then: (G) => { G.zone.arrive(); G.hint('flare'); } }, // a fair start for someone who hasn't played the first zone in this save
  { id: 'lamp1', group: PLACES.wood, name: DEV.lamp1, area: 'wood', state: wood({}), at: by('path', -1.5, 1.8) },
  { id: 'lamp2', group: PLACES.wood, name: DEV.lamp2, area: 'wood', state: wood({ lamps: ['path'] }), at: (G, A) => A.bank },
  { id: 'lamp3', group: PLACES.wood, name: DEV.lamp3, area: 'wood', state: wood({ lamps: ['path', 'stream'] }), at: () => ({ x: 16, z: 43 }) },
  { id: 'island', group: PLACES.wood, name: DEV.island, area: 'wood', state: wood({ lamps: ['path'] }), at: (G, A) => ({ x: A.shore.x - 1, z: A.shore.z }) },
  { id: 'hush', group: PLACES.wood, name: PLACES.hush, area: 'hush', state: wood({ lamps: trees }) },
  { id: 'shush', group: PLACES.wood, name: NAMES.shush, area: 'hush', state: wood({ ...HUSH, tunnels: ['hall', 'west'] }), at: (G) => G.wake('shush') },
  { id: 'copycat', group: PLACES.wood, name: NAMES.copycat, area: 'hush', state: wood({ ...HUSH, sparks: ['shush'] }), at: (G) => G.wake('copycat') },
  { id: 'choir', group: PLACES.wood, name: NAMES.choir, area: 'hush', state: wood(SPARKS), at: (G) => G.wake('choir') },
  { id: 'woodflame', group: PLACES.wood, name: DEV.flame, area: 'town', state: wood({ ...SPARKS, boss: true, flame: true, truelight: true }) },
  { id: 'bakery', group: PLACES.wood, name: DEV.bakery, area: 'town', state: wood(SUNG), at: (G, A) => ({ x: A.baker.x + 1.6, z: A.baker.z + 1.8 }) },
  { id: 'chapel', group: PLACES.wood, name: DEV.chapel, area: 'wood', state: wood(SUNG, 'osricFirst'), at: (G, A) => ({ x: A.chapel.x - 5, z: A.chapel.z + 4 }) },
  { id: 'oakdoor', group: PLACES.wood, name: DEV.oakDoor, area: 'wood', state: wood(SUNG, 'osricFirst'), at: (G, A) => ({ x: A.oakDoor.x - 2, z: A.oakDoor.z + 3 }) },
  { id: 'oak', group: PLACES.wood, name: PLACES.oak, area: 'oak', state: wood({ ...SUNG, found: ['oak'] }, 'osricFirst') },
  { id: 'woodend', group: PLACES.wood, name: DEV.end, area: 'town', state: wood({ ...SUNG, found: ['oak'], sorrel: true }, 'osricFirst') },
  { id: 'roads', group: PLACES.moor, name: DEV.moorQuest, area: 'town', state: moor({ met: false, found: [] }), gear: ready },
  { id: 'southgate', group: PLACES.moor, name: DEV.southGate, area: 'town', state: moor({ found: [] }), gear: ready, at: () => ({ x: 22.4, z: 31.4 }) },
  { id: 'moor', group: PLACES.moor, name: DEV.moorIn, area: 'moor', state: moor({}), gear: ready, then: (G) => G.zone.arrive() },
  { id: 'hill1', group: PLACES.moor, name: DEV.hill1, area: 'moor', state: moor({}, 'moorIn'), gear: ready, at: () => ({ x: 25, z: 40.6 }) },
  { id: 'hill2', group: PLACES.moor, name: DEV.hill2, area: 'moor', state: moor({ lamps: ['near'] }, 'moorIn'), gear: ready, at: (G, A) => A.bank },
  { id: 'hill3', group: PLACES.moor, name: DEV.hill3, area: 'moor', state: moor({ lamps: ['near', 'far'] }, 'moorIn'), gear: ready, at: () => ({ x: 49, z: 42.6 }) },
  { id: 'dyer', group: PLACES.moor, name: DEV.dyer, area: 'moor', state: moor({ lamps: ['near'] }, 'moorIn'), gear: ready, at: by('dyer', 2, 1) },
  { id: 'stair', group: PLACES.moor, name: PLACES.stair, area: 'stair', state: moor({ lamps: hillLamps }, 'moorIn'), gear: ready },
  { id: 'wrongway', group: PLACES.moor, name: NAMES.wrong, area: 'stair', state: moor({ ...STAIR, tunnels: ['hall', 'west'] }, 'moorIn', 'stairIn'), gear: ready, at: (G) => G.wake('wrong') },
  { id: 'deadend', group: PLACES.moor, name: NAMES.dead, area: 'stair', state: moor({ ...STAIR, sparks: ['wrong'] }, 'moorIn', 'stairIn'), gear: ready, at: (G) => G.wake('dead') },
  { id: 'waymaster', group: PLACES.moor, name: NAMES.way, area: 'stair', state: moor(WAY, 'moorIn', 'stairIn', 'logbook'), gear: ready, at: (G) => G.wake('way') },
  { id: 'moorflame', group: PLACES.moor, name: DEV.moorFlame, area: 'town', state: moor({ ...WAY, boss: true, flame: true, lightstep: true, dyer: true, finds: ['mile', 'post', 'hat'] }, 'moorIn', 'stairIn', 'logbook'), gear: ready },
  { id: 'road2', group: PLACES.moor, name: DEV.road, area: 'moor', state: moor(OPEN, 'moorIn', ...home), gear: ready, at: () => ({ x: 34, z: 30 }) },
  { id: 'market', group: PLACES.moor, name: PLACES.market, area: 'market', state: { ...moor(OPEN, 'moorIn', ...home), stone: 60 }, gear: ready },
  { id: 'fold', group: PLACES.moor, name: PLACES.fold, area: 'fold', state: moor(OPEN, 'moorIn', ...home), gear: ready },
  { id: 'ledges', group: PLACES.moor, name: DEV.ledges, area: 'cartway', state: moor(OPEN, 'moorIn', ...home), gear: ready, at: () => ({ x: 54, z: 39.4 }) },
  { id: 'mereroad', group: PLACES.mere, name: DEV.mereRoad, area: 'wood', state: mere({}), gear: ready, at: () => ({ x: 53, z: 71 }) },
  { id: 'mere', group: PLACES.mere, name: DEV.mereIn, area: 'mere', state: mere({}), gear: ready, then: (G) => G.zone.arrive() },
  { id: 'lake1', group: PLACES.mere, name: DEV.lake1, area: 'mere', state: mere({ lamps: ['jetty'] }, ['mereIn']), gear: ready, at: by('jetty', -3, 1) },
  { id: 'nell', group: PLACES.mere, name: DEV.nell, area: 'boathouse', state: mere({ lamps: ['jetty'] }, ['mereIn', 'stepsSeen']), gear: ready },
  { id: 'lake2', group: PLACES.mere, name: DEV.lake2, area: 'mere', state: mere({ lamps: ['jetty', 'boats'] }, ['mereIn']), gear: ready, at: by('boats', -1.2, 2) },
  { id: 'lake3', group: PLACES.mere, name: DEV.lake3, area: 'mere', state: mere({ lamps: LAKE }, ['mereIn', 'pier']), gear: ready, at: () => ({ x: 52, z: 17 }) },
  { id: 'sumps', group: PLACES.mere, name: PLACES.sumps, area: 'sumps', state: mere({ lamps: LAKE }, ['mereIn']), gear: ready, then: (G) => G.zone.arrive() },
  { id: 'latch', group: PLACES.mere, name: NAMES.latch, area: 'sumps', state: mere({ ...SUMPS, tunnels: ['hall', 'west'] }, ['mereIn', 'sumpsIn']), gear: ready, at: (G) => G.wake('latch') },
  { id: 'puddle', group: PLACES.mere, name: NAMES.puddle, area: 'sumps', state: mere({ ...SUMPS, sparks: ['latch'] }, ['mereIn', 'sumpsIn']), gear: ready, at: (G) => G.wake('puddle') },
  { id: 'innkeeper', group: PLACES.mere, name: NAMES.innkeeper, area: 'sumps', state: mere(INN, ['mereIn', 'sumpsIn']), gear: ready, at: (G) => G.wake('innkeeper') },
  { id: 'mereflame', group: PLACES.mere, name: DEV.mereFlame, area: 'town', state: mere({ ...INN, boss: true, flame: true, beam: true, book: true }, ['mereIn', 'sumpsIn']), gear: ready },
  { id: 'harbour', group: PLACES.mere, name: DEV.harbour, area: 'mere', state: mere({ lamps: LAKE, done: 1, beam: true, book: true, nell: true, seed: 7 }, ['mereIn', 'sumpsIn']), gear: ready, at: () => ({ x: 62, z: 29 }) },
  { id: 'lasthook', group: DEV.last, name: DEV.worksHook, area: 'town', state: last({}), gear: best, at: () => ({ x: 22.4, z: 31.6 }) },
  { id: 'works', group: DEV.last, name: DEV.worksIn, area: 'works', state: last({ met: true }), gear: best, then: (G) => G.zone.arrive() },
  { id: 'works2', group: DEV.last, name: DEV.works2, area: 'works', state: last({ met: true, doors: ['flare'], lamps: ['gate'] }), gear: best, at: () => ({ x: 56.6, z: 26 }) },
  { id: 'works3', group: DEV.last, name: DEV.works3, area: 'works', state: last({ met: true, doors: ['flare', 'truth'], lamps: ['gate', 'glass', 'stacks'] }), gear: best, at: by('stacks', -1.5, 2.4) },
  { id: 'works4', group: DEV.last, name: DEV.works4, area: 'works', state: last({ met: true, doors: ['flare', 'truth', 'step'], lamps: ['gate', 'glass', 'stacks', 'cast'] }), gear: best, at: by('cast', 2.4, .6) },
  { id: 'cooling', group: DEV.last, name: DEV.cooling, area: 'cooling', state: last({ met: true, doors: ['flare', 'truth'] }), gear: best },
  { id: 'under', group: DEV.last, name: DEV.under, area: 'under', state: last(DEEP), gear: best, then: (G) => G.zone.arrive() },
  { id: 'shade', group: DEV.last, name: DEV.shade, area: 'under', state: last(WING), gear: best, at: (G) => G.wake('shade') },
  { id: 'prism', group: DEV.last, name: DEV.prism, area: 'under', state: last({ ...WING, sparks: ['shade'] }), gear: best, at: (G) => G.wake('prism') },
  { id: 'wright', group: DEV.last, name: DEV.wright, area: 'under', state: last(BOTH), gear: best, at: (G) => G.wake('wright') },
  { id: 'lastflame', group: DEV.last, name: DEV.lastFlame, area: 'town', state: last({ ...BOTH, boss: true, flame: true }), gear: best, at: () => ({ x: 22.6, z: 32 }) },
  { id: 'night', group: DEV.last, name: DEV.night, area: 'night', state: last({ ...BOTH, boss: true, done: 1 }), gear: best },
  { id: 'after', group: DEV.last, name: DEV.after, area: 'town', state: last({ ...BOTH, boss: true, done: 1, kept: 'yes', night: true }), gear: best },
  { id: 'asks', group: DEV.quests, name: DEV.asks, area: 'town', state: PERRIN },
  { id: 'grumble', group: DEV.quests, name: DEV.grumble, area: 'cave', state: helping({ lunch: 1 }, { lamps: ['hall'] }), at: (G) => G.wake('hall') },
  { id: 'wheel', group: DEV.quests, name: DEV.wheel, area: 'cartway', state: helping({ wheel: 1 }), at: () => ({ x: 38, z: 53.6 }) },
  { id: 'prints1', group: DEV.quests, name: DEV.prints1, area: 'cellar', state: helping({ flour: 1 }) },
  { id: 'prints2', group: DEV.quests, name: DEV.prints2, area: 'town', state: helping({ flour: 1 }, { trail: 1 }), at: () => ({ x: 59.4, z: 21.8 }) },
  { id: 'goat', group: DEV.quests, name: DEV.goat, area: 'cartway', state: helping({ flour: 1 }, { trail: 2 }) },
  { id: 'meadow', group: DEV.quests, name: DEV.meadow, area: 'cartway', state: helping({ meadow: 1 }), at: () => ({ x: 23, z: 21.2 }) },
  { id: 'helped', group: DEV.quests, name: DEV.helped, area: 'town', state: helping({ lunch: 3, wheel: 3, flour: 3, meadow: 3 }, { trail: 3 }), at: () => ({ x: 50.5, z: 27.2 }) },
  { id: 'walls', group: DEV.tests, name: PLACES.walls, area: 'walls', state: PERRIN },
  { id: 'asks2', group: DEV.quests, name: DEV.asks2, area: 'town', state: HOME2({}), at: (G, A) => ({ x: A.baker.x + 3, z: A.baker.z + 1.2 }) },
  { id: 'dough', group: DEV.quests, name: DEV.dough, area: 'cellar', state: HOME2({ dough: 1 }) },
  { id: 'echo', group: DEV.quests, name: DEV.echo, area: 'hush', state: HOME2({ echo: 1 }) },
  { id: 'echo2', group: DEV.quests, name: DEV.echo2, area: 'hush', state: { ...HOME2({ echo: 1 }, { tunnels: ['hall'] }), hints: [...HOME2({}).hints, 'echoRuns'] }, at: (G, A) => ({ x: A.trioAt.x, z: A.trioAt.z }) },
  { id: 'play', group: DEV.quests, name: DEV.play, area: 'wood', state: HOME2({ play: 1 }), at: () => ({ x: 21, z: 38.6 }) },
  { id: 'bees', group: DEV.quests, name: DEV.bees, area: 'wood', state: HOME2({ bees: 1 }), at: (G, A) => ({ x: 66.6, z: 31.4 }) },
  { id: 'helped2', group: DEV.quests, name: DEV.helped2, area: 'town', state: HOME2({ dough: 3, echo: 3, play: 3, bees: 3 }), at: (G, A) => ({ x: A.baker.x + 3, z: A.baker.z + 1.2 }) },
];

// ---- what stays switched on from one jump to the next
const on = { safe: false, strong: false, fast: false }, SPEED = TUNE.hero.speed, STRONG = 12;
const hurt = Hero.prototype.hurt; Hero.prototype.hurt = function (...a) { return on.safe ? false : hurt.apply(this, a); };

export class Dev {
  constructor(G) {
    this.G = G; const strike = G.strike; G.strike = (h, reach, arc, dmg, kick) => strike.call(G, h, reach, arc, on.strong ? dmg * STRONG : dmg, kick);
    const b = this.tab = document.createElement('button'); b.type = 'button'; b.className = 'devbtn'; b.textContent = DEV.button; b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.onclick = () => { b.blur(); this.toggle(); }; G.ui.root.append(b);
    // how fast it draws on this device: frames in the last second, the slowest of them, and how often the lantern's shadows are redrawn
    const sp = document.createElement('p'); sp.className = 'devspeed'; G.ui.root.append(sp); let n = 0, worst = 0, last = performance.now(), since = last;
    const frame = (now) => { requestAnimationFrame(frame); n++; worst = Math.max(worst, now - last); last = now; if (now - since >= 1000) { sp.textContent = DEV.speed(Math.round(n * 1000 / (now - since)), Math.round(worst), G.view.every || 1); n = 0; worst = 0; since = now; } }; requestAnimationFrame(frame);
    addEventListener('keydown', (e) => { if (e.code === 'Backquote' && !e.repeat) { e.preventDefault(); this.toggle(); } });
    const id = new URLSearchParams(location.search).get('dev'), j = JUMPS.find(j => j.id === id); if (j) { this.jump(j); const u = new URL(location); u.searchParams.set('dev', ''); history.replaceState(null, '', u); } // from here on a reload, which an iPad may do by itself, goes on from the save instead of jumping again
  }
  get open() { return this.G.ui.panel.classList.contains('dev'); }
  toggle() { if (this.open) this.close(); else this.show(); }
  close() { const G = this.G; Input.clear(); G.ui.close(); if (G.playing) G.paused = false; else G.home(true); }
  // whatever is going on stops where it is: scenes wait on G.waits and G.onSaid, and those never come now
  halt() {
    const G = this.G; G.waits.length = 0; G.onSaid = G.saying = G.speaker = G.pan = G.spot = null; G.busy = G.freeze = G.redness = 0; G.falling = G.arriving = G.paused = G.sure = false; G.boot = 0; G.lost = {}; G.cleared.clear(); G.news = null; G.asked = undefined; G.near = null; G.view.base = undefined;
    G.ui.hush(); G.ui.clearTips(); G.ui.text(null); G.ui.count(null); G.ui.use(null); G.ui.film(null); G.ui.goal(null); G.ui.close(); Input.clear();
  }
  // gear, sunstones and the wickstone set in the menu go along. The rest of the story is as the jump says
  jump(j) {
    const G = this.G, { gear, sun, best } = G.state; this.halt(); G.seen = true; if (j.go) { j.go(G); return; }
    const S = { ...structuredClone(NEW), ...structuredClone(j.state || {}), gear: j.gear && !Object.values(gear).some(Boolean) ? { ...j.gear } : gear, best, seed: 1 + Math.floor(Math.random() * 1e6) }; S.stone = Math.max(this.stone || 0, S.stone); if ('sun' in NEW) S.sun = sun; for (const k in NEW) if (NEW[k] && typeof NEW[k] === 'object' && !Array.isArray(NEW[k]) && k !== 'gear') S[k] = { ...structuredClone(NEW[k]), ...S[k] }; if (j.area === 'hush') S.wood.seed = S.moor.seed = S.seed; if (j.area === 'sumps') S.mere.seed = S.seed; if (j.group === DEV.last) S.works.seed = S.seed;
    G.state = S; G.shown = new Set(S.hints); G.playing = true; G.fade = 1; G.fadeTo = 0; G.enter(j.area); const at = j.at?.(G, G.area); if (at) { if (at.room) G.cleared.add(at.room); G.enter(j.area, at); } G.foes = G.foes.filter(f => { const near = !f.id && !f.hung && Math.hypot(f.x - G.hero.x, f.z - G.hero.z) < 6.5; if (near) f.remove(); return !near; }); /* time to look round first */ G.ui.show(true); G.save(); j.then?.(G, G.area);
  }
  // ---- the menu
  show() {
    const G = this.G, ui = G.ui, S = G.state, el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; }, row = (name, ...kids) => el('section', '', el('h3', '', name), el('div', 'row', ...kids));
    const again = (f) => () => { f(); G.save(); this.show(); }, b = (t, f, cls = 'quiet') => ui.button(t, f, cls), flip = (t, v, f) => { const e = b(`${t}: ${v ? MENU.on : MENU.off}`, again(f), v ? '' : 'quiet'); e.setAttribute('aria-pressed', v); return e; }, step = (name, n, add) => el('span', 'count-of', b('−', again(() => add(-1))), el('b', '', `${name}: ${n}`), b('+', again(() => add(1))));
    if (G.playing) { G.paused = true; Input.clear(); } const top = this.open ? ui.panel.scrollTop : 0, groups = [...new Set(JUMPS.map(j => j.group))], most = TUNE.gear.cost.length, h = G.hero, clamp = (n, max) => Math.max(0, Math.min(max, n));
    const purse = (n) => { this.stone = S.stone = clamp(S.stone + n, 999); ui.stones(S.stone, G.hasStone); }, wear = (k, n) => { S.gear[k] = clamp(S.gear[k] + n, most); h.dress?.(); ui.geared?.(S.gear); };
    ui.open('dev', el('h2', '', DEV.title), el('p', '', DEV.line), b(MENU.done, () => this.close(), ''),
      ...groups.map(g => row(g, ...JUMPS.filter(j => j.group === g).map(j => { const e = b(j.name, () => this.jump(j)); e.dataset.id = j.id; return e; }))),
      row(DEV.help, flip(DEV.safe, on.safe, () => { on.safe = !on.safe; }), flip(DEV.strong, on.strong, () => { on.strong = !on.strong; }), flip(DEV.fast, on.fast, () => { on.fast = !on.fast; TUNE.hero.speed = SPEED * (on.fast ? 2.2 : 1); })),
      row(DEV.hearts, b(DEV.full, again(() => { h.hp = h.max; ui.hearts(h.hp, h.max); })), b(DEV.half, again(() => { h.hp = 1; ui.hearts(h.hp, h.max); })), flip(DEV.extra, S.heart, () => { S.heart = !S.heart; h.max += S.heart ? 2 : -2; h.hp = S.heart ? h.max : Math.min(h.hp, h.max); ui.hearts(h.hp, h.max); })),
      row(DEV.gear, ...Object.keys(NEW.gear).map(k => step(DEV[k] || MENU[k], S.gear[k], (n) => wear(k, n))), step(UPGRADES.stone, S.stone, (n) => purse(n * 10)), ...('sun' in NEW ? [step(DEV.suns, S.sun, (n) => { S.sun = clamp(S.sun + n, 9); ui.suns(); })] : [])),
      row(DEV.powers, flip(MENU.flare, S.flare, () => { S.flare = !S.flare; ui.learned(S.flare); }), flip(DEV.truelight, S.wood.truelight, () => { S.wood.truelight = !S.wood.truelight; }), flip(DEV.lightstep, S.moor.lightstep, () => { S.moor.lightstep = !S.moor.lightstep; }), flip(DEV.beam, S.mere.beam, () => { S.mere.beam = !S.mere.beam; }), flip(DEV.glass, S.wood.glass.length > 2, () => { const all = S.wood.glass.length > 2; S.wood.glass = all ? [] : ['berry', 'fern', 'honey']; if (all) S.wood.tint = ''; }), flip(DEV.loaf, S.wood.loaf, () => { S.wood.loaf = !S.wood.loaf; ui.hearts(h.hp, h.max); })));
    ui.panel.scrollTop = top;
  }
}
