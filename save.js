// The one door to saved progress: every localStorage read and write goes through here.
//   - Never rename a key or change what it holds. Bump SCHEMA and add a step to MIGRATE.
//   - Test links (?test=...) never write saves.
//   - Dev mode (?dev) and the test address (/next/) share the browser's storage with the real game, so each has keys of its own.
//   - Before a migration, and when a save can't be read, the old text is put aside in '<app>:backup'.
const Q = new URLSearchParams(location.search);
export const dev = Q.has('dev'), next = /\/next\//.test(location.pathname);
const APP = 'duskwick' + (next ? '-next' : '') + (dev ? '-dev' : ''), SCHEMA = 4, MIGRATE = {
  2: (o) => (o.boss ? { ...o, sparks: ['west', 'east'], gate: true } : o), // the two sparks and the big gate came in
  3: (o) => ({ ...o, regear: Object.values(o.gear || {}).some(n => n > 0) }), // Odo's upgrades can do more now. Whoever paid for one keeps it, and he says so once
  // four of the townspeople's quests moved to later zones. Whoever has done one keeps what it gave, and is thanked already. One that was only asked for, or half done, starts afresh over there
  4: (o) => {
    const q = o.quests; if (!q || typeof q !== 'object') return o; const kept = {}; for (const k of ['flour', 'dough', 'meadow']) kept[k] = q[k] > 1 ? 3 : 0; kept.echo = q.echo > 1 ? q.echo : 0; // Posy still thanks him herself
    const gone = ['callflour', 'calldough', 'callecho', 'callmeadow', 'echoRuns', 'goatHelp']; return { ...o, quests: { ...q, ...kept }, trail: kept.flour, stone: (o.stone || 0) + (q.meadow === 2 ? 6 : 0) /* Hattie's thanks */, hints: Array.isArray(o.hints) ? o.hints.filter(h => !gone.includes(h)) : [] };
  },
};
export const testing = Q.has('test') || !!window.duskMock; // the mockup (mock.html) never writes a save either
const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
const KEY = { game: `${APP}:game`, settings: `${APP}:settings` };
// lamps, sparks and memories: ids. gate: the big gate is open. seed: which tunnels the mine has now, 0 = none yet. bell: the Foreman's flame is carried (the name is from an older story). done: how often it was brought home. best: seconds. heart: the extra heart was found.
// stone: wickstone in the purse. gear: how often Odo improved each. carts, mined, finds: ids searched, broken and found on the Cartway. bridge: its lamp burns.
// wood: the same kind of things for Candlewood. met: Leona has told him of it. gate: its iron gate is open. lamps, finds, mined: as above. found: ids of its secrets. island: the plank is down
//   in the Hush: seed, tunnels (lamps), sparks, big (gate), boss, memories, basket seen. flame: the Choirmaster's is carried. done: how often it was brought home. truelight: his lantern has learned it. sorrel: she is found. loaf: he carries one. glass: the colours he has, tint: the one in use
// moor: the same kind of things for the Moor and the Echo Stair (moor.js, echo.js). lightstep: his lantern has learned it. dyer: found. bought: ids of what he has bought from the pedlar, told: how many hints. sheep: the shepherd has his back
// mere: the same kind of things for the Mere and the Sumps (mere.js, sumps.js). beam: his lantern has learned it. book: he has read the guest book. nell: found. burnt: ids of the tangles that are gone, in every area. lights: ids of the harbor's lamps he has lit (street.js)
// works: the same kind of things for the last zone. doors: ids of the ways that are open. rafe: he is home. kept: what was decided at the end ('yes', 'no' or not yet). night: the last evening has been seen. kiln: the furnace burns again
// suns: ids of the sunstones found, sun: how many he still carries. regear: Odo has news about upgrades from before
// place: where he is, so that Continue starts at the last lamp he lit there
// quests: how far he is with each of the townspeople's quests, trail and cloak go with them (quests.js; favours.js for Candlewood's people, with hat; errands.js for the last three zones, with plates: the areas where he has put one up)
// street: ids of the street lamps he has lit in Mill Row (street.js)
// lost: how often he fell in each fight since he last won it, by the fight's id. A fight gets easier with every loss
// flare: his lantern has learned it. perrin: 1 Tam asked for help, 2 he is home, 3 Tam said thank you
export const NEW = { schema: SCHEMA, met: false, lamps: [], sparks: [], gate: false, seed: 0, memories: [], hints: [], boss: false, bell: false, done: 0, best: 0, time: 0, heart: false, stone: 0, gear: { sword: 0, shield: 0, lantern: 0 }, carts: [], mined: [], finds: [], bridge: false, flare: false, perrin: 0, wood: { met: false, gate: false, lamps: [], finds: [], mined: [], found: [], island: false, heart: false, seed: 0, done: 0, tunnels: [], sparks: [], big: false, boss: false, flame: false, memories: [], basket: false, truelight: false, sorrel: false, loaf: false, glass: [], tint: '' } , suns: [], sun: 0, regear: false, quests: { lunch: 0, wheel: 0, flour: 0, meadow: 0, dough: 0, echo: 0, play: 0, bees: 0, fish: 0, lamps: 0, plates: 0, last: '' }, trail: 0, plates: [], cloak: '', hat: '', place: 'town', street: [], moor: { met: false, lamps: [], finds: [], mined: [], found: [], heart: false, seed: 0, done: 0, tunnels: [], sparks: [], big: false, boss: false, flame: false, memories: [], lightstep: false, dyer: false, bought: [], told: 0, sheep: false }, mere: { met: false, lamps: [], finds: [], mined: [], found: [], heart: false, seed: 0, done: 0, tunnels: [], sparks: [], big: false, boss: false, flame: false, memories: [], beam: false, book: false, nell: false, burnt: [], lights: [] }, works: { met: false, lamps: [], doors: [], finds: [], mined: [], found: [], heart: false, seed: 0, done: 0, tunnels: [], sparks: [], big: false, boss: false, flame: false, memories: [], rafe: false, kept: '', night: false, kiln: false }, lost: {} };
const read = (k) => { if (!ls || testing) return null; const t = ls.getItem(KEY[k]); if (t === null) return null; try { const o = JSON.parse(t); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch (e) { /* put aside below */ } aside(t, k); return null; };
const aside = (t, k = 'game') => { try { ls.setItem(k === 'game' ? `${APP}:backup` : `${APP}:${k}-backup`, t); /* broken settings never push out a game */ } catch (e) { /* full */ } };
const write = (k, o) => { if (!ls || testing) return testing; try { ls.setItem(KEY[k], JSON.stringify(o)); return true; } catch (e) { console.warn('save.js: could not save', e); return false; } }; // was it saved?
export function loadGame() {
  let o = read('game'); if (!o) return { ...structuredClone(NEW) };
  if ((o.schema || 0) < SCHEMA) { aside(JSON.stringify(o)); for (let n = (o.schema || 0) + 1; n <= SCHEMA; n++) o = MIGRATE[n]?.(o) || o; }
  const g = { ...structuredClone(NEW), ...o, schema: Math.max(SCHEMA, o.schema || 0) }; for (const k of ['lamps', 'sparks', 'memories', 'hints', 'carts', 'mined', 'finds', 'suns', 'street', 'plates']) if (!Array.isArray(g[k])) g[k] = []; g.gear = { ...NEW.gear, ...g.gear }; g.quests = { ...NEW.quests, ...g.quests }; g.lost = { ...g.lost }; if (g.done || g.boss) g.flare = true; g.wood = { ...structuredClone(NEW.wood), ...g.wood }; for (const k in NEW.wood) if (Array.isArray(NEW.wood[k]) && !Array.isArray(g.wood[k])) g.wood[k] = []; g.moor = { ...structuredClone(NEW.moor), ...g.moor }; for (const k in NEW.moor) if (Array.isArray(NEW.moor[k]) && !Array.isArray(g.moor[k])) g.moor[k] = []; g.mere = { ...structuredClone(NEW.mere), ...g.mere }; for (const k in NEW.mere) if (Array.isArray(NEW.mere[k]) && !Array.isArray(g.mere[k])) g.mere[k] = []; g.works = { ...structuredClone(NEW.works), ...g.works }; for (const k in NEW.works) if (Array.isArray(NEW.works[k]) && !Array.isArray(g.works[k])) g.works[k] = [];
  // a win is saved before the talk that gives the lantern its new power. A save that was closed in between gets the power here, as with the flare above
  if (g.wood.done || g.wood.boss) g.wood.truelight = true; if (g.moor.done || g.moor.boss) g.moor.lightstep = true; if (g.mere.done || g.mere.boss) g.mere.beam = g.mere.book = true; return g;
}
export const hasGame = () => !!read('game')?.met;
export const saveGame = (g) => write('game', g);
// another tab or window of the game has saved: f is called, so that this one doesn't write older progress over it
export const onOther = (f) => { if (ls && !testing) addEventListener('storage', (e) => { if (e.key === KEY.game) f(); }); };
export const settings = { muted: false, ...(read('settings') || {}) };
export const saveSettings = () => write('settings', settings);
