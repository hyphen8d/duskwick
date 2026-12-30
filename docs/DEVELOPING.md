# How it is built

| File | What it does |
| --- | --- |
| `main.js` | The game loop, moving between places, the town and its people, fights, the opening and the ending, saving |
| `first.js` | The first zone: what happens on the Old Road, on the Cartway, in the Flour Cellar and in Penny Cut. Their maps are in the files below |
| `actors.js` | The Warden, the creatures, the Foreman and his two apprentices. `TUNE` at the top holds every fight number |
| `places.js` | The Old Road and the town, with the mill's quarter that comes back later |
| `buildings.js` | Houses with their own shape, windows, doors, signs and colours, cloth in the wind, benches and flowers. `Village` holds the parts |
| `gear.js` | What Odo's work on the sword, the shield and the lantern does in play, and the scene at his forge. The round buttons and the list of controls show these pictures too. The third steps add no strength, only something new to do (`steps`). Numbers are in `TUNE.gear` (`actors.js`), pictures in `art/gear.js`, the hero's look in `art/warden.js` |
| `props.js` | The bigger props that are drawn with care: carts, logs, beds, statues, racks, cracked walls. `prop(b, 'handcart', x, z, { ry, s })` puts one into the meshes of a place, so it costs no draw call. To add one, write it under `DRAW` round 0,0 |
| `sunstones.js` | The stones the best upgrades need, one call to place each. When a zone adds some, give them new ids and raise `SUNS`, and say in `near` from when on they can be reached |
| `cartway.js` | The Cartway, the wild road between the town and the mine: bridge, carts, camp, things to find |
| `cellar.js` | The Flour Cellar under the mill |
| `mine.js` | Penny Cut: `plan(seed)` draws up the tunnels, `cave(state)` builds them |
| `nooks.js`, `looks.js` | What makes the rooms of a mine differ: `Dress` deals a look to each room and cuts a nook into its back wall for the big piece, `LOOKS` holds the looks of all five mines. To add one, write it under `rooms` of its mine: the ground, the crystals' color, `build` for the nook, `bits` for what lies about |
| `candle.js`, `wood.js`, `foes2.js` | Candlewood: what happens there and the town's side of it, its map, its creatures |
| `singing.js`, `hush.js`, `rivals2.js` | The Hush, the mine under Candlewood: what happens there, its map, its two apprentices and its Dimkeeper |
| `home.js`, `oak.js` | The way home from the Hush, hidden spots that the planted lantern shows, lantern glass, bread, and the Hollow Oak |
| `lightstep.js` | The jump to the planted lantern, and the gaps its copy floats across. `gap(A, a, b)` puts a pair of landing stones into any place |
| `shore.js`, `mere.js`, `boathouse.js` | The Mere: what happens there, the town's side of it, the ferry, the lake that sinks lamp by lamp, and the cave under the boathouse |
| `deep.js`, `sumps.js`, `foes4.js`, `rivals4.js` | The Sumps, the mine under the lake: what happens there, its map, its creatures, its two apprentices and its Dimkeeper |
| `tide.js` | Water that rises and falls, for any place: `new Pool(A, {...})`, `wheel(A, pool, x, z)` and `Tide.step` in the zone's `step` |
| `beam.js` | The burning line a jump leaves behind. `Beam.tangle(G, A, {...})` puts black roots across a path |
| `works.js`, `wright.js`, `foes5.js` | The Old Works and the Cooling Tunnels: their maps, what happens there, their creatures. `A.doors` holds the four doors |
| `under.js`, `rivals5.js`, `together.js` | The Underwick: its map (`A.lamps` burn out), its three fights, and a scene in the last one |
| `night.js`, `lane.js`, `folk5.js` | The town's side of the last zone, and who is in town. A new person in the town needs a line in `EVERYONE` (`folk5.js`) and a place in `PARTY` (`lane.js`), which holds the small groups of Lantern Night |
| `street.js` | The street lamps that burn wickstone: Mill Row's (`COST`) and the harbor's (`QUAY`) |
| `rockets.js` | Marlo's fireworks. `SHAPES` holds what they burst into |
| `journal.js` | The journal behind the menu key: the map that clears as towers are lit, people, quests, gear, controls and tips. It only reads the game and changes nothing. The top of the file says how to add a place, a person or a quest |
| `art/journal.js` | The small pictures of the journal: lantern powers, glass, what is in the bag. A hat's picture is the drawing that he wears (`hatPic` in `art/warden.js`), and `wardenFace` in `art/folk.js` draws his face with the same hats and cloaks. A new hat goes into both, a new cloak only into `CLOAKS` |
| `tools/map.mjs` | Draws the journal's map, its towers and the Dim over it: `node tools/map.mjs assets/map` |
| `tools/logo.cjs` | Draws the logo on the title screen and the game's icon: `node tools/logo.cjs` |
| `quests.js` | The townspeople's quests, two in each zone: who asks, what happens out there, the rewards. The top of the file says how to add one |
| `stair.js` | Walls that move: the rules at the top of the file, the numbers in `MOVE`. The Echo Stair uses them, and so does a test room (`?dev=walls`) |
| `moor.js`, `roads.js` | The Moor: its map, and what happens on it. `Roads` is the town's side of that zone, the way home, the ledges in older places and the jar of fireflies |
| `dawn.js` | Color and morning. Every place under the open sky has `A.heart` (`x`, `z`: where its color comes from, `whole`: it has come already). It is gray until its tower is lit, then `Dawn.sweep` brings the color back. `SKY` holds the light for 0 to 5 lit towers and `SIGHT` how far he sees. With all five lit, no creature is left outside the mines (`Dawn.calm`). The shader side is `uWake`, `uHome`, `uSpot`, `uGleam`, `uDim` and `uCloud` in `view.js`, and plants of the kind `bloom` (`meadow`) only grow where there is color |
| `moorland.js` | What makes the stretches of the Moor differ: `LANDS` has the colors and plants of each, `PLOTS` the room for its landmark, which always stands where nobody walks |
| `lands.js` | Stretches of an open place that differ from each other: shares a spot out between them and blends their colors (used by `moorland.js` and `grove.js`) |
| `islands.js` | What makes the houses and islands of the Mere differ: `TRADES` has the extras of each house, `beside` puts landmarks where nobody walks |
| `grove.js` | What makes the stretches of Candlewood differ: `LANDS` has the ground, trees and plants of each, `PLOTS` its landmarks among the trees |
| `fields.js` | The farm fields, orchard and travelers' camp along the Market Road, all where nobody walks |
| `echo.js`, `echoing.js` | The Echo Stair: its map from a seed, and what happens in it |
| `foes3.js`, `rivals3.js` | The Moor's creatures and its three fights, each with its numbers |
| `market.js` | The Market Road, Marlo's stall (prices in `GOODS`) and what he can give hints about (`rumours`) |
| `fold.js` | The Shepherd's Hole |
| `art/moor.js`, `art/road-folk.js` | Pictures of the Moor's creatures and people |
| `chat.js` | What townspeople say when their usual words are already heard. The lines are in `MORE` in `words.js`. Words that go out of date are swapped by `LATER`, and a find with `needs` and `now` gets another remark once those people are home. In a mine whose tower burns, `G.pretend` is on: the Dim only looks like the apprentices and the Dimkeeper, and nobody is rescued twice |
| `stroll.js` | The short walks townspeople take now and then. Numbers are in `TUNE.stroll`; the player test turns them off, so that people stand where it looks for them |
| `trades.js` | What townspeople do while nobody needs them: hammer, sweep, throw dough, thump sacks, chat. A line in `TRADES` and a sheet in `art/crafts.js` give somebody else a trade |
| `dim.js`, `dimfx.js`, `art/lost.js` | The Dim is awake: fingers that reach for him, an edge that shies away from a new light, shapes that stand in it (`HERE` says which ones where). Only to be seen, no rule asks for it. It sleeps where a tower burns (`Dim.level`) |
| `water.js` | Moving water: the kinds `water`, `stream` and `pool` for `patch` in `view.js`, rings (`Water.ring`) and lights mirrored in it. A stream needs the attribute `lie`, and a place says where its water is with `A.water(x, z)` |
| `lives.js`, `art/lives.js` | Sparrows, frogs and rabbits that mind him. `HOME` says how many live where |
| `favours.js` | The two quests of Candlewood's people, and their rewards. They use the list and the menu of `quests.js` |
| `errands.js` | The six quests of the last three zones, in the same way |
| `cine.js`, `entrances.js` | How the five big bosses come in. `cine.js` is the director: it plays one scene in the game world with its own lights, props, camera and big letters, while the rest of the game waits, and gives everything back at the end. `entrances.js` holds the five scenes, and says what each part means |
| `area.js`, `geo.js` | Walking and walls, path-finding, rock grown from a grid, trees, lamps, merged meshes |
| `view.js` | Camera, lights, shaders, sprites, sparks, marks on the ground |
| `tex.js`, `art/` | Textures and sprites, drawn by code, each sheet when it is first needed (`art/kit.js` is the toolkit, `art/things.js` what lies on the ground, `art/town-folk.js` Wren and Joss, `art/cat.js` the cat on the bakery roof) |
| `audio.js` | All sounds and music, made by code |
| `input.js`, `ui.js`, `style.css` | Controls, hearts, speech, menus |
| `dev.js` | Dev mode, the menu for testing. Loaded only with `?dev` in the address |
| `words.js`, `save.js` | All text, and saved progress |

- The mine gets a new `seed`, so new tunnels and creatures, on every trip from the town. It keeps its last shape once the tower lantern is lit. Falling keeps the shape too, and rooms that were cleared stay empty until the next trip.
- Each lit lamp opens its own gate. The two apprentices behind the wing lamps each hold a spark, and both sparks open the big gate.
- `U.uSafe` and `U.uPools` are the circles that the Dim stays out of: the square or the hero's own lantern, then the mill's quarter or lit lamps. In the town, `A.lee` is one more that only keeps the Dim off the house at the end of the square.
- An open place calls `A.mist()` last. It measures how far every spot is from where the ground ends (`A.edge`), and the Dim lies over that edge, so no straight line shows. Name water and gaps in `also`, or the Dim lies over them too. Call it again when more of the place comes back, as the mill's quarter does.
- Under the open sky, give `A.rock` a `cap` (grass, moss, slag), so that its top catches the light, and `low` for how high it stands where it would hide the ground behind it. In mines the tops stay black.
- Paths and squares are laid over the grass with `A.worn`, so that their edges crumble. `A.patches` with `over` lets a bank hang over water.
- A big boss comes in with `await entrance(G, b, tune)`. The first time it plays whole, with a button to skip it (Escape works too). After a lost fight only its last three or four seconds are played. What a scene changes in the hall goes into `C.undo`, `C.add` or `C.own`, or it stays behind; the part `entries` of the test checks that.
- The lantern's shadows are redrawn less often when a device is slow (`view.every`).
- The pull request check draws up 80 mines and plays the story, the boss and the touch screen, one machine for each part of the test.

- A reward of wickstone that comes after a talk or a scene: `G.owe(n)` before the save that marks it as given, `G.pay(x, z)` when the pieces fall (`G.gift(who, n)` in a talk). Every save counts what is owed, so closing the game costs nothing.
- `ZONES` in `candle.js` lists every place but the town. They all plug into `main.js` the same way: `FIRST` from `first.js`, then Candlewood's. Each has `build` (the map), `mood` (its light), `enter`, `step`, `goal` and `rest` (where to wake after a fall). It may have `arrive`, `strike`, `won` and `died`, and `along` (every step while the light follows him), `light` (its own edge of the Dim), `earned` (a piece of wickstone was picked up), `canFlare`, `flareInFight` and `flared` (what a flare may light there), `first` (a kind of creature woke for the first time: ask which kind), `coffer`, `stepped` (after a jump to the lantern), `beamed`, `drained` (water has gone, `tide.js`), `chat`, `darken` and `apart`.
- `G.cleared` keeps the emptied rooms and broken things of a trip for each place, so two places may use the same names.
- A find pays before its talk: add to `state.stone` with the find, then `earn(n, true)` for the picture and the sound.
- Progress in Candlewood lives in `state.wood` (see `save.js`). `wood.done` counts how often the flame was brought home.

## Adding a zone
A new zone is its own files, plus one line in each of these places:
1. `ZONES` in `candle.js`: its `build`, `mood`, `enter`, `step`, `goal` and `rest`, in a file of its own like `first.js`. Don't give a hook of your own the name of one in the list below.
2. `RESTS` in `main.js`, so that Continue can start there.
3. `TIPS` in `words.js` for its tips, with the rest of its words.
4. `JUMPS` in `dev.js`: one jump for each place, fight and story moment.
5. `tools/smoke.cjs`: a part of its own in `PARTS`, and its places in the two checks of `mines`: nothing holds the hero for good, and nobody can walk past a doorway.
6. `.github/workflows/check.yml`: the new part in one of the groups. The test fails if it is missing.
7. `SUNS` in `sunstones.js`, if it hides sunstones.
8. `SPOTS` and `ZONES` in `journal.js`, with its text in `JOURNAL.places`, and its ground on the map in `tools/map.mjs`. New people go in `LIVES` and `JOURNAL.people`.

`G.shown` remembers tips, talks that happen once, and steps of the story, all under one set of names. **A tip in `HINTS` and a talk in `TALK` must never share a name**, or one hides the other.

## How creatures find their way
`chase` in `actors.js` asks `hunt` in `area.js` which way to go: straight on if there is room, or else along a way that is wide enough for this creature. Use `chase`, not `walk`, for anything that has to get somewhere. A creature that gets nowhere for a moment steps past the prop that holds it (`step`).

## What a fight gives
- Every creature leaves a splinter of wickstone (`died` in `main.js`). The small ones that get called into a fight only do now and then, so nobody can stand there and collect.
- When the last creature of a room falls, `calm` plays a chime and leaves two more. Give creatures a `room` and a new place gets this for free.
- Hearts fall more often when the hero has few left.

## Menus
Every menu opens through `open` in `ui.js`, and that gives it the arrow keys and the controller for free (`nav`). A menu ignores Enter, Space and A for its first half second, so a press meant for the speech before it can't buy or answer anything. A menu of the kind `ask` is a question: the menu key doesn't close it. A tip that names a move makes that button beat (`TELLS`).

The journal (`journal.js`) is the menu key's menu, laid out as an open book. It sits side by side or one page above the other, whichever fits, and `RB` and `LB` turn its pages. **It never shows a place, a person or a quest that the player hasn't come across, and never says where something is that he has missed.** Text that isn't a button gets `data-nav`, so that keys and a controller can scroll to it.

## Placing things
- The camera looks from the corner where `x` and `z` are largest. Whatever has larger `x` and `z` than a thing stands in front of it, so nothing worth finding goes right behind a tower, a house or a tall prop.
- In a mine, ask `A.spot` for a place. It keeps clear of everything in `A.round` (stands in the way) and `A.laid` (lies there, but can be walked over), prefers what the camera can see, and never closes a way. Add whatever you put down to one of the two lists.

## Trying numbers
Every fight number is in `TUNE` (`actors.js`). To try one without a reload, open the console and set it, such as `__dusk.TUNE.hero.speed = 5`. Most are read on every step. With `?dev`, the menu sets hearts, gear and wickstone, and the line under the Dev button shows how fast this device draws: frames each second, the slowest frame, and how often the lantern's shadows are redrawn.

## The test
`tools/smoke.cjs` plays the game with a scripted player, in the parts named in `PARTS`. Without `--part` it plays them all, as many at once as half the cores. In the tests `G.draw` waits until the frame is done, or frames pile up and the next tap times out. Close a page when its checks are done, or it goes on playing and slows the next one. `whole` takes one save through all of the story, without the mines, and checks that saves from older versions carry on.
- Chance comes from a seed, in the game and in the player. A part that fails prints its seed. A part with fights is then played once more with another; `mines`, `paths`, `saves` and the jumps are not (`SURE`), because what fails there is a real trap. If the second try passes, the first was chance or a trap that is rarely met: `--part=<name> --seed=<n>` plays it again to find out which.
- The player steps the clock by itself and draws nothing, so a minute of play takes a few seconds.

- Sheets draw late (`art/kit.js`): a `draw` may not read anything that is set only while the sheet is made.
- The player draws a frame every second and a half. `BUDGET` is the limit for a place at rest, `LIMIT` the one while playing.
- `tools/oldsaves.json` holds saves that the `save.js` of each release wrote itself. After a release that changes `NEW`, add one.
- `tools/hidden.cjs` goes to every place in `JUMPS` and measures how much of each lamp, sign, person, wickstone vein and thing to use can be seen from the game's camera, and what stands in front. Run it before a release and after moving anything: about two minutes, or name the places with `--jumps=a,b`. Ways out of a mine, cracked walls and iron gates are always on the list: their light shows, or the rock opens when the hero comes near.
- `tools/overlap.js` finds props that cut into each other. The part `mines` uses it on 200 mines.
- `tools/sitecheck.cjs` opens the finished site in a browser. The deploy runs it too: a game that doesn't start doesn't go live.

## Publishing
Merging to `main` publishes through GitHub Actions. This needs Settings > Pages > Source: "GitHub Actions".

## Shared helpers for every place
- `Area.signPost`, `Area.tent`, `Area.lampPost`: scenery that faces the camera and lights itself.
- `Game.secret(o)` puts down something to find. `Game.fireflies(x, z)` draws the gold fireflies that mark anything hidden: call it every step. `Game.reveal(at, name, text)` is the moment it turns up.
- `Game.aside(person)` moves the hero so he hides nobody. `Game.leave(person, to)` lets someone walk home and out of sight; their sprite needs a `walk` (see `walker` in `art/folk.js`). Everyone has one: `pair` and `strides` in `art/wood-folk.js` make the steps from the standing picture, and `rear` draws the person from behind.
- `Game.say` waits its turn, so two talks can start at once.
- `Area.rock({ smooth: true })` draws the steps of the grid as slopes, so rock never ends in even points. `Area.patches(texture, how)` lays earth over the floor with crumbling edges: `how(x, z)` says how much, best from `drift` in `tex.js`. Use these two for any cave floor instead of mixing textures in `floor`.
- `ui.hint(text)` puts a tip in line: one at a time, each long enough to read. `ui.hint(text, seconds)` is a passing remark, dropped when a tip is up. Tips named in `TIPS` stay in the journal, under Controls and Tips.
- `Game.save(true)` also tells the player. Continue starts beside the last lit lamp of the place he was in, if that place is in `RESTS` (`main.js`).

## iPhone and iPad
- **Sound.** iOS takes the sound away for a timer, a call or another app, and the audio context it leaves can stay silent while it says `running`. `audio.js` watches its clock, and the next tap makes a new context that goes on with the same music. Anything the engine must remember has to be set again in `open()`.
- **Zoom.** Safari in a tab ignores `user-scalable=no` and zooms in on what is tapped twice. `input.js` takes the second tap from it and clicks by itself.
- **Skip and the menu button** stand in the same place, so the menu button ignores a finger that lands within 0.7 seconds of one on Skip.
- **Hearts and the goal.** Hearts stand in rows of six (`--heart`, `--hearts` in `style.css`), and the goal keeps out of their way. On a phone held upright they share one row and get smaller from the tenth on. The part `touch` checks this for 11 hearts.
- **Speed.** Noise in the shaders of `view.js` is only worked out near an edge of the light or of the color, as most of the screen has neither. The moon's shadows are drawn every second time while the picture stands still.
- **Size.** `--notch` in `style.css` is the room for the notch on a phone held upright. Safari's bars change the height of the page as they come and go, and `View.resize` keeps the scale through that.

## Dev mode
Add `?dev` to the address, live or on your own computer. The Dev button, or the ` key, opens the menu and closes it. Esc closes it too.
- **A tab for each zone** goes to any place, fight or story moment, in the order they are played. What has been tried gets a tick, and the tab counts them. **Again** repeats the last one, **Next** goes on to the one after it.
- **The hero's tab** sets gear, wickstone, sunstones, powers and hearts. No Damage, Strong Blows and Run Fast are on every tab, and the line under the Dev button says which are on. They go off with a reload.
- `?dev=foreman` goes straight to a jump. The ids are in `JUMPS` in `dev.js`.
- **To add a place, add a line to `JUMPS`**, where it comes in the story. The comment above it says what each part means. A new zone gets its tab from `group`, a new power needs a line in `POWERS`. `state` is what differs from a new game, and may name parts of nested progress, such as `wood: { gate: true }`. The smoke test visits every jump by itself (`--part=jumps1` to `--part=jumps3`), and `--part=dev` tries the menu.
- `?dev=<id>` jumps once. The address then turns into `?dev=`, so a reload goes on from the dev save.
- It has its own save, `duskwick-dev`, so the real one is never read or written.

## The test address
https://hyphen8d.github.io/duskwick/next/ shows work that isn't released. `?dev` works there too. Its saves are its own (`duskwick-next`).
- **It follows one branch, named in `.github/next-branch` on `main`.** Push to that branch and the address is up to date about two minutes later. To show another branch, change that file with a pull request. `main` there means the released game.
- To show work from several branches at once, merge them into the branch it follows.
- That branch must have `main` merged in, so that it has dev mode and separate saves. `tools/savecheck.mjs` checks this, and a branch that fails is left out: the address is then empty, and the deploy shows a warning. The real game goes live either way.
- Anyone can open it. Run the smoke test before you push, and keep notes about later parts of the story out of the branch.
