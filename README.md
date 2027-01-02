# Shōgun Apex

A drift game in 3D pixel art, in the browser, on four maps: a real mountain road in Japan, Mount Haruna, the whole 7.7 km downhill or one half of it, Kirifuri Circuit, a small drift track made from the line of a real one, a coast road of 5 km with cliffs, a canyon, a fishing village and a bridge, and a night city. Coast and city are for free driving. In spring or in snowy winter, at sunset, at night, in rain or in snowfall. Seven cars, runs for time and points, free drive, five cameras and a free one, replays with slow motion, a ghost of your fastest run, and a garage with an old cherry tree where cars get their colour, wheels, spoiler and exhaust. With music. English and Turkish, with a keyboard or on a phone. See [docs/PLAN.md](docs/PLAN.md).

```
npm run dev     # then open http://localhost:8125   (needs Node 22 or newer, nothing to install)
                # here every start gives you 999,999 coins, so you can try the whole shop. Players never get them
                # for checking only: http://localhost:8125/tools/debug.html has a mouse camera and a switch for the smoke
                # the test city: http://localhost:8125/tools/city.html, the coast road: http://localhost:8125/tools/coast.html
npm run bake    # only after changing where things grow: writes data/world.bin
node tools/bake-circuit.mjs trees   # the same for the circuit: writes data/circuit/world.bin
node tools/bake-ground.mjs   # only after changing the land of the coast road: writes assets/coast/ground.bin
npm test        # road, ground, trees, languages, drift, smoke, parts, garage, runs, timing, cameras, replay, ghost, rear lights, panel lines, fingers, maps
```

Want to add a car or a map? Start with [CONTRIBUTING.md](CONTRIBUTING.md). Claude and other coding agents: [CLAUDE.md](CLAUDE.md).

## Credits

- Road line © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. `data/road.json` and `data/circuit/road.json` are available under the same licence.
- Heights: 国土地理院 [地理院タイル（標高タイル）](https://maps.gsi.go.jp/development/ichiran.html) を加工して作成
- Pit buildings, stand, tents, start lights, flags and cones: [Racing Kit](https://kenney.nl/assets/racing-kit) by Kenney, CC0 1.0, changed (own colours, brand names left out)
- R34 type: ["Nissan Skyline R34 GT-R [COLLAB]"](https://sketchfab.com/3d-models/nissan-skyline-r34-gt-r-collab-ed93a7945368404285b16cffb5888a43) by Mitya Petrov, CC BY 4.0, changed
- AE86 type: ["Toyota AE86"](https://poly.pizza/m/ZEFWmOPSgh) by IvOfficial, CC BY 3.0, changed (lettering removed, headlights raised)
- S14 type: ["Nissan Silvia S14"](https://sketchfab.com/3d-models/nissan-silvia-s14-f1a862c07b9048f0bcee641d13643bec) by Garage K, CC BY 4.0, changed (badge removed, wheels separated)
- RX7 type: ["Mazda RX7 Stylised"](https://sketchfab.com/3d-models/mazda-rx7-stylised-898e9be8c8964f6298188a2901216e80) by SheldonJ99, CC BY 4.0, changed (wheels separated, colours)
- Beetle type: [Volkswagen Beetle Turbo A5 2012](https://www.cgtrader.com/free-3d-models/car/car/volkswagen-beetle-turbo-a5-2012-84cfa0ac8c2b13b73c37517e9c47ce7b) by dennisp, after an original by Alabassiry, changed by the owner of this game with the permission of both: no badges, fewer triangles, other colours, the brakes of the RX7 type
- Pickup: modelled by the owner of this game from their own photos
- Sedan: modelled for the owner of this game from their own photos
- BRZ type: ["VEHICLE - SUBARU BRZ ROCKET BUNNY"](https://sketchfab.com/3d-models/vehicle-subaru-brz-rocket-bunny-1563ba1fc4594e4298ac79cb376bbbbb) by thcyrax, **Sketchfab Standard licence, not CC BY: see docs/PLAN.md section 8**, not in the game, only in the test world, changed (plate emptied, wheels of the RX7 type)
- Mesh wheel: ["BBS RS"](https://sketchfab.com/3d-models/bbs-rs-3f63962286f140d6bc19786767e25aac) by Lauri Grekula, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Cross wheel: ["[FREE] BBS LM Gold Wheels - Low poly"](https://sketchfab.com/3d-models/free-bbs-lm-gold-wheels-low-poly-3aac505aa9484d088204fabef6a8a4c2) by WastingMyCars, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Six-spoke wheel: ["Volk Racing TE37 (low poly)"](https://sketchfab.com/3d-models/volk-racing-te37-low-poly-0f787293408f489988a97bb1632a39c7) by IvOfficial, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Ten-spoke wheel: ["Racing Wheel - Work Emotion CR-KAI"](https://sketchfab.com/3d-models/racing-wheel-work-emotion-cr-kai-3025fa1677784df99abcf1cd2a30c5fa) by GORDEYKOMARK, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Star wheel: ["Tuner Car Wheel"](https://sketchfab.com/3d-models/tuner-car-wheel-68f53cc291724ccda5d0659824bb273f) by Martin Trafas, CC BY 4.0, changed (logos removed, plain colours, common size, backs left out)
- Street and GT wing: ["Ultimate Car Spoiler Pack | Game-Ready"](https://sketchfab.com/3d-models/ultimate-car-spoiler-pack-game-ready-61834dfc0ef444e8a41e10477dd5318c) by DevPoly3D, CC BY 4.0, changed (four of the ten wings, fitted to each car)
- New exhausts: ["Exhaust TG001"](https://sketchfab.com/3d-models/exhaust-tg001-dd706ea7b23546fa9250a006fbc95424) by Terllok, CC BY 4.0, changed (plain colours, size)
- Wing: ["Big Country Labs Style Spoiler Wing"](https://sketchfab.com/3d-models/a0e040a6c7aa40babe210e9e7637a846) by Socksthecat, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wing: ["Body kit Mitsubishi Lancer VI Spoiler"](https://sketchfab.com/3d-models/d0946ffef98a4f50bb7db2142308dea5) by Oppenheimer, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wing: ["Universal Spoiler 1"](https://sketchfab.com/3d-models/5e118ed64b6b4cdb9b5a2931c06a0bc4) by the 86 guy, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wing: ["Universal Spoiler 2"](https://sketchfab.com/3d-models/d5ba2afc8faa496d95b64cb985b94a69) by the 86 guy, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wing: ["Car Spoiler"](https://sketchfab.com/3d-models/c3a59e6c64674a7e98c13e06ab025d3c) by poxzer, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wing: ["SRT Perfomance Drift Wing SRTWing-001"](https://sketchfab.com/3d-models/bb7f6497165e4549b85bbb36391d40eb) by 𝙎𝙍𝙏 𝙋𝙚𝙧𝙛𝙤𝙢𝙖𝙣𝙘𝙚™, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wing: ["Big GT Wing"](https://sketchfab.com/3d-models/eba39c144493440e9ac9bc632b6ef449) by Riles, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wing: ["rear wing n3"](https://github.com/kayquer/car-parts-low-poly-3d-models) by kayquer, CC0 1.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Work Meister S1 3P Wheel"](https://sketchfab.com/3d-models/7205c04f3cb24a7dbdaf6a304fb31f21) by alexanderlyreo, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Work Meister L1"](https://sketchfab.com/3d-models/065a40b6860842ada343d72d9bbfe889) by blakebella, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Fifteen52 Tarmac EVO [3 Piece Style]"](https://sketchfab.com/3d-models/bb510c745ca8454b91d4c815cd120ba9) by blakebella, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Desmond Regamaster EVO2 Racing Line"](https://sketchfab.com/3d-models/616845ae4bb44cd398f8035df316ba91) by blakebella, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["326Power Yabaking Spoke"](https://sketchfab.com/3d-models/df3d32dcec2c4f2c85b9432df6cac0bd) by blakebella, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["SV2 Kannon"](https://sketchfab.com/3d-models/be18a2edd8c94f39b8a233f7d16f43ef) by blakebella, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["LD97 Forged LD-T6"](https://sketchfab.com/3d-models/e05db1df27fc4bcca247d76104eb46e7) by blakebella, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Savini [Ncredible X Savini] NC4"](https://sketchfab.com/3d-models/c0d123253e60429d9f838e19d9abb03a) by blakebella, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Rotiform Aerodisc WIP."](https://sketchfab.com/3d-models/3d988f20f4aa4c9788ef08c9727d116c) by Ivan_T, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Rotiform LAS-R WIP"](https://sketchfab.com/3d-models/e42ff860ad724a5eb84da8025940e635) by Ivan_T, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["OZ Rim - Rally Car"](https://sketchfab.com/3d-models/7f01c0ed691d4b93abb10a5e6d8982ee) by tomkart, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["WATANABE rim"](https://sketchfab.com/3d-models/6c83174ec049413bbc214cb5e64e674e) by Uzair Anis, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Enkei Riverge"](https://sketchfab.com/3d-models/e6a0a56973f54bcbad02188ae6fe70f9) by jonver87, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["JDM car wheel"](https://sketchfab.com/3d-models/95896d52878b4f51b2e891435e38a497) by Govind, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Wire rim"](https://sketchfab.com/3d-models/bda093957f8e47a7b27270de6c3e0d14) by rotating3d.com, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Jaguar Steel Wheel"](https://sketchfab.com/3d-models/85e7fcfb061144928c630f050c3f2ca9) by Fishboe, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Morello Cerchi - Rims - Frisone GT I"](https://sketchfab.com/3d-models/fd6afd4c9fd74d73a7acdd7ffcdbca35) by Scuderia Morello, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Morello Cerchi - Rims - Murgese IV"](https://sketchfab.com/3d-models/2954682bf87c46678834a4f30cad058d) by Scuderia Morello, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Lowpoly Car Rim"](https://sketchfab.com/3d-models/076d1f622af7417d8bb5b5f654fa49ad) by Serjogasan, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Rim 558 - public domain"](https://sketchfab.com/3d-models/dbd610662fd84e7281021ceea9f08e61) by Unity Fan youtube channel, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Rim"](https://sketchfab.com/3d-models/0b885e06df1f459ab88f93efa3b01c17) by lluismartinezborrell, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Car Wheel with tire"](https://sketchfab.com/3d-models/67e0fb392fce474e8e3bca5e05251973) by flow3d, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["WORK Meister style 5 Spoke rims"](https://sketchfab.com/3d-models/668ff4ead5384f14b6dd85051e29c912) by Linnaeus, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["4 Spoke 90's Rims"](https://sketchfab.com/3d-models/17a08ee54e124f8294926055e770a752) by Linnaeus, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Nxt Perfect Rim Pack"](https://sketchfab.com/3d-models/1f07b20bb5bc4b60a223df2d2d90bbe1) by NotPerfect, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Wheel: ["Hubcap"](https://poly.pizza/m/e6H1nsEp7br) by Poly by Google, CC BY 3.0, changed (plain colours, no logos, fewer triangles, size)
- Exhaust: ["Exhuast muffler"](https://sketchfab.com/3d-models/3163e0c9ef224901a33568113f62582d) by Silver10211, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Exhaust: ["Drift/Sport Exhaust"](https://sketchfab.com/3d-models/a225264a80324db4958695aecf72e344) by Artyom, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Exhaust: ["Mercedes Benz AMG Exhaust"](https://sketchfab.com/3d-models/89525228a9d3450681831d10128e8205) by Artyom, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Exhaust: ["Escapamento 03 Fusca 1963 Bodykit 02"](https://sketchfab.com/3d-models/40511c8af0cb40bbaa6d97b751e345fe) by JuniorBarbosa, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Exhaust: ["Escapamento 04 Fusca 1963 Bodykit 02"](https://sketchfab.com/3d-models/1cfc51d486324ae2bb0313fdc6c090eb) by JuniorBarbosa, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Exhaust: ["Sport Muffler"](https://sketchfab.com/3d-models/b37290a812464e728d6098ef44a54040) by Lukz, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Exhaust: ["Exhaust from Mitsubishi Lancer VIII"](https://sketchfab.com/3d-models/00e34121c1114d3c8fa1cfef0dda3718) by Riles, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Exhaust: ["exhaust system n3"](https://github.com/kayquer/car-parts-low-poly-3d-models) by kayquer, CC0 1.0, changed (plain colours, no logos, fewer triangles, size)
- Brake: ["Brake Disk V2"](https://sketchfab.com/3d-models/bd45b1bf11884cfabfa667dc8004414e) by the 86 guy, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Roof or hook: ["Liberty lightbar 4"](https://sketchfab.com/3d-models/785416dae5394b1f8b6d54c94c3eec79) by Lamar.Hegmann, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Roof or hook: ["Race Car Tow Hook"](https://sketchfab.com/3d-models/631a6438c5614d8bbf2e54a3552dd3d2) by Sanguine3DX, CC BY 4.0, changed (plain colours, no logos, fewer triangles, size)
- Roof or hook: ["Tires"](https://poly.pizza/m/mmq7GmG1AK) by Quaternius, CC0 1.0, changed (plain colours, no logos, fewer triangles, size)
- [Three.js](https://threejs.org), MIT. Font Jersey 10, OFL
- Clouds: made from [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) by Greg Zaal, Poly Haven, CC0
- Evening sky of the coast road (`assets/sky/sunset.jpg`): made from [Qwantani Sunset (Pure Sky)](https://polyhaven.com/a/qwantani_sunset_puresky) by Greg Zaal and Jarod Guest, Poly Haven, CC0. `noise.webp` beside it is our own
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
- The engines to buy: made with the simulator [Firing Order](https://github.com/Meenic/firing-order) by Meenic, MIT; their pictures with [ElevenLabs](https://elevenlabs.io) (Muse Image 2)
- Clicks, chimes, night, winter and coast sounds, thunder and the announcer (Kurumin): made with [ElevenLabs](https://elevenlabs.io)
- Music by DOS-88: Race To Mars, Synthetic Dreams, Captain's Log, City Lights, from the [full discography music pack](https://dos88.itch.io/dos-88musicpack), "free to use for all including commercial use", with credit. The maker asks to consider a donation.
