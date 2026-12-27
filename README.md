# Touge

A real mountain road in Japan, Mount Haruna, in the browser: a drift game in 3D pixel art, spring, sunset. Five cars, the whole 7.7 km downhill or one half of it for time and points, free drive, a free camera, and a garage with an old cherry tree where cars get their colour, wheels, spoiler and exhaust. Sunset, night or rain, with music. English and Turkish, keyboard, desktop only. See [docs/PLAN.md](docs/PLAN.md).

```
npm run dev     # then open http://localhost:8125   (needs Node 22 or newer, nothing to install)
npm run bake    # only after changing where things grow: writes data/world.bin
npm test        # road, ground, trees, languages, drift, smoke, parts, garage, runs
```

## Credits

- Road line © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. `data/road.json` is available under the same licence.
- Heights: 国土地理院 [地理院タイル（標高タイル）](https://maps.gsi.go.jp/development/ichiran.html) を加工して作成
- R34 type: ["Nissan Skyline R34 GT-R [COLLAB]"](https://sketchfab.com/3d-models/nissan-skyline-r34-gt-r-collab-ed93a7945368404285b16cffb5888a43) by Mitya Petrov, CC BY 4.0, changed
- AE86 type: ["Toyota AE86"](https://poly.pizza/m/ZEFWmOPSgh) by IvOfficial, CC BY 3.0, changed (lettering removed, headlights raised)
- S14 type: ["Nissan Silvia S14"](https://sketchfab.com/3d-models/nissan-silvia-s14-f1a862c07b9048f0bcee641d13643bec) by Garage K, CC BY 4.0, changed (badge removed, wheels separated)
- RX7 type: ["Mazda RX7 Stylised"](https://sketchfab.com/3d-models/mazda-rx7-stylised-898e9be8c8964f6298188a2901216e80) by SheldonJ99, CC BY 4.0, changed (wheels separated, colours)
- BRZ type: ["VEHICLE - SUBARU BRZ ROCKET BUNNY"](https://sketchfab.com/3d-models/vehicle-subaru-brz-rocket-bunny-1563ba1fc4594e4298ac79cb376bbbbb) by thcyrax, **Sketchfab Standard licence, not CC BY: see docs/PLAN.md section 8 before publishing**, changed (plate emptied, wheels of the RX7 type)
- Mesh wheel: ["BBS RS"](https://sketchfab.com/3d-models/bbs-rs-3f63962286f140d6bc19786767e25aac) by Lauri Grekula, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Cross wheel: ["[FREE] BBS LM Gold Wheels - Low poly"](https://sketchfab.com/3d-models/free-bbs-lm-gold-wheels-low-poly-3aac505aa9484d088204fabef6a8a4c2) by WastingMyCars, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Six-spoke wheel: ["Volk Racing TE37 (low poly)"](https://sketchfab.com/3d-models/volk-racing-te37-low-poly-0f787293408f489988a97bb1632a39c7) by IvOfficial, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Ten-spoke wheel: ["Racing Wheel - Work Emotion CR-KAI"](https://sketchfab.com/3d-models/racing-wheel-work-emotion-cr-kai-3025fa1677784df99abcf1cd2a30c5fa) by GORDEYKOMARK, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Star wheel: ["Tuner Car Wheel"](https://sketchfab.com/3d-models/tuner-car-wheel-68f53cc291724ccda5d0659824bb273f) by Martin Trafas, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Street and GT wing: ["Ultimate Car Spoiler Pack | Game-Ready"](https://sketchfab.com/3d-models/ultimate-car-spoiler-pack-game-ready-61834dfc0ef444e8a41e10477dd5318c) by DevPoly3D, CC BY 4.0, changed (two of the ten wings, fitted to each car)
- New exhausts: ["Exhaust TG001"](https://sketchfab.com/3d-models/exhaust-tg001-dd706ea7b23546fa9250a006fbc95424) by Terllok, CC BY 4.0, changed (plain colours, size)
- [Three.js](https://threejs.org), MIT. Font Jersey 10, OFL
- Clouds: made from [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) by Greg Zaal, Poly Haven, CC0
- Crow: ["Crow"](https://poly.pizza/m/1MIvWQ5Q3R9) by Poly by Google, CC BY 3.0, recoloured
- Sounds from [Freesound](https://freesound.org), cut and filtered:
  - Waterfall: ["Waterfall, Small, B"](https://freesound.org/s/365921/) by InspectorJ, CC BY 4.0
  - Drinks machine: ["Motel 6 Ice Maker Machine"](https://freesound.org/s/399916/) by FreeToUseSounds, CC BY 3.0
  - Wind: ["Leaves rustle in the wind"](https://freesound.org/s/575380/) by Cinetony, CC0
  - Uguisu: ["Japanese bush warbler (uguisu)"](https://freesound.org/s/524526/) by warukunai, CC0
  - Crash: ["metal roll cage hits heavy 1"](https://freesound.org/s/121669/) by Halleck, CC BY 4.0
  - Scrape: ["S023_Metal_Rail_Scrape_Mono"](https://freesound.org/s/385939/) by Pól, CC0
  - Chain and medal notes: ["Celtic Harp D5"](https://freesound.org/s/347655/) by tarane468, CC0
  - Rain: ["Medium heavy rain"](https://freesound.org/s/583468/) by jekyll123, CC0
  - Crow: ["Hooded crow"](https://freesound.org/s/404687/) by straget, CC0
- Music by DOS-88: Race To Mars, Synthetic Dreams, Captain's Log, City Lights, from the [full discography music pack](https://dos88.itch.io/dos-88musicpack), "free to use for all including commercial use", with credit. The maker asks to consider a donation.
