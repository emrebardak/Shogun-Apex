# Power system: plan

Written on 2026-12-30. **Steps A, B and C are built.** The owner drove the parts in the test world `tools/drift.html` and approved the numbers on 2026-12-30. The rules of coins and buying are in `src/game/shop.js`, the screen in `src/ui/parts.js`. It is step 2 of [SHOP-PLAN.md](SHOP-PLAN.md) in detail.

**In short:** every car gets five parts with three steps. They are bought with coins in the garage and make the car stronger, but each one also changes how it drives. A switch puts the car back to original at any time. Original and tuned cars share the leaderboard, tuned ones with a + behind the name.

## 1. The five parts

Numbers are what the part adds to the original car: Street / Sport / Race. In the code only the Race number exists (`POWER`), Street is a third of it and Sport two thirds.

| Part | Good side | Other side | Number in `feel` |
|---|---|---|---|
| **Exhaust** | power +4 / +8 / +12 % | louder, larger flames | `power` |
| **Turbo** | power +7 / +13 / +20 % | this extra power needs 0.2 / 0.5 / 0.7 s of gas to build up | `power`, and a new delay |
| **Tyres** | grip +4 / +8 / +12 % | largest angle -1 / -2 / -3 degrees | `grip`, `max` |
| **Gearbox** | pulls away +3 / +6 / +9 % harder, manual shift pause 0.08 / 0.06 / 0.04 s in place of 0.1 | none, so it is the calm first buy | new: `pull`, `cut` |
| **Weight** | turns in +4 / +8 / +12 % quicker | spins 5 / 10 / 15 % sooner | `snap`, `gain`, `spin` |

- The automatic gearbox has no shift pause, and a phone has only the automatic. That is why the gearbox part also has to help when pulling away, or it would do nothing for phone players.
- The Kuma 4x4 has no turbo, by the owner's wish. It gets the other four.
- Parts of one kind replace each other: Sport takes the place of Street.

## 2. What it does to a car

Measured with all five parts at the Race step. "Upper half" is driven by the test robot with the grip tune.

| | Original | All parts |
|---|---|---|
| Suzume 1600, 0 to 100 km/h, drift tune | 4.3 s | 3.1 s |
| Suzume 1600, fastest on the flat, drift tune | 140 km/h | 155 km/h |
| Suzume 1600, upper half | 143.7 s | 140.5 s |
| Raijin GT, 0 to 100 km/h, drift tune | 3.4 s | 2.4 s |
| Raijin GT, fastest on the flat, drift tune | 151 km/h | 167 km/h |
| Raijin GT, upper half | 140.7 s | 138.1 s |

What this shows:

- A player feels the difference at once when accelerating, but on the mountain it is only about 3 seconds. Skill stays more important than parts.
- A Suzume with all parts is about as quick as an original Raijin. No car becomes useless.
- **Since the engines to buy (2027-01-01) a fixed top speed of 322 km/h in the grip tune (`FASTEST` in `drift.js`) keeps every car below that limit.** What follows is from before.
- **The limit is 35 % more power.** With 45 % the Raijin reaches 91 m/s, more than the test for the leaderboard allows (90 m/s). Exhaust and turbo together give 34 %.
- **Drifts get faster and wider.** Held in a circle at about 40 degrees, the Suzume goes 51 km/h on a radius of 32 m as original, and 68 km/h on 47 m with all parts. That gives more points a second, but needs more room: on the mountain a tuned car comes to the rail sooner. If that is too wide when driven, more grip in the tyres is the number to change.
- Heavy cars that hold a large angle for long spin more easily with the Race weight part. That is meant, but it may be too much.

## 3. The power number

Each car has a number in PS that is only for show. Parts raise it by the same percent as the real power.

| Car | Original | All parts |
|---|---|---|
| Kuma 4x4 | 110 PS | 123 PS |
| Suzume 1600 | 130 PS | 175 PS |
| Kitsune 200 | 220 PS | 296 PS |
| Kabuto Turbo | 210 PS | 282 PS |
| Hotaru R | 255 PS | 343 PS |
| Raijin GT | 280 PS | 376 PS |

## 4. In the garage

The first version, rows of buttons in the garage, was not liked by the owner. Now the garage has one card that opens the **parts shop**, a screen of its own:

- Five bars show the car: power, pull away, hold on the road, turning in, safe from spins. What the chosen part makes better is green, what it makes worse is red.
- One tile with a picture for each part, three small marks on it for the step that is fitted. The car turns to the part.
- Four steps: None, Street, Sport, Race. A tap on one that is bought fits it. A tap on another only shows it.
- One large button buys. Without enough coins it says how many are missing.
- A step can be bought directly, without the ones before it.
- What was bought stays bought, for this car. It can be taken off and put on again for free.
- "Setup" is a word of its own: "Tune" is already Drift or Grip, and both work with both setups.

## 5. Coins

| For | Coins |
|---|---|
| Drift tune | 1 for each 60 points: 12,000 points give 200 |
| Grip tune | 40 for each km of a finished run, so about 150 for half the mountain, and 100 more with a new best |
| At most for driving alone, one run | 600 |
| City and free drive | 1 for each 100 points, paid when the drive is ended |
| New medal, once for each run and car | 100 / 200 / 300 |
| Run of the day, once a day | 200 |

One car with all parts costs 5 x 2,500 = 12,500 coins, about 50 good runs. The first Street part is there after two runs. That is the most important number to try: the first purchase has to come quickly.

Players who already have medals get their coins once at the start, so nobody who played before begins at zero.

## 6. Keeping it fair

- **Tuned cars stand on the normal leaderboard**, together with original ones. The owner on 2026-12-30: "they should be included in leadboard so people should buy parts". Behind their name stands a +. The server gets the car as `ae86+`.
- A tuned car has its own bests and own ghost in the browser.
- Tuned cars win medals too, with the same goals (the owner, 2026-12-30). A medal counts once for each run and car, whether the car was original or tuned.
- The run of the day is for original cars, because everybody drives the same car. It puts the car to Original by itself.
- The server checks a tuned run as every other: it has to follow the road, below 95 m/s.
- Coins and parts stand only in the browser, so whoever cheats there can drive a tuned car without paying.

## 7. How it is built

| Step | What | Ends with |
|---|---|---|
| A | Parts as data in a new `src/drift/power.js`. `tuned()` in `drift.js` takes them into account | sliders in the test world `tools/drift.html`, the owner drives and says which numbers feel right |
| B | Coins, the shop rows in the garage, PS number, Original / Tuned | playable in the game |
| C | Own bests and ghosts for tuned cars, and their place on the leaderboard | ready to go online |
| D | Louder exhaust and larger flames for each step | a listening page with sliders first, as for all car sounds |

`TUNE`, `RACE` and the numbers of the six cars stay as they are. Tests: a car without parts drives exactly as today, no car with all parts gets past 90 m/s, a purchase never costs more than the player has, and coins for a run.

Step A comes first because everything else is wasted when the parts do not feel good.

## 8. Questions for the owner

1. Answered: parts count on the leaderboard and for medals.
2. **Should all parts be for sale from the start, or only after a medal with that car?** Proposal: from the start, it is simpler.
3. **Prices 300 / 900 / 2,500?** Proposal: start with these and change them after a week of playing.
