# Shōgun Apex: read this first

A 3D pixel art drift game for the browser: Three.js r184 and WebGL2 from `lib/`, plain ES modules. No framework, no bundler, nothing to install. English and Turkish, keyboard and phone.

## Run and check

```
npm run dev      # http://localhost:8125, needs Node 22 or newer
npm test         # about a minute. Three tests are skipped without a file that only the owner has: normal
npm run build    # what goes on the site, into dist/
```

`http://localhost:8125/tools/drift.html` is a flat test world for every car, `/tools/city.html` the city alone, `/tools/debug.html` a mouse camera. These pages never become part of the game.

## Who are you working for?

**A push to `main` of `emrebardak/Shogun-Apex` puts the game online within minutes.** Never push there unless the owner said yes to it in your chat.

If you help somebody who is not the owner: work in their fork, on a branch, one car or one map for each branch, and finish with a pull request. The way is in [CONTRIBUTING.md](CONTRIBUTING.md).

**The owner says "you are the CEO" or another agent?** Read the top, "For everybody" and your own section in [AGENTS.md](AGENTS.md), and work as that agent from then on.

| Task | Read, before writing anything |
|---|---|
| Add a car | [docs/ADD-A-CAR.md](docs/ADD-A-CAR.md), for the model itself [docs/CAR-MODEL-GUIDE.md](docs/CAR-MODEL-GUIDE.md) |
| Add a map | [docs/ADD-A-MAP.md](docs/ADD-A-MAP.md) |
| Anything else | the section about it in [docs/PLAN.md](docs/PLAN.md) |

## Rules

1. **Only files with a known maker and a licence that allows a public web game.** Every visitor downloads the model. Good: made by yourself, CC0, CC BY. Not good: "editorial", "personal use", non-commercial, models taken from other games, sounds cut from somebody's video. This repository is public and its history keeps everything, so check before the first commit. Unknown source: ask, do not add.
2. **Credits** in the same commit: `README.md`, and `THANKS` in `src/game/game.js` (that is what players see). Sounds also in `assets/sound/CREDITS.md`.
3. **No real car names, badges, brands or logos** in the game, on models or on signs. Nothing from Initial D, also not the word "Akina".
4. **The driving feel, the camera and the sound of the present cars are approved by the owner.** A new car gets its own numbers in `feel`; `TUNE` in `src/drift/drift.js` stays as it is. Never remove or loosen a test to make it pass.
5. **Every text on the screen is in English and Turkish.** Mark it with `t()` or `w()` and add the Turkish to `src/ui/lang.js`; `tests/lang.test.mjs` finds what is missing.
6. **Sounds are recordings**, never noise made by code. The announcer and clicks are packed in `.bin` files because their licence forbids single files: do not unpack them into the repository.
7. **Add files to git by name**, never `git add -A`. `incoming/` is for downloaded originals and stays out of git.
8. **Speed:** a picture should take under 10 ms on an ordinary computer, and phones play too. Everything must be in the scene before `view.warm()`, or the game stops for a moment when it first appears.
9. No keys, passwords, email addresses or folder names of your computer in a commit.

## Save tokens

Everything you print is read again in every later step of the chat. So:

- **Search first, then read only that part.** Many lines here are very long, one has 5,000 letters. Cut around the word: `grep -o ".\{0,150\}word.\{0,150\}" file`. Never print a whole file of `src/` or a whole plan to find one thing.
- **Do not read** `lib/`, `data/`, `assets/`, `dist/`, `server/roads.js`: made by tools, or not ours.
- **Tests print only the result:** `node --test tests/run.test.mjs 2>&1 | grep -E "^ℹ (pass|fail)|^✖"`. While you work only the tests of your files, all of them once before you hand over.
- **Several things in one step,** when they do not need each other.
- **Pictures of the screen** only to judge looks, and small ones.
- **No extra agents,** unless the owner asks or a skill of the owner says so.
- **One task for one chat.** When another task comes, or the chat is long: write what is open into the owner's notes or the plan, and suggest a new chat.

## Where things are

| Folder | What |
|---|---|
| `src/main.js` | Start: loads the chosen map, the free camera, the loop |
| `src/game/` | Menu, garage, runs, medals, cameras, replay, ghosts |
| `src/drift/` | The car: `cars.js` (all cars as data), `drift.js` (driving), `car-model.js` (what you see), `engine-voice.js` and `sound.js` (engine), `hud.js` |
| `src/look/` | The pixel art look: `pixel.js` (every material goes through `pixelate`), smoke, panel lines, lights |
| `src/world/` | What you see of the maps |
| `src/rules/` | Roads and streets as numbers, without graphics, so tests can use them |
| `src/ui/` | Map screen, languages, small map, touch buttons, leaderboard |
| `server/` | Leaderboard. `check.js` follows a run along the road, `roads.js` is made by `node tools/bake-board.mjs` |
| `tools/` | `bake-*.mjs` turn originals into the files of the game. The first lines of each say how to use it |
| `data/`, `assets/` | Made by the tools. Do not edit by hand |

## Numbers

Metres and seconds. x is east, z is south, y is up. A car faces +Z in its file, and its left is +X. On a road, `s` is metres along it and `d` metres to the left of its middle.

## Style

Long lines and short names are normal here; follow the file you are in. Comments say why, in simple English. No `//` comment in the middle of a line of code. Logic gets one small test in `tests/`, and a new test file also goes into `npm test` in `package.json`.

Tests cannot see. After a change of looks open the game, look at sunset, night, rain and winter, and tell your human what you did not check: a real phone, and how something sounds.
