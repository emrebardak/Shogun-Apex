# Touge

A real mountain road in Japan, Mount Haruna, in the browser: 3D pixel art, spring, sunset. Work in progress: the whole map (7.7 km) for now. See [docs/PLAN.md](docs/PLAN.md).

```
npm run dev     # then open http://localhost:8125   (needs Node 22 or newer, nothing to install)
npm run bake    # only after changing where things grow: writes data/world.bin
npm test        # road, ground, trees, languages
```

## Credits

- Road line © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. `data/road.json` is available under the same licence.
- Heights: 国土地理院 [地理院タイル（標高タイル）](https://maps.gsi.go.jp/development/ichiran.html) を加工して作成
- R34 type: ["Nissan Skyline R34 GT-R [COLLAB]"](https://sketchfab.com/3d-models/nissan-skyline-r34-gt-r-collab-ed93a7945368404285b16cffb5888a43) by Mitya Petrov, CC BY 4.0, changed
- AE86 type: ["Toyota AE86"](https://poly.pizza/m/ZEFWmOPSgh) by IvOfficial, CC BY 3.0, changed (lettering removed, headlights raised)
- [Three.js](https://threejs.org), MIT. Font Jersey 10, OFL
- Clouds: made from [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) by Greg Zaal, Poly Haven, CC0
- Crow: ["Crow"](https://poly.pizza/m/1MIvWQ5Q3R9) by Poly by Google, CC BY 3.0, recoloured
- Sounds from [Freesound](https://freesound.org), cut and filtered:
  - Waterfall: ["Waterfall, Small, B"](https://freesound.org/s/365921/) by InspectorJ, CC BY 4.0
  - Drinks machine: ["Motel 6 Ice Maker Machine"](https://freesound.org/s/399916/) by FreeToUseSounds, CC BY 3.0
  - Wind: ["Leaves rustle in the wind"](https://freesound.org/s/575380/) by Cinetony, CC0
  - Uguisu: ["Japanese bush warbler (uguisu)"](https://freesound.org/s/524526/) by warukunai, CC0
  - Crow: ["Hooded crow"](https://freesound.org/s/404687/) by straget, CC0
