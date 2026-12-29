# Help with Shōgun Apex

You can add a car or a map, and your Claude does most of the work. It reads [CLAUDE.md](CLAUDE.md) by itself and knows the rules from there.

You work in your own copy. Nothing you do there can break the real game: it changes only when the owner accepts your work.

## Once: get your own copy

You need a [GitHub](https://github.com) account, [Git](https://git-scm.com) and [Node](https://nodejs.org) 22 or newer.

1. Open <https://github.com/emrebardak/Shogun-Apex> and click **Fork** at the top right, then **Create fork**.
2. On the page of your fork click the green **Code** button and copy the address.
3. Get it on your computer, with your address:
   ```
   git clone https://github.com/YOUR-NAME/Shogun-Apex.git
   ```
4. Open that folder in Claude Code and write: `Start the game so I can see it`. It opens at <http://localhost:8125>.

## Add a car

A car takes an afternoon, if the model is good. You need:

- **A 3D model** as a `.glb` file that you made yourself, or one with a CC0 or CC BY licence. Keep the link to its page. [docs/CAR-MODEL-GUIDE.md](docs/CAR-MODEL-GUIDE.md) says how it must be built.
- An idea how it drives: light and quick, heavy and calm, wide slides?
- An invented name. Real car names are not allowed.

Put the file into a folder called `incoming` inside the project (make it if it is not there), then tell Claude:

> Read CLAUDE.md and docs/ADD-A-CAR.md. I want to add a car. The model is incoming/NAME.glb, it comes from LINK, made by MAKER, licence LICENCE. It should be called "MY NAME" and drive like this: ... First check the model and the licence and tell me what is missing. Then add it and show it to me.

## Add a map

A map is much more work than a car, days and not hours. **Send the owner a drawing or a few sentences first**, before Claude builds anything. Then:

> Read CLAUDE.md and docs/ADD-A-MAP.md. I want to add a map: ... Ask me what you need to know, then make a short plan with stages. After each stage stop and let me drive it.

## Send it to the owner

1. Drive it yourself: every sky, spring and winter. Listen to it too. Claude cannot hear.
2. Tell Claude: `Commit this on its own branch, push it to my fork and open a pull request to emrebardak/Shogun-Apex`.
3. The pull request should say:
   - what is new, with one or two pictures
   - where every model, picture and sound comes from: link, maker, licence
   - what you did not test

The owner drives it, says what to change, or accepts it. After that it goes online by itself.

**Later, before you start something new:** click **Sync fork** on the page of your fork, then tell Claude `Get the newest main and make a new branch`.

## Not possible from your copy

- The leaderboard on your computer is your own; it never touches the real one.
- Some originals are only on the owner's computer, because their licence does not allow passing them on. The tools work without them.
- Changes of the driving feel, the camera or the present cars: ask the owner first.
