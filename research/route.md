# Research: the road, Gunma Prefectural Road 33

Measured = from map data. Read = from the linked page. Guess = not checked.

## Course
- Start: Yaseone Pass, 36.48328, 138.89661, 1170.3 m (measured). Water tower 61 m away, parking 48 m down. Sources put the start at the water tower and old toll gate: [mynsworld](https://drive.mynsworld.com/initial-d-pilgrimage/), [Wikipedia](https://ja.wikipedia.org/wiki/%E7%BE%A4%E9%A6%AC%E7%9C%8C%E9%81%9333%E5%8F%B7%E6%B8%8B%E5%B7%9D%E6%9D%BE%E4%BA%95%E7%94%B0%E7%B7%9A).
- Finish: not certain. Signs count corners No.30 down to No.1, about 7.5 km to Ikaho ([car-moby](https://car-moby.jp/article/car-enjoy/drive/drive-spot-course/touge-hatuna-san/2/)). Suggested end 7.7 km, 36.49815, 138.91476, near the top of the stone steps.
- Saved line runs to the Ikaho traffic light, 8.57 km, 1170 to 691 m, average -5.6 %.
- "Five hairpins" are four ([tohge-project](https://www.tohge-project.jp/tohge/?id=7)): 5.04-5.08, 5.25-5.31, 5.35-5.41, 5.62-5.68 km (152, 183, 188, 160 degrees). Others: 0.76 km (184), 4.28 km (128).
- Takane viewpoint: 2.67 km, sign No.23, 1029 m. Which bend has which other number is unknown, except hints for No.12 and No.14 below.

## Geometry (measured)
564 points, median 7.6 m apart, longest gap 288 m. One 36 degree kink at 1.96 km. OSM: 2 lanes, 3 lanes in parts of the lower section, no width tag.
Own check (`check-line.mjs`): smallest radius 9.5 m after smoothing. Legs 21 m apart at 678/838 m, 23 m at 5080/5232, 5306/5450 and 1892/2046 m.

## Heights
- Tiles: `https://cyberjapandata.gsi.go.jp/xyz/{layer}/{z}/{x}/{y}.png`, dem1a_png z17, dem5a_png z15, dem_png (10 m) z14 ([list](https://maps.gsi.go.jp/development/ichiran.html)).
- Decode ([spec](https://maps.gsi.go.jp/development/demtile.html)): x = 65536R + 256G + B. x < 2^23: h = 0.01x. x = 2^23: no data. Else h = 0.01(x - 2^24).
- Steepest 11.8 % over 50 m. Noise low, 0.42 m. Bridges near 7.30 and 8.00 km: map shows the ground 6 to 9 m below the deck. Do not use the 10 m set for the road (3.3 m off).

## Licences
- OSM: show "© OpenStreetMap contributors" with a link to https://www.openstreetmap.org/copyright and name the ODbL ([guideline](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)). The derived road data must be offered under ODbL ([guideline](https://osmfoundation.org/wiki/Community_Guidelines/Produced_Work_-_Guideline)).
- GSI credit: 「出典：国土地理院（地理院タイル）」 linked to the tile list, plus 「地理院タイル（標高タイル）を加工して作成」 ([rules](https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html)).
- Open: shipping baked heights may need an application under the Survey Act, Art. 29/30 ([Q&A](https://www.gsi.go.jp/LAW/2930-qa.html), [procedure](https://www.gsi.go.jp/LAW/2930-index.html)).
- Fallback: Copernicus GLO-30, tile exists, 2.07 MB: https://copernicus-dem-30m.s3.eu-central-1.amazonaws.com/Copernicus_DSM_COG_10_N36_00_E138_00_DEM/Copernicus_DSM_COG_10_N36_00_E138_00_DEM.tif . Use the credit text of the [licence PDF](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf).

## What is there
- Read: fairly wide two-lane road, a three-lane corner, grooves at corners, a marked corrugated stretch ([touge.net, 2012](https://touge.net/2012/06/haruna-san.html)). Speed bumps from sign No.14 down, deep gutter at No.12 (car-moby). [One weaker source](https://dashboard.chyz.ca/posts/k81b1c6/): gratings now cover the gutters.
- Read: Takane sees Akagi and the Tanigawa range. Ikaho: inns, about 360 stone steps. Lake at 1100 m with Haruna-Fuji and ropeway, not seen from the downhill for sure.
- Guess: yellow centre line, white W rail, orange mirrors, yellow and black chevrons, walls on the hill side, oak, larch, cedar, maple.
- Open side (measured): 2.5-3.5 km north to southeast; 6.5 km to the end mostly north.
- Real sunset azimuth: equinox 271, midsummer 300, late November 245. Midsummer light reaches the road about 2.8-3.7 and 6.0-6.5 km and three of the hairpins; at equinox nearly nothing.
