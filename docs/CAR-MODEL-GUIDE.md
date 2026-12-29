# Car model guide

How a car model must be made so it can be dropped into the game. For you, or for a modeller you hire. How a finished model gets into the game: [ADD-A-CAR.md](ADD-A-CAR.md).
Name of the game: Shōgun Apex. First two cars: an AE86 type and an R34 type.

**Short version:** one `.glb` file per car, true size in metres, front facing +Z, four separate wheels, paint as its own material, no logos, and a licence that allows a public web game.

Each rule is marked **MUST** (I cannot use the car without it), **GOOD** (saves work, better result) or **SKIP** (do not spend time on it).

---

## 1. How the car is seen in the game

This decides where detail is worth it.

- The camera is always behind the car, a little above, about 6 metres away. **Back, roof and rear sides matter most.** During a drift the camera swings, so the sides are seen a lot too.
- The front is seen in the car menu, where the car turns slowly.
- The picture is only 960 x 540 art pixels. At 6 metres, one pixel is about **1.5 cm** on the car, and the car is roughly 110 pixels wide.
- So a detail smaller than **3 cm** will flicker or vanish. Panel gaps, badges, screws and mesh grilles: draw them in the texture as one clear dark line, or leave them out.
- The game replaces every colour with a palette of seven tones per material and draws dark outlines. Shape and clear colour areas matter. Fine surface detail does not.

## 2. File

| | Rule |
|---|---|
| MUST | Format **`.glb`** (glTF 2.0, binary). A `.gltf` with its files is also fine |
| MUST | One file per car, with only the car in it: no ground, lights or cameras |
| MUST | No compression: Draco, Meshopt and KTX2 off |
| GOOD | Under 5 MB |
| GOOD | Also send the source file (`.blend`, `.max` ...), so changes are possible later |
| SKIP | Animations, bones, shape keys. The game turns the wheels itself |

Only FBX, OBJ or `.blend` available? Send it, but it has to be converted first. Blender is not installed on the project computer right now.

## 3. Size, direction, position

| | Rule |
|---|---|
| MUST | **Metres**, true size. An AE86 type is about 4.2 long, not 420 and not 1 |
| MUST | **Y is up, the front faces +Z.** This is the glTF standard |
| MUST | All transforms applied: rotation 0, scale 1 on every object. No negative scale from mirroring |
| GOOD | Tyres touch the ground at height 0 |
| GOOD | Left and right centred on X = 0 |
| GOOD | Z = 0 in the middle between front and rear axle |

Seen from above:

```
                 front of car, +Z
                       ^
     wheel_FL   +-------------+   wheel_FR
     (+X side)  |             |   (-X side)
                |      0      |
                |             |
     wheel_RL   +-------------+   wheel_RR
```

"Left" always means the left of a driver who sits in the car. In glTF that is the **+X** side.

**In Blender:** Z is up there and the front must face **-Y**. Quick check: press Numpad 1 (front view). You must be looking at the headlights. The exporter turns everything the right way with "+Y Up" ticked.

### Real measurements

| | AE86 type (3 doors) | R34 GT-R type |
|---|---|---|
| Length | 4.205 m | 4.600 m |
| Width | 1.625 m | 1.785 m |
| Height | 1.335 m | 1.360 m |
| Wheelbase (front axle to rear axle) | 2.400 m | 2.665 m |
| Track front / rear (wheel centre to wheel centre) | about 1.355 / 1.345 m | about 1.480 / 1.490 m |
| Tyre diameter | about 0.58 m | about 0.65 m (245/40 R18) |

A difference of 2 percent is fine. Wider wheels or a lowered body are fine too, and look good. Most important is the **wheelbase**, because the driving uses it.
The AE86 track and tyre size come from weaker sources than the rest. The other values come from Toyota's own history site and from several matching listings.

## 4. Parts (objects)

### Needed now

| Object name | | What it is |
|---|---|---|
| `body` | MUST | Everything that does not move, in one object or several |
| `wheel_FL` `wheel_FR` `wheel_RL` `wheel_RR` | MUST | Rim and tyre together, one object per wheel |

Rules for wheels:

- **MUST:** the origin (pivot) is exactly in the **centre of the wheel**, on the axle. If not, the wheel wobbles.
- **MUST:** the axle runs along X, and the wheel stands straight, not steered.
- **MUST:** the rim looks outward on both sides.
- **GOOD:** simple round shape: 20 to 28 sides, 5 to 8 thick spokes. Thin spokes flicker.
- **GOOD:** brake disc and caliper in `body`, or left out. If they are in the wheel, the caliper spins with it.
- **GOOD:** the wheel arch has room for the front wheels to turn about 40 degrees, and is dark inside, so nobody can look through the car.

### Good to have now

| Object name | What it is |
|---|---|
| `popup_L` `popup_R` | AE86 type only: pop-up headlights, **raised**, pivot on the hinge. It is sunset, so they are up. If they cannot be separate, model them raised as part of `body` |
| `exhaust_1`, `exhaust_2` | Empty points at the pipe ends, for flames and smoke |

### Changing parts

Wheels, spoiler and exhaust can be changed in the menu. `tools/bake-car.mjs` puts them together: `spoiler` and `exhaust` are the car's own, `spoiler_duck`, `spoiler_street`, `spoiler_gt`, `exhaust_single` and `exhaust_twin` are the others, already in their place. Wheels for every car are in `assets/cars/wheels.glb`. A new part: add it in `tools/bake-car.mjs`, its name in `PARTS` in `src/drift/car-model.js` and in `NAMES` in `src/game/game.js`.

Bumpers and the rest come later. If these are separate objects from the start, they can be added without a new model:

`bumper_front`, `bumper_rear`, `skirt_L`, `skirt_R`, `bonnet`, `spoiler`, `mirror_L`, `mirror_R`, `exhaust`

- Their origin is at 0, 0, 0, the same as the body. A new part then fits by itself.
- The body behind each part is closed, so no hole shows when a part is taken off.
- Extra versions go into the same file with a name after the line: `spoiler_duck`, `spoiler_gt` and so on.

## 5. Materials

The game finds things by **material name**, so please use exactly these. Use at most 12 materials.

| Material name | | Used for | Colour |
|---|---|---|---|
| `paint` | MUST | Main body colour | One plain colour, no texture. The game changes it |
| `paint_2` | GOOD | Second body colour, for example the black lower half of the AE86 type | One plain colour |
| `glass` | MUST | All windows | Dark blue-grey, **not transparent** |
| `light_head` | MUST | Headlights | Warm white |
| `light_tail` | MUST | Rear and brake lights. The game makes them brighter when braking | Red |
| `light_turn` | GOOD | Indicators | Orange |
| `light_reverse` | GOOD | Reversing lights | White |
| `trim` | MUST | Black plastic, rubber, grille, underside, wheel arches | Dark grey, not pure black |
| `chrome` | GOOD | Pipe ends, bright strips | Light grey |
| `rim` | MUST | Rims | One plain colour |
| `tyre` | MUST | Tyres | Dark grey, not pure black |
| `plate` | GOOD | Number plate, empty, with simple UVs | White |

- **The lights must be their own faces**, not only painted on a texture, or they cannot light up. This matters a lot on the R34 type: its four round tail lights are the sign of the car.
- Pure black and pure white lose all shape in this look. Stay between about `#1c1f27` and `#e2e7e6`.
- **SKIP:** normal, roughness, metal and ambient occlusion maps, clear coat, reflections. The look ignores them or they turn into noise.

### Textures, only if you want them

- Plain colours without any texture are completely fine, and often look best here.
- If used: base colour only, PNG or JPG, one picture of at most 1024 x 1024, inside the `.glb`.
- **MUST:** no shadows, highlights or reflections painted in. The game makes the light.
- Few large clear marks, no fine noise, no dirt.
- `paint` stays without a texture. Lines and vents on the body: use `trim` faces.

## 6. Shape

| | Rule |
|---|---|
| GOOD | **5,000 to 25,000 triangles** for the whole car, wheels included |
| MUST | Not more than 100,000. I can reduce a heavy model, but edges suffer |
| MUST | Face directions correct (normals point outward). Wrong ones look like holes |
| MUST | No holes seen from outside, no doubled faces in the same place (they flicker) |
| GOOD | Main body edges clear: hard edges, or a narrow bevel. The game draws a bright line where two surfaces meet at more than about 37 degrees |
| GOOD | Large surfaces calm and smooth |
| GOOD | A little too strong is better than too fine: thick spoiler, clear bumper edge, deep vents |
| SKIP | Engine, detailed interior, opening doors, underbody. Two seat shapes and a steering wheel are more than enough |

### What makes each car recognisable

**AE86 type:** boxy wedge with a long flat bonnet; raised pop-up lights; white over black; big sloping rear glass; black strip between wide rear lights; small wheels with a lot of tyre; thin upright pillars.

**R34 GT-R type:** wide and square; **four round tail lights**; tall rear wing on two stands; strong rear wheel arches; big front bumper opening; angular headlights; large wheels that fill the arches; one large exhaust pipe.

## 7. Names, logos and licence

**Please read this before you buy or download anything.**

- **MUST:** no maker logos, badges or real car names, also not in the texture, wheels or number plate. The cars get invented names. This lowers the risk, it does not remove it: car shapes can be protected too. This is not legal advice.
- **MUST:** the model is not taken from another game (Forza, Gran Turismo, Assetto Corsa, Need for Speed ...). Free sites are full of these, even with a "free" label. Warning signs: very detailed, uploader has hundreds of cars, strange part names, no pictures of the work in progress.

A web game sends the model file to every visitor. For this reason many normal shop licences do **not** fit, even when they say "games allowed".

| Where it comes from | Fits? |
|---|---|
| You made it yourself | Yes |
| CC0 | Yes |
| CC-BY | Yes, the author is named in the credits |
| Made for you by a modeller | Yes, with the written permission from section 9 |
| CC-BY-NC (non-commercial) | Only if the game never earns money, ads included. Better avoid |
| CC-BY-ND, "personal use", "editorial" | No |
| TurboSquid | Not as it is. Their licence wants files other programs cannot open, and this kind of web use needs their approval first |
| Sketchfab Store, CGTrader and others | Unclear. **Send me the link before paying**, and I check the licence |
| Made by an AI model generator | Maybe. Usually one melted piece without separate wheels, so it needs much repair. Check that the plan you use allows it |

## 8. Export from Blender

1. Select everything and press `Ctrl` + `A`, then **All Transforms**.
2. For each wheel: right click, **Set Origin**, **Origin to Geometry**. (If the wheel is not symmetric, use the centre of the axle instead.)
3. In Edit Mode, select all and press `Shift` + `N` to correct the face directions.
4. **File, Export, glTF 2.0**, and set:
   - Format: **glTF Binary (.glb)**
   - Transform: **+Y Up** ticked
   - Mesh: **Apply Modifiers** ticked, **UVs** and **Normals** ticked
   - Compression: **off**
   - Animation: **off**
5. Name it `ae86.glb` or `r34.glb`.

### Check it yourself, two minutes

1. Open <https://gltf-viewer.donmccurdy.com> and drag the file onto the page. Everything there? No holes? Colours right?
2. Open <https://github.khronos.org/glTF-Validator/> and drag it in again. It must show **0 errors**. Warnings are usually fine.

### Final checklist

- [ ] `.glb`, no compression, under 5 MB
- [ ] True size in metres, front faces +Z, tyres on the ground
- [ ] Four wheels with the right names, pivot in the centre
- [ ] `paint`, `glass`, `light_head`, `light_tail`, `trim`, `rim`, `tyre` are separate materials
- [ ] `paint` has no texture
- [ ] Nothing transparent
- [ ] At most 25,000 triangles if possible
- [ ] No logos, no real names
- [ ] Not from another game, and I know the licence and the author

## 9. Text to send to a modeller

Copy this, change the car, and add this whole document.

> Hello, I am looking for a low-poly 3D car for a small browser game with a pixel art look.
>
> - Car: 1980s Japanese hatchback in the style of the AE86, stock body, slightly lowered. No logos or badges.
> - 5,000 to 25,000 triangles, plain colours, no textures needed.
> - One .glb file, true size in metres, front facing +Z, Y up.
> - Four separate wheels with the pivot in the wheel centre.
> - Bumpers, side skirts, bonnet and spoiler as separate objects.
> - Material names as in the attached guide.
> - Please also send the source file.
> - You make it from the beginning. No parts from other games or other people's models.
> - I need written permission to use, change and publish the model in a public web game, where the model file can be downloaded by visitors, for unlimited time and also if the game earns money.
>
> What would it cost, and how long would it take?

## 10. What to send me

1. The `.glb`, and the source file if there is one.
2. Where it comes from: link, author, licence. If you bought it, the licence text.
3. One or two pictures of how it should look.

Put the file anywhere on this computer and tell me the place. I check size, direction, names, triangles and licence, show you the car in the game, and tell you what needs to change. Your model replaces mine, and the driving stays the same.

---

Sources: [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) (units and direction), [Toyota vehicle history](https://www.toyota-global.com/company/history_of_toyota/75years/vehicle_lineage/car/id60009032/) (AE86 size), [AE86 forum](https://www.aeu86.org/forum/Thread-Seeking-tech-specs-for-AE86-can-u-help?pid=67435) (AE86 track), [auto-data](https://www.auto-data.net/en/compare?carId1=360) and [goo-net](https://www.goo-net-exchange.com/catalog/NISSAN__SKYLINE/1505321) (R34 size), [TurboSquid licence](https://blog.turbosquid.com/turbosquid-3d-model-license/).
