// The town's side of the last zone, as far as the map goes: the lane that leaves the road south of the square, and where people stand while Leona's lantern is failing.
export const ready = (S) => S.mere?.done > 0 || S.works.met;
// the lane turns west behind the bakery. fork: whether a point is on it, or within r of it
export const LANE = { x: 11.4, z: 37.9, out: 12 }, fork = (x, z, r = 0) => x < 23 && x > 4 && Math.abs(z - 37.9 - Math.sin(x * .5) * .35) < 1.15 + r;
// everybody close to the tower, in a ring with a gap on the camera's side
export function gather(S, A) {
  if (!ready(S) || S.works.met) return; const T = { x: 25.5, z: 26.5 }, all = A.people.filter(p => p.who !== 'keeper' && p.who !== 'goat'), n = all.length;
  all.sort((a, b) => Math.atan2(a.z - T.z, a.x - T.x) - Math.atan2(b.z - T.z, b.x - T.x)); let i = 0; for (let k = 0; k < 60 && i < n; k++) for (const r of [4.3, 5.6, 6.9]) { if (i >= n) break; const a = .95 * Math.PI + (k * 1.0) * Math.PI * 1.15 / Math.max(5, Math.ceil(n / 2)), x = T.x + Math.cos(a + (r > 5 ? .16 : 0)) * r, z = T.z + Math.sin(a + (r > 5 ? .16 : 0)) * r; if (A.solid(x, z) || [[.6, 0], [-.6, 0], [0, .6], [0, -.6]].some(([u, v]) => A.solid(x + u, z + v)) || A.round.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .55) || all.slice(0, i).some(p => Math.hypot(p.x - x, p.z - z) < 1.1) || k < 30 && A.hides({ x, z }, 9)) continue; Object.assign(all[i++], { x, z }); }
}
// the last evening. The party is all over town, in small groups with room to walk between them. at: the middle of it, paper: the paper lantern the hero can light there, folk: who stands where.
// Everybody in EVERYONE (folk5.js) needs a place here. Whoever is still missing leaves a chair in it.
export const PARTY = [
  { id: 'square', at: [22, 28.6], folk: { keeper: [23.4, 30.6], trainer: [20.2, 30.2], child: [24.6, 29] } },
  { id: 'feast', at: [19.8, 33.2], paper: [24.3, 33.2], folk: { osric: [17.8, 32], brother: [20.6, 31.9], nell: [21.9, 33.1] } },
  { id: 'cake', at: [19.4, 25.6], paper: [22.6, 25.3], folk: { ada: [17.9, 26.9], joss: [20.4, 26.8], sorrel: [19.2, 23.7] } },
  { id: 'quiet', at: [25.5, 20.7], paper: [22.5, 21.3], folk: { aldous: [24.5, 21.7], edda: [26.3, 21.8] } },
  { id: 'hooks', at: [32.4, 29.1], paper: [29.3, 29], folk: { smith: [31, 28.1], kit: [33.8, 28.1] } },
  { id: 'harbor', at: [39, 29.4], paper: [35.3, 28.9], folk: { ilse: [37, 28.7], bea: [39, 28.2], dov: [40.7, 28.1] } },
  { id: 'dance', at: [53.4, 28.8], paper: [51, 31.4], folk: { posy: [52.3, 26.6], bram: [51.7, 29.9], saffi: [53.8, 30.7], gil: [55.4, 28] } },
  { id: 'cart', at: [63.8, 24.6], paper: [61.4, 28], folk: { perrin: [62, 25.6], hamish: [64.4, 27.4] } },
  { id: 'fire', at: [19.2, 38.7], paper: [21.6, 39.7], folk: { nan: [17.4, 38.2], hattie: [19, 37.1], rafe: [20.8, 38] } },
];
// A.people: who is at the party. A.seats: the empty chairs. A.crowd: where they all stand when the last lantern is lit
export function party(S, A, here, lost) {
  const T = { x: 25.5, z: 26.5 }, K = A.lastLamp = { x: 22, z: 28.6 }, set = Object.assign({}, ...PARTY.map(p => p.folk)), at = (who) => ({ who, x: set[who][0], z: set[who][1] }); A.tables = ['feast', 'cake', 'hooks', 'harbor'].map(id => PARTY.find(p => p.id === id).at); A.round.push({ ...K, r: .75 }); for (const [x, z] of A.tables) for (const u of [-1.2, -.4, .4, 1.2]) A.round.push({ x: x + u, z, r: .5 });
  A.people = [...new Set([...here, 'trainer', 'aldous'])].map(at); A.seats = lost.filter(w => w !== 'trainer' && w !== 'aldous').map(w => ({ ...at(w), t: 0 })); for (const s of A.seats) A.round.push({ ...s, r: .3 }); if (here.includes('hamish')) A.people.push({ who: 'sheep', x: 66.2, z: 28.4 });
  const near = { keeper: 1, trainer: 1, child: 1 }, free = (x, z, apart) => !A.solid(x, z) && [[.5, 0], [-.5, 0], [0, .5], [0, -.5]].every(([u, v]) => !A.solid(x + u, z + v)) && !A.round.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .5) && !A.crowd.some(p => Math.hypot(p.x - x, p.z - z) < apart) && Math.hypot(x - T.x, z - T.z) > 3 && Math.hypot(x - K.x, z - K.z) > 2.9;
  A.crowd = [{ who: 'aldous', x: 24.9, z: 31.2 }]; const rest = A.people.map(p => p.who).filter(w => !near[w] && w !== 'aldous' && w !== 'sheep'); for (const seen of [true, false]) for (const apart of [1.4, 1.1]) for (let r = 3.2; r < 9; r += .7) for (let k = 0; k < 40 && rest.length; k++) { /* first where nothing hides them */ const a = k * 2.4 + r, x = K.x + Math.cos(a) * r * 1.1, z = K.z + Math.sin(a) * r * .9; if (free(x, z, apart) && !(seen && A.hides({ x, z }, 9))) A.crowd.push({ who: rest.shift(), x, z }); }
}
