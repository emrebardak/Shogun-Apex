# The game and its leaderboard on Cloudflare

Cloudflare Workers holds the files of the game and runs `server/worker.js` for the leaderboard. Results are in a D1 database. A push to `main` updates the site.

## Set up, once

Names of menus can change a little. Passwords and keys are typed by the owner only.

1. Make a free account at https://dash.cloudflare.com and confirm the email.
2. **Database:** Storage & Databases, D1 SQL database, Create Database. Name: `shogun-apex`. Copy its **Database ID** into `wrangler.jsonc` in place of `PUT-THE-ID-HERE`. The ID is not a secret. The tables make themselves.
3. Push to `main`.
4. **Site:** Workers & Pages, Create application, connect GitHub, choose the repository `Shogun-Apex`.
   - Name: `shogun-apex`, exactly as in `wrangler.jsonc`, or the build fails
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Builds for other branches: off
5. **Owner key:** open the new Worker, Settings, Variables and Secrets, Add. Type: Secret. Name: `OWNER_KEY`. Value: a long random text, at least 16 characters, kept in a password manager first. Without it the leaderboard stays closed.
6. The address is `https://shogun-apex.<your subdomain>.workers.dev`. The subdomain can be changed under Workers & Pages, "Your subdomain".

## Every day

- `/owner.html` on the site shows the 200 newest results and deletes a player with all results. It asks for the owner key.
- A new owner key works at once. It also makes the counters of the day start again.
- After a change of the points that makes old results unfair: one more for `RULES` in `src/rules/board.js`. All lists of points start empty under a new name, the old rows stay in the database.
- After a change of a road or of the runs: `node tools/bake-board.mjs`, or the server refuses real results. `tests/board.test.mjs` notices.

## Free limits, read on 2026-12-29

Files of the game: free and unlimited. Leaderboard: 100,000 requests a day, 10 ms of work for each. D1: 5 million rows read and 100,000 written a day, 500 MB. Over a limit the leaderboard says it cannot be reached, and the game goes on.

Sources: [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [static files](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [D1 prices](https://developers.cloudflare.com/d1/platform/pricing/).

## What it can and cannot stop

A result needs its whole run. The server checks that it follows the road from start to finish, that no car is faster than possible, and that it slid enough for its points (`server/check.js`). Somebody who builds a false run with care still gets in; the owner page is for that. One connection can send 150 messages a day. Names: 2 to 14 Latin letters or numbers, with a word filter in English and Turkish (`server/words.js`).

Saved for a player: name, car, result, the run while it is among the ten best, the time it was sent, and a scrambled form of the browser's secret. The connection is only counted in scrambled form and removed when the next day begins.
