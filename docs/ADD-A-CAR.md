# Add a car

For Claude, or anybody who writes the code. How the model must be built is in [CAR-MODEL-GUIDE.md](CAR-MODEL-GUIDE.md). All steps work from a fresh copy of the repository.

Every car has a short **kind**, small letters only, used for its files and its lines in the code. Examples here use `okami`. Do not change a kind later: players' saved results hang on it.

## 1. Check the model

1. Where does it come from, who made it, which licence? Rule 1 in [CLAUDE.md](../CLAUDE.md). If that is not clear, stop here and ask.
2. Put it at `incoming/okami.glb` and look inside:
   ```
   node tools/check-car.mjs incoming/okami.glb
   ```
3. Compare with the guide: about 4 to 5 long in metres, front to +Z, `wheel_FL` `wheel_FR` `wheel_RL` `wheel_RR` as separate objects, materials with the names of the guide (`paint`, `glass`, `trim`, `light_head`, `light_tail`, `rim`, `tyre` ...), no badges, at most about 25,000 triangles.

If it is not like that, repair it in Blender and export again. Or write a block for it in `tools/bake-car.mjs`, as `s14` and `rx7` have: they rename materials and cut out wheels by code.

## 2. The car as data

In `CAR` in `src/drift/cars.js`, before `brz`. The comments at the top of the file explain every number.

```js
  okami: { name: 'Okami R', what: w('Planted and quick'), paint: [['#2fae9c', '', 'Teal'], ['#e4e8e6', '', 'White'], ['#b3202c', '', 'Red'], ['#1c1f27', '', 'Black']], pipes: [[0.45, 0.24, -2.26]], spec: { base: 2.52, tyre: 0.29, rear: 1.26, half: 0.79 },
    feel: { gain: 1, snap: 1, max: 0, grip: 1.1, scrub: 1, fade: 1.1, swap: 1, spin: 1.2, power: 1 } }, // in a few words: how it drives
```

- `paint`: `[colour, colour of paint_2, name]`, the second is `''` on a car without `paint_2`. The garage shows the name. Take paints the real car came in. Add new ones at the end, players' choices are saved by place.
- `what`: how it drives, in a few words, for the Cars screen. Its Turkish goes into `src/ui/lang.js`. The picture there is taken by the game itself.
- `pipes`: where the exhaust ends, x, y, z. Flames come out there.
- `spec`: guess first, step 3 prints the measured values.
- `feel`: start near 1 (`max` near 0) and stay between the values of the other cars. The car should differ from them in one clear way.
- `without`: parts that make no sense on it. A pickup has `['wheels', 'spoiler', 'brakes']`.

In `FIT` in `tools/car-kit.mjs`, where added parts sit:

```js
  okami: { wing: [1.5, -2.14], single: [[0.45, 0.23, -2.33, 1.25]], twin: [[0.45, 0.23, -2.32, 1], [-0.45, 0.23, -2.32, 1]] },
```

`wing`: width of the boot and z of its back edge; leave it out if the car has `without: ['spoiler']`. `single` and `twin`: ends of the added exhausts, x, y, z, size; a little behind the bumper.

## 3. Make its files

```
node tools/bake-car.mjs okami        # writes assets/cars/okami.glb and prints the spec: put it into cars.js
node tools/bake-parts.mjs spots      # works out where every spoiler, exhaust and roof part sits
```

The first tool says what is wrong with the model, if something is. A car without an exhaust gets a plain pipe at each place of `pipes`, one without brakes those of the Hotaru. After the second, `git diff --stat` must show only `spots.json` for the parts, and nothing may change for the other cars.

## 4. Engine sound

Give it an entry in `CARS` in `src/drift/engine-voice.js`; the comments there explain the values. `red` is the limiter, `boost: 0` a car without a turbo.

**Simple way:** borrow the engine of another car and give it a character of its own with `tone`, `bass`, `beat` and `bangs`. Take `ae86`, `r34`, `s14` or `beetle`: these are the owner's own recordings. Not `rx7` (its licence has limits) and not `hilux` (its source is still open). Start with a copy of that car's line in `CARS`, then:

```
node -e "const fs=require('fs'),f='assets/sound/sound.json',b=JSON.parse(fs.readFileSync(f));b.okami=b.s14;fs.writeFileSync(f,JSON.stringify(b));fs.copyFileSync('assets/sound/s14.wav','assets/sound/okami.wav')"
```

**Own recording:** you need one of idling and one slow full-throttle pull through all revs, recorded by yourself or CC0 / CC BY, and `ffmpeg`. Add a block to `tools/bake-car-sound.mjs` like the one of `hilux`, then `node tools/bake-car-sound.mjs . incoming/Sounds okami` (the second folder holds the recordings). It is fiddly: do it after the car drives well.

Your human has to judge the sound by ear, in `tools/drift.html`.

## 5. Panel lines

The bodies are one smooth skin, so doors and bonnet are lines written by hand: an entry in `SEAMS` in `src/look/seams.js`, in metres, explained at the top of the file. Begin with the door, look at it from the side, then bonnet, boot and bumpers.

## 6. Credits and texts

- `README.md`: a line under Credits with link, maker, licence and what was changed, and the number of cars in the first paragraph.
- `THANKS` in `src/game/game.js`, row `Cars`: maker, licence and link.
- `assets/sound/CREDITS.md`: which engine it uses.
- The announcer has no line with the new name. That is fine, the game stays silent there; the owner can add one.

The leaderboard needs nothing: it reads the same `cars.js`.

## 7. Check

1. `npm test`. The tests go over every car by themselves, and tell you about a forgotten step: `reading 'red'` means step 4 is missing, "every car of the game has lines" step 5, "the added parts sit on the car" step 3.
2. In `http://localhost:8125/tools/drift.html`: does it start a drift, hold it and end it? Does it feel different from the others?
3. In the game: wheels turn around their centre and stand on the ground, brake lights, flames at the pipe, the hood and bumper cameras do not look through the body (`high` and `hood` in `spec` move them for a tall car).
4. In the garage: go through **every** wheel, spoiler, exhaust and roof part, and all colours.
5. Night, rain and winter.

Files of a finished car: `assets/cars/okami.glb`, `assets/cars/parts/spots.json`, `assets/sound/okami.wav`, `assets/sound/sound.json`, `src/drift/cars.js`, `src/drift/engine-voice.js`, `src/look/seams.js`, `src/game/game.js`, `tools/car-kit.mjs`, `README.md`, `assets/sound/CREDITS.md`. Add them to git by name. `incoming/` stays out.
