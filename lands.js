// Stretches of an open place that differ from each other: each has a line along its road, and its own colors and plants (moorland.js, grove.js).
//   stretches(LANDS, { reach, near, keep })   reach: how far a stretch goes to each side. near: how much of the plain place shows everywhere. keep(x, z): 0 where no stretch may show, such as a bank
import { drift, hash } from './tex.js';
export const away = (l, x, z) => { let d = 99; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], u = l[i][0] - a, v = l[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - u * t, z - b - v * t)); } return d; };
export function stretches(LANDS, { reach = 5.4, near = .16, keep = () => 1 } = {}) {
  const all = Object.entries(LANDS);
  // how much of each stretch there is at a spot. They run into each other along uneven borders
  const shares = (x, z) => { const X = x + (drift(x * .3, z * .3, 41) - .5) * 5, Z = z + (drift(x * .3, z * .3, 42) - .5) * 5, k = keep(x, z); return all.map(([id, l]) => [id, k / (1 + (away(l.line, X, Z) / reach) ** 6)]); };
  return {
    // a color that changes from one stretch to the next. plain(x, z): what it is where there is none
    blend: (key, plain) => (x, z) => { let n = near + 1 - keep(x, z); const c = plain(x, z).map(v => v * n); for (const [id, k] of shares(x, z)) { n += k; LANDS[id][key].forEach((v, i) => { c[i] += v * k; }); } return c.map(v => v / n); },
    // the stretch a plant belongs to. null: none
    landAt: (x, z) => { const [id, k] = shares(x, z).sort((a, b) => b[1] - a[1])[0]; return k > .35 + (hash(x * 7, z * 7, 9) - .5) * .4 ? id : null; },
  };
}
