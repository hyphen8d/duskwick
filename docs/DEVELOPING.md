# How it is built

| File | What it does |
| --- | --- |
| `main.js` | The game loop, moving between places, things to use, story scenes, saving |
| `actors.js` | The Warden, the creatures and the boss. `TUNE` at the top holds every fight number |
| `places.js` | The Old Road, the town and Penny Cut: layout, props, what is hidden where |
| `area.js`, `geo.js` | Walking and walls, path-finding, rock grown from a grid, trees, lamps, merged meshes |
| `view.js` | Camera, lights, shaders, sprites, sparks, marks on the ground |
| `tex.js`, `art/` | Textures and sprites, drawn by code (`art/kit.js` is the toolkit, `art/things.js` what lies on the ground) |
| `audio.js` | All sounds and music, made by code |
| `input.js`, `ui.js`, `style.css` | Controls, hearts, speech, menus |
| `words.js`, `save.js` | All text, and saved progress |

- Which creatures wait in each room is picked anew on every trip (`fill` in `main.js`). The rooms themselves are fixed for now.
- The lantern's shadows are redrawn less often when a device is slow (`view.every`).
- The pull request check plays the story, the boss and the touch screen on three machines.

## Publishing
Merging to `main` publishes through GitHub Actions. This needs Settings > Pages > Source: "GitHub Actions".
