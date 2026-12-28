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

// Where the menu can go. To add a place, add a line:
//   id: for the address. group: the heading. name: the button. area: which place to build
//   state: what differs from a new game. at(G, A): where to stand, { x, z }; without it, the area's own start. room: this room is empty
//   then(G, A): anything else, once he stands there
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
  { id: 'row', group: DEV.places, name: PLACES.mill, area: 'town', state: MILL, at: (G, A) => A.back || { x: 59.4, z: 21.8 } },
  { id: 'cellar', group: DEV.places, name: PLACES.cellar, area: 'cellar', state: { ...MILL, perrin: 1, hints: [...seen, 'tam'] } },
  { id: 'nip', group: DEV.fights, name: NAMES.west, area: 'cave', state: { ...LAMPS, lamps: ['hall', 'west'] }, at: (G) => G.wake('west') },
  { id: 'tally', group: DEV.fights, name: NAMES.east, area: 'cave', state: { ...LAMPS, sparks: ['west'] }, at: (G) => G.wake('east') },
  { id: 'foreman', group: DEV.fights, name: NAMES.boss, area: 'cave', state: BOSS, at: (G) => G.wake('boss') },
];

// ---- what stays switched on from one jump to the next
const on = { safe: false, strong: false, fast: false }, SPEED = TUNE.hero.speed, STRONG = 12;
const hurt = Hero.prototype.hurt; Hero.prototype.hurt = function (...a) { return on.safe ? false : hurt.apply(this, a); };

export class Dev {
  constructor(G) {
    this.G = G; const strike = G.strike; G.strike = (h, reach, arc, dmg, kick) => strike.call(G, h, reach, arc, on.strong ? dmg * STRONG : dmg, kick);
    const b = this.tab = document.createElement('button'); b.type = 'button'; b.className = 'devbtn'; b.textContent = DEV.button; b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.onclick = () => { b.blur(); this.toggle(); }; G.ui.root.append(b);
    addEventListener('keydown', (e) => { if (e.code === 'Backquote' && !e.repeat) { e.preventDefault(); this.toggle(); } });
    const id = new URLSearchParams(location.search).get('dev'), j = JUMPS.find(j => j.id === id); if (j) this.jump(j);
  }
  get open() { return this.G.ui.panel.classList.contains('dev'); }
  toggle() { if (this.open) this.close(); else this.show(); }
  close() { const G = this.G; Input.clear(); G.ui.close(); if (G.playing) G.paused = false; else G.home(true); }
  // whatever is going on stops where it is: scenes wait on G.waits and G.onSaid, and those never come now
  halt() {
    const G = this.G; G.waits.length = 0; G.onSaid = G.saying = G.speaker = G.pan = null; G.busy = G.freeze = G.redness = 0; G.falling = G.arriving = G.paused = G.sure = false; G.boot = 0; G.lost = {}; G.cleared.clear(); G.news = null; G.asked = undefined; G.near = null; G.view.base = undefined;
    G.ui.hush(); G.ui.clearTips(); G.ui.text(null); G.ui.count(null); G.ui.use(null); G.ui.film(null); G.ui.goal(null); G.ui.close(); Input.clear();
  }
  // gear, sunstones and the wickstone set in the menu go along. The rest of the story is as the jump says
  jump(j) {
    const G = this.G, { gear, sun, best } = G.state; this.halt(); G.seen = true; if (j.go) { j.go(G); return; }
    const S = { ...structuredClone(NEW), ...structuredClone(j.state || {}), gear, best, seed: 1 + Math.floor(Math.random() * 1e6) }; S.stone = Math.max(this.stone || 0, S.stone); if ('sun' in NEW) S.sun = sun; for (const k in NEW) if (NEW[k] && typeof NEW[k] === 'object' && !Array.isArray(NEW[k]) && k !== 'gear') S[k] = { ...structuredClone(NEW[k]), ...S[k] };
    G.state = S; G.shown = new Set(S.hints); G.playing = true; G.fade = 1; G.fadeTo = 0; G.enter(j.area); const at = j.at?.(G, G.area); if (at) { if (at.room) G.cleared.add(at.room); G.enter(j.area, at); } G.ui.show(true); G.save(); j.then?.(G, G.area);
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
      row(DEV.gear, ...Object.keys(NEW.gear).map(k => step(DEV[k] || MENU[k], S.gear[k], (n) => wear(k, n))), step(UPGRADES.stone, S.stone, (n) => purse(n * 10)), ...('sun' in NEW ? [step(DEV.suns, S.sun, (n) => { S.sun = clamp(S.sun + n, 9); })] : [])),
      row(DEV.powers, flip(MENU.flare, S.flare, () => { S.flare = !S.flare; ui.learned(S.flare); })));
    ui.panel.scrollTop = top;
  }
}
