// The town's side of the last zone, as far as the map goes: the lane that leads south out of the square, and where people stand while Leona's lantern is failing.
export const ready = (S) => S.mere?.done > 0 || S.works.met;
export const LANE = { x: 22.6, z: 35, out: 39.8 };
// everybody close to the tower, in a ring with a gap on the camera's side
export function gather(S, A) {
  if (!ready(S) || S.works.met) return; const T = { x: 25.5, z: 26.5 }, all = A.people.filter(p => p.who !== 'keeper' && p.who !== 'goat'), n = all.length;
  all.sort((a, b) => Math.atan2(a.z - T.z, a.x - T.x) - Math.atan2(b.z - T.z, b.x - T.x)); let i = 0; for (let k = 0; k < 60 && i < n; k++) for (const r of [4.3, 5.6]) { if (i >= n) break; const a = .95 * Math.PI + (k * 1.0) * Math.PI * 1.15 / Math.max(5, Math.ceil(n / 2)), x = T.x + Math.cos(a + (r > 5 ? .16 : 0)) * r, z = T.z + Math.sin(a + (r > 5 ? .16 : 0)) * r; if (A.solid(x, z) || [[.6, 0], [-.6, 0], [0, .6], [0, -.6]].some(([u, v]) => A.solid(x + u, z + v)) || A.round.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .55) || all.slice(0, i).some(p => Math.hypot(p.x - x, p.z - z) < 1.1)) continue; Object.assign(all[i++], { x, z }); }
}
// the last evening: Leona, Wren and the trainer near the last lantern, two long tables, everybody else between them, and a chair for each one who is still missing
export function party(S, A, here, lost) {
  const T = { x: 25.5, z: 26.5 }, K = A.lastLamp = { x: 22, z: 28.6 }; A.tables = [[19.4, 25.6], [19.8, 33.2]]; A.round.push({ ...K, r: .75 }); for (const [x, z] of A.tables) for (const u of [-1.2, -.4, .4, 1.2]) A.round.push({ x: x + u, z, r: .5 });
  const set = { keeper: [23.4, 30.6], trainer: [20.2, 30.2], child: [24.6, 29], aldous: [24.8, 33.4] }, free = (x, z, r, list) => !A.solid(x, z) && [[.7, 0], [-.7, 0], [0, .7], [0, -.7]].every(([u, v]) => !A.solid(x + u, z + v)) && !A.round.some(c => Math.hypot(c.x - x, c.z - z) < c.r + r) && !list.some(p => Math.hypot(p.x - x, p.z - z) < 1.35) && Math.hypot(x - 21, z - 30.4) > 1.2 && !(x > 25.6 && z > 29.6) && !(x > 21 && x < 23.6 && z > 29 && z < 32.6);
  A.seats = []; for (let i = 0; i < lost.length; i++) { const [x, z] = A.tables[i % 2], k = Math.floor(i / 2); A.seats.push({ who: lost[i], x: x - 1.1 + (k % 3) * 1.1, z: z + (k > 2 ? -1 : 1) * .95, t: 0 }); } for (const s of A.seats) A.round.push({ ...s, r: .3 });
  A.people = Object.keys(set).filter(w => w === 'trainer' || w === 'aldous' || here.includes(w)).map(who => ({ who, x: set[who][0], z: set[who][1] })); const rest = here.filter(w => !set[w]), D = { x: 22.6, z: 28.4 }; for (const r of [4.6, 6.2, 7.6, 3.4]) for (let k = 0; k < 26 && rest.length; k++) { const a = k * 2.4 + r, x = D.x + Math.cos(a) * r * 1.1, z = D.z + Math.sin(a) * r * .85; if (free(x, z, .55, A.people)) A.people.push({ who: rest.shift(), x, z }); }
}
