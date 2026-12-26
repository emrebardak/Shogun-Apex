# Touge: game plan

A drift game for desktop browsers. One mountain road, Mount Haruna in Japan, 7.7 km long, driven downhill at sunset in 3D pixel art.

Status: **approved. Stage 1, third round: first drift mechanic again but a bit easier, calm brake, handbrake with more grip, racing line and shorter runs.** Version 2: real drifting with spins, manual gearbox, parking area at the top.
Research behind this plan: [driving](../research/driving.md), [sound](../research/sound.md), [models](../research/models.md), [route](../research/route.md). Car model rules: [CAR-MODEL-GUIDE.md](CAR-MODEL-GUIDE.md).

Marks used here: **measured** = calculated from real map data. **calculated** = real map data plus my guess for grip. **starting value** = a guess that nobody has driven yet, to be tuned in your test drives.

---

## 1. What I need from you

### Decisions (my choice is first, an "OK" accepts all of them)

| # | Question | My choice | Why | Other option |
|---|---|---|---|---|
| 1 | Where is the finish? | **7.7 km**, at the top of Ikaho's old stone steps | Most natural end, and before the town with its traffic lights | 8.6 km, at the Ikaho traffic light |
| 2 | How wide is the road? | **8 m, and 10 m in hairpins.** The line of the road stays exact | A 4.5 m car that slides sideways needs room. The real road is described as fairly wide, with three lanes in places, but no source gives its width in metres | Real width, clearly harder |
| 3 | Where is the sun? | **Chosen for the picture:** low in the north-north-west | The real sun is behind the driver, and the mountain keeps most of the road in shadow. With my choice the sun is in view in about a third of the whole road and in more than half of the hairpin part (measured from the road's direction only; hills and trees will hide it sometimes) | True midsummer sun: seen much less |
| 4 | Which season? | **Early autumn:** red and orange maples between dark green cedars, golden grass | Most colour, which you asked for. This replaces the midsummer idea from my earlier message | Midsummer, all green, with the evening cicadas |
| 5 | Which cars first? | **Two free models, cleaned up by me** (section 6). If they are not good enough, I build the cars myself | You asked for free models first. **The model researcher advised the opposite:** build both, because no free model has all parts separate. I open both files first and tell you the result before anything else is built | Build both from the start |
| 6 | Downloads | The list in section 11 | | |

### Things only you can do

1. **Download one car model** (R34 type) from Sketchfab, because it needs a free account. I tell you where to click. If you don't want an account, I build that car.
2. **Test drive** at the end of stages 1, 2, 4 and 5, and say what feels wrong.
3. **Listen** to the sound test page in stage 3. I cannot hear.
4. **Read the Turkish text** once in stage 5.

---

## 2. The game in short

- You start in a parking area at the pass, 1170 m high. There you look at your car and the view, choose car, colour and gearbox, and practise. Then you drift down to Ikaho.
- **Drift run:** points and a clock. Best score and best time are saved in the browser, for each car.
- **Free drive:** no points, no clock, start at one of four places on the road.
- A perfect run would take about 5 minutes (calculated). A normal one will take 6 to 8.
- The road has four sections with a time for each, so a long run has small goals:

| Section | From, to | What it is like |
|---|---|---|
| 1. The pass | 0 to 2.6 km | Parking area, water tower, first hairpin at 0.75 km, forest |
| 2. The view | 2.6 to 4.9 km | Takane viewpoint, open valley side, fast corners, sharp turn at 4.3 km |
| 3. The hairpins | 4.9 to 5.8 km | Four hairpins in a row, the heart of the map. The famous "five" are four in reality |
| 4. Down to Ikaho | 5.8 to 7.7 km | Faster and wider, a bridge at 7.3 km, one last hairpin, the town lights |

**Not in the first version:** customizing cars, other drivers, traffic, damage, gamepad, phones, online scores, night, rain, a second map.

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

**Risks already checked:** at 10 m width the edges do not cross each other even in the tightest corner. Hairpin legs lie close together, so the game searches your place on the road only near your last place. Otherwise the car could jump to the road next to it. Where two legs are only 21 to 23 m apart, there are up to about 9 m of height between them, so those places get high retaining walls, and each piece of ground follows only its own leg.

**Real details from the sources**

- Corner signs that count down from No.30 to No.1. Only No.23 (the viewpoint) has a sure place, so the others are spread over the biggest bends.
- Low speed bumps in the lower part. You feel and hear them, but they never throw the car.
- The deep gutter on the inside of a corner in the lower part, famous from drivers who put a wheel in it. Here it is only to look at; using it could come later.
- Three lanes in parts of the lower section, where the map says so: up to 11 m wide.

---

## 4. Driving

**Goal: real drifting, not too easy, not too hard.** The car slides because its rear tyres lose grip, not because the game switches to a "drift mode". You balance it with throttle and steering, and you can spin.

How I know it is right, with you as the judge:

- in the first 10 minutes you spin a few times, but understand why
- after about 10 minutes you hold one hairpin drift from start to end
- after about an hour you connect all four hairpins

### Keys

| Key | What it does |
|---|---|
| `W` / `↑` | Throttle |
| `S` / `↓` | Brake. In automatic also reverse when standing |
| `A` `D` / `←` `→` | Steer |
| `Space` | Handbrake |
| `E` / `Q` | Gear up / gear down (manual) |
| `F` | Clutch kick: a short shock to the rear wheels that starts a drift |
| `R` | Back on the road. Hold to restart |
| `V` | Look around, when standing in the parking area |
| `H` | Hide all texts |
| `Esc` / `P` | Pause |
| `M` | Sound off and on |

`Ctrl` and `Shift` are left free on purpose: `Ctrl` + `W` closes the browser tab, and pressing `Shift` five times opens a Windows message.

### Gearbox

You choose **automatic or manual** in the parking area. It is saved.

- AE86 type: 5 gears. R34 type: 6 gears. Real gear ratios of both cars.
- The gear matters in a drift. Too high: no power, the slide dies. Too low: the revs hit the limit and the car gets nervous. Second and third are the drift gears.
- Shifting takes about a fifth of a second without power. That moves weight forward and can help to start a slide.
- Shifting down is refused when the engine would turn too fast. You hear a short click.
- Reverse: gear down from first while standing.
- The screen shows the gear large, with a rev bar that flashes when it is time to shift.
- Automatic keeps its gear while you drift, so it never shifts in the middle of a slide.

### Drifting

- **Start:** handbrake, clutch kick, a hard flick left and right, or simply too much throttle in second gear.
- **Hold:** more throttle gives more angle and a wider line. Less throttle brings the car back. Counter-steer to catch it.
- **Connect:** lift off, let the weight swing over, catch it on the other side.
- **Mistakes:** too much throttle or a late counter-steer ends in a spin. Lifting off suddenly makes the car snap back. A spin costs time and the open points, nothing else.

### Help that stays hidden

Keys are only on or off, so a fully real car would be undriveable. The game helps in four places:

1. **Front wheels turn partly into the slide by themselves,** as they do in a real car when you loosen the wheel. About a third of the counter-steer is done for you, the rest is yours.
2. **Keys work softly.** Steering and throttle move quickly but not at once.
3. **A soft edge.** From about 50 degrees the car resists turning further. From about 65 degrees it spins.
4. **Tyres lose grip gently** past their limit, not suddenly.

### After your test drives

A full arcade layer was tried and taken out again: you liked the first drift mechanic better. What stays from your wishes:

- **A bit easier:** help is **one number**, from 0 to 1. It now starts at 0.45, the first version had 0.3.
- **Foot brake:** it only makes the car slower. It never turns the car and never starts a slide.
- **Handbrake:** the rear wheels do not lock fully, so the rear keeps more grip. A short pull gives a smaller angle, a one-second pull no longer spins the car.

### Racing line

Arrows on the road along the smoothest way. Green: throttle. Yellow: lift. Red: brake now. The colour compares your real speed with the speed the corner allows, so it also shows where braking must begin. During a slide it allows more speed. Key L turns it off.

### Runs

Upper half (0.09 to 3.8 km), lower half (3.8 to 7.7 km, with the hairpins) and the whole road. Each keeps its own best time for each car.

### The two cars (starting values)

| | AE86 type "Suzume 1600" | R34 type "Raijin GT" |
|---|---|---|
| Character | Light and nervous. Swings quickly, needs speed and good timing | Heavy and strong. Slides wide, pulls itself out with all four wheels |
| Weight, wheelbase | 940 kg, 2.40 m | 1560 kg, 2.665 m |
| Power | 180 PS. The real one has 130, too little to hold long slides | 280 PS, as on paper |
| Driven wheels | Rear | Rear. Up to 22 % goes to the front when the rear slips |
| Highest revs | 7700 | 8000 |
| Gears | 3.587, 2.022, 1.384, 1.000, 0.861, final 4.30 | 3.827, 2.360, 1.685, 1.312, 1.000, 0.793, final 3.545 |
| Tyre grip front, rear | 1.06, 1.00 g | 1.08, 1.00 g |
| Grip left when sliding | 85 % | 85 % |
| Most steering | 40° | 36° |
| Easier for | playing after some practice | the first runs |

The names are invented (sparrow, and thunder god). You can change them.

### The rules inside

- 240 steps a second, apart from the picture, so it feels the same on every screen.
- The car has forward speed, side speed and turning speed. The front and rear axle each have one tyre force that depends on how much they slide. Ideas come from Marco Monster's paper and `carphysics2d` (MIT).
- The rear wheels have their own turning speed, driven by engine and gear. Pushing and holding sideways share the same grip, so wheelspin makes the rear slide.
- Weight moves forward under braking and back under throttle.
- Below about 18 km/h it changes softly to simple steering, because tyre formulas shake at low speed.
- Full gravity along and across the slope.

This replaces the simpler model from the first version of this plan, where the game controlled the angle and a spin was impossible. The notes in `research/driving.md` describe that older idea; camera, points, smoke and borders from there are still used.

**Two risks:** this kind of driving needs more tuning, so stage 1 will take more rounds with you. And real hairpins are slow, about 45 km/h even when driven perfectly (calculated). If that feels boring, I change grip or width there, not the shape of the road.

### Hitting the border

You slide along it. A light touch costs little speed, a hard hit up to half. A hard hit can also turn the car. If you stand still against a border for 3 seconds, a hint shows `R`.

### The parking area at the top

The game starts here. The map shows a real free parking place 40 m after the start, next to the pass, so it goes exactly there. I make it larger, about 45 x 30 m.

- **Look at the car:** drag with the mouse to go round it, wheel to zoom from 3 to 15 m. You see it in the sunset, with lights on and the engine running quietly.
- **Look at the view:** trees are open towards the sun and the valley, with mountain layers behind. A railing, a bench, vending machines with warm light, the water tower, a map board, and a small torii near the road. The real map has the tower, and a torii 150 m away.
- **Choose here:** car, colour, gearbox, drift run or free drive. No separate menu picture, you are already in the world.
- **Practise here:** enough room for circles and figure eights, without points.
- **Go:** drive out to the road. The clock starts at the line by the water tower.
- `H` hides all texts, for a clean picture.

This look-around camera works only while standing. While driving there is one chase camera, as you wanted.

---

## 5. Camera

One chase camera, as you asked.

- 6 m behind the car, 2.2 m up (starting values).
- It follows a mix: 65 % direction of travel, 35 % direction of the car's nose. So in a drift you see the side of the car, and the camera swings to the outside.
- It looks partly to the point where the road will be in half a second, so it turns into the corner before you do.
- The view opens with speed: 56° to 64°.
- A small roll in drifts, a short shake on hits. A setting turns shake and roll off, for people who get sick.
- It never goes through walls, rock or ground.
- Everything is smoothed in a way that does not depend on the frame rate.

---

## 6. Cars

**Plan A, free models with licence CC BY (author named in the credits):**

| | Model | Why this one |
|---|---|---|
| R34 type | [Mitya Petrov](https://sketchfab.com/3d-models/nissan-skyline-r34-gt-r-collab-ed93a7945368404285b16cffb5888a43), 6.2k triangles | Four separate wheels, 14 materials (good for colours and lights), no textures, no logo seen, no sign of being taken from a game |
| AE86 type | [IvOfficial](https://poly.pizza/m/ZEFWmOPSgh), 12k triangles | Many separate parts, right size. But only one material with one small picture for all colours, so I must split it by colour. Has real lettering, which I remove. **The less certain one of the two** |

**First step after your OK:** I open both files and list parts, materials, logos and holes. The question is whether paint, glass and tail lights are separate. If not, colours and brake lights would not work, and that car goes to plan B. You get the answer before stage 1 starts.

I look for: hidden logos, holes, part names, and any sign that it comes from another game. Then `tools/bake-car.mjs` gives parts and materials the names from the model guide and removes lettering.

**Plan B:** I build the car from code with a small script, using the real measurements. No Blender needed. **Plan C, later:** your own model.

All three go through the same door: `assets/cars/ae86.glb` and `r34.glb`, checked by `tools/check-car.mjs`. Changing the model never changes the driving.

**Colours:** four per car. AE86 type: white and black, red and black, silver, mint. R34 type: deep blue, white, silver, sunset orange.

**What moves:** wheels spin and steer, body leans in corners and dips under braking, brake lights glow, pop-up lights are up, exhaust flames.

**Honest note:** free models found under this licence can still be copies of something, and I can only look for signs. The credits page will also show the original model names, which contain real car names.

---

## 7. Look

Base: your pixel kit from Coralin. One art pixel is 2 screen pixels, 960 x 540 on your screen. WebGL2, and the same Three.js version as Coralin (r184), because the kit changes that version's shaders.

### Changes to the kit

| What | Now | New |
|---|---|---|
| Sun direction | Fixed inside `setTime` | Given by the map: about 340° (north-north-west), 11° high |
| Time of day | Noon, sunset, night | Only sunset, so loading is shorter |
| Shadows | 30 m around one point | About 45 m, moving with the car in whole texels |
| View distance | 0.1 to 800 m | 0.5 to 3000 m. The near limit must grow too, or far guardrails flicker |
| Fog | Starts at 20 m, far too thick for driving | Starts at 60 m and much thinner, in steps, warm towards the sun and violet away from it |
| Outlines | Up to 60 m | About 90 m, then fading |
| Sky | Smooth colour steps | Also long flat clouds lit from below |
| New colour ramps | | Asphalt (violet grey), cedar (blue green), dry grass (gold) |

### The world

| Part | How |
|---|---|
| Road | Drawn by the shader from distance and side position: centre line, edge lines, grooves in corners, patches, old tyre marks. No texture needed, always sharp |
| Ground | Real height map. Fine (2.5 m) near the road, coarse (20 m) far away. Close to the road the ground is pulled to road height, so it never pokes through |
| Trees | Cedars built from code. **Cherry trees in pink (your wish)** and maples from the twisted trees of the Stylized Nature MegaKit, bushes, ferns and rocks from the same pack. Loose petals in the air. The season is open again: cherries bloom in spring, not in autumn. Thousands of copies, simple flat ones far away. Fallen leaves on the road edge that fly up behind the car |
| Roadside | Guardrails, concrete walls, gutter, orange corner mirrors, arrow signs, poles with wires, Japanese road signs |
| Places | Water tower at the start, Takane viewpoint with parking and vending machines, bridge at 7.3 km, stone steps and small inns with warm lights at the finish |
| Far away | Real mountain shapes in flat violet layers, and the cone of Haruna-Fuji |

Yellow centre line, mirrors and wall positions are typical for such roads but not checked on photos of this one.

### Tyre smoke

- Up to 256 soft round puffs. Each rear wheel sends more of them the bigger the angle is.
- They grow from half a metre to over two metres in 0.9 s, slow down, rise a little and drift in the wind.
- Shaded like balls with our tones: warm white in the light, violet in the shade, **bright gold edge when the sun is behind them**.
- Solid in the middle, breaking into the even dot pattern at the edge. No half see-through pixels, so it stays pixel art.
- Smoke hides outlines behind it, fades where it touches the road, and shows a little of the brake light red.
- Dark tyre marks stay on the road, the oldest disappear first.

### Screen texts

Pixel font Jersey 10 (has Turkish letters), square corners, hard shadows, one accent colour: sunset orange. While driving you see: speed, gear, revs, drift points with multiplier, time, and a small line of the road with your place on it. Nothing in the middle of the screen.

---

## 8. Sound

Real recordings only, cut from the files in section 11.

- **Engine:** idle, four loops under throttle and three without, for each car. Two neighbours are mixed by revs. Gear changes drop the revs like the real gear ratios.
- **R34 type:** turbo whine is inside the recording, blow-off sound when you lift.
- **Drift:** a light and a hard screech, mixed by slip, never quite the same twice.
- **Also:** exhaust pops when you lift off or shift at high revs, handbrake, gear click, scraping and hits, wind that grows with speed, forest and birds when you are slow. The evening cicada only if you choose summer.
- **Loops:** repeated inside the file, not from its start to its end, because MP3 adds a small gap there.
- **Missing for now:** clean turbo whistle and tyre rolling. I leave them out rather than make them from noise.
- **Weak point:** the engines are other cars of the same type (a Renault four-cylinder, a Toyota Supra). The Supra page warns of some distortion.
- **Music:** off the list for now. Three free synthwave options are saved in the research if you want it.

---

## 9. Points

- Points each second: `100 x speed (0.5 to 2) x angle (0.5 to 1.7)`, from 10° and 29 km/h.
- Multiplier: plus 1 for every 2 seconds of drift, up to x5. You have 1.5 seconds to connect the next drift.
- Close to the guardrail: x1.5 under 1 m, x2 under 40 cm.
- When a chain ends cleanly, its points are banked. A hard hit or a spin loses the open chain, never the banked points.
- Saved in the browser: best score, best time and best section times for each car. If the browser blocks saving, the game still runs.

---

## 10. How it is built

Plain JavaScript, no build step, like Coralin. Copied from there: Three.js, the small local server, the language system, the font.

```
index.html
data/    road.json, heights.bin, ROAD-LICENSE.txt
assets/  cars, trees, sound, font
lib/     three r184 and loaders
src/
  main.js            start, loop, game states
  keys.js  camera.js  sound.js
  rules/   road.js  car.js  score.js        no graphics, tested alone
  look/    kit.js  smoke.js  marks.js
  world/   ground.js  roadside.js  trees.js  places.js
  cars/    cars.js                          numbers of both cars, loading, moving parts
  ui/      menu.js  hud.js  lang.js
tools/   dev.mjs  bake-road.mjs  bake-car.mjs  check-car.mjs  cut-sound.mjs
tests/   road  car  score  lang
```

**Rule:** `src/rules` knows nothing about graphics. It gets keys and time and gives back numbers.

**Tests (`npm test`)**

- Road: length, no crossing edges, no step in height, place search never jumps to the neighbour road.
- Car: 10,000 random key presses never give a broken number and never leave the road, and the car can always drive on after a spin. Same result at 60 and 165 pictures a second. A simple computer driver gets both cars from start to finish, and holds a 30 degree drift in a circle for 5 seconds with keys only. Without counter-steer the same drift must end in a spin.
- Gears: shifting up and down, refused down-shift, reverse, rev limit, automatic keeps its gear in a slide.
- Points: chains, multiplier, loss on a hit.
- Languages: every text has a Turkish version.

**Speed goals**, measured on your computer's built-in AMD chip, not on the RTX:

- under 8 ms per picture at 1920 x 1080
- at most 600,000 triangles and 250 draw calls at once
- first load under 10 s and under 15 MB, no visible stop while driving
- on screens faster than 120 Hz the game draws every second picture (82 on your 165 Hz screen), for less heat

---

## 11. Downloads

Your OK on this plan covers this list. Anything else, I ask first.

| What | From | Licence | Size |
|---|---|---|---|
| AE86 type model | [Poly Pizza, IvOfficial](https://poly.pizza/m/ZEFWmOPSgh) | CC BY 3.0 | not shown, I tell you |
| R34 type model | Sketchfab, Mitya Petrov (**you download**) | CC BY 4.0 | shown on the page |
| Stylized Nature MegaKit, in `incoming/` (you approved it) | [Quaternius, itch.io](https://quaternius.itch.io/stylized-nature-megakit) | CC0 | 99 MB, only the used plants go into the game |
| Maples, pine, rock, pole, cone | [Poly Pizza, Quaternius](https://poly.pizza/m/iGFtQd0PJO) and others in the research file | CC0 | not shown, I tell you |
| Height map tiles, about 13 fine ones, and a few coarse ones for far mountains | Japan's map office (GSI) | free with credit, see section 13 | about 1 to 3 MB |
| Vending machine | [Poly Pizza, Don Carson](https://poly.pizza/m/0CX6wj64Swu) | CC BY | not shown, I tell you. If it has drink brands, I build one |
| 4 to 6 Japanese road signs | Wikimedia | public domain in Japan | about 5 KB each |
| 14 sound recordings as MP3 previews | Freesound, no login needed | CC0, four of them CC BY 4.0 | about 16 MB together, about 2 MB after cutting |
| Evening cicada, only for summer | Wikimedia, Σ64 | CC BY 4.0 | 1.1 MB |
| Japanese font for signs, only used to draw pictures of signs | Google Fonts, DotGothic16 | OFL | a few MB, not shipped |

The original Freesound files sound better than previews but need an account. If an engine sounds dull in stage 3, I ask you to download just those two.

---

## 12. Stages

Each stage ends with something you open and try. **I stop there and wait for you.**

### Stage 1: driving feel
Grey road without scenery, but already the whole 7.7 km with real heights. Simple box car, both sets of car values, automatic and manual gearbox, camera, borders, tests. It starts in the flat parking area, where you can practise circles, and keys 1 to 4 jump to each section. A slider sets the amount of help.
**You:** drive it. Can you start a drift on purpose and hold it? Too easy or too hard? Are the gear keys comfortable? Hairpins too slow? Fast corners good? Wide enough? Camera good? Is the full run too long? We repeat until it is fun. Everything else depends on this.

### Stage 2: the look
The hairpin part, 4.9 to 5.8 km, and the parking area, finished: sunset, ground, trees, walls, rails, smoke, tyre marks, both cars.
**You see:** both cars in the parking area at sunset, then you drive the hairpins.
**You decide:** colours, pixel size, cars good enough or plan B.

### Stage 3: sound
First a simple page with a button for every sound and a slider for engine revs. You mark good and bad. Only then the sounds go into the game.

### Stage 4: the whole mountain
The look of stage 2 on all 7.7 km, with the four sections and their places. A full run by the computer driver, speed measured on the weak chip, every place looked at once.
**You:** drive from top to bottom. Which part is boring, which corner is unfair?

### Stage 5: the game around it
Choices in the parking area, drift run and free drive, points, saved bests, result screen, pause, settings (sound, shake, detail), a short tutorial that ends each step when you really do it, English and Turkish, credits.
**You:** play as a new player, and read the Turkish.

### Stage 6: finish
Faster loading, checks in Chrome, Edge and Firefox, clean-up, README. What I could not test is listed for you.

### Later, each only if you want it
Going online, garage with parts, rival or ghost, second road, music, night.

---

## 13. Before it goes online

None of this stops us from building and playing on your computer.

1. **Height data.** Japan's map office allows use with credit, but a public game with processed heights inside may need an application. **Way out:** Europe's free Copernicus height map. I checked that the file for this area exists (2 MB). It is coarser (30 m), so the road would need more smoothing, and the ground would be softer. `bake-road.mjs` can use either one. We ask the office or switch, before going online.
2. **Road line.** OpenStreetMap must be named in the game with a link, and `road.json` stays available under its licence (ODbL). Our code and art are not affected.
3. **Credits page** for every CC BY model and sound, with a note that they were changed.
4. **Names.** No real car names in the game itself, and nothing from Initial D: not "Akina", not the tofu shop, not the car's lettering.
5. Private repository, security check and link preview, as in your earlier games.

This is not legal advice.

---

## 14. Biggest risks

| Risk | What I do |
|---|---|
| Driving is too hard, too easy or not fun | Stage 1 has nothing else in it. Help is one number. All values are in one place and quick to change |
| Free cars look bad or have hidden problems | Files checked before stage 1, pictures in stage 2. Plan B: cars built from code. If those look too simple, a free program (Blender) or your own model would help |
| Hairpins too narrow or slow | Width and grip are single numbers |
| Far trees and rails flicker while moving | Thick shapes, simple far versions, and I compare pictures in a row, not single ones |
| Engine sound is poor | Test page first. One file per loop, easy to replace |
| Too slow on weak computers | Measured in stages 2 and 4, a "light" setting if needed |
| A 7-minute run is too long | Section times, and free drive can start at any section. A single-section run is easy to add |
