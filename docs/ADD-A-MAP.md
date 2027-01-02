# Add a map

For Claude, or anybody who writes the code. A map is the biggest thing you can add. Talk to the owner before building, and stop after each stage so a human can drive it.

## The four maps, and which one to learn from

| Map | Key | Kind | Learn from it when |
|---|---|---|---|
| Mount Haruna | `haruna` | One open road, from a real map and real heights | |
| Kirifuri Circuit | `ring` | One closed road, laps | |
| City | `city` | Free driving on many streets, all made by code | **you add a map: start here** |

The fourth is the coast road, key `coast`: one open road, invented, all made by code. Learn from it for **a second open road**: `line.park: false` and `line.bridge: false` keep Haruna's places out of `makeRoad`, `road.places`, `road.home` and `road.seen` carry its own, and `src/rules/coast.js` stands in `MADE` in `src/main.js`. Another map always loads the page again, so nothing has to be put back.

**Take the way of the city.** It has its own two modules, is loaded only when it is chosen, needs no height data and no baking, and hardly touches the other maps. Haruna and the circuit share `src/rules/road.js` and `src/world/`, and that code knows their places by number (`PARK`, `BRIDGE`, `PITS`, `spotsOf`): a second mountain road or circuit means taking those apart first. That is possible, but plan it with the owner.

What the city was built like, with all decisions and measured times: section 12 of [PLAN.md](PLAN.md).

## Stages

Each one ends with something to drive.

1. **Sketch.** A picture from above with roads, lengths and three or four places worth driving to. A lap or a crossing of 1 to 3 minutes is plenty. Roads need 8 m, wide drift corners 12 m and more.
2. **Grey map** on its own test page, a copy of `tools/city.html`: only ground, walls and boxes. Drive every corner. Change the shape now, it is cheap.
3. **One finished place** in the full look. Show it at sunset, night, rain and winter before doing the rest.
4. **Everything else**, place by place.
5. **Into the game**, see below.

## What the map has to give the game

**`src/rules/<map>.js`**: numbers only, no graphics, so tests can use it. Two things, as `makeCity()` and `cityRoad()` in `src/rules/city.js`:

The streets, used by the walls, the cameras and the small map:

| | Gives |
|---|---|
| `hold(x, z, margin, y)` | the nearest allowed place `[x, z]` for something that wide; the walls push the car there |
| `wall(x, z, y)` | the distance to the nearest wall, first in a list |
| `height(x, z, y)` | the height of the road. `y` is where the car is, so one road can cross above another |
| `spot(x, z, y)` | the nearest place on a street: `x, z, a` (direction), `y`, `street` |
| `streets`, `river` | lines for the small map. No river: an empty list, and check `src/ui/map.js` |

The road the game asks, here with `s` = z and `d` = x because there is no single road: `city` (the streets above), `car`, `loop`, `length`, `end`, `tilt`, `val`, `slope`, `height`, `point`, `dir`, `halfAt`, `find`, `home` (where the car stands in the menu), `starts` (places to start at), `seen` (places for Look around), `where(x, z, y)` (name of the place for the box at the top left).

**`src/world/<map>.js`**: the picture, as `makeDowntown()` in `src/world/downtown.js`. It returns `box`, `height(x, z)`, `spots` (places with a sound), `lights`, `smoke`, `bits`, `birds`, `rain` (with `visible`), `cold`, `winter(on, much)`, `update(camera, dt)`, and `park(kind, model)` for parked cars.

Use what is there: `pixelate()` and the ramps from `src/look/pixel.js`, `scatter` and `show` for many copies that are drawn only near the camera, `makePlants()` for trees, `makeRain`, `makeFlakes`, `makeBits` and `makeSmoke`.

## Into the game

The code asks `road.city` wherever a map without a single road is different, so your road sets `city` too. Then look at every place that means *this* city and not *any* free map:

```
grep -rnE "\.city|'city'|-city" src tests tools
```

1. `src/ui/maps.js`: a line in `MAPS`.
2. `src/main.js`: a line in `MADE`, which loads your two modules for your key.
3. `src/game/game.js`: `MAP` is the ending of saved names. It must be different for every map (`-city` now), or two maps overwrite each other's bests.
4. `src/ui/map.js`: scale and colours of the small map.
5. `src/ui/lang.js`: Turkish for every new name. `tests/lang.test.mjs` reads a fixed list of files: add yours to it.
6. `assets/maps/`: six pictures, 320 x 180, WebP, under 40 kB, named `key-season-sky.webp`: `spring` and `winter`, with `sunset`, `night` and `rain`. Take them in the game itself, behind the car, without the menu.
7. Credits: `README.md`, `THANKS` in `src/game/game.js`, and a `CREDITS.md` beside the models. Road lines from OpenStreetMap need its credit and stay under ODbL.
8. `tests/<map>.test.mjs`, as `tests/city.test.mjs`: every street can be reached, no house stands on one, a robot drives through without touching anything. Add it to `npm test` in `package.json`.
9. `docs/PLAN.md`: a section with what was decided and measured.

**A run with a clock, medals or a leaderboard** is more work: `RUNS` and `GOALS` in `src/game/run.js`, the road in `tools/bake-board.mjs`, then `node tools/bake-board.mjs`, or the server refuses every result. Leave it out of the first version; the city has none either.

## Check

- `npm test`, and the other maps still start and drive.
- Saved bests of the other maps are still there after playing the new one.
- Key F shows the FPS box. On a drive through the whole map, also at night in the rain, its bars stay below the line (60 pictures a second). The aim is under 10 ms a picture.
- No stop when a new place comes into view for the first time. If there is one, something was added after `view.warm()`.
- Every wall is where you see it, no gap to fall through, `R` puts the car back on the road everywhere.
- Nothing flickers while the camera turns slowly.
- Files: the whole map should add under 5 MB.
