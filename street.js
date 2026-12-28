// Mill Row's street lamps. They came back out of the Dim with the mill, but dry: each one burns wickstone, and each costs more than the last.
// With all of them lit he is a heart stronger. This is what wickstone is for once Odo has no more to make.
import { STREET, TALK } from './words.js';
export const COST = [10, 15, 20, 25]; // the first lamp he lights, the second, and so on. As many as places.js sets up in Mill Row
const len = Math.hypot;
export const Street = {
  all: (S) => S.street.length >= COST.length,
  // the dark ones can be lit. Called when the town is built with the mill back
  lay(G, A) { for (const l of A.street || []) if (!l.on) G.things.push({ x: l.x, z: l.z, r: 1.7, do: 'lamp', tall: 2.4, use: (o) => this.light(G, l, o) }); },
  // close to a dark one for the first time, he says what it wants
  step(G, A) { if (!A.street || !A.mill.on || G.busy || G.fighting || G.shown.has('streetSeen')) return; const h = G.hero; if (A.street.some(l => !l.on && len(l.x - h.x, l.z - h.z) < 4)) { G.shown.add('streetSeen'); G.say(TALK.streetSeen(COST[G.state.street.length])); } },
  async light(G, l, o) {
    const S = G.state, cost = COST[S.street.length], h = G.hero; if (S.stone < cost) return G.say(TALK.streetDry(cost));
    G.gone(o); G.busy++; h.look(l.x - h.x, l.z - h.z); h.go('free'); S.stone -= cost; S.street.push(l.id); G.save(true); G.ui.stones(S.stone, true, true); l.set(true); G.sound('lampLit');
    G.sparks.burst(l.x, 1.9, l.z, 34, ['#ffe7a8', '#ffc25e', '#fff6dc'], { speed: 3, up: 2.5, g: 2, life: 1.1 }); await G.wait(.7); await G.reveal({ x: l.x, z: l.z }, STREET.name, STREET.count(S.street.length, COST.length));
    if (this.all(S)) { h.max += 2; h.heal(20); G.sound('heart'); await G.say(TALK.streetAll); G.ui.hint(STREET.heart); } else if (S.street.length === 1) await G.say(TALK.streetFirst(COST[1]));
    G.busy--;
  },
};
