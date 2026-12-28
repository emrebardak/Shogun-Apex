# Research: cars, scenery, fonts

## Free car models (all CC BY 4.0, https://sketchfab.com/models/<id>/embed)
| Car, author, id | Triangles | Note |
|---|---|---|
| R34 Mitya Petrov ed93a7945368404285b16cffb5888a43 | 6.2k | Best: wheels separate, no textures, no logo seen. Body in one piece |
| R34 Arifido._ 8ecbe8e4e432439fa7159d2e61f6bc9b | 11.2k | 2 meshes |
| R34 AngelGS bc049c7a8e8d438c8b8810dffc620a65 | 5.1k | body and tyres only |
| AE86 IvOfficial eddfeae1992d425c895cad821485b444 | 12.0k | TRUENO lettering; also [Poly Pizza](https://poly.pizza/m/ZEFWmOPSgh) |
| AE86 metalmorag da84f6e22f20486a91b7a012556d80f6 | 2.1k | one mesh, AE-86 plate |
| AE86 MishletoDev b503f6bb7f15413eb6cc27f10faa7757 | 3.6k | photo textures, origin unclear |
| AE86 Damir Altai 95ad514a5179480bb1f128f5520512e3 | 15.5k | badges, Initial D |

Unusable (taken from games, copied or non-commercial): themodel_finder, OUTPISTON, DisneyCars, Mona x Supercars, aeroux, WolfGames36, EricChaser, papaspresses, travislikes3d. ImperialBlue3D is risky.
Advice: build both cars ourselves, use these only as shape reference.

## Rally car, for later (CC BY 4.0, looked at on 2026-12-27, not downloaded, separate wheels not checked)
| Car, author, id | Triangles | Note |
|---|---|---|
| Subaru Impreza STi 22B Stylized Toon, ponter, f4d3ade10cad4f71beb5db56650ac53d | 7.2k | Proposed: big rear wing, plain colours, 12 materials. Badges must go |
| Generic Toyama XR Sedan, mk2design, a161542c38ac44fca3b1c283f6d986bb | 24.9k | Made as a "generic rally sedan", small wing |

## Circuit buildings
- [Racing Kit 1.2](https://kenney.nl/assets/racing-kit) by Kenney, CC0, 110 models, from [OpenGameArt](https://opengameart.org/content/racing-kit). We use 11 of them, see `tools/bake-kit.mjs`. Boards with the invented brand of the kit are left out.

## Measurements
| | AE86 type | R34 type |
|---|---|---|
| L x W x H mm | 4205 x 1625 x 1335 | 4600 x 1785 x 1360 |
| Wheelbase | 2400 | 2665 |
| Track F/R | 1355/1345 | 1480/1490 |
| Overhang F/R (estimate) | 830/975 | 900/1035 |
| Tyre | 185/60R14, 578 mm | 245/40R18, 653 mm |
| Clearance | 150 | 130 |
| Weight, power | 940 kg, 130 PS at 6600 | 1560 kg, 280 PS at 6800 |
| Rev limit | 7700 | 8000 |
| Gears | 3.587 2.022 1.384 1.000 0.861, final 4.30 | 3.827 2.360 1.685 1.312 1.000 0.793, final 3.545 |

Sources: [Toyota](https://www.toyota-global.com/company/history_of_toyota/75years/vehicle_lineage/car/id60009032/), [Nostalgic Hero](https://nosweb.jp/nostalgichero/articles/detail/3170), [AEU86](https://www.aeu86.org/?p=142), [Nissan heritage](https://www.nissan.co.jp/HERITAGE/DETAIL/280.html), [221616](https://221616.com/catalog/nissan/skyline/199805_200208/1501419/).

## Scenery
- CC0, Quaternius on Poly Pizza: [pine](https://poly.pizza/m/79gmlLnweB), [maples](https://poly.pizza/m/iGFtQd0PJO), [rock](https://poly.pizza/m/RtLRqYjfMs), [sushi kit with torii](https://poly.pizza/bundle/Modular-Sushi-Restaurant-Kit-LJZrZsNPM7), [utility pole](https://poly.pizza/m/jnuIFJsXZJ), [cone](https://poly.pizza/m/ZPhinXAGtY)
- Textures CC0: ambientCG Asphalt031, Asphalt033; Poly Haven asphalt_01, rock_face, japanese_stone_wall, forrest_ground_03
- Road signs: Wikimedia SVG, public domain in Japan, e.g. [201-A](https://commons.wikimedia.org/wiki/File:Japan_road_sign_201-A.svg)
- No usable cedar (sugi) or stone steps: build in code, guardrail too

## Fonts, OFL
[DotGothic16](https://raw.githubusercontent.com/google/fonts/main/ofl/dotgothic16/METADATA.pb) has Japanese and latin-ext. Jersey 10 has latin-ext, no Japanese. Test "ĞğİıŞşÇçÖöÜü" before use.

## Names
Invented names, no badges, no copied plates. "Akina", the tofu shop and the manga livery belong to Initial D: never in the game. Not legal advice.
