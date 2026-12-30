// The journal: what the menu key opens. A map of the township that clears as the towers are lit, then people, quests and gear, and a strip to go on playing.
//   It only shows what he has been to, met or found, and never where something is that he has missed.
//   To add a place: a spot in SPOTS and a line in JOURNAL.places (words.js). Someone new: a line in LIVES and one in JOURNAL.people. A quest: a line in WHERE.
import { AMBER, STONE } from './art/things.js';
import { gear, GOLD, SUN } from './art/gear.js';
import { BAG, cloakPic, HAT_PIC, GLASS_PIC, POWER } from './art/journal.js';
import { TUNE } from './actors.js';
import { EVERYONE } from './folk5.js';
import { Quests } from './quests.js';
import { settings } from './save.js';
import { Input } from './input.js';
import { CLOAKS, FINDS, GLASS, HATS, HINTS, HUSH_MEMORIES, JOURNAL, MEMORIES, MENU, MERE_FINDS, MOOR_FINDS, NAMES, PLACES, STAIR_MEMORIES, STALL, SUMPS_MEMORIES, TIPS, UNDER_MEMORIES, UPGRADES, WOOD_FINDS, WORKS_FINDS } from './words.js';
const W = 736, H = 512; // the size of the map's picture (tools/map.mjs)
// where each name stands on the map. known: he has been there. all, has: what there is to find, and what he has
const SPOTS = [
  ['town', 384, 282, (S) => S.met], ['mill', 508, 254, (S) => S.done > 0],
  ['cartway', 272, 214, (S) => S.met, FINDS, (S) => S.finds], ['cave', 163, 192, (S) => S.seed && (S.bridge || S.lamps.length) || S.memories.length || S.done, MEMORIES, (S) => S.memories],
  ['wood', 624, 206, (S) => S.wood.gate, WOOD_FINDS, (S) => S.wood.finds], ['hush', 674, 112, (S) => (S.wood.seed || S.wood.done) && S.wood.lamps.length > 2, HUSH_MEMORIES, (S) => S.wood.memories],
  ['moor', 640, 300, (S) => S.moor.found.includes('gate'), MOOR_FINDS, (S) => S.moor.finds], ['stair', 652, 408, (S) => S.moor.seed && S.moor.tunnels.length || S.moor.done, STAIR_MEMORIES, (S) => S.moor.memories],
  ['market', 510, 428, (S, shown) => shown.has('marketTalk1')],
  ['mere', 196, 392, (S) => S.mere.lamps.length, MERE_FINDS, (S) => S.mere.finds], ['sumps', 92, 426, (S) => S.mere.lamps.length > 2, SUMPS_MEMORIES, (S) => S.mere.memories],
  ['works', 352, 452, (S) => S.works.seed || S.works.lamps.length || S.works.done, WORKS_FINDS, (S) => S.works.finds], ['under', 446, 492, (S) => S.works.doors.length > 3, UNDER_MEMORIES, (S) => S.works.memories],
];
// the tower lanterns, in the order they are lit: where they stand on the map, and whose flame each needs
const TOWERS = [[384, 264], [100, 216], [534, 138], [556, 352], [112, 338], [250, 478]], ZONES = ['', 'cartway', 'wood', 'moor', 'mere', 'works'], burns = (S, i) => (i < 2 ? S : S[ZONES[i]]).done > 0;
const INSIDE = { cellar: 'mill', oak: 'wood', fold: 'moor', boathouse: 'mere', cooling: 'works', night: 'town' }; // small places that have no name of their own on the map
// where people are to be found. Everyone else is round the square
const LIVES = { brother: 'mill', perrin: 'mill', saffi: 'mill', gil: 'mill', sorrel: 'wood', marlo: 'market', ilse: 'mere', dov: 'mere', bea: 'mere', nell: 'mere' }, ORDER = ['keeper', 'child', 'smith', 'hattie', 'ada', 'joss', 'brother', 'perrin', 'osric', 'posy', 'bram', 'sorrel', 'trainer', 'saffi', 'gil', 'nan', 'hamish', 'marlo', 'ilse', 'dov', 'bea', 'nell', 'kit', 'edda', 'rafe', 'aldous'];
// who asked for each quest, and where it takes him
const WHERE = { lunch: ['ada', 'cave'], wheel: ['perrin', 'cartway'], flour: ['saffi', 'moor'], meadow: ['hattie', 'cartway'], dough: ['dov', 'mere'], echo: ['posy', 'stair'], play: ['bram', 'wood'], bees: ['sorrel', 'wood'], fish: ['nell', 'mere'], lamps: ['kit', 'works'], plates: ['aldous', 'moor'] };
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null && k !== false)); return e; };
const draw = (p, cls = 'pix') => { const c = el('canvas', cls); c.width = p.w || p.width; c.height = p.h || p.height; const x = c.getContext('2d'); if (p.getContext) x.drawImage(p, 0, 0); else x.putImageData(new ImageData(new Uint8ClampedArray(p.c), p.w, p.h), 0, 0); c.setAttribute('aria-hidden', 'true'); return c; };
const rows = (r, pal) => { const c = el('canvas', 'pix'); c.width = r[0].length; c.height = r.length; const x = c.getContext('2d'); r.forEach((s, j) => [...s].forEach((k, i) => { if (pal[k]) { x.fillStyle = pal[k]; x.fillRect(i, j, 1, 1); } })); c.setAttribute('aria-hidden', 'true'); return c; };
const TABS = ['map', 'people', 'quests', 'gear'], HOWTO = 'tips';

export const Journal = {
  // what he knows of
  here(G) { const n = G.area.name, id = INSIDE[n] || n; return id === 'town' && G.state.done && G.hero.x > 44 && n === 'town' ? 'mill' : SPOTS.some(s => s[0] === id) ? id : null; },
  places(G) { const at = this.here(G); return SPOTS.filter(([id, , , known]) => id === at || known(G.state, G.shown)); },
  folk(G) { const S = G.state; if (!S.met) return []; const know = Object.fromEntries(EVERYONE), more = { marlo: () => G.shown.has('marketTalk1'), aldous: () => S.works.done > 0 }; return ORDER.filter(w => (more[w] || know[w])(S)); },
  asked: (S) => Quests.list(S).map(q => ({ ...q, who: WHERE[q.id][0], place: WHERE[q.id][1] })),
  lit: (S) => [1, 2, 3, 4, 5].filter(i => burns(S, i)).length,

  // go: { resume, home, skip }, the last two only when they are possible now
  open(G, go) {
    this.G = G; this.go = go; this.place = this.who = this.quest = this.read = null; const U1 = G.ui, S = G.state, strip = el('div', 'strip'), b = (t, f, cls) => { const e = U1.button(t, f, cls); strip.append(e); return e; };
    b(MENU.resume, go.resume, 'gold'); if (go.skip) b(MENU.skip, go.skip); const loud = () => `${MENU.sound}: ${settings.muted ? MENU.off : MENU.on}`, s = b(loud(), () => { G.mute(); s.textContent = loud(); }); this.how = b(JOURNAL.how, () => this.pick(HOWTO)); if (go.home) b(MENU.home, go.home);
    this.tabs = el('div', 'tabs'); for (const k of TABS) { const t = U1.button(JOURNAL.tabs[k], () => this.pick(k)); t.dataset.tab = k; this.tabs.append(t); }
    const purse = el('div', 'money'); if (G.hasStone) purse.append(rows(STONE, AMBER), el('b', '', S.stone)); if (S.sun || S.suns.length) purse.append(rows(SUN, GOLD), el('b', '', S.sun));
    this.book = el('div', 'book'); U1.open('pause journal', strip, el('div', 'top', this.tabs, purse), this.book); this.pick('map'); this.fits?.disconnect(); this.fits = new ResizeObserver(() => { if (this.book.isConnected) this.fit(); else this.fits.disconnect(); }); this.fits.observe(U1.panel);
  },
  get on() { return this.G?.ui.menu && this.book?.isConnected; },
  // the shoulder buttons of a controller turn the pages
  step() { if (!this.on) return; const d = (Input.take('bash') ? 1 : 0) - (Input.take('flare') ? 1 : 0); if (d) { const all = [...TABS, HOWTO], i = all.indexOf(this.tab); this.G.sound('ui'); this.pick(all[(i + d + all.length) % all.length]); (this.tabs.querySelector('.now') || this.how).focus({ preventScroll: true }); } },
  pick(tab, set = {}) {
    const keep = tab === this.tab && [...this.book.querySelectorAll('.page, .pg')].map(e => e.scrollTop), was = this.book.contains(document.activeElement) && document.activeElement.dataset.id; Object.assign(this, set); this.tab = tab; this.G.ui.panel.dataset.tab = tab; for (const b of [...this.tabs.children, this.how]) { const on = b === this.how ? tab === HOWTO : b.dataset.tab === tab; b.classList.toggle('now', on); b.setAttribute('aria-pressed', on); }
    this.book.replaceChildren(el('div', `page on-${tab}`, ...this[tab]())); this.fit(); if (keep) [...this.book.querySelectorAll('.page, .pg')].forEach((e, i) => { e.scrollTop = keep[i] || 0; }); // the button he pressed has been drawn again: stay on it
    if (was) (this.book.querySelector(`[data-id="${was}"]`) || this.book.querySelector('button') || this.how).focus({ preventScroll: true });
  },
  // side by side or one above the other, and a map as large as there is room for
  fit() {
    const P = this.G.ui.panel, b = this.book, w = b.clientWidth - 36, h = b.clientHeight - 28, tall = w < 660 || w < h * .95; P.classList.toggle('tall', tall); const m = b.querySelector('.map'); if (!m) return;
    const under = b.querySelector('.aim').offsetHeight + 12, mw = Math.round(Math.max(w < 560 || h < 330 ? 600 : 500, Math.min(W, tall ? w : w - 270, tall ? W : (h - under) * W / H))); m.style.width = mw + 'px'; m.classList.toggle('crisp', mw * devicePixelRatio / W % 1 < .02 || mw * devicePixelRatio / W > 1.5);
    const f = m.parentElement, at = m.querySelector('.tag.now'); f.parentElement.style.maxWidth = f.style.maxWidth = Math.min(mw, tall ? w : Math.max(w - 270, 300)) + 'px'; if (at && this.shownAt !== at) { const side = f.parentElement; this.shownAt = at; f.scrollLeft = at.offsetLeft - f.clientWidth / 2; side.scrollTop = at.offsetTop - side.clientHeight * .7; }
  },
  button(id, cls, f, ...kids) { const b = el('button', cls, ...kids); b.type = 'button'; b.dataset.id = id; b.onclick = () => { this.G.sound('ui'); f(); }; return b; },
  face(who, cls = 'face') { const f = this.G.ui.faces[who]; return f ? draw(f, `pix ${cls}`) : el('span'); },
  toWho(who) { this.pick('people', { who }); }, toQuest(quest) { this.pick('quests', { quest }); }, toPlace(place) { this.shownAt = null; this.pick('map', { place, read: null }); },

  map() {
    const G = this.G, S = G.state, at = this.here(G), all = this.places(G), P = all.find(p => p[0] === (this.place || at)) || all[0], n = this.lit(S), m = el('div', 'map'), img = el('img'), pos = (e, x, y) => { e.style.left = x / W * 100 + '%'; e.style.top = y / H * 100 + '%'; return e; };
    img.src = './assets/map/land.png'; img.alt = JOURNAL.mapAlt; m.append(img); if (!S.met || n < 5) m.append(el('i', `dim dim-${S.met ? n : 'all'}`)); if (S.met) TOWERS.forEach(([x, y], i) => { if (!i || burns(S, i)) { const t = pos(el('i', 'tower'), x, y); t.style.backgroundPositionX = i * 20 + '%'; m.append(t); } });
    for (const [id, x, y] of all) { const b = pos(this.button('at-' + id, id === P[0] ? 'tag now' : 'tag', () => this.toPlace(id), el('span', '', PLACES[id])), x, y); b.setAttribute('aria-pressed', id === P[0]); m.append(b); if (id === at) { const me = pos(this.face('warden', 'me'), x, y); me.setAttribute('role', 'img'); me.removeAttribute('aria-hidden'); me.setAttribute('aria-label', JOURNAL.here); m.append(me); } }
    const goal = G.ui.aim, aim = el('div', 'aim', el('strong', '', goal ? goal.name : JOURNAL.noGoal), goal && el('p', '', goal.t)), side = el('div', 'side-page pg');
    if (P) {
      const [id, , , , has, got] = P, mine = got?.(S) || [], folk = this.folk(G).filter(w => (LIVES[w] || 'town') === id), asks = this.asked(S).filter(q => !q.done && q.place === id); side.append(el('div', '', el('h2', '', PLACES[id]), el('p', '', JOURNAL.places[id])));
      if (has) { const l = el('div', 'list'); for (const k of [...Object.keys(has).filter(k => mine.includes(k)), ...Object.keys(has).filter(k => !mine.includes(k))]) if (mine.includes(k)) { const on = this.read === k, b = this.button('find-' + k, on ? 'find now' : 'find', () => this.pick('map', { read: on ? null : k }), el('strong', '', has[k].name), on && el('span', '', has[k].t), on && el('span', 'says', has[k].say)); b.setAttribute('aria-expanded', on); l.append(b); } else l.append(el('div', 'find no', MENU.unknown)); side.append(el('div', '', el('h3', '', JOURNAL.count(mine.length)), l)); }
      if (folk.length) side.append(el('div', '', el('h3', '', JOURNAL.folk), el('div', 'heads', ...folk.map(w => { const b = this.button('who-' + w, '', () => this.toWho(w), this.face(w)); b.setAttribute('aria-label', NAMES[w]); b.title = NAMES[w]; return b; }))));
      if (asks.length) side.append(el('div', '', el('h3', '', JOURNAL.asks), el('div', 'list', ...asks.map(q => this.button('ask-' + q.id, 'row', () => this.toQuest(q.id), this.face(q.who), el('span', '', q.name))))));
    } else side.append(el('p', '', JOURNAL.blank));
    return [el('div', 'map-side', el('div', 'frame', m), aim), side];
  },
  people() {
    const G = this.G, all = this.folk(G); if (!all.length) return [el('p', '', JOURNAL.nobody)]; const w = all.includes(this.who) ? this.who : all[0], [job, t] = JOURNAL.people[w === 'trainer' && G.shown.has('dad') ? 'dad' : w], at = LIVES[w] || 'town', q = this.asked(G.state).find(q => (q.who === w || (w === 'joss' && q.id === 'lunch')) && !q.done) || this.asked(G.state).find(q => q.who === w || (w === 'joss' && q.id === 'lunch'));
    return [el('div', 'pg', el('h2', '', JOURNAL.know), el('div', 'faces', ...all.map(k => { const b = this.button('who-' + k, k === w ? 'row now' : 'row', () => this.toWho(k), this.face(k), el('span', '', NAMES[k])); b.setAttribute('aria-pressed', k === w); return b; }))),
      el('div', 'pg about', el('div', 'head', this.face(w, 'face large'), el('div', '', el('h2', '', NAMES[w]), el('p', '', job))), el('p', 'big', t), el('div', '', el('h3', '', JOURNAL.where), this.places(G).some(p => p[0] === at) ? this.button('to-map', 'row ends', () => this.toPlace(at), el('span', '', PLACES[at]), el('small', '', JOURNAL.toMap)) : el('p', '', PLACES[at])),
        q && el('div', '', el('h3', '', JOURNAL.quest), this.button('to-quest', 'row ends', () => this.toQuest(q.id), el('span', '', q.name), el('small', '', JOURNAL.state[q.n]))))];
  },
  quests() {
    const G = this.G, S = G.state, all = this.asked(S), sel = all.find(q => q.id === this.quest), goal = G.ui.aim, name = goal ? goal.name : JOURNAL.noGoal, todo = all.filter(q => !q.done), over = all.filter(q => q.done), asker = (q) => (q.id === 'lunch' ? JOURNAL.pair : NAMES[q.who]);
    const row = (q) => { const b = this.button('q-' + q.id, q === sel ? 'row now' : 'row', () => this.toQuest(q.id), this.face(q.who), el('span', '', q.name, !q.done && el('small', '', asker(q))), !q.done && el('small', '', JOURNAL.state[q.n])); b.setAttribute('aria-pressed', q === sel); return b; };
    const main = this.button('q-main', sel ? 'row' : 'row now', () => this.toQuest(null), el('i', 'tower small'), el('span', '', name, el('small', '', JOURNAL.lit(this.lit(S))))); main.setAttribute('aria-pressed', !sel);
    return [el('div', 'pg', el('h2', '', JOURNAL.main), main, el('h2', '', JOURNAL.help), ...(todo.length ? todo.map(row) : [el('p', '', all.length ? JOURNAL.allDone : JOURNAL.noQuests)]), ...(over.length ? [el('h2', '', JOURNAL.over), el('div', 'over', ...over.map(row))] : [])),
      sel ? el('div', 'pg about', el('h2', '', sel.name), this.button('to-who', 'row', () => this.toWho(sel.who), this.face(sel.who), el('span', '', asker(sel), el('small', '', PLACES[LIVES[sel.who] || 'town'])), el('small', '', JOURNAL.whoIs)), el('p', 'big', sel.t))
        : el('div', 'pg about', el('h2', '', name), goal && el('p', 'big', goal.t), el('div', 'lamps', ...[1, 2, 3, 4, 5].map(i => { const on = burns(S, i), t = el('i', 'tower small'); t.style.backgroundPositionX = i * 20 + '%'; return el('div', on ? '' : 'no', t, el('span', '', on ? JOURNAL.burns(PLACES[ZONES[i]]) : JOURNAL.dark)); })))];
  },
  gear() {
    const S = this.G.state, cost = TUNE.gear.cost, tip = (e) => { e.dataset.nav = ''; e.tabIndex = -1; return e; }, item = (p, name, t) => tip(el('div', 'item', p, el('span', '', name, el('small', '', t))));
    const pieces = ['sword', 'shield', 'lantern'].map(k => { const n = S.gear[k], now = n ? UPGRADES[k][n - 1] : JOURNAL.first[k], up = UPGRADES[k][n], can = up && S.stone >= cost[n] && (!n || S.sun > 0); return tip(el('div', 'piece', el('div', '', draw(gear(k, n)), el('span', '', el('strong', '', now.name), now.t)), el('div', 'up', up && draw(gear(k, n + 1), 'pix half'), el('span', '', up ? JOURNAL.next(up.name) : MENU.full, up && el('small', '', JOURNAL.cost(cost[n], n > 0))), can && el('b', '', JOURNAL.can)))); });
    const powers = [['flare', S.flare], ['truelight', S.wood.truelight], ['lightstep', S.moor.lightstep], ['beam', S.mere.beam]].filter(p => p[1]).map(([k]) => tip(el('div', 'power', draw(POWER[k]), el('span', '', el('strong', '', JOURNAL.powers[k][0]), JOURNAL.powers[k][1]))));
    const bag = [this.G.hasStone && [rows(STONE, AMBER), UPGRADES.stone, JOURNAL.pieces(S.stone)], S.suns.length > 0 && [rows(SUN, GOLD), UPGRADES.suns, JOURNAL.carried(S.sun)], S.wood.loaf && [draw(BAG.loaf), ...JOURNAL.loaf], ...S.wood.glass.filter(k => GLASS[k]).map(k => [draw(GLASS_PIC[k]), GLASS[k].name, GLASS[k].t]), ...['boots', 'jar'].filter(k => S.moor.bought.includes(k)).map(k => [draw(BAG[k]), STALL[k].name, STALL[k].t]), S.cloak && [draw(cloakPic(S.cloak)), JOURNAL.cloak(CLOAKS[S.cloak]), JOURNAL.dyed], S.hat && HATS[S.hat] && [draw(HAT_PIC[S.hat]), HATS[S.hat], JOURNAL.worn]].filter(Boolean);
    return [el('div', 'pg', el('h2', '', JOURNAL.gear), ...pieces), el('div', 'pg', el('h2', '', JOURNAL.power), ...(powers.length ? [el('div', 'powers', ...powers)] : [el('p', '', JOURNAL.noPower)]), el('h2', '', JOURNAL.bag), bag.length ? el('div', 'bag-list', ...bag.map(i => item(...i))) : el('p', '', JOURNAL.noBag))];
  },
  tips() {
    const G = this.G, l = el('div', 'list'), li = (t) => { const e = el('p', 'tip', t); e.dataset.nav = ''; e.tabIndex = -1; l.append(e); }; for (const [i, n] of TIPS.entries()) if (i < 3 || G.shown.has(n)) li(HINTS[n]);
    return [el('div', 'pg', el('h2', '', JOURNAL.controls), G.ui.help(), el('p', 'padonly', JOURNAL.turn), el('p', '', JOURNAL.menu), el('p', '', MENU.resumes)), el('div', 'pg', el('h2', '', MENU.tips), l)];
  },
};
