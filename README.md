# Touge

A driving game (drifting comes later) for desktop browsers on a real mountain road, Mount Haruna in Japan. Work in progress: stage 1, the driving. See [docs/PLAN.md](docs/PLAN.md).

```
npm run dev     # then open http://localhost:8125   (needs Node 22 or newer, nothing to install)
npm test        # road, driving, walls, racing line, languages
```

## Credits

- Road line © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. `data/road.json` is available under the same licence.
- Heights: 国土地理院 [地理院タイル（標高タイル）](https://maps.gsi.go.jp/development/ichiran.html) を加工して作成
- R34 type: ["Nissan Skyline R34 GT-R [COLLAB]"](https://sketchfab.com/3d-models/nissan-skyline-r34-gt-r-collab-ed93a7945368404285b16cffb5888a43) by Mitya Petrov, CC BY 4.0, changed
- AE86 type: ["Toyota AE86"](https://poly.pizza/m/ZEFWmOPSgh) by IvOfficial, CC BY 3.0, changed (lettering removed, headlights raised)
- [Three.js](https://threejs.org), MIT. Font Jersey 10, OFL
