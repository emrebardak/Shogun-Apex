# Shōgun Apex: plan

A real mountain road in Japan in the browser: Mount Haruna, 7.7 km, at sunset in spring, in 3D pixel art. Made for a desktop, playable on phones and tablets too (see Phone).

Status: **playable from start to finish.** The map, the drift car (`src/drift/`), smoke, menu, runs, points and bests are joined in `src/game/`; see section 9. Research: [route](../research/route.md), [plants](../research/vegetation-models.md), [dense forests](../research/vegetation-rendering.md), [models](../research/models.md), [sound](../research/sound.md). Car model rules: [CAR-MODEL-GUIDE.md](CAR-MODEL-GUIDE.md).

## 1. Decisions

- End of the road: 7.7 km, at the top of Ikaho's old stone steps.
- Width: 8 m, 10 m in hairpins. The line of the road is exact.
- Sun: low in the north-north-west, chosen for the picture. The real sun would be behind you.
- Season: **spring**. Pink cherries between dark green cedars, fresh grass, a few red maples, petals in the air.
- One art pixel is 2 screen pixels. Languages: English and Turkish.

## 2. The four sections

| Section | From, to | What it is like |
|---|---|---|
| 1. The pass | 0 to 2.6 km | Parking area, water tower, first hairpin at 0.75 km, forest |
| 2. The view | 2.6 to 4.9 km | Takane viewpoint, open valley side, sharp turn at 4.3 km |
| 3. The hairpins | 4.9 to 5.8 km | Four hairpins in a row, the heart of the map |
| 4. Down to Ikaho | 5.8 to 7.7 km | Wider, a bridge at 7.3 km, one last hairpin, the town lights |

---

## 3. The road

**Measured facts**

| | |
|---|---|
| Length start to finish | 7.7 km |
| Height | 1170 m down to 721 m |
| Steepest part | 11.8 % over 50 m |
| Bends of 30 degrees or more | 45 before the finish |
| Tightest corner | 9.5 to 10 m radius after smoothing |
| The four hairpins | near 5.05, 5.27, 5.36 and 5.65 km, radius 10 to 13 m |
| Closest two pieces of road | 21 m apart, with several metres of height between them |

**How it is made**

1. `tools/bake-road.mjs` reads the OpenStreetMap line, draws a smooth curve through it and puts a point every 2 metres. The one kink at 1.96 km is smoothed.
2. Heights come from Japan's 5 m height map. They are smoothed over 30 m. At the bridge at 7.3 km the height map shows the ground below, so the road height is drawn straight across there.
3. Every point gets: position, height, width, tilt (up to 5 degrees into corners), and what stands on its left and right side.
4. Output: `data/road.json` (road line, from OpenStreetMap) and `data/heights.bin` (ground). They stay **separate files**, because their licences differ.

**What stands at the edge.** Every metre has a border, so you can never fall off:

- valley side: white guardrail
- hill side: concrete wall with a gutter in front, or rock
- long straights: kerb and grass bank

Mapped guardrails are used where the map has them. The rest follows the slope.

**Risks already checked:** at 10 m width the edges do not cross each other even in the tightest corner. Hairpin legs lie close together, so a place on the road is searched only near the last one. Where two legs are only 21 to 23 m apart, there are up to about 9 m of height between them, so those places get high retaining walls, and each piece of ground follows only its own leg.

**Real details from the sources**

- Corner signs that count down from No.30 to No.1. Only No.23 (the viewpoint) has a sure place, so the others are spread over the biggest bends.
- Low speed bumps in the lower part.
- The deep gutter on the inside of a corner in the lower part.
- Three lanes in parts of the lower section, where the map says so: up to 11 m wide.

---

## 4. The parking area at the top

- **Look at the view:** trees are open towards the sun and the valley, with mountain layers behind. A railing, a bench, vending machines with warm light, the water tower, a map board, and a small torii near the road. The real map has the tower, and a torii 150 m away.

---

## 5. Look

Base: your pixel kit from Coralin. One art pixel is 2 screen pixels, 960 x 540 on your screen. WebGL2, and the same Three.js version as Coralin (r184), because the kit changes that version's shaders.

### Changes to the kit

| What | Now | New |
|---|---|---|
| Sun direction | Fixed inside `setTime` | Given by the map: about 340° (north-north-west), 11° high |
| Time of day | Noon, sunset, night | Only sunset, so loading is shorter |
| Shadows | 30 m around one point | 80 m, moving with the camera in whole texels. Made again only every 8 m, because nothing on the map moves |
| View distance | 0.1 to 800 m | 0.4 to 16000 m. The near limit must grow too, or far guardrails flicker |
| Fog | Starts at 20 m, far too thick for a long road | Starts at 60 m and much thinner, in steps, warm towards the sun and violet away from it |
| Outlines | Up to 60 m | About 90 m, then fading |
| Sky | Smooth colour steps | Also long flat clouds lit from below |
| New colour ramps | | Asphalt (violet grey), cedar (blue green), dry grass (gold) |

### The world

| Part | How |
|---|---|
| Road | Drawn by the shader from distance and side position: centre line, edge lines, grooves, patches, fallen petals at the edges. No texture needed, always sharp |
| Ground | Real height map. Fine (2.5 m) near the road, coarse (20 m) far away. Close to the road the ground is pulled to road height, so it never pokes through |
| Trees | Cedars built from code. **Cherry trees in pink (your wish)** and maples from the twisted trees of the Stylized Nature MegaKit, bushes, ferns and rocks from the same pack. Loose petals in the air. **Season: spring** (you chose it). Thousands of copies, simple flat ones far away. |
| Roadside | Guardrails, concrete walls, gutter, orange corner mirrors, arrow signs, poles with wires, Japanese road signs |
| Places | Water tower at the start, Takane viewpoint with parking and vending machines, bridge at 7.3 km, stone steps and small inns with warm lights at the finish |
| Far away | Real mountain shapes in flat violet layers, and the cone of Haruna-Fuji |

Yellow centre line, mirrors and wall positions are typical for such roads but not checked on photos of this one.

---

## 6. Downloads

Your OK on this plan covers this list. Anything else, I ask first.

| What | From | Licence | Size |
|---|---|---|---|
| AE86 type model | [Poly Pizza, IvOfficial](https://poly.pizza/m/ZEFWmOPSgh) | CC BY 3.0 | not shown, I tell you |
| R34 type model | Sketchfab, Mitya Petrov (**you download**) | CC BY 4.0 | shown on the page |
| Stylized Nature MegaKit, in `incoming/` (you approved it) | [Quaternius, itch.io](https://quaternius.itch.io/stylized-nature-megakit) | CC0 | 99 MB, only the used plants go into the game |
| Maples, pine, rock, pole, cone | [Poly Pizza, Quaternius](https://poly.pizza/m/iGFtQd0PJO) and others in the research file | CC0 | not shown, I tell you |
| Height map tiles, about 13 fine ones, and a few coarse ones for far mountains | Japan's map office (GSI) | free with credit, see section 8 | about 1 to 3 MB |
| Vending machine | [Poly Pizza, Don Carson](https://poly.pizza/m/0CX6wj64Swu) | CC BY | not shown, I tell you. If it has drink brands, I build one |
| 4 to 6 Japanese road signs | Wikimedia | public domain in Japan | about 5 KB each |
| Wind, birds, forest and other sounds as MP3 previews | Freesound, no login needed | CC0 or CC BY 4.0 | about 2 MB after cutting |
| Japanese font for signs, only used to draw pictures of signs | Google Fonts, DotGothic16 | OFL | a few MB, not shipped |

---

## 7. Stages of the map

Each stage ends with something you open and look at. **I stop there and wait for you.**

1. **One finished corner:** a hairpin with sky, mountains, ground, road, walls, cherries, cedars, grass, petals, long shadows. You decide colours and pixel size.
2. (built) **The parking area** at the top, with view, vending machines, water tower and the parked cars.
3. (built) **The whole road:** all four sections with their own places, bridge, Takane viewpoint, inns and stone steps with warm lights. Every place looked at, speed measured on the weak graphics chip.
4. (built) **Map sounds:** wind, uguisu, crows, water, drinks machines. Also built: gusts of wind, birds, evening lamps, town lights, waterfall, bus stops, shrine, sun beams.

5. (built) **The game around it:** see section 9.

---

## 8. Before it goes online

None of this stops us from building and playing on your computer.

1. **Height data.** Japan's map office allows use with credit, but a public game with processed heights inside may need an application. **Way out:** Europe's free Copernicus height map. I checked that the file for this area exists (2 MB). It is coarser (30 m), so the road would need more smoothing, and the ground would be softer. `bake-road.mjs` can use either one. **Decided by the owner on 2026-12-27:** we keep the present data and its credit, without asking the office or switching.
2. **Road line.** OpenStreetMap must be named in the game with a link, and `road.json` stays available under its licence (ODbL). Our code and art are not affected.
3. **Credits page** for every CC BY model and sound, with a note that they were changed.
4. **Names.** No real car names in the game itself, and nothing from Initial D: not "Akina", not the tofu shop, not the car's lettering.
5. **BRZ type car.** Its file says "Sketchfab Standard" licence. A web page hands the model file to every visitor, and that licence may not allow it. Before going online, or before this repository becomes public: ask the maker (thcyrax) in writing, or take the car out. **Taken out of the game on 2026-12-27.** The game never loads the file any more. `assets/cars/brz.glb` is no longer in the repository, only on the owner's computer (`node tools/bake-car.mjs rx7` makes it again from `incoming/`). Never add it to git. The public repository was made from a history without it on 2026-12-27; the older one, `Shogun-Apex-archive`, still holds it and stays private.
6. **Engine sounds.** The Suzume, Raijin and Kitsune use the owner's own recordings since 2026-12-27, the Kabuto since 2026-12-28, the Kuma since 2026-12-29, the Hotaru only for its idle and bangs. Its engine near the limiter still has the Sampling Plus 1.0 licence: credit needed, and not allowed in advertising. Replace it if the game is ever advertised.
7. Security check and link preview, as in your earlier games.

This is not legal advice.

---

## 9. Runs and points

The rules agreed in the first plan, with the new drift points since 2027-01-01: `src/drift/points.js` (rules), `points-hud.js` (display), `cheer.js` (who speaks when), and the whole plan in [DRIFT-SCORE-PLAN.md](DRIFT-SCORE-PLAN.md). The clock, the border and the medals are in `src/game/run.js`.

- Runs: upper half (0.09 to 3.8 km), lower half (3.8 to 7.7 km), whole road, and free drive without a clock. The clock starts when the car moves. Each section has its own time.
- Points each second: `100 x speed (0.5 to 2) x angle (0.5 to 1.7)`, from 10 degrees and 29 km/h, up to x2 with the **rear** close to the wall (x1.6 at the kerb of the circuit). The multiplier climbs in steps of 0.1: x5 after 10 s of drifting, x10 after 35 s. 1.5 seconds to connect the next drift.
- Extras for a change of side, a quick angle, a light touch of the wall and speed, with one pause of 6 s for all of them.
- Time bonus, since 2027-01-01: a drift run that is as fast as bronze for the clock (`limitOf` in `src/game/run.js`, upper half 2:46, on snow 3:38) gets 10 % more points at the finish (`swift` in `src/drift/points.js`). Start values, to change after driving. The server works it out again from the time of the run.
- A hit over 2.5 m/s halves the multiplier. A hard hit (5 m/s) or a spin loses the open points, never the safe ones. A hit costs up to half of the speed.
- Saved in the browser for each car and run: best time, best points, best time of each section.

Cars: those of `src/drift/cars.js` without `out: true`. The Tsubame BX is out of the game since 2026-12-27; its files stay, and it still drives in the test world. Settings: smoke (light, medium, dense), camera shake (off, low, full), sound on or off, and three volumes: car (with crashes), environment, music.

Car parts: wheels, spoiler and exhaust for each car (`PARTS` in `src/drift/car-model.js`). They change only the looks and where the flames come out.

Phone: `src/ui/touch.js` lays buttons over the picture that press the same keys as a keyboard, so nothing else knows about fingers. The arrows are one pad (the thumb may slide between them), a thumb between Brake and Gas presses both. Phones start with fine pixels (`pixel: 1`); when pictures come late the pixels grow (`coarser` in `src/look/pace.js`), then it draws 30 a second. A phone also gets real trees and grass only closer by, a new shadow picture less often, dials without the pixel filter (reading a picture back can stop a phone) and simpler sound directions. What the car does reaches the sound thread as numbers (`parameters`), never as messages: those can wait in a row, and then the engine is heard late. Lying down only. An iPhone gives a page no full screen and no volume of a player, `src/music.js` goes around the second.

Main menu: from a drawing of the owner (2026-12-30). Map, then two cards beside each other, Run of the day and Garage, then the type of race with Start, then one box for sound and one for the game, at the end tutorial, look around, credits and language. The car is only chosen in the garage. Its picture is the player's own car, taken by `shoot` in `src/game/game.js` behind the loading screen and when leaving the garage. The sliders for drift and car sounds are no longer in the game, and what players had set there is not used any more.

Map screen: `src/ui/maps.js`. On this screen a new map is one line in `MAPS` and six pictures in `assets/maps` (320 x 180, map-season-sky); all the rest it needs is in [ADD-A-MAP.md](ADD-A-MAP.md). The browser remembers the map under `touge-map`; choosing another one loads the page again.

Shadow of the cars: `shadows` in `src/look/pixel.js` draws the whole car in one piece (`shape` in `src/game/ghost.js`) from the sun into a small picture, new for every picture of the game. It costs nothing that can be measured (6.8 ms a picture with and without, weak chip, phone size), so there is no setting for it.

Burnout: gas and brake together, below 45 km/h and not drifting. The front brakes hold the car, the rear wheels spin on the limiter (`c.burn` in `src/drift/drift.js`, 0 to 1), and the smoke is thrown back and out.

Panel lines: door, bonnet, boot, bumpers and fuel cap, one pixel wide in a darker tone of the paint, weaker far away (`src/look/seams.js`). The bodies are one smooth skin, so the lines are written by hand for each car. A new car needs its own entry there.

Lights of the car: the rear lights have a bloom (`src/look/tail.js`: soft glows on the lamps, only while braking, no blur pass, because the picture's alpha holds the outlines). Neon under the car: a colour for each car, chosen in the garage, off at first (`neon()` in `src/look/pixel.js`; it lights the ground, the snow and the smoke, never the car itself). A real-car ghost has the next colour of the list when your own neon is on.

Sky: sunset, night or rain (`setSky` in `src/look/pixel.js`). Only numbers in the shaders change, so it switches at once. Rain does not change the grip. The mirror on the wet road shows only what is in the picture.

Season: spring or winter (`Season` in the main menu, not in the pause, because it changes the driving). Winter is one number in the shaders, `uSnow`: snow on all that looks up (`LIES` in `src/look/pixel.js`), bare frosted trees and snow on the cedars (`WINTER`, the same rule for near and far trees), road and banks (`SNOWED` in `src/world/street.js`), flakes (`src/world/light.js`). In winter the sky "rain" is snowfall. The garage stays in spring.

Snow does change the grip: `SNOW` in `src/drift/drift.js`, in percent of the asphalt, with sliders in the test world. The banks make a hit softer. Winter has its own bests (`run-...-snow`) and medals (1.7 times the points, from the robot). Tyres do not squeal on snow; a sound of their own is still missing.

Sounds of a hit and of scraping: `hit` and `rub` in `src/sound.js`. Music: `src/music.js`, four songs by DOS-88.

Medals: bronze, silver and gold for the points of each run with each car, 12 in all (`GOALS` in `src/game/run.js`). The targets come from a robot driver, not from people yet: change them when real scores are known. A medal follows from the best score; only those from before the new points are saved as `medal` (`renew` in `src/game/run.js`).

Sparks, petals and spray from the car: `src/look/bits.js`. When a picture is drawn: `src/look/pace.js`, always the same number of beats of the screen, one more when many pictures come late. The beat is measured over four calls together: until 2026-12-30 it was one gap, a 239 Hz screen was taken for 370 Hz and the game held itself at 49 pictures a second for ever. Then it fell to 60 for most of a drive because one picture in eight was one beat (4 ms) late; now 12% of the time may be lost before it slows down, not 12% of the pictures. `tools/record.html` writes down a real drive, `node tools/record.mjs` shows it.

Cameras: behind the car (`src/drift/camera.js`, the only one the sliders of the test world change), hood, bumper, high and roadside (`src/game/views.js`). C changes it, V held looks back, and the menu has a row for it. The roadside cameras stand on the outside of the bends, closer together in hairpins, so no tree hides the car.

Replay: `src/game/replay.js`, from the result and from the pause. A tape keeps what the car did in each picture (not the keys), up to 15 minutes, only until the next run. The bar has every camera, one that changes by itself, slow motion and a time line. Smoke, marks, sparks and engine sound are made again from the tape.

Ghost: `src/game/ghost.js`, the fastest run of each run, car and season (`ghost-run-...` in the browser, about 23 kB a minute), taken from the tape at the finish. See-through, a real car in the next colour of its list, or off. The whole car is one shape with its colours in the corners, a single draw call, and its wheels turn in the shader: neither look costs anything that can be measured on the AMD chip. The real car has lights and a shadow (`uRival` in `src/look/pixel.js`), no smoke and no sound. The number beside the clock is the time to it at the same place. `assets/ghosts` holds runs of the owner that everybody races until an own run is faster (`GIVEN`).

Small map at the bottom left: `src/ui/map.js`. The driving direction is up, the finish is the orange square, the arrow is the nose of the car.

Not built: gamepad, saving a replay. The leaderboard (2026-12-29): a list for each run, season and tune, with the runs of the ten best to race against; how it works online is in [CLOUDFLARE.md](CLOUDFLARE.md). The plan for driving with friends: [MULTIPLAYER.md](MULTIPLAYER.md).

---

## 10. Later: rally (noted on 2026-12-27, not started)

The owner wants this after winter on Haruna. Test world first (`tools/drift.html`), then the map.

1. **Rally driving.** Gravel as one more ground beside asphalt and snow. First guesses, in percent of asphalt: cornering 75, braking 65, pull 75, speed lost to angle 70. Asphalt never changes. Brown dust, tracks, no tyre squeal.
2. **Rally car**, working name Ōkami R4. Four-wheel drive: gas pulls it forward out of a slide, so less angle and fewer spins, and it keeps more pull on loose ground. Braking while turning starts a slide, only for this car. Sound from a real recording, chosen by ear on a slider page. Two free models were found, see [models](../research/models.md); the owner has not chosen yet.
3. **Rally map.** A new gravel forest road with small jumps (the car is glued to the road now, so jumps are new work). Time counts more than drift points. Own bests and medals.

---

## 11. The circuit (built on 2026-12-28)

**Kirifuri Circuit**, a working name. The line is the real one of a small drift circuit near Nikko: OpenStreetMap way 187447521, 1,027 m, 12 bends, driven clockwise, almost flat. No real name, sign or sponsor is in the game. The width is not known: 10.6 m on the straights, up to 13 m in the bends. Buildings and their places are our own design.

- **Choice of map:** the map screen, section above (`src/ui/maps.js`). It loads the page again with the files of `data/circuit/`, so the two maps never touch each other. `road.loop` tells the code which one it is.
- **A closed road:** `s` runs on, lap after lap (`src/rules/road.js`). `half` is the distance to the barrier, `track` half the width of the asphalt.
- **Edges:** kerb (0.9 m, still road), then grass, which slows the car to walking pace, then rail or tyres. Close to the edge of the kerb gives the points that Haruna gives beside the rail; on the grass a drift earns nothing. A hit is softer than on Haruna.
- **Pits**, as the owner drew them (`PITS` in `src/rules/road.js`): a pit road leaves the straight and comes back to it, behind it the building with two tents at its back, and a parking area at the end where you come in. All of it can be driven; what stands in the way is in `solid`. No trees there.
- **Light:** 18 floodlight poles, 15 m high (`masts` in `src/world/ring.js`); the two opposite the pits light both straights. Three more lamps in the pits. At night they give everything in their light its own colour back, road and cars alike: one small map of all floodlights (`uFlood`, made in `makeLights`, read in `night()` in `src/look/pixel.js`).
- **Trees:** `seen` in `src/world/ring.js` leaves out every far tree that nobody on the track or in the pits can see (14,403 trees became 8,542; the picture from the track changes by at most 0.05 %).
- **Season and sky:** spring and winter, sunset, night and rain (snowfall in winter), as on Haruna. In winter the track is pressed snow, darker than the grass, with a low ridge along its edge; the kerbs still show. Signs shine at night (`signs` in `thingMaterial`). Snow has its own goals there (`COLD` in `src/game/run.js`).
- **Runs** (`choose` in `src/game/run.js`): one lap or three for drift points, practice with a time and the points of every lap. Own bests, medals. One lap: 2,500, 5,000, 8,500 points (by time until 2026-12-30). Three laps: 8,000, 16,000, 26,000 points. Robot: 57 s; 20,000 to 25,000 points. Change them when real results are known.
- **Files:** `tools/get-circuit-heights.mjs` (download), `tools/bake-circuit.mjs` (line, heights, trees; with `trees` only the last), `tools/bake-kit.mjs` (Kenney's Racing Kit), `src/world/ring.js` (numbers), `src/world/circuit.js` (all you see), `tests/ring.test.mjs`.

Not built: dust and a sound of its own on grass, other cars.

## 12. The city (begun on 2026-12-28, the third map of the game since 2026-12-29)

A free-roam map after a sketch by the owner: a night city with a ring road, a neon centre, an old town, a river with bridges, a gas station with a small parking area, factories and a road up a mountain. About 2.5 km wide, the ring is 6.3 km. The robot of the test needs less than 3 minutes for one lap.

**Decided by the owner on 2026-12-28:** Japanese look instead of a European one. The old town has about half the streets of the sketch, and wider ones. Wide crossings. The river flows on under the ring in the east. Of the roads that leave the map some are gone, the others end at road works. No waterfall. Nothing is built outside the ring except the mountain road: only light ground there.

**After the first look, the same day:** the ring is an elevated road with real junctions, no roundabouts. No houses along it. The parking area was much too big: now a gas station with a small one beside it. Heavy models are not used.

**The ring:** 8 m high on pillars, two roads with a gap between them, each 13 m wide and for one way (left-hand traffic: the outer one goes clockwise). No street below it any more: a normal street 62 m inside joins the ends of the city streets. Four exits to the city (north, east, south, west) are diamonds: four ramps each that come down beside the ring and end at the big street that crosses below. In the north-east and south-west a road leaves the city: both are trumpets, with two bridges at 16 m, two direct ramps, a loop of 270 degrees with a radius of 36 m and a ramp around it. No ramp crosses another. They end at road works with room to turn around. Arrows, edge lines, green signs and yellow markers show the way. Diamond and trumpet are the usual types in Japan; all measures are our own, made for drifting.

**Order of work:**
1. (built) **Grey city**, `tools/city.html`: streets, walls and boxes, to feel size and corners. The ground is flat, also the mountain road, which goes below the ring for now.
2. (built) **Neon centre** with the full look, `src/world/neon.js`. The houses are 21 models from Polyfork (CC BY 4.0, one credit line each in `assets/city/CREDITS.md`), packed by `tools/bake-city.mjs` into `assets/city/kit.bin`; the signs use DotGothic16 (OFL). Within 170 m the models are drawn, farther away boxes with painted windows. Measured at 1920 x 1080 on the owner's computer, with 60 steps a second: 8 ms a picture in the centre, 5 ms on the ring, 8 ms in a drift with smoke. On the first drive through the centre 15 of 500 pictures took more than 16.6 ms, the longest 50 ms; not measured on a phone. When the city enters the game, its credits have to be added to `THANKS` in `src/game/game.js`.
3. (built) **Old town, river, factories, homes**, `src/world/town.js`; the houses are drawn by `placeHouses()` in `neon.js`. 27 more Polyfork models, chosen and placed by the tables `TOWN` and `YARDS` in `src/rules/city.js` (a yard is a piece of ground with several things on it: the temple with its pagoda, shrines, containers, tanks, chimneys, cranes). Every square of 96 m shows its models close by and one drawing order of plain boxes from far away. The old town has paved streets, wooden rails and lanterns; homes have gardens, poles and wires. The river is painted at height 0, but its shader follows the look down to the water 3.6 m below, with the wall, the lamps and lit windows mirrored in it. The three big bridges have red arches. At 1920 x 1080 on the owner's computer a picture takes 7 to 9 ms on average in every part; on the first drive through the old town 12 of 300 took more than 16.6 ms, the longest 30 ms. The page is ready after about 5 seconds.
   After the owner's test drive on 2026-12-28: calm paving in the old town that ends at the edge of a crossing, nine more streets through blocks that were too big, two wide places to drift in (`yard` between the factories with four containers, `shop` in front of the big shop), bushes along the walls, trees along the streets and small woods inside the blocks (`makePlants()` of the other maps, far trees are pictures).
4. (built) **Mountain road and tunnel**, `src/world/mountain.js`; the numbers are in `src/rules/city.js` (`SUMMIT`, `TUNNEL`, `land(x, z)`). The road climbs 122 m in 1.9 km, evenly, with less slope in tight bends, up to a view point over the city. The land follows the heights of the road, never reaches a house or a street, and is open towards the city below the view point. The ring goes through the mountain in two tubes of about 460 m, lit by the same map of floodlights as the city; that map now also holds the height of the ground below a lamp (`base`). About 4,900 trees and white rails. The road is 1 m wider on each side than before, to drift in the hairpins. At 1920 x 1080 on the owner's computer a picture takes 7 to 11 ms on average on the mountain, at the view point and in the tunnel, the longest 24 ms.
5. (built) **Outside the ring**, `src/world/country.js`: fields, rice paddies, woods, farms and greenhouses, wished by the owner on 2026-12-29. One shader paints the ground from a table of fields. Rolling hills (`makeHeights()`, a net of 30 m, up to 96 m) carry them; the land stays flat at the ring, the river, the roads out of the city and the mountain road. Far away stands one huge mountain with snow, behind the city when you look from the view point, and a fog hides everything from about 1.5 km on (`uFar`, 2.8 km from high up; off on the other maps). 
   Built on 2026-12-29 too: **road works** at both places where a road leaves the city (`src/world/works.js`: striped wall, unfinished bridge, digger, crane, running lights; none of it can be touched), **rain and winter** for every surface of the city (`SNOW` and `deckMaterial()` in `neon.js`; the tunnel stays dry), and the city as **third map**: `src/world/downtown.js` puts the scene together for the game and for `tools/city.html`, `cityRoad()` in `src/rules/city.js` stands in for the road that the game asks (s is z, d is x) and holds the places to start at. Only free driving there, no clock and no medals; the best drift is saved for each car and season. The **FPS box** (`src/ui/fps.js`) works on every map, on from the start in the city, with a switch in the menu and the key F. At 1920 x 1080 on the owner's computer a picture takes 7.5 to 10 ms on average, also in rain and snow; 3 of 1050 took more than 16.6 ms, the longest 39 ms.

**Models from the owner** (82 files in `incoming/city` of the main folder, looked through on 2026-12-28, none used yet): good and light are the office, the shop with offices, the flats, the glass tower, the torii, parked cars, cones and small street things. The convenience store, the laundry and the capsule hotel fit best but need fewer triangles. No wooden houses, factories, lamps or vending machines among them: those are built in code. The files say nothing about a licence, so where each one comes from has to be known before it goes into this public repository.

Not planned for now: traffic, streets over streets inside the city, parking on several floors.

**How it works:** `src/rules/city.js` has the streets in pixels of the sketch; `K` (metres for a pixel) makes the city bigger or smaller while the streets keep their width. A car may be wherever it is near enough to a piece of a street, so crossings need no rule of their own. Every point of a street has a height, and only pieces within 2 m of the height of the car count, so one road can run above another. Walls are worked out once along the edges of all roads together, wherever no other road goes on, and the car touches these same walls: what you see is what you hit. `walls()` in `src/game/run.js` keeps it there, with the same feel for a hit as on the other maps. `tests/city.test.mjs` checks that every street can be reached and that no house stands on one.

## 13. The coast road (planned on 2027-01-02, built, not in the game yet)

After the owner's sketch. One open road from a cliff top through a canyon, past a fishing village, over the sea and out to a lighthouse. Owner, 2027-01-02: **no tunnel**, **more bends** than in the sketch, first a grey map, and own models for it. Key `coast`; the name "Coast Road" is a working name. The place is invented: no map data, no heights from outside.

### The road

Numbers only, in `src/rules/coast.js`. Points in metres, x east, z south, in driving order:

```
[[-74,15],[0,0],[93,-31],[170,-35],[231,13],[287,83],[361,105],[422,61],[481,13],[551,28],[620,35],[685,-17],[655,-92],[570,-135],[511,-203],[518,-265],[564,-265],[596,-203],[642,-172],[679,-216],[648,-287],[577,-324],[551,-387],[485,-424],[437,-494],[472,-557],[551,-538],[601,-483],[666,-498],[722,-464],[729,-394],[792,-357],[851,-350],[877,-290],[847,-228],[897,-172],[995,-191],[1021,-133],[956,-92],[875,-55],[838,13],[857,93],[897,157],[966,209],[1055,216],[1134,172],[1178,93],[1234,22],[1323,-9],[1388,-68],[1428,-148],[1508,-203],[1610,-198],[1684,-129],[1706,-28],[1732,65],[1795,120],[1869,94],[1909,24],[1883,-50],[1924,-117],[1994,-146],[2031,-207],[2002,-268],[1933,-287],[1850,-294],[1758,-298]]
```

A Catmull-Rom curve through them (the two ends doubled, 30 steps for each piece), cut into steps of 2 m, smoothed 160 times with `(before + 2 x point + after) / 4` while the ends stay, then cut into 2 m again. That gives 5,198 m, 22 bends, the tightest 28 m (Haruna: 11 m), and no two legs closer than 63 m. Start line at s = 80, finish at s = 5,030; the rest is room to stop.

| s, about | Place | What is there | Half width |
|---|---|---|---|
| 0 to 950 | Cliff sweepers | Four long bends left and right, sea on the right, rock on the left | 5 |
| 950 to 2,800 | Canyon | Hairpins up to the top at 1,830, then quick bends down. Rock walls, a small river at the bottom. It reaches the sea west of the village and never crosses the road. No sea to be seen | 5, in hairpins 6.5 |
| 2,800 to 3,420 | Fishing village | One long left bend past the houses, not through them: houses outside, harbour inside. Side streets are only for looks and are closed | 5.5 |
| 3,420 to 3,820 | Bridge | An S over the water, rails on both sides, pillars in the sea | 5.5 |
| 3,820 to 4,290 | Long drift bend | One right bend of 146 degrees, radius about 150 m. The widest piece | 7 |
| 4,290 to 5,198 | Headland | Turn around the point, two bends, lighthouse at the finish | 6, last bend 6.5 |

Widths change over 40 m, never in a step. Kerbs, tilt in the bends and the exact widths are judged by driving.

Height above the sea, in metres, with a soft line between: s 0 to 250: 4, 450: 10, 700: 24, 950: 38, 1,600: 70, 1,830: 84, 2,050: 84, 2,700: 40.5, 3,140: 7, 3,420: 6, 3,600: 13, 3,820: 18, 4,290: 7, from 4,600: 4. Steepest 7.6 %, down into the village (Haruna: almost 10 %).

### How it is built

- One road with s and d, so it uses `makeRoad` in `src/rules/road.js` with a line and heights made by code, and not the many streets of the city. Runs, medals and the leaderboard can then follow later.
- `makeRoad` gives every open road the parking area and the gorge bridge of Haruna (`PARK`, `BRIDGE`). A line must be able to say that it has none; without a word from the line everything stays as it is for Haruna.
- Its own picture in `src/world/coast.js`. Nothing of Haruna's `src/world/` is changed for it.
- Loaded only when it is chosen.

### Trees and plants

The owner does not want many cherry trees again (2027-01-02). So the coast gets its own look:

| Where | What |
|---|---|
| Cliffs, headland, harbour | **Coast pine**, the main tree: 5 to 9 m, leaning away from the sea, crooked trunk, flat dark green layers. New, made in code |
| Canyon | Cedars, as on Haruna, with some green leafy trees and a few maples |
| Village | Single pines, small green trees, blue hydrangeas at walls and fences. At most two cherry trees on the whole map, both here |
| Edges of cliffs, beach | Low bushes bent by the wind, dune grass. Much bare rock |

Few and in groups: the sea must stay visible. No falling petals.

### Sky and fog

The owner wants the sunset on the sea side and fog at the horizon (2027-01-02). `view.course = 2` puts the evening sun in the east-south-east, over the sea; the moon stays where it is on the other maps. `U.uBank` and `U.uFar` make the fog. These, `U.uMist`, `U.uFloodTop`, `U.uHaze` and the map of the floodlights are global. They need not go back: another map loads the page again.

### After the owner's drive of the finished map (2027-01-02, evening)

This wins over the tables above.

- **Cliffs:** no bushes stuck on the rock and no grass on it. Only rock, with a better texture that stays still while you drive.
- **Start:** the ridge between road and sea goes away. The shore there is a flat beach of sand, so the road starts low beside it and climbs later, towards the canyon.
- **River:** its beginning is hidden, it comes out of the mountain. No torn ground and no trees in the water.
- **Mountain tops:** smooth ridges, not a row of teeth.
- **After the bridge:** the road goes down close to the sea and ends beside a sandy beach. The empty plain inside the headland gets filled.
- **Detail everywhere** as rich as on Mount Haruna.

- **Close to the sea** (owner's reference photo, the same evening): nothing but the rail and a narrow strip between road and water. Flat sand to s 350, then the road climbs onto a cliff. Warm rock above, dark wet rock at its foot, reefs and white surf.

Built on 2027-01-02, waits for the owner. The heights are the ones in the line above; the line and the widths stay. How it works now:

- The shore follows the road: `NEAR` in `src/rules/coast.js` says how many metres the water is away. At s 100, 300, 500, 700, 900: 26, 25, 15, 20, 23 m from the edge of the road; from 4,000 to the end 24 to 34 m, except behind the lighthouse.
- The ground is a net of 5 m (`coast.net`), smoothed, each square split along the crest, so there are no teeth. Beside the road lie finer strips (`coast.strips`) from the road's edge outwards. A rock face in a strip is built layer by layer, `LAYER` and `shift` are the same in the shape and in the shader.
- What the ground is made of is decided in numbers for each corner (`zone`), not in the picture. Every mark on the rock hangs on its place in the world and goes away at its own distance. Nothing may look at the size of a screen point there (the concrete of the village still does), that was the crawling.
- Around the village (`at.old`) the ground keeps its first formula, or houses would move.

After the next drive, same evening: the owner likes the cliffs and looked everywhere. Out: the nets on the canyon walls and the kerbs after the bridge. In: sounds around you. Surf from the nearest water (`coast.surf`), gulls by day near the sea, the harbour at the boats, the stream in the canyon, wind, rain, insects and the other birds as on the other maps (`src/sound.js`, `assets/sound/shore.bin`).

### Stages, each ends with the owner's yes

1. (done, the owner drove it on 2027-01-02 and likes the shape) Grey map on `tools/coast.html`: ground, sea as a flat plane, walls, boxes for houses, pillars and the lighthouse. Free drive, places to jump to. Change the shape now.
2. (done, approved the same day without the nets and with more rocks) Models, made by ourselves, shown on a page of their own beside a car. At the same time as stage 1.
3. One finished place in the full look: the harbour with the bridge. Sunset, night, rain, winter. **Measure the speed here**, sea and far views are the risk for phones.
4. (done, the owner accepted the look on 2027-01-02) Everything else, place by place. What stands where: `src/rules/shoreside.js`, its picture: `src/world/shoreside.js`. The river falls 19 m at s 1,450 and can be seen from the road there; the headland is flat, so the lighthouse shows from the bridge on. The harbour keeps its own random numbers: new things get a generator of their own.
5. (built on 2027-01-02, waits for the owner) Into the game: key `coast`, free drive from six places, no clock. Saved names end in `-coast`. The finished ground lies in `assets/coast/ground.bin` (166 kB, `node tools/bake-ground.mjs`), which saves about 0.3 s of 1.1 s on the owner's computer; without the file, or in an old browser, the page makes the same ground itself. The announcer has no line for the name of this map yet.
6. Later: runs with a clock, medals, leaderboard and the way back (reverse).

## 14. The roads in reverse (2027-01-02)

The owner asked for every map in reverse. Under Type of race stands Direction, Normal or Reverse, for Haruna, the circuit and the coast. The city has no single road, so there is nothing to turn round.

- `bothWays()` in `src/rules/back.js` wraps the road: s counts from the other end, left is left of the car again. Driving, points, cameras, the small map and ghosts use it and know nothing of it. The world is built on the road below, `road.road`. `head()` in `src/game/run.js` turns it before each run, in the menu it is never turned.
- The runs are called `upper-back`, `lap-back` and so on, with their own bests, medals, ghosts and leaderboards. The run of the day stays in the normal direction.
- Clock goals are the same: a robot needs the same time both ways. For points it gets 60 % on the upper half and 80 % on the whole road, so those goals are lower.
- The wrong way in a run earns nothing after the first 3 s (`tests/back.test.mjs`). In the free drive every drift counts, in any direction, as before.
- The coast has only free drive until now, so its reverse is free drive too. Its places are turned round by `sectionsOf()`.
