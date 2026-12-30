// The first time, townspeople say their usual words. When he comes back they have something else to tell him, and more with every tower lantern that is lit (MORE in words.js).
import { LATER, MORE, TALK } from './words.js'; import { home } from './folk5.js';
const at = {}; // whose turn it is. Forgotten when the game is closed, so the newest comes first again
const lit = (S) => S.works.done ? 5 : S.mere.done ? 4 : S.moor.done ? 3 : S.wood.done ? 2 : S.done ? 1 : 0;
// has this happened? moor and the like: that tower is lit (done: the first one). night: Lantern Night was held. told: he knows he was born here. dad: he knows who Mathias is. Anything else is somebody who must be home
const is = (G, what) => { const S = G.state; return what === 'done' ? S.done > 0 : S[what]?.done !== undefined ? S[what].done > 0 : what === 'night' ? !!S.works.night : what === 'told' ? G.shown.has('mathiasTells') : what === 'dad' ? G.shown.has('dad') : home(S).includes(what); };
// words of TALK that have gone out of date are swapped for newer ones (LATER in words.js)
export function later(G, words) { const [k, [what, to]] = Object.entries(LATER).find(([k]) => TALK[k] === words) || ['', []]; return k && is(G, what) ? TALK[to] : words; }
// what he says about something he found. now: his words when the people it belonged to (needs) are home already
export const remark = (G, F) => ({ who: 'warden', t: F.needs?.every(n => is(G, n)) ? F.now : F.say });
// words: what they were about to say. Gives those back, or others in their place
export function fresh(G, who, words) {
  const M = MORE[who], key = M?.usual.find(k => TALK[k] === words); if (!key) return later(G, words); const S = G.state, first = 'usual' + key[0].toUpperCase() + key.slice(1); if (!G.shown.has(first)) { G.shown.add(first); return later(G, words); }
  const n = lit(S), list = M.more.filter(([from, , who]) => from <= n && (!who || is(G, who))).map(m => m[1]).reverse(); list.push(later(G, words)); at[who] = (at[who] ?? -1) + 1; return list[at[who] % list.length];
}
