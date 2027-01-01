# Cosmetics: plan

Written on 2027-01-01, step 3 of [SHOP-PLAN.md](SHOP-PLAN.md). Nothing here is built yet, except that the intercooler is out of the game. Each step ends with something the owner can try, and the next step waits for a yes.

**The rule, from the owner:** every cosmetic fits every car. What does not fit all six cars is not sold.

**In short:** most of the list needs no modelling. Colours, paint, stickers and sounds are made in code or as flat pictures and work on all cars at once. Modelling is needed for the pickup's rims and wing, missing number plates on three cars, one gap in the Kabuto's body, one broken wing, and new things for the roof.

## 1. What is in the garage today

Looked at on 2027-01-01 with `/tools/parts-sheet.html`, which shows every part of one place on every car.

| Part | Suzume, Raijin, Kitsune, Hotaru R | Kabuto | Kuma 4x4 | Modelling needed? |
|---|---|---|---|---|
| Intercooler | | | | Removed from the game |
| Roof: light bar, rack and tyre | fits | fits | fits | No |
| Red tow hook | fits | fits | fits | No |
| 10 exhausts | fit | fit | fit | No |
| 35 rims | fit | fit | locked | **Yes, small:** the rims sit in thin road tyres, which look wrong there. They need the pickup's thick tyre |
| Big brakes | fit | fit | locked | No, but the closed rims of the pickup hide them. They make sense after its rims |
| 16 spoilers | fit | fit, but see below | locked | **Yes:** the pickup has no boot. A wing needs a stand on the bed or the tailgate |
| Spoiler "None" and some wings on the Kabuto | | a gap | | **Yes, small:** under the rear window one can see through the body where its own spoiler was |
| Spoiler "Hoops" | holes and spikes in the wing | the same | locked | **Yes, small:** make it again from the original file with more triangles, or take it out |

## 2. New cosmetics

Bought once with coins, then free to use on every car. Everything that is free today stays free. A good run pays 150 to 250 coins; prices are first guesses.

| Cosmetic | How it is made | Fits all six? | Modelling needed? | Coins |
|---|---|---|---|---|
| Smoke colours: pink, blue, purple, green, gold, black | colours in `src/look/smoke.js` | yes | No | 500 each |
| Flame colours: blue, green, pink, white | two colours in `src/drift/flames.js` | yes | No | 400 each |
| Own paint colour, as the neon has | colour picker | yes | No | 800 |
| Paint kinds: matte, metallic, pearl | the paint material | yes | No | 1,000 each |
| Window tint: black, blue, gold, pink | the glass material, every car has it | yes | No | 400 each |
| Headlight colours: yellow, blue, pink | the lamp material, every car has it | yes | No | 400 each |
| Racing stripes, two-colour body | drawn on the body by the shader, in metres, as the panel lines are now (`src/look/seams.js`) | yes, sizes set for each car | No | 1,000 each |
| Stickers and designs: waves, dragon, cherry blossom | flat pictures laid on the sides, bonnet and roof in the same way | yes, places set for each car | No, but pictures are needed | 1,500 to 4,000 |
| Number plate with own text | text on the plate, through the word filter `server/words.js` | after the missing plates are added | **Yes, small:** the Kitsune and the Hotaru R have no plate, the Kuma only one at the back | 1,000 |
| Horns | a sound and a key or button | yes | No, but sounds are needed | 600 each |
| Announcer voices | a new set of voice lines | yes | No, but sounds are needed | 3,000 |
| Roof things: taxi sign, paper lantern, surfboard, cat ears | models on the roof place, which is already measured for every car | yes | **Yes:** one model each, and it fits all cars | 1,500 each |
| Rims for the pickup | see section 1 | that makes them fit all | **Yes, small** | free, as the other rims |
| Wing for the pickup | see section 1 | that makes them fit all | **Yes** | free, as the other wings |
| Bumpers, side skirts, wide bodies | the bumpers are joined to the body in all cars | no | **Yes, large:** each one again for each of the six cars | not planned |

Only the player sees them, in the game and on the share picture. Other players' ghosts keep plain colours until the leaderboard saves how a car looks.

## 3. Steps

| Step | What | Modelling |
|---|---|---|
| 1 | **Colours:** the shop for cosmetics in the garage, then smoke, flames, window tint, headlights | none |
| 2 | **Paint:** own colour, matte, metallic, pearl, stripes, two colours | none |
| 3 | **Repairs:** the gap in the Kabuto, the "Hoops" wing, the missing number plates, then plates with own text | small |
| 4 | **Stickers and designs.** First three to choose from, in a test page | none, pictures |
| 5 | **Kuma 4x4:** rims in thick tyres, big brakes, a wing on a stand | yes |
| 6 | **Roof things.** First a search for free models with a fitting licence, and a yes before each download | yes |
| 7 | **Horns and voices,** chosen by ear on a listening page | none, sounds |

Step 1 comes first because the smoke is what a player sees most in this game.

## 4. How "fits every car" stays true

- A test fails when a cosmetic that is for sale is missing on a car or a car locks it out.
- Before a part goes into the game it is looked at on all six cars with `/tools/parts-sheet.html`.
- A new car has to wear everything before it goes into the game.
- Fukuro Sedan: its brake calipers cannot be seen behind its own full hubcaps, bought ones neither. With every other rim they can.

## 5. To be decided by the owner

| Question | Proposal |
|---|---|
| Rims and a wing for the Kuma 4x4? The owner said "no other rims for now" | Yes, in step 5, because of the new rule |
| Buy a cosmetic once for all cars, or for each car? | Once for all cars |
| The "Hoops" wing: repair or take out? | Repair, if the original file gives a clean one |
