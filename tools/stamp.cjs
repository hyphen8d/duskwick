// Builds the site GitHub Pages serves, with every script stamped so browsers fetch fresh code.
//
//   node tools/stamp.cjs <outDir> <stamp> [sourceDir]     sourceDir: another copy, for the test address. Search engines are asked to skip that one
//
// Copies the repo into <outDir> (no .git, .github, tools, docs or node_modules), then in every .html
// and .js file (except the vendored three.js in lib/) adds ?v=<stamp> to each relative .js
// import, script src or picture src (a redrawn picture has to show up too). Every file gets the
// same stamp, so two copies of one module can never load. Source files never carry ?v= numbers: don't add them by hand (tools/smoke.cjs fails if you do).
const fs = require('fs'), path = require('path');
const [out, stamp, from] = process.argv.slice(2);
if (!out || !stamp) { console.error('usage: node tools/stamp.cjs <outDir> <stamp> [sourceDir]'); process.exit(1); }
const root = from ? path.resolve(from) : path.resolve(__dirname, '..'), dest = path.resolve(out);
const SKIP = new Set(['.git', '.github', '.next', 'tools', 'docs', 'node_modules', path.basename(dest)]);
// from './x.js'  |  import './x.js'  |  import('./x.js')  |  src="x.js"  |  src="x.svg"  (relative paths only, never http: or /)
const RE = /((?:\bfrom|\bimport)\s*\(?\s*|\b(?:src|href)\s*=\s*)(['"])((?![a-z]+:|\/)[^'"?#\s]+\.(?:js|css|svg|png|jpe?g|webp))\2/g;
let files = 0, refs = 0;
function walk(dir, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (dir === root && SKIP.has(e.name)) continue;
    const a = path.join(dir, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) { walk(a, b); continue; }
    if (/\.(html|js)$/.test(e.name) && !a.includes(`${path.sep}lib${path.sep}`)) {
      const src = fs.readFileSync(a, 'utf8');
      const txt = src.replace(RE, (m, pre, q, p) => { refs++; return `${pre}${q}${p}?v=${stamp}${q}`; });
      fs.writeFileSync(b, from ? txt.replace('<head>', '<head>\n<meta name="robots" content="noindex">') : txt); files++;
    } else fs.copyFileSync(a, b);
  }
}
walk(root, dest);
console.log(`stamped ${refs} script references in ${files} files with v=${stamp} -> ${dest}`);
