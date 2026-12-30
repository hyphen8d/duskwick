// Everybody the hero can bring home, and how the saved game tells whether he has. The last places ask here who is there, and who is still missing.
const zone = (S, k) => S[k] || {}, got = (S, k, id) => zone(S, k).done > 0 || (zone(S, k).sparks || []).includes(id);
export const EVERYONE = [
  ['keeper', () => true], ['child', () => true], ['trainer', (S) => zone(S, 'moor').done > 0], ['smith', () => true], ['brother', (S) => S.done > 0], ['hattie', (S) => S.bridge], ['ada', (S) => S.done > 0 || S.sparks.includes('west')], ['joss', (S) => S.done > 0 || S.sparks.includes('east')],
  ['osric', (S) => S.wood.done > 0], ['posy', (S) => got(S, 'wood', 'shush')], ['bram', (S) => got(S, 'wood', 'copycat')], ['perrin', (S) => S.perrin > 1], ['sorrel', (S) => S.wood.sorrel],
  ['ilse', (S) => zone(S, 'mere').done > 0], ['dov', (S) => got(S, 'mere', 'latch')], ['bea', (S) => got(S, 'mere', 'puddle')], ['nell', (S) => zone(S, 'mere').nell],
  ['saffi', (S) => zone(S, 'moor').dyer], ['gil', (S) => zone(S, 'moor').done > 0], ['nan', (S) => got(S, 'moor', 'dead')], ['hamish', (S) => zone(S, 'moor').sheep],
  ['kit', (S) => got(S, 'works', 'shade')], ['edda', (S) => got(S, 'works', 'prism')], ['rafe', (S) => S.works.rafe],
];
export const home = (S) => EVERYONE.filter(([, f]) => f(S)).map(([who]) => who);
export const missing = (S) => EVERYONE.filter(([, f]) => !f(S)).map(([who]) => who);
