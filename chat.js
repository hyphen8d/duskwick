// The first time, townspeople say their usual words. When he comes back they have something else to tell him, and more with every tower lantern that is lit (MORE in words.js).
import { MORE, TALK } from './words.js'; import { home } from './folk5.js';
const at = {}; // whose turn it is. Forgotten when the game is closed, so the newest comes first again
const lit = (S) => S.works.done ? 5 : S.mere.done ? 4 : S.moor.done ? 3 : S.wood.done ? 2 : S.done ? 1 : 0;
// words: what they were about to say. Gives those back, or others in their place
export function fresh(G, who, words) {
  const M = MORE[who], key = M?.usual.find(k => TALK[k] === words); if (!key) return words; const S = G.state, first = 'usual' + key[0].toUpperCase() + key.slice(1); if (!G.shown.has(first)) { G.shown.add(first); return words; }
  const n = lit(S), here = new Set(home(S)), list = M.more.filter(([from, , who]) => from <= n && (!who || here.has(who))).map(m => m[1]).reverse(); list.push(words); at[who] = (at[who] ?? -1) + 1; return list[at[who] % list.length];
}
