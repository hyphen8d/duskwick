// Opens a finished site (tools/stamp.cjs) in a browser, as GitHub Pages would serve it, and starts the game at each address.
//   node tools/sitecheck.cjs <siteDir> [address ...]      address: '' for the real game, 'next/' for the test version. Both by default, if they are there
// Fails on a file that is missing, an error, or two copies of one module.
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node22/lib/node_modules/playwright'); }
const http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(process.argv[2]), BASE = '/duskwick/', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };
const at = process.argv.length > 3 ? process.argv.slice(3) : ['', ...(fs.existsSync(path.join(root, 'next')) ? ['next/'] : [])];
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let p = path.join(root, u.slice(BASE.length)); if (u.endsWith('/')) p = path.join(p, 'index.html'); if (!u.startsWith(BASE) || !p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); });
srv.listen(0, async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
  for (const a of at) for (const q of ['', '?dev']) {
    const c = await b.newContext(), p = await c.newPage(), wrong = [], seen = new Map(); p.on('pageerror', e => wrong.push(e.message)); p.on('console', m => { if (m.type() === 'error') wrong.push(m.text()); }); p.on('response', r => { const u = new URL(r.url()); if (r.status() >= 400 && !u.pathname.endsWith('favicon.ico')) wrong.push(`${r.status()} ${u.pathname}`); if (u.pathname.endsWith('.js')) { if (!u.search) wrong.push(`not stamped: ${u.pathname}`); if (seen.has(u.pathname) && seen.get(u.pathname) !== u.search) wrong.push(`twice: ${u.pathname}`); seen.set(u.pathname, u.search); } });
    try { await p.goto(`http://localhost:${srv.address().port}${BASE}${a}${q}`); await p.waitForFunction((dev) => window.__dusk?.G.area && (!dev || window.__dusk.dev), !!q, { timeout: 60000 }); await p.click('.panel button'); await p.waitForFunction(() => window.__dusk.G.playing, null, { timeout: 20000 }); } catch (e) { wrong.push(e.message.split('\n')[0]); }
    console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${BASE}${a}${q} ${wrong.slice(0, 5).join('; ')}`); bad += wrong.length; await c.close();
  }
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
});
