# The game as a phone app: plan

Started on 2027-01-01, nothing of it is built. The owner asked how the code can fit better with a "connector for mobile". This plan takes that as [Capacitor](https://capacitorjs.com): it puts the finished web game into a real Android and iPhone app and connects it to the phone (vibration, saving, sharing, later the store). Each step ends with something the owner can try, and the next one waits for a yes.

**In short:** the game stays one code. The website goes on exactly as now, and the app is a thin shell around the same `dist/` folder. All places where a phone app differs from a website move into one small file, so nothing else has to know where it runs.

| Step | What | The owner gets |
|---|---|---|
| M1 | Make the code ready: one file for everything that depends on the place | The website as before, nothing looks different |
| M2 | Android app on the owner's own phone | An app to install and drive |
| M3 | iPhone app on the owner's iPhone | The same there |
| M4 | The stores | Test version, then public |
| Later | Real money | Section 6 of [SHOP-PLAN.md](SHOP-PLAN.md) |

**Before M1:** step E of [DRIFT-SCORE-PLAN.md](DRIFT-SCORE-PLAN.md). An app on a phone can be months old, so the leaderboard must already know which rules a result was driven with.

## 1. What ties the game to a website today

| Where | Today | In an app | Change |
|---|---|---|---|
| `src/ui/board.js` | Asks `./api/` | There is no server inside the app | The full address of the website |
| `server/worker.js` | Answers only its own website | The browser part of the app refuses the answer | Allow the two addresses of the app, `https://localhost` (Android) and `capacitor://localhost` (iPhone), and nothing else |
| `src/ui/lang.js` (`keep`, `kept`) | Saves in the browser | The phone may clear that when it is full: coins, parts and medals would be gone | Save a second copy in the app's own storage and read it back at the start |
| `src/game/photo.js` | Writes `location.host` on the share picture | It would say "localhost" | The address of the website |
| `src/game/game.js` | Shares and saves the picture with the browser | Saving a file works differently in an app | The share window of the phone |
| `src/ui/touch.js` | Asks for the whole screen and to lie on its side | Not needed | Fixed in the settings of the app, no "turn your phone" page |
| `src/ui/touch.js` | Tip "Add to Home Screen" | Wrong there | Hidden |
| Back button of Android | The browser goes back | It would close the game in the middle of a drive | Pause, then menu, then leave |

Already fine: all files lie in the project and use addresses without a slash in front, the game stops when it goes to the background, it knows the notch, the leaderboard is allowed to fail, and no bundler is needed.

## 2. Step M1: one file, `src/platform.js`

About 40 lines. The website uses the left column, the app the right one. The rest of the code asks only this file.

| Name | Website | App |
|---|---|---|
| `API` | `./api/` | `https://<website>/api/` |
| `SITE` | `location.origin` | the website |
| `backup(key, value)` | nothing | Capacitor Preferences |
| `share(file, text)` | as now | Capacitor Share |
| `buzz(strength)` | nothing | Capacitor Haptics: wall, kiss, x10, medal. With the present setting for shake |
| `onBack(f)` | nothing | the back button |

- The website never loads anything of Capacitor.
- **The app lives in its own folder `app/`** with its own `package.json`. The game itself stays without anything to install, as `CLAUDE.md` asks.
- The server gets a test: the two app addresses are allowed, any other website is refused, results are checked as before.
- The save copy gets a test: empty browser, full copy, and everything comes back; the newer one wins.

## 3. Step M2: Android

Works on the owner's Windows computer. Needed: Android Studio (free, a large download) and a cable or a shared file.

Capacitor 8 is the present version; it needs Node 22 (is there), Android 7 or newer on the phone. Version 9 is being prepared.

**To find out first, in this order,** because each could change the plan:

1. Does the engine sound start? It runs in an AudioWorklet, which browsers allow only on addresses they trust.
2. How many pictures a second, next to the same phone in Chrome?
3. Are coins and medals still there after closing, updating and a full phone?

## 4. Step M3: iPhone

- Needs a Mac with Xcode, or a rented build computer in the internet, and a membership of Apple (99 dollars a year).
- The same three questions again. Sound is the one most likely to be different.
- Apple refuses apps that are only a website in a frame. This game has good answers: it runs without internet, it has touch buttons, vibration and its own share window. There is still a risk.

## 5. Step M4: stores

- Google, one payment of 25 dollars. A new private account needs a closed test with at least 12 people for 14 days without a break before the app may be public. So start looking for testers early.
- Both stores want: a name, a logo, pictures, a page about privacy (the leaderboard saves a name and a run), and an age rating.
- Everything that costs money or needs a sign-in is done by the owner.

## 6. Speed, for phones first

Measured on 2027-01-01 on the owner's computer (RTX 4060, small window). A phone is many times slower, but the order stays.

| Found | Number | Possible change |
|---|---|---|
| Drawing takes most of the time of a picture | 2.9 of 4.0 ms | |
| Very many single draw orders | 474 in a picture at km 5.1. 136 of them are small things with only 21,000 triangles together | Join small things of the same material. About a quarter of the orders |
| The place of every object is worked out again in every picture, also of things that never move | 3,441 objects, 0.4 ms | Work it out once for everything that stands still |
| Four cars are fetched and unpacked twice: once for the row of parked cars, once to drive | 2.2 MB | Keep the first one and copy it |
| Model and road files are not packed tightly | The six largest of a start on Haruna: 8.3 MB, could be 4.3 MB | Check if Cloudflare packs them; if not, pack them in `npm run build` |
| The new points display | 0.2 ms | Nothing to do |

First measure on a real phone in M2, then change, then measure again.

## 7. Open questions for the owner

1. Is Capacitor what was meant by "connector", or a game controller (gamepad)? A controller would be a small job of its own in `src/drift/keys.js`.
2. Android first? It is free to try and works on the present computer.
3. Is there a Mac somewhere?

## Sources

[Capacitor 8 requirements](https://capacitorjs.com/docs/v8/getting-started/environment-setup), [support of the versions](https://capacitorjs.com/docs/main/reference/support-policy), [test rule of Google Play](https://support.google.com/googleplay/android-developer/answer/14151465), [what Apple checks](https://developer.apple.com/distribute/app-review). The prices of the stores are from memory and have to be checked before paying.
