# Run of the day, coins and the shop: plan

Written on 2026-12-30. Each step ends with something the owner can drive, and the next step waits for a yes.

**In short:** players come back for a new run every day, earn coins by driving, and spend them in the garage on power parts and cosmetics. Real money buys only coins or a coin multiplier, never a part and never a better place on the leaderboard.

| Step | What | State |
|---|---|---|
| 1 | Run of the day, share picture | built on 2026-12-30 |
| 2 | Coins, power system | after step 1 |
| 3 | Cosmetics | planned in [COSMETICS-PLAN.md](COSMETICS-PLAN.md) |
| Later | Engines, new garages | engines: online since 2027-01-01. Garages: noted |
| Last | Real money | needs the phone app or player accounts |

## 1. Decisions

| Question | Decision | From |
|---|---|---|
| What does real money buy? | Only coins, or a multiplier for drift scores | owner |
| How are parts and cosmetics bought? | Only with coins | owner |
| Power system with parts in three steps | Yes | owner |
| Cosmetics | Yes | owner |
| Engine swaps | Yes, for every car, only power and sound change | owner |
| New garages | Later | owner |
| Short phone run, automatic gas, loading one car only, "so close" finish | No | owner |
| Do things that are free today stay free? | Yes, all cars, parts and colours | proposal |
| Do tuned cars stand on the normal leaderboard? | No, they get their own | proposal |

**The multiplier.** The server refuses results with more points than the run can give, and a bought place would spoil the list for everybody. So the multiplier counts for **coins**: with ×2, a run of 12,000 drift points pays coins as if it had 24,000. The leaderboard, medals, own bests and the run of the day keep the points that were really driven. The owner has not confirmed this reading yet; it has to be settled before the real money step, not before.

## 2. Step 1: run of the day and share picture

### Run of the day

- Everybody gets the same road, car, season and sky, always with the drift tune and for points. It changes at 00:00 UTC, 03:00 in Turkey.
- The day alone decides what it is (`src/rules/daily.js`), so nobody has to prepare anything, and the game and the server find the same answer without asking each other.
- Roads: upper half, lower half and three laps. Not the whole road (five minutes) and not one lap (it is short).
- A button in the main menu opens its screen: what is driven today, today's list, and Start. If the road is on the other map, the page loads that map first.
- The player's own car, run, season and sky come back afterwards. The map stays.
- The list is a normal board called `day2-2026-12-30` (`day-` until the new drift points). The server checks the run as always, and also that road, car and season are those of the day. For one hour after midnight the day before is still accepted, for a run that began in time. Lists older than a week are deleted.
- A run of the day is also a normal run: it counts for own bests, medals and the normal leaderboard.

### Share picture

- A button beside Replay, after a run and in a pause.
- The game looks for the best moment of the drive on the replay tape, the largest angle at the highest speed, and draws the car there from the front.
- On the picture: points or time, the run, the car, the name of the game and the address of the site.
- "Share" opens the share window of the phone, "Save" keeps the file, "Another moment" takes the next best one. The picture never leaves the device unless the player sends it.

## 3. Step 2: coins and the power system

In detail, with tried numbers: [POWER-PLAN.md](POWER-PLAN.md). Where the two differ, that one is right.

### Coins

| For | Coins |
|---|---|
| Each 100 drift points | 1 to 2, so that a good run gives 150 to 250 |
| A new medal | 100, 200, 300, once for each run and car |
| The run of the day, once a day | 200 |

With the grip tune and in the city there are other ways to earn: by time and by distance. All numbers are first guesses, to be changed after driving.

Coins stand in the browser at first (`localStorage`), like the rest of the progress. Anybody can change them there. That is harmless as long as they only buy things on that device, and it is the reason why real money cannot start on the website without accounts.

### Parts

Five for each car, three steps each: **Street 300, Sport 900, Race 2,500** coins.

| Part | What it does | Other side of it |
|---|---|---|
| Exhaust | a little more power | louder, larger flames |
| Turbo | the most power | comes a moment later |
| Tyres | more grip | large angles are harder |
| Gearbox | shorter pause when shifting | none |
| Weight | turns quicker | spins more easily |

- They change the numbers that `tuned()` in `src/drift/drift.js` returns: power, grip, snap, spin. `TUNE` and the numbers of the cars stay as the owner approved them. A car without parts drives exactly as today, and a test proves it.
- The garage shows power as a number, `320 PS`, and what the next part adds.
- Each car has a switch **Original / Tuned**. Tuned has its own bests, ghosts and leaderboard, as the grip tune has now. Decided later: tuned cars stand on the normal leaderboard and win medals. Only the run of the day is for original cars.
- The pickup has no turbo by the owner's wish. It gets four parts, or a fifth of its own.
- Louder exhausts need a listening page with sliders first: the car sounds are approved by ear.
- The server allows 95 m/s. The fastest tuned car has to stay below that.

## 4. Step 3: cosmetics, for coins

In detail: [COSMETICS-PLAN.md](COSMETICS-PLAN.md). Every cosmetic fits every car, by the owner's wish. Where the two differ, that one is right.

1. Colours of the smoke and of the flames
2. Paint: matte, metallic, two colours
3. Stickers and whole designs: waves, dragon, cherry blossom
4. Number plates with own text. It passes the word filter of the leaderboard names, `server/words.js`
5. Horns and more announcer voices. These need recordings with a licence

Everybody's own car is drawn with all of it. Ghosts of other players keep plain colours until the leaderboard also saves how a car looks.

## 5. Later

- **A new point system for drifts.** Built on 2027-01-01, see [DRIFT-SCORE-PLAN.md](DRIFT-SCORE-PLAN.md) and `src/drift/points.js`. What hangs on it: medal goals (`GOALS`, `COLD` in `src/game/run.js`), coins (`earn` in `src/game/shop.js`), the check of the server and the points already on the leaderboard.

- **Cars.** Since 2027-01-02 they are chosen on their own screen (`carsSheet` in `src/ui/parts.js`), in the style of the engines. All are free for now; the owner wants them to cost coins later. To decide then: prices, the first car, what players keep who drive the others today, and the run of the day with a car one does not own.
- **Engines.** The rules and the screen are built since 2027-01-01. The owner chose an own screen with a list (`enginesSheet` in `src/ui/parts.js`): a picture, the bars for power and pulling away, all engines, one button to buy and one to listen. Listening revs the engine for five seconds in the garage (`listen`, `rev` in `src/game/game.js`). The pictures were made with ElevenLabs (Muse Image 2), `tools/bake-engines.mjs` turns them into the two strips in `assets/engines/`; a new engine needs its picture there, in the same order as `ENGINES`. Six engines, each can be bought for every car, with coins. An engine changes only the power and the sound, by the owner's wish. `ENGINES` in `src/drift/power.js` has names, power and prices, `src/game/shop.js` sells them (`shop.buy(kind, 'engine', 'v10')`, `shop.fit`, `priceOf`), `CARS` in `src/drift/engine-voice.js` and `assets/sound/engines.json` are the sound. `tools/drift.html` has all of them to try.

  | Engine | What | Power | Coins |
  |---|---|---|---|
  | Hayate 20 | four cylinders, 9,000 revs | ×1.06 | 1,200 |
  | Ginga 32 | straight six, 8,000 | ×1.10 | 2,000 |
  | Ryujin 30T | straight six with a turbo, 7,000 | ×1.15 | 3,000 |
  | Arashi 25T | five cylinders with a turbo, 7,000 | ×1.20 | 4,000 |
  | Tengu 40 | flat six, 9,000 | ×1.25 | 6,000 |
  | Suzaku 48 | V10, 9,000 | ×1.30 | 8,000 |

  The owner saw names, power and prices on 2027-01-01 and had them put online. It multiplies with the parts: a Suzume with the Suzaku and all parts has 227 PS in place of 130. That car drifts much wider, a circle of 72 m radius in place of 32 m. With the grip tune no car goes faster than 322 km/h (`FASTEST`), because the leaderboard refuses more. A car with an engine counts as tuned: a + on the leaderboard, and not in the run of the day.
- **Garages:** neon rooftop above the city, mountain cabin in the snow, old harbour hall, underground car park. The Japanese garage stays free.

### Run of the day with a limit (the owner's idea of 2027-01-01, only noted, not built)

The owner's rules, 2027-01-01. A try is used up at the start.

| Try of the day | Price |
|---|---|
| 1 to 3 | free |
| 4 | 100 coins |
| 5 | 200 coins |
| 6 and every one after it | one ad. Until there are ads: no sixth try |

- For real money: tries without a limit, for a week, for a month, or paid once and for ever.
- The reward stays as it is today, 200 coins once a day, until the owner says something else. A bonus for the three best of the day was proposed and not answered.
- Still open: the prices in real money. Building waits until the owner says so.
- The limit has to be counted on the server. In the browser alone it is gone after clearing the data, and a new browser is a new player without accounts, so it can be made harder to get around, not impossible.
- Ads need a provider, the consent of players in many countries, and the licences of section 6. So first the three tries and coins, the ad later. An ad before the start fits the rule "no ads during a drive".

## 6. Last: real money

- Three things for sale: **coin packs**, the **coin multiplier** and, since 2027-01-01, **tries without a limit** for the run of the day (section 5).
- Never: parts for money directly, random boxes, ads during a drive.
- It needs a place that remembers purchases when somebody changes phones: the app stores in a phone app, or accounts on the website.
- Before the first sale: the licences of all models, sounds and data have to allow it, and an accountant should look at the taxes. The owner has set this aside for now.

## 7. How each step is checked

Short, by the owner's wish: the automatic tests, one quick look that it works, then the owner drives it. New rules get one small test each: the choice of the day, what the server accepts, coins for a run, and that a car without parts drives as before.
