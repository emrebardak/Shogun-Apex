# Multiplayer plan

Written on 2026-12-27. Step 1, the ghost, is built; rooms and tandem points are not.

**In short:** 2 to 4 friends open the same link and drive the same mountain together. Each computer drives its own car. A small server passes on where the cars are. Cars go through each other. The way there has three steps: a ghost car, rooms, tandem points. Each step is useful by itself.

## 1. Decisions

| Question | Decision | Why |
|---|---|---|
| Who plays together | Friends with a link, 2 to 4 in a room | No waiting for strangers, no bad behaviour to police, and few enough cars to stay fast |
| Who works out the driving | Every computer its own car | Steering never lags |
| Crashes between cars | None, cars go through each other | Two computers never agree on the exact moment, so real crashes would feel unfair and end drifts |
| How the data travels | A room server | Works on nearly every network, and players do not see each other's IP address |
| Names | Picked from a list, such as Fox or Crane, with a colour | No bad words, no personal data |
| Chat | None | Friends already have one |
| Public ranking | None | Points come from the player's own computer, so they are easy to fake |
| Phones | Not part of this | The game has no touch controls |

## 2. What the players see

1. Menu, **Drive together**, **Create room**. The game shows a link to copy.
2. Friends open the link, pick a car and press **Ready**.
3. The one who made the room picks the run, the season and the sky. They are the same for everybody.
4. A shared countdown, 3, 2, 1, and all start in a row.
5. While driving: other cars with their name above them, arrows on the small map, and the order at the side.
6. At the finish: one table with time, points and best drift of everybody, then **Again** or **Leave**.

In a room there is no pause: the menu opens, but the road goes on. Closing the tab takes the car away. When the one who made the room leaves, the next player gets that role.

The drift sliders go back to their start values in a room, so everybody drives the same. Camera and sound sliders stay as they are.

## 3. Steps

### Step 1: ghost car (no server), built on 2026-12-27

Race your own best run. It needs the hardest drawing work of multiplayer, a second car on the road, and shows whether it stays fast.

- `src/game/replay.js` already records a run and gives back any moment of it, also between two pictures. The ghost uses the same tape with fewer values, 10 times a second.
- Saved in the browser with the best time, for each run, car and season. About 60 kB for 5 minutes (estimate). If there is no room left, the run is still saved, without a ghost.
- The ghost is drawn see-through or in one colour, with no smoke and no sound. It can be switched off.
- Learned: a normal car takes about 40 draw calls and cost 1.4 ms more even on the fast chip. Melted into one shape (`melt` in `src/game/ghost.js`) it costs nothing that can be measured. The same shape also draws a real car, with the colour of each part in its corners. Friends' cars can use it as it is.
- Left for step 2: shadows for three other cars. `src/look/pixel.js` has room for one (`uRival`).

**Done when:** the ghost follows the saved run exactly, a test proves it, and the picture takes at most 1 ms longer on the AMD chip.

### Step 2: rooms

**2a. Test the server limits first.** A tiny room and four test players for one hour. This answers the open question in section 5 before anything big is built.

**2b. Two browsers on this computer.** Server and game run locally, nothing online.

**2c. Online**, first with two real computers in two homes.

New files:

| File | Does |
|---|---|
| `server/room.js` | One room: who is in it, passes on the messages, countdown, results. Saves nothing |
| `src/net/link.js` | Connects, sends the own car, notices a lost connection and comes back |
| `src/net/others.js` | Keeps a short tape for each other car and draws it |
| `src/ui/room.js` | The room sheet in the menu and the table at the finish |

Changes: smoke and tyre marks for more than one car (`src/look/smoke.js`, `src/drift/marks.js`), arrows on `src/ui/map.js`, texts in `src/ui/lang.js`.

**Done when:** four cars finish a run together, a player can lose the connection for 5 seconds and come back, and no message from outside can break the room.

### Step 3: tandem points

Two cars that drift close together both get more points, as in real drift battles.

- Only when both drift, to the same side, less than about 6 m apart. The closer, the more, up to x2.
- Each computer works it out for its own car, from what it sees.
- Tandem points have their own line in the table and do not count for medals.
- The numbers are first guesses. Real players decide.

## 4. How the cars stay smooth

- Each computer sends its car 15 times a second: time, place, direction, drift angle, speed, sliding, front wheels, brake, revs, gas and handbrake. About 40 bytes.
- Others draw that car 0.12 seconds in the past, so there are nearly always two known moments to glide between.
- When a message is late, the car goes on by its speed for at most 0.25 seconds, then it fades out until news arrives.
- The clocks are matched with the server's time when joining and every 10 seconds.
- A car within 3 m of the own camera becomes see-through, so it never blocks the view.

## 5. Server

Cloudflare Workers with one Durable Object per room. The game itself is on Cloudflare too ([CLOUDFLARE.md](CLOUDFLARE.md)).

| Free limit, per day | Used by a room of 4 | Enough for |
|---|---|---|
| 100,000 requests, 20 incoming messages count as 1 | 216,000 messages an hour = 10,800 requests | about 9 hours |
| 13,000 GB-s of running time | about 460 an hour | about 28 hours |

**Open question:** the price page says the 20 to 1 rule is for billing. Whether the free limit counts the same way is not clear. If not, it is only about half an hour a day. Step 2a finds out.

If the limit is too small, in this order: send 10 times a second in place of 15; connect the players directly and use the server only to introduce them (then they do see each other's IP address, and some networks block it); pay.

When a limit is reached, the room closes with a clear message, and driving alone goes on as always.

Source: [Durable Objects prices](https://developers.cloudflare.com/durable-objects/platform/pricing/), read on 2026-12-27.

## 6. Safety

- Room codes are random and long enough that nobody finds a room by guessing.
- The server accepts only the game's own address and localhost, at most 4 players, short messages, and a limited number each second. Whoever breaks a rule is disconnected.
- Everything that arrives is checked, on the server and again in the game: numbers must be real numbers inside the map, car and parts must be in the lists. Names are sent as a number from the list. Nothing from outside is ever put into the page as HTML.
- Nothing is saved, and empty rooms disappear. Cloudflare sees the IP addresses of the players, as every server does. The credits get a line about it.
- A security check against known attacks before the link is shared.

## 7. Risks

| Risk | What we do |
|---|---|
| **Speed.** The AMD chip needs about 14 ms for a picture now, and 16.7 is the limit for 60 a second | Measure after step 1. Other cars get light smoke, and only the nearest one has engine sound |
| The free limit is too small | Step 2a, before the big work |
| Old and new version of the game in one room | The first message holds a version number. If it does not fit: "Reload the page" |
| Another chat changes the same files | One step at a time, merged into main quickly |

## 8. What the owner has to do

1. Before step 2: make a free Cloudflare account and sign in once on this computer. Passwords stay with the owner.
2. Allow the download of Cloudflare's tool (`wrangler`), when its version and size are known.
3. Say yes before the server goes online for the first time.
4. Test with a real friend. Tests on one computer do not show a bad connection.

## 9. Not planned

Strangers in public rooms, chat, crashes between cars, rankings, watching without driving, more than 4 cars.
