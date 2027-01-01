# New drift points: plan

Written on 2026-12-31 from the owner's notes and answers, changed the same day after their first reading. Step A is done: the sounds are chosen. Step B is built since 2027-01-01, to try on the city test page. Step C is built the same day and waits for the owner's eyes and ears: the display is `src/drift/points-hud.js`, who speaks when is `src/drift/cheer.js`, first only on `tools/score.html`. Step D is in the game since the same day, on the owner's computer, with the start goals of section 7; they are set for good after the owner has driven. Step E is built since 2027-01-01 too, and D and E go online together. Each step ends with something the owner can try, and the next step waits for a yes.

**In short:** points come from speed, angle and how close the **rear** is to the wall. A multiplier climbs smoothly while the drift goes on: x5 after 10 seconds, x10 after 35. Small extras reward direction changes, a quick angle, a light wall touch and speed. A light hit is a bonus, a medium hit costs multiplier, a hard crash or a spin costs the open points. Every event has its own small pixel animation, most have a sound or a spoken line, and the owner sees and hears all of them on a review page before anything goes into the game.

| Step | What | The owner gets |
|---|---|---|
| A | Sounds and voice lines | The listening part of the review page: two or three choices for each new sound, and all lines |
| B | The rules, with tests | The city test page with the new points and sliders |
| C | Animations | The whole review page, animations together with the chosen sounds |
| D | Into the game, and the chosen rival stays (section 9) | The whole game on this computer, to drive and to set the medal goals |
| E | New lists, online | Online, only after a yes |

## 1. Decisions

| Question | Decision | From |
|---|---|---|
| Multiplier after the points are safe | Back to 1.00 | owner |
| Sounds | Made by the ElevenLabs chat, chosen by ear, never made by code | owner |
| Old points | New points lists and new bests. Time lists stay | owner |
| Medal goals and coins | Set again, start values in section 7 | owner |
| Animations | A bit fun, in pixel art | owner; the ones in section 4 are Claude's choice |
| Multiplier | x5 after 10 seconds, then more slowly up to x10 after "30 or 40". Today it ends at x5 after 8 seconds | owner; 35 is the middle |
| Multiplier steps | 0.1 each time, never 0.01 | owner |
| Voice | More lines: a kiss, lost points, extras, and one to cheer at every 0.5 of the multiplier | owner |
| Medals won before | Players keep them | owner |
| The player chosen on the leaderboard | Stays until another one or "Myself" is chosen | owner |

Not touched: how the cars drive (`TUNE`, `drift.js`), the camera, the engine sounds, the grip tune and its lists.

Changed from the owner's file: no sounds made by code; no "strict types", the project is plain JavaScript; soft glows and faint labels became clear pixel animations; `update(dt, inputs)` and events are one small file and one list instead of controllers.

## 2. The rules

All numbers are **starting values**. Each one is a slider on the city test page (`SCORE` in `src/drift/points.js`), except how long a short touch and a snap may last (0.35 s), how old a drift must be for a snap (1 s), and the 3 s of patience against circles.

### Points each second

`100 x speed x angle x rear`, only while drifting: 10 degrees or more and 29 km/h or more.

| Part | From | To |
|---|---|---|
| Speed | x0.5 up to 30 km/h | x2 at 120 km/h |
| Angle | x0.5 at 10 degrees | x1.7 at 50 degrees, more angle gives no more |
| Rear to the wall | x1 at 1.5 m | x2 at 0.2 m, smooth between |

- The rear counts only when it points to that side. The nose or the flank near a wall gives nothing.
- On the circuit the kerb is the line instead of a wall, and it gives up to x1.6: a mistake there costs less than on Haruna.
- While the car touches the wall, the rear part is x1. On grass there are no points at all.

### Multiplier

- Starts at 1.00 and climbs in steps of 0.1, and is always shown with one digit after the point: x1.0, x1.1, x1.2. The points are paid with the number that is shown. Up to 5.00 it gains 0.4 each second, so x5 comes after 10 seconds of drifting. From there it gains 0.2 each second, and x10 comes after 35 seconds. It stops at 10.00.
- The short time between two drifts of a chain does not count as drifting, but nothing is lost in it.
- **Off the track or scraping along the wall** (longer than 0.35 s): it does not climb, and falls faster and faster: by `0.4 x seconds off the line` each second. One second costs 0.2, two seconds 0.8, three seconds 1.8. Back on the asphalt it climbs on from where it is.
- Never below 1.00.
- **No circles on the spot:** in a run with a finish, points and multiplier only grow while the car gets further along the road than before, with 3 s of patience. Otherwise somebody could circle on a wide place up to x10 and lead every list. The server can check the same, the saved run has the way along the road. Free drive has no list, there circles are fine.

### Extras, straight into the open points

**After any extra, no other one comes for 6 s**, whatever the driver does (the owner, 2027-01-01, after driving: there was an extra for everything).

| Extra | When | Points |
|---|---|---|
| Switch | The drift changes side, at least 15 degrees on both sides, without the chain ending | 150 |
| Snap | 10 degrees more within 0.35 s, in a drift that is already 1 s old, and not at the wall. (First planned with 15 degrees and 0.5 s: three of the six cars cannot do 15, even with full steering, and a deep start of a drift counted as a snap.) | 100 |
| Kiss | A light touch of the wall, shorter than 0.35 s, and the drift goes on | 100 |
| Flow | 6 s of drifting above 80 km/h without another extra | 50 |

**The same extra again in one chain is worth 20 % less each time, never less than 20 %.** Without this rule, swinging left and right on open ground paid nearly twice as much as a normal drift (measured). With it, 12 % more.

### The chain

- When the drift ends, 1.5 s are left to start the next one. Then the points are safe: `open points x the multiplier at that moment`, rounded. The multiplier goes back to 1.00.
- A chain worth less than 100 points is never shown and never counted.
- The finish line makes the open points safe at once.

### Hits

The strength is the speed straight into the wall, as `strike` in `run.js` already measures it. Snow banks and tyre walls soften it, as now.

| Hit | Speed into the wall | What happens |
|---|---|---|
| Light | up to 2.5 m/s | A kiss, if it is short |
| Medium | 2.5 to 5 m/s | The multiplier loses half of what is above 1.00 (x4.00 becomes x2.50, x9.00 becomes x5.00). The open points stay |
| Hard, or a spin, or R | over 5 m/s | The open points are lost, multiplier 1.00, no points for 1 s. Safe points always stay |

When half of the multiplier is no whole step, it is rounded down: x4.1 becomes x2.5.

### Order in one step

Timers, crash or spin, medium hit, wall contact and kiss, falling multiplier, points and extras, climbing multiplier, end of the chain. Windows are measured in seconds, never in pictures, so a phone with 30 pictures a second gets the same points.

## 3. How it is built

- **`src/drift/points.js`** holds all rules. It took the place of `score.js`, which is gone since step E. No graphics, no sound, no map. The field names stay (`chain`, `times`, `link`, `total`, `best`, `won`), so everything that reads them goes on working. `SCORE` holds the numbers of section 2.
- **`p.news`** is a list of what just happened: `switch`, `snap`, `kiss`, `flow`, `step` (every 0.5 of the multiplier), `fall`, `back`, `medium`, `bank`, `lost`, each with its points and its side. The display and the sounds read it and empty it. The display draws only every second or third picture, so events have to wait in a list and not be a flag.
- **`border()` and `walls()` in `src/game/run.js`** add `c.tail`: metres between the rear and the wall, 9 when it does not point there. In the city the direction comes from the foot point that `city.wall` returns. `points()` there gets smaller, because grass, touch and hits moved into `points.js`.
- **`server/check.js`** uses the same file, see section 8.

## 4. Animations

Pixel art like the gauges: hard edges, whole pixels, the seven colours of `hud.js`, movement in 3 to 6 visible steps. The points, the multiplier and the bar **never move from their place**; everything that flies does so around them, in its own lane, and never over the road ahead of the car.

| Event | What you see | ms |
|---|---|---|
| Points climb | The number rolls, every digit has the same width | |
| Multiplier climbs | The number counts. At every 0.5 the badge flashes, at every whole step it also jumps 6 pixels and gets hotter: cream, yellow, orange, red at x5 | 200 |
| x3 and more | Small pixel flames burn on top of the badge, larger at x4 and x5 | stays |
| x5 to x10 | The flames turn from orange to blue, and sparks rise from them, more with each step | stays |
| x10 | One time: the whole panel flashes and petals burst out of it. Then the badge stays white-hot | 700 |
| Switch | "Switch!" slides in from the side the car swings to, brakes, and leaves two short tyre marks | 260, then fades |
| Snap | "Snap!" stands at an angle like the car and snaps straight in three steps | 220, then fades |
| Kiss | "Kiss!" with a pixel heart that pops out on the side of the wall, and four sparks | 260, then fades |
| Flow | Speed lines run through the panel. The word "Fast!" only the first time in a chain | 260 |
| Rear close to the wall | The edge of the panel on that side glows in steps, with "x1.6" | stays |
| Time to the next drift | The thin bar runs out, blinks in the last 0.5 s, and fills up with a flash when the drift goes on | |
| Off the line | The bar turns red and the badge melts: pixels drip from it, faster the longer it lasts | stays |
| Points safe | The number is squeezed, flies in an arc to the total with a tail of five pixels, and the total jumps | 400 |
| Points safe, 5,000 or more | The same, with cherry petals bursting out of the total | 700 |
| Medium hit | The badge shakes 5 pixels sideways, a crack runs through it, and two crumbs fall | 220 |
| Points lost | The number breaks into its pixels, they fall and turn grey. Then "Hit!" or "Spin!" with the points, as now | 400 |

- At most two words at the same time. A third one pushes the oldest out.
- Players whose computer asks for less movement get the words and colours without jumping, flying and shaking.
- **Cost:** the words move with CSS, only position and visibility. The flying pixels share one small canvas, at most 60 of them, and it is never read back, because that can stop a phone. Limit: 0.3 ms a picture on this computer, measured in step C.
- Phone: the panel stands at the top right there. Words appear under it, never over the buttons.

Words, English and Turkish: Switch! Yön değişti!, Snap! Ani açı!, Kiss! Öpücük!, Fast! Hızlı!. The owner reads the Turkish on the review page.

## 5. Sounds

Chosen by the owner by ear on 2026-12-31: these sounds, and all 92 voice files as they are. On the listening page the sliders stood at short sounds 0.55, voice 0.65, car 0.3. The files are in `incoming/drift-sounds` on the owner's computer, outside git.

| Event | Sound |
|---|---|
| Whole multiplier step | The recorded note the game has, higher with each step |
| Switch | No sound, only the word and now and then a voice line |
| Snap | `snap-b` |
| Medium hit | `medium-b` |
| Large bank | `big-a` |
| x10 reached | `ten-a` |
| Points safe | No sound. The present one goes |
| Points lost | `lost-b` instead of the present one |
| Kiss | The wall sound that is there already, and a spoken line |
| Scraping, grass, falling multiplier | None: the wall, tyre and grass sounds are there already |

- The ElevenLabs chat makes them, short and dry, 0.1 to 0.4 s. They come packed in `clicks.bin`, never as single files.
- Two at the same moment: the more important one plays. Lost before large bank, then x10, then medium hit, then snap. At least 0.12 s between two.
- The engine and tyres stay louder. The loudness the owner chose stands above. In the game these sounds follow the slider of the car: at 0.3 they are exactly as loud as the owner chose, and above 0.45 they grow no more.

### Voice lines

The same announcer as now, in Japanese and English, with the present choice of language, the switch to turn her off and her volume.

| When | How many | For example |
|---|---|---|
| Multiplier x1.5, x2, x2.5 ... x5 | 2 for each of the 8 steps, more excited with each step | x1.5 "Nice start!", x3 "You're on fire!", x5 "Unbelievable!" |
| Multiplier x5.5, x6 ... x9.5 | 1 for each of the 9 steps, fewer because hardly anybody hears them often | x7 "Is this even real?" |
| Multiplier x10 | 2 | "Maximum! Legendary!" |
| Kiss | 3 | "Ooh, a kiss!", "So close!" |
| Switch, snap, flow | 3, 3 and 2 | "Beautiful switch!", "Snap!", "So fast!" |
| Large bank, 5,000 or more | 3 | "What a drift!" |
| Medium hit | 2 | "Careful!" |
| Points lost | 3 for a crash, and the 3 for a spin that are there | "Oh no, the points!" |

46 new lines for each language; they take the place of the three present lines for the multiplier. All of them stand in section 11, and the owner hears every one on the review page. Nothing quoted from films or series.

So that she does not talk all the time:

- One line at a time. A cheer never waits: late is worse than none. A kiss, a medium hit and a large bank may wait up to 1.2 s for their turn, or the cheers above x5 would leave them no room.
- Lost points stop whatever she is saying. Otherwise: step, then kiss, then large bank, then the extras.
- At least 10 s of silence between two lines (`QUIET` in `src/drift/cheer.js`). It was 0.6 s until 2027-01-01, when the owner found that there was always a voice. Rarer, not less loud. Only x10 and a large bank may come sooner, they are too good to miss.
- Lost points under 1,000 (`MUCH`) only stop her, without a line. The short sound stays.
- Steps speak whenever she is free, so what is heard is the step at that moment. Switch, snap and flow only about every third time.
- Never the same line twice in a row.
- **Size:** about 0.5 MB more for the one language a player has chosen. Only that one is loaded.

## 6. The review page

`tools/score.html`, in English, only on this computer, never part of the game.

1. **A button for each row of section 4**, with its sound. Speed: normal, half, quarter. Repeat on or off.
2. **"Whole run":** 25 seconds in which everything happens as in a real run, to see and hear if it is too much together, above all the voice.
3. **Sounds:** the choices of each sound side by side over a running engine, one click to choose, and a volume slider. All voice lines with a button each, in both languages, with what the Japanese means. The choice can be copied as text and pasted into the chat.
4. **Computer or phone size**, English or Turkish, over pictures of the game at sunset, night and snow, so it is clear that everything can be read.

For driving with sliders for all numbers of section 2: the city test page `tools/city.html`, which has walls everywhere.

## 7. What was measured

A robot drove every run with all six cars, with the old and the new rules at the same time. "Crashes" is the robot of the tests; "careful" is the same drive with its medium and hard hits left out, as a stand-in for a good driver.

| Run | Crashes, old | Crashes, new | Careful, old | Careful, new | Goals now |
|---|---|---|---|---|---|
| Upper half | 14,100 to 23,500 | 12,500 to 22,400 | 28,100 to 33,100 | 25,700 to 32,700 | 8,000 / 16,000 / 26,000 |
| Lower half | 9,900 to 11,900 | 8,200 to 10,500 | 23,500 to 32,200 | 17,900 to 24,600 | the same |
| Whole road | 24,500 to 34,000 | 21,000 to 32,500 | 55,800 to 65,500 | 45,400 to 57,800 | 17,000 / 34,000 / 54,000 |
| One lap | 5,300 to 8,600 | 3,100 to 9,000 | 14,300 to 16,700 | 10,800 to 15,100 | 2,500 / 5,000 / 8,500 |
| Three laps | 16,100 to 25,800 | 9,400 to 26,900 | 42,700 to 50,800 | 29,200 to 47,600 | 8,000 / 16,000 / 26,000 |

- **Everything above x5 is for very good drivers.** The careful robot reached between x2.7 and x5.6, never more: its longest chains are too short. x10 needs 35 seconds of drifting without a break of more than 1.5 s, a spin or a crash.
- **Medal goals:** a little lower than today. With these start values the robots win almost the same medals as today, dry and on snow:

| Run | Bronze | Silver | Gold |
|---|---|---|---|
| Upper half | 7,000 | 14,000 | 22,500 |
| Lower half | 6,000 | 12,000 | 18,000 |
| Whole road | 14,000 | 28,000 | 45,000 |
| One lap | 2,000 | 4,000 | 8,000 |
| Three laps | 6,500 | 13,000 | 22,000 |
| One lap, snow | 1,500 | 3,000 | 5,500 |
| Three laps, snow | 4,500 | 9,000 | 16,500 |

  Snow on Haruna stays at 1.7 times the dry goals.
- **Coins:** stay as they are, one for every 60 points in a run, at most 600, and one for every 100 in free drive. But in free drive the multiplier counts only up to x5 **for coins**: circling on open ground for a minute would otherwise pay twice as much as today (measured). The points on the screen are not touched by this.
- All of these are set for good in step D, after the owner has driven. The tests with fixed goals are the medal tests in `tests/run.test.mjs` and `tests/ring.test.mjs`. Those lines change together with the goals, with the owner's yes, and are never loosened just to pass.
- **The cars are further apart on the circuit.** Best against worst car, careful, one lap: 1.40 now against 1.17 before, three laps 1.63 against 1.19. The reason is the grass: some cars run wide for longer, and their multiplier falls. A first version that fell faster made it 1.88, so the fall now starts at zero.
- **What the robot cannot tell:** it never made a snap on a road and hardly any kisses, and it runs onto the grass far more than a person. Whether these feel right can only be judged by driving.

## 8. New lists and old results

- **Leaderboard:** the points lists get new names (`upper-v2`, `day2-2026-12-31`), so they start empty. The 2 is `RULES` in `src/rules/board.js`: one more there, and all lists of points start again. The old rows stay in the database. Since 2027-01-01 old and new stand on one list, by the owner's wish: the server reads both names and shows the best result of each player. Nothing is copied or changed, so it can be undone; only the lists of the day go after a week, as now, and that clean-up has to know both names. Nothing else is deleted: the set-up lines of the server run again and again, and a delete there would wipe new results too.
- **Old pages:** a page that is still open with the old rules must not send its points to the new lists. The game sends `rules: 2`, and the server refuses points without it. Times are accepted as before.
- **Is a result possible?** The server follows the saved run with the same `points.js`, ten times a second. It cannot see walls, hits or grass, so it counts the best case: rear always at the wall, 150 points every 6 s for the best extra, no hits, and chains that hold half a second longer. Plus 5 % and 400 points for the coarser steps. Checked with 139 robot runs that were counted as perfect, always at the wall and never a hit: the highest reached 83 % of it. An honest result can never be above that; the most seen without the wall in the count was 80 %.
- **In the browser:** best time, section times and ghosts stay. The best points start at zero; the old number is kept beside it as `was`. The best single drift starts again too.
- **Medals won before stay.** They are saved as medals before the old points are set to zero. A medal that was already won pays no coins a second time.

## 9. The player you race stays

From the owner's first note: "When i select someone at leaderboard it should stay unless i change it to someone else or myself." Built in step D.

**Today:** "Race" on the leaderboard loads that player's ghost. "Start again" keeps it, but going back to the menu forgets it.

**Then:**

- The chosen player stays, also after the menu, another map and a new visit.
- Each list remembers its own, because a ghost fits only its road, season and tune. The run of the day forgets it when the day is over.
- The menu shows "Racing: Emo" with a button "Myself". On the leaderboard the chosen player is marked, and "Myself" stands above the list.
- The browser saves only the number and the name (`rival-<list>`). The ghost is fetched before the start, so it is always that player's best run. It is not saved, it would take too much room.
- Only the ten best keep their ghost on the server. If the player has fallen out of them, or there is no internet, the game says so in one line and you race your own ghost. Without internet the choice stays saved for next time.
- Choosing somebody for a points list starts again with the new lists of section 8.

## 10. Tests

New rules are tested in `tests/score.test.mjs`, without graphics:

1. Multiplier: only steps of 0.1, 5.00 after 10 s, 10.00 after 35 s, never above 10.00, never below 1.00, 1.00 again after a bank.
2. Off the line it falls faster in the second second than in the first, and climbs on from there.
3. Each extra comes once, not before its time is over, and the fifth in one chain is worth 20 %.
4. Rear near the wall pays, the nose near the wall does not, on both sides of the road.
5. Light, medium and hard hit do exactly what the table says. Safe points never get less.
6. A new drift after 1.4 s goes on with the chain, after 1.6 s it does not.
7. A chain under 100 points leaves no event and no points.
8. 30, 60 and 120 steps a second give the same points within 2 %.
9. Circles on the spot stop paying after 3 s in a run with a finish. In free drive a minute of circles pays no more coins than today. A minute of swinging left and right on open ground earns at most 20 % more than a minute of steady drift.
10. Fair cars: careful robot, one lap, best car at most 1.5 times the worst.
11. Server: every run of the robots is accepted; the same run with three times the best case is refused; old rules are refused; times still work.
12. Saved bests of today are read, times and medals stay, points start again, no medal pays coins twice, nothing breaks on damaged data.
13. Voice: never two lines at once, lost points cut in, no line twice in a row.
14. Rival: stays after the menu and a new start of the page, each list its own, "Myself" clears it, a missing ghost falls back to your own.

The present tests stay. The ones about points near the rail (`tests/run.test.mjs`) and the bound of the server (`tests/board.test.mjs`) describe the old rules; they get the new numbers, each named in the commit.

By eye and by hand: every animation at sunset, night, rain and snow, computer and phone size; the time per picture before and after. Only the owner can check: how it sounds, a real phone, whether it is fun.

## 11. The list for step A

**Sounds**, short and dry, without reverb or melody, clearly different from each other, and still pleasant after a hundred times. File names end in a, b, c for the choices.

| File | What it should sound like | Seconds |
|---|---|---|
| `switch` a b c | The car swings to the other side: a quick rising whoosh of air | 0.15 to 0.25 |
| `snap` a b c | The angle grows at once: one dry, low, wooden or leather snap | under 0.1 to 0.15 |
| `medium` a b c | A medium hit costs multiplier: a short dull fall in pitch, no crash, that sound is there already | 0.15 to 0.25 |
| `big` a b c | A large bank: a bright rising lock of three notes with a little sparkle, not a slot machine | 0.4 to 0.7 |
| `ten` a b | x10: a proud, short, glowing hit with sparkle | 0.7 to 1 |
| `saved` b c | The points are safe: beside the present `saved`, two quick rising notes that lock | 0.2 to 0.3 |
| `lost` b c | The points are lost: beside the present `lost`, a short power-down and a soft thud | 0.3 to 0.4 |

**Voice lines**, for each language as `en-...` and `ja-...`. Each one at most about 1.2 s, the steps up to x5 at most about 0.9 s. The number is the multiplier times ten.

| File | English | Japanese | What the Japanese means |
|---|---|---|---|
| `up15a` | Nice start! | いい感じ! | Feels good! |
| `up15b` | Here we go! | 行くよ! | Here we go! |
| `up20a` | Keep it going! | その調子! | Keep it like that! |
| `up20b` | Smooth! | スムーズ! | Smooth! |
| `up25a` | Looking good! | いいね、いいね! | Nice, nice! |
| `up25b` | More, more! | もっと、もっと! | More, more! |
| `up30a` | You're on fire! | 燃えてる! | You're on fire! |
| `up30b` | Hold it! | そのままキープ! | Hold it like that! |
| `up35a` | So cool! | かっこいい! | So cool! |
| `up35b` | Don't let go! | 離さないで! | Don't let go! |
| `up40a` | Amazing! | すごい! | Amazing! |
| `up40b` | Look at that angle! | 見て、この角度! | Look at this angle! |
| `up45a` | Almost five! | もうすぐ五倍! | Almost times five! |
| `up45b` | I can't believe it! | 信じられない! | I can't believe it! |
| `up50a` | Times five! | 五倍だ! | Times five! |
| `up50b` | You're incredible! | 天才! | Genius! |
| `up55` | Still going! | まだ続く! | Still going! |
| `up60` | This is crazy! | やばい、やばい! | Crazy, crazy! |
| `up65` | Don't stop now! | 止まらないで! | Don't stop! |
| `up70` | Is this even real? | これ、夢じゃないよね? | This isn't a dream, is it? |
| `up75` | My heart! | ドキドキする! | My heart is pounding! |
| `up80` | Master of drift! | ドリフトの達人! | Master of drift! |
| `up85` | I'm speechless! | 言葉が出ない! | I'm speechless! |
| `up90` | Just a little more! | あと少し! | Just a little more! |
| `up95` | So close to ten! | もうすぐ十倍! | Almost times ten! |
| `up100a` | Maximum! Legendary! | 最大! 伝説だ! | Maximum! A legend! |
| `up100b` | Times ten! You did it! | 十倍! やったね! | Times ten! You did it! |
| `kiss1` | Ooh, a kiss! | わあ、キスした! | Wow, a kiss! |
| `kiss2` | So close! | ギリギリ! | Only just! |
| `kiss3` | The wall loves you! | 壁にちゅっ! | A little kiss for the wall! |
| `switch1` | Beautiful switch! | きれいな切り返し! | Beautiful switch! |
| `switch2` | Other side! | 反対側! | Other side! |
| `switch3` | Like a dance! | ダンスみたい! | Like a dance! |
| `snap1` | Snap! | パッと決まった! | Set in a snap! |
| `snap2` | Sharp! | キレキレ! | Razor sharp! |
| `snap3` | What an angle! | すごい角度! | What an angle! |
| `flow1` | So fast! | 速い! | Fast! |
| `flow2` | Like the wind! | 風みたい! | Like the wind! |
| `big1` | What a drift! | 最高のドリフト! | The best drift! |
| `big2` | That was beautiful! | きれいだった! | That was beautiful! |
| `big3` | Look at those points! | 見て、このポイント! | Look at these points! |
| `bump1` | Careful! | 気をつけて! | Careful! |
| `bump2` | Ouch! | いたっ! | Ouch! |
| `crash1` | Oh no, the points! | ああ、ポイントが! | Oh no, the points! |
| `crash2` | That hurt! | 痛そう! | That looks painful! |
| `crash3` | Next time! | 次があるよ! | There is a next time! |
