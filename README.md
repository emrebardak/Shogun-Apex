# Touge

A real mountain road in Japan, Mount Haruna, in the browser: a drift game in 3D pixel art, spring, sunset. Five cars, the whole 7.7 km downhill or one half of it for time and points, free drive, and a free camera. Sunset, night or rain, with music. English and Turkish, keyboard, desktop only. See [docs/PLAN.md](docs/PLAN.md).

```
npm run dev     # then open http://localhost:8125   (needs Node 22 or newer, nothing to install)
npm run bake    # only after changing where things grow: writes data/world.bin
npm test        # road, ground, trees, languages, drift, smoke, runs
```

## Credits

- Road line © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. `data/road.json` is available under the same licence.
- Heights: 国土地理院 [地理院タイル（標高タイル）](https://maps.gsi.go.jp/development/ichiran.html) を加工して作成
- R34 type: ["Nissan Skyline R34 GT-R [COLLAB]"](https://sketchfab.com/3d-models/nissan-skyline-r34-gt-r-collab-ed93a7945368404285b16cffb5888a43) by Mitya Petrov, CC BY 4.0, changed
- AE86 type: ["Toyota AE86"](https://poly.pizza/m/ZEFWmOPSgh) by IvOfficial, CC BY 3.0, changed (lettering removed, headlights raised)
- S14 type: ["Nissan Silvia S14"](https://sketchfab.com/3d-models/nissan-silvia-s14-f1a862c07b9048f0bcee641d13643bec) by Garage K, CC BY 4.0, changed (badge removed, wheels separated)
- RX7 type: ["Mazda RX7 Stylised"](https://sketchfab.com/3d-models/mazda-rx7-stylised-898e9be8c8964f6298188a2901216e80) by SheldonJ99, CC BY 4.0, changed (wheels separated, colours)
- BRZ type: ["VEHICLE - SUBARU BRZ ROCKET BUNNY"](https://sketchfab.com/3d-models/vehicle-subaru-brz-rocket-bunny-1563ba1fc4594e4298ac79cb376bbbbb) by thcyrax, **Sketchfab Standard licence, not CC BY: see docs/PLAN.md section 8 before publishing**, changed (plate emptied, wheels of the RX7 type)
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
  - Rain: ["Medium heavy rain"](https://freesound.org/s/583468/) by jekyll123, CC0
  - Crow: ["Hooded crow"](https://freesound.org/s/404687/) by straget, CC0
- Music by DOS-88: Race To Mars, Synthetic Dreams, Captain's Log, City Lights, from the [full discography music pack](https://dos88.itch.io/dos-88musicpack), "free to use for all including commercial use", with credit. The maker asks to consider a donation.
