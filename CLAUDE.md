# Working on Duskwick

A single-player pixel art adventure for the browser. It has to play well on an iPad with touch, and on a computer with keyboard and mouse or a gamepad. Served by GitHub Pages. `docs/DEVELOPING.md` says what each module does.

## Ground rules
- **No build step.** Plain static HTML and ES modules. three.js is vendored in `lib/three/` and resolved through the import map in `index.html`.
- **Never write `?v=` numbers.** The deploy stamps them (`tools/stamp.cjs`).
- **Saved progress** goes only through `save.js`. Never rename a key or change what it holds: bump `SCHEMA` and add a `MIGRATE` step. Saves belong to the web address, so it must not change once the game is public.
- **Words** live only in `words.js`, in American spelling (keys and saves keep the names they have): two short sentences at most in a speech box, readable by an 11-year-old. Text that explains something ends with a period. Buttons are in Title Case.
- **No spoilers.** The story is a mystery. Answers stay out of the code, comments, commits, pull requests and README.
- **Original work only.** All art, music and text is made for this game. Don't name other games anywhere in the repository.
- Spooky and warm, never gory. Falling in a fight costs nothing that was found.

## Look
- The world is 3D, drawn at a low resolution with a fixed camera. 20 px is one world unit, for sprites and textures alike (`PPU` in `view.js`).
- Sprites, textures and sound are written as code. `node tools/sheet.mjs art/warden.js warden out.png 3` turns a sprite sheet into a picture.
- Creatures are only half hurt in the dark. Warm lantern light counts, the pale crystals don't.

## Checking your change
1. `python3 -m http.server`, then open http://localhost:8000/. `?test=1` never writes a save.
2. `node tools/smoke.cjs` (needs Playwright) plays the whole game headless. All of it takes a small computer ten minutes, so leave that to the checks on the pull request. While you work, run only the part that covers your change, such as `--part=wild` (half a minute to two minutes each, the names are in `PARTS`, `--part=a,b` plays several). `--shots <dir>` also saves pictures: look at them after any change to the look. A part that fails prints its seed, and `--seed=<n>` plays exactly that again.
3. `node tools/hidden.cjs` lists everything worth finding that scenery hides from the camera. Run it after you move or add anything.
4. `window.__dusk` in the console has the game (`G`), the input and the numbers to tune (`TUNE`).
