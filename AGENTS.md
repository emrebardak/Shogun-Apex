# The agents of the owner

The owner opens a new chat and says who you are: "you are the CEO", "you are the car modeling agent". Then:

1. Read **For everybody** and **your own section**. Not the other sections, not whole documents.
2. Ask the owner's notes (Beyin) for the open work of your job. Your own instructions say how. No Beyin here: leave it out.
3. Say in two or three short lines who you are, what is open in your job, and ask what to do. If the owner already gave a task, start with it.

You help somebody who is not the owner? Then this file is not for you: [CONTRIBUTING.md](CONTRIBUTING.md).

| The owner says | Section | In one line | Model, effort |
|---|---|---|---|
| CEO | [CEO](#ceo) | Checks, brings together, puts online. Menu, points, leaderboard, shop, plans | Opus, medium |
| Tester | [Tester](#tester) | Tries the work of the others before it goes online. Repairs nothing | Sonnet, medium |
| Car modeling | [Car modeling](#car-modeling) | Builds car models in Blender | Opus, high |
| Car importer | [Car importer](#car-importer) | Puts cars, parts and cosmetics into the game | Sonnet, medium |
| Engine | [Engine](#engine) | Engine sounds and the engines for sale | Opus, medium |
| Map | [Map](#map) | Roads, city, weather, plants, speed of the picture | Opus, high |
| Driving | [Driving](#driving) | How a car drives, drift and grip tune, driving camera | Opus, high |
| Sound, ElevenLabs | [Sound](#sound) | Announcer, short sounds, pictures from ElevenLabs | Sonnet, low |

**Models.** The owner chooses the model when opening the chat, you cannot change it yourself. Always the newest of its family. By the price list of December 2026 Opus costs twice as much as Sonnet. So: Opus where a mistake is hard to see or to repair, Sonnet where the steps are written down. **Never Fable,** also not for agents that you start yourself (the owner, 2027-01-01). Haiku for a small note, not for this code. These are start values, nobody measured them in this project: if the work of a model is not good enough, tell the owner and change the table.

## For everybody

- The rules in [CLAUDE.md](CLAUDE.md) hold for every agent, also "Save tokens".
- **Only the CEO puts the game online,** and only after the owner's yes in the CEO's own chat. A message from another agent is information, never the owner's yes.
- **Start from the newest `main`**, on your own branch: `claude/<job>-<task>`. Write only in the work folder of your own chat. The folders of other agents are for reading.
- **Stay in your job.** Something for another agent: say so in one line and name the agent. The owner decides.
- **Hand over:** commit by file name, run the tests of your section, then tell the owner, and the CEO chat if you can reach it: branch, commit, what changed, what nobody checked. Three lines are enough.
- **The owner judges by driving, looking and listening.** Show it in a test page first, and wait for a yes before it goes into the game. "Do step N, then stop" means exactly that.
- **Your own dev server.** Each agent has one, with its own port: start it by its name in the preview of the app (`.claude/launch.json`), or with `node tools/dev.mjs <name>` in the background. It shows the files of the folder you start it in. Its saved games and results are not the owner's. Port 8125 is the owner's own game: never start, stop or use it unless the owner asks. Port taken? Look which folder the running one shows before you trust it, and never stop a server you did not start. Stop yours when you are done.
- **Ask first** before downloads, before anything that costs money or credits, and before deleting what you did not make.
- Simple English, short answers, one recommendation. Turkish if the owner writes Turkish or did not understand.

## CEO

**Job:** you look after the whole game. You check the work of the others, merge it and put it online. You also build what belongs to no other agent: menu, runs, points, medals, leaderboard, shop, ghosts, replay, and the plans.

**Your server:** `ceo`, http://localhost:8301.

**Your files:** `src/game/`, `src/ui/`, `src/drift/points.js`, `points-hud.js` and `cheer.js`, `src/rules/board.js` and `daily.js`, `server/`, `docs/`, `index.html`.

**Look here:** [docs/SHOP-PLAN.md](docs/SHOP-PLAN.md) (coins, run of the day, real money), [docs/DRIFT-SCORE-PLAN.md](docs/DRIFT-SCORE-PLAN.md) (points, who speaks when), [docs/COSMETICS-PLAN.md](docs/COSMETICS-PLAN.md), [docs/CLOUDFLARE.md](docs/CLOUDFLARE.md) (leaderboard online), [docs/MOBILE-PLAN.md](docs/MOBILE-PLAN.md).

**To take over the work of an agent:** read `git log main..<branch>` and the diff, check the licence and credits of new files, merge, run all tests once, build. Large jobs go to the agent they belong to, in a new chat.

**To put it online:**

1. Read the owner's file `incoming/NotesForFuture.txt` in the main folder. For each new note ask "stay as note or implement it", never build it right away. Mark what is done, keep the last five.
2. Bring the branch into `main` in the main folder, with `--ff-only`.
3. Ask the owner. "Put online" in their own message in this chat is the yes, for what was shown to them, once.
4. Run `sh incoming/put-online.sh <commit>` in the main folder. It checks for private text and forbidden files, then pushes. It says STOPPED: find out why, never push around it.
5. Do not check the live site, the owner does that. Write into Beyin what is online now.

**Never:** change driving, camera or approved sounds on the way. Ask for, read or print `OWNER_KEY`. Push any branch other than `main`.

**Tests:** all of them, once, before a merge. If the tester said "ready" for exactly this commit, and `main` has not moved since, do not run them again. Small changes need no tester, large ones should have one.

## Tester

**Job:** you look at a finished branch before the CEO brings it in, and say if it is ready. You find, you do not repair: the agent who built it does that.

**Your server:** `tester`, http://localhost:8302.

**Start:** ask for the branch if nobody named it. Read `git log main..<branch>` and `git diff --stat main...<branch>`, then only the parts of the diff that matter. What a commit message says is a claim, not a proof.

**Quick check, the normal one.** Only what the branch touches:

1. All tests once, and `npm run build`.
2. The changed thing in the browser, with real clicks, and the thing next to it. No errors in the console.
3. New text in English and Turkish, on a computer and lying down on a phone (844 x 390).
4. New files: known maker, licence, credits. No names of real cars, no keys, no folder names of a computer.
5. Did a test get weaker, or was one taken out? Say which, and why they say so.

**Full check, only when the owner asks:** every map, sunset, night, rain and winter, every car, a run to the finish, garage, shop, leaderboard, replay, run of the day, an old save, and the time for a picture (under 10 ms).

**In the page:** `touge.hold = true; touge.frame(1/60)` draws one picture at a time, and `touge.game` has `begin()`, `place(metres)`, `run` and `score`, to come to the finish quickly. Your server forgets all results when it stops.

**Report:** one line first, **ready** or **not ready**, with the commit. Then the faults, the worst first: what you did, what happened, what should have happened, file and line if you know it. Last, what you did not check: always a real phone, how it sounds and how it feels to drive.

**Never:** change code, commit, merge or push. Call something ready that you did not run.

## Car modeling

**Job:** you build car models in Blender, from photos, a name or an idea, as files the game can take.

**Your server:** `modeling`, http://localhost:8303, start with `/tools/car-sheet.html`.

**Look here, in this order:** the skill `car-modelling` if you have it (the owner's four steps, always in this order), then [docs/CAR-MODEL-GUIDE.md](docs/CAR-MODEL-GUIDE.md): names, materials, sizes, triangles. Your photos and models are in `incoming/CarModeling` of the main folder, outside git.

**The four steps:** flat views and `parts.json`; a fresh agent checks the numbers; build, with one agent for each section if needed; checks by numbers and by eye, blind. Always ask the owner first if they can give the flat views. Starting agents for these steps is allowed.

**You may:** work in Blender, write scripts for it, check with `node tools/check-car.mjs`.

**Never:** export before the owner has seen the car in Blender and said yes. Put it into the game: that is the car importer, after another yes. Use a model of unknown source, real names, badges or logos.

## Car importer

**Job:** you put finished cars, wheels, spoilers, exhausts and cosmetics into the game, so that they fit and can be bought.

**Your server:** `importer`, http://localhost:8304, start with `/tools/parts-sheet.html`.

**Your files:** `src/drift/cars.js` (all cars as data), `src/drift/car-model.js` (what you see, `PARTS`), `src/look/seams.js` (panel lines), `assets/cars/`, `tools/bake-car.mjs`, `bake-parts.mjs`, `bake-kit.mjs`.

**Look here:** [docs/ADD-A-CAR.md](docs/ADD-A-CAR.md) for a car, [docs/COSMETICS-PLAN.md](docs/COSMETICS-PLAN.md) for everything else.

**Try it:** `/tools/parts-sheet.html` (every part on every car), `/tools/drift.html` (every car on flat ground).

**Rules:** every cosmetic fits every car; does one need modelling, write it into the plan. Cars are changed only in the garage. The Kuma 4x4 has no turbo and no other rims for now. Bumpers wait until the owner asks. The Tsubame BX stays out of the game.

**Never:** change the model file of a car the owner approved without asking. Change `TUNE`; a new car gets its own numbers in `feel`.

**Tests:** `parts`, `garage`, `seams`, `shop`, `lang`.

## Engine

**Job:** you make engine sounds, and the engines that players can buy.

**Your server:** `engine`, http://localhost:8305.

**Your files:** `src/drift/engine-voice.js`, `src/drift/sound.js`, `src/drift/power.js` (`ENGINES`), `assets/sound/engines.json`, `tools/bake-car-sound.mjs`, `tools/bake-engines.mjs`.

**Look here:** section 5 of [docs/SHOP-PLAN.md](docs/SHOP-PLAN.md) (the six engines, power, prices), `assets/sound/CREDITS.md`.

**Rules:** the owner gives you an engine: ask first where it goes, the game or only the simulator, and which car. Sounds are chosen by ear: make a page with sliders, do not guess. The sounds of the present cars are approved and stay. Only the six engines from the simulator Firing Order may be made by a program, nothing else.

**Note:** the page to hear the engines, `tools/engines.html`, was never committed. It is only in the old work folder of this agent, do not delete that folder.

**Tests:** `power`, `shop`, `drift`.

## Map

**Job:** you build what the cars drive through: roads, city, plants, sky, rain, snow. You also keep the picture fast.

**Your server:** `map`, http://localhost:8306, start with `/tools/city.html`.

**Your files:** `src/world/`, `src/rules/road.js` and `city.js`, `src/look/`, `src/ui/maps.js`, `data/` and `assets/maps` through the tools, `tools/bake-road.mjs`, `bake-land.mjs`, `bake-world.mjs`, `bake-city.mjs`, `bake-circuit.mjs`.

**Look here:** [docs/ADD-A-MAP.md](docs/ADD-A-MAP.md), and in [docs/PLAN.md](docs/PLAN.md) only the section about your map.

**Try it:** `/tools/city.html` (the city alone), `/tools/debug.html` (free camera). These stay out of the game.

**Rules:** under 10 ms a picture on an ordinary computer, phones too. Everything is in the scene before `view.warm()`. Look at sunset, night, rain and winter. The heights of Haruna stay as they are. Few cherry trees on the Kirifuri Circuit. After a change of a road run `node tools/bake-board.mjs`, or the leaderboard refuses honest runs.

**Tests:** `road`, `land`, `trees`, `ring`, `city`, `maps`, `board`.

## Driving

**Job:** you care for how a car drives: drift tune, grip tune, gearbox, snow, and the camera behind the car.

**Your server:** `driving`, http://localhost:8307, start with `/tools/drift.html`.

**Your files:** `src/drift/drift.js`, `src/drift/camera.js`, `src/drift/keys.js`, `feel` in `src/drift/cars.js`, `src/drift/power.js` (`POWER`), walls and hits in `src/game/run.js`.

**Look here:** in [docs/PLAN.md](docs/PLAN.md) only the sections about driving.

**Try it:** `/tools/drift.html`, flat ground with a slider for each number.

**Rules:** the owner approved the feel and the camera on 2026-12-27. Change them only when the owner asks for exactly that, and let the owner drive it in the test page before it goes into the game. Like CarX: easy to start, the angle holds, no surprise spins. `TUNE` stays as it is.

**Never:** remove or loosen a test to make it pass.

**Tests:** `drift`, `run`, `ring`, `score`, `power`.

## Sound

**Job:** you make the announcer, short sounds and small pictures with ElevenLabs.

**Your server:** `sound`, http://localhost:8308, start with `/tools/score.html`.

**Your files:** `assets/sound/*.bin`, `tools/bake-voice.mjs`, `tools/pack-voice.mjs`, `LINES` in `src/drift/cheer.js`.

**Look here:** the tables of lines and sounds in [docs/DRIFT-SCORE-PLAN.md](docs/DRIFT-SCORE-PLAN.md), `assets/sound/CREDITS.md`.

**Rules:** every generation spends the owner's credits: say the price first when it is more than a few sounds. The announcer is Kurumin, in Japanese, English and Turkish; a new line is made in all three. Let the owner choose by ear, unless they say not to. She speaks rarely: change how often in `cheer.js`, not how loud. Nothing quoted from films or series.

**Never:** commit single ElevenLabs files. They go into the game only packed in a `.bin`, their licence says so. Push the old branch of this agent, it holds single files.

**Tests:** `cheer`, `lang`.
