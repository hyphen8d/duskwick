// Rows of street lamps that came back out of the Dim dry: each one burns wickstone, and each costs more than the last. This is what wickstone is for once Odo has no more to make.
//   Mill Row (Street)     with all of them lit he is a heart stronger
//   the harbor (Quay)     with all of them lit, Ilse has something for him (shore.js)
// A place sets them up as A.street, a list of lamps with ids.
import { STREET, TALK } from './words.js';
export const COST = [10, 15, 20, 25], QUAY = [20, 25, 30, 35]; // the first lamp he lights, the second, and so on. As many as places.js and mere.js set up
const len = Math.hypot;
// here: is this its place? lit: the ids he has lit. open: can they be lit yet? seen, all: what he says at the first dark one, and at the end. name: for the counter. done: what lighting all of them brings at once
const row = ({ here, cost, lit, open, seen, all, name, done }) => ({
  all: (S) => lit(S).length >= cost.length,
  // the dark ones can be lit. Called when the place is built
  lay(G, A) { for (const l of here(A) ? A.street || [] : []) if (!l.on) G.things.push({ x: l.x, z: l.z, r: 1.7, do: 'lamp', tall: 2.4, use: (o) => this.light(G, l, o) }); },
  // close to a dark one for the first time, he says what it wants
  step(G, A) { if (!here(A) || !A.street || !open(A) || !G.playing || G.busy || G.fighting || G.shown.has(seen)) return; const h = G.hero; if (A.street.some(l => !l.on && len(l.x - h.x, l.z - h.z) < 4)) { G.shown.add(seen); G.say(TALK[seen](cost[lit(G.state).length])); } },
  async light(G, l, o) {
    const S = G.state, on = lit(S), price = cost[on.length], h = G.hero; if (G.fighting) return; if (S.stone < price) return G.say(TALK.streetDry(price));
    G.gone(o); G.busy++; h.look(l.x - h.x, l.z - h.z); h.go('free'); S.stone -= price; on.push(l.id); G.save(true); G.ui.stones(S.stone, true, true); l.set(true); G.sound('lampLit');
    G.sparks.burst(l.x, 1.9, l.z, 34, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 3, up: 2.5, g: 2, life: 1.1 }); await G.wait(.7); await G.reveal({ x: l.x, z: l.z }, STREET.name, STREET.count(on.length, cost.length, name));
    if (this.all(S)) { done?.(G); await G.say(TALK[all]); if (done) G.ui.hint(STREET.heart); } else if (on.length === 1) await G.say(TALK.streetFirst(cost[1]));
    G.busy--;
  },
});
export const Street = row({ here: (A) => !!A.mill, cost: COST, lit: (S) => S.street, open: (A) => A.mill.on, seen: 'streetSeen', all: 'streetAll', name: STREET.mill, done(G) { G.hero.max += 2; G.hero.heal(20); G.sound('heart'); } });
export const Quay = row({ here: (A) => !!A.quay, cost: QUAY, lit: (S) => S.mere.lights, open: () => true, seen: 'quaySeen', all: 'quayAll', name: STREET.quay });
