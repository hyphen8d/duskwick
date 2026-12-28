// Does a copy of the game keep its saves apart? The real game, the test address and dev mode share one browser storage.
//   node tools/savecheck.mjs [dir]      dir: the copy to look at, normally this one
// Runs that copy's save.js at each address and looks at the keys it writes. The deploy refuses a test version that fails.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const code = readFileSync(join(resolve(process.argv[2] || '.'), 'save.js'), 'utf8'), WANT = { '/duskwick/': 'duskwick', '/duskwick/?dev': 'duskwick-dev', '/duskwick/next/': 'duskwick-next', '/duskwick/next/?dev': 'duskwick-next-dev' };
let bad = 0; for (const [at, app] of Object.entries(WANT)) {
  // an old, broken save under every name: whatever is read, written or put aside must stay under its own
  const url = new URL(at, 'https://example.com'), used = new Set(), localStorage = { getItem: (k) => { used.add(k); return /:game$/.test(k) ? '{broken' : null; }, setItem: (k) => used.add(k), removeItem: (k) => used.add(k) }; Object.assign(globalThis, { location: url, window: { localStorage, location: url }, localStorage });
  const S = await import(`data:text/javascript,${encodeURIComponent(`${code}\n// ${at}`)}`); S.saveGame(S.loadGame()); S.saveSettings(); const good = ['game', 'settings', 'backup'].every(k => used.has(`${app}:${k}`)) && [...used].every(k => k.startsWith(app + ':')); console.log(`${good ? 'ok  ' : 'FAIL'} ${at} uses ${[...used].join(', ')}`); if (!good) bad++;
}
process.exit(bad ? 1 : 0);
