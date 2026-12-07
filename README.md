# The X

An online 1v1 first-person duel shooter. Two players get matched automatically and play first to 5 eliminations. The game runs in the browser (Three.js), and a small Node.js WebSocket server handles matchmaking and relays the match.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole game (graphics, controls, networking). The server sends this to players. |
| `server.js` | Node.js server: serves the game, pairs players, tracks scores, relays moves, shots, hits and pads. |
| `package.json` | Tells Node and Railway what to install and how to start (`npm start`). |

Keep all three files in the same folder, with no subfolders.

## Run it on your computer

You need Node.js 18 or newer.

```
npm install
npm start
```

Open `http://localhost:3000` in two browser tabs and click **FIND MATCH** in both.

## Deploy on Railway

1. Create a GitHub repository and upload the three files to its top level.
2. Go to railway.com and sign in.
3. Choose **New Project**, then **Deploy from GitHub repo**, and select your repository.
4. Railway detects Node.js and runs `npm start` automatically. The server uses the `PORT` that Railway provides.
5. Open the service, go to **Settings**, then **Networking**, and click **Generate Domain**.
6. Share the domain. Anyone who opens it can click **FIND MATCH**.

Other option: install the Railway CLI, run `railway login`, then `railway up` inside the folder.

Check Railway's pricing page for current plan limits and costs.

Health check: `/health` returns `ok`.

## How a match works

1. A player clicks **FIND MATCH**. The first one waits, and the second one is paired with them.
2. The server picks opposite spawn points and starts round 1.
3. Each player's game sends position and aim about 20 times per second.
4. When your shot hits, your game tells the server the damage. When your health reaches 0, your game reports that you died, and the server adds a point for the other player.
5. After 1.2 seconds the next round starts. First to 5 wins, then both players can click **PLAY AGAIN**.
6. If someone disconnects, the other player is told and the match ends.

## Controls

**Keyboard and mouse**

| Action | Key |
| --- | --- |
| Move | W A S D |
| Aim | Mouse |
| Fire | Left click |
| Jump | Space |
| Weapons (rifle, shotgun, sniper) | 1, 2, 3 or scroll wheel |
| Place a pad at your crosshair | Q |
| Scope the sniper (equips it if needed) | Right click or X |
| Aim assist down / up | [ and ] |

**Controller** (Switch-style or standard gamepad)

| Action | Button |
| --- | --- |
| Move / aim | Left stick / right stick |
| Fire | ZR |
| Place a pad | ZL |
| Scope the sniper (equips it if needed) | X or Y |
| Jump | A or B |
| Previous / next weapon | L / R |
| Aim assist down / up | D-pad down / up |
| Start from the menu | + or A |

Plug the controller in or pair it over Bluetooth, then press any button so the browser notices it.

**Touch**: left thumb moves, right thumb aims. On-screen buttons: FIRE, JUMP, SWAP, PAD, SCOPE (equips the sniper if needed). Tap the "AIM ASSIST" label to change aim assist.

## Pads

- **Green pad** (floors, ramps, tops of crates): launches you straight up.
- **Red pad** (walls and sides of crates): launches you away from the wall 10 times harder.
- Pads are shared, so both players can use any pad. They are cleared at the start of each round.

## Settings you can change

All near the top of `index.html`'s script or in `server.js`:

- `WB=10` in `index.html`: how much harder red wall pads launch you.
- `5` in `server.js` (`r.s[k]>=5`): kills needed to win.
- `1200` in `server.js`: milliseconds between rounds.
- `SP` in `server.js`: spawn points.

## Known limits

- Hits are decided by the shooter's game, so a determined cheater could fake them. This is fine for playing with friends. To harden it, move hit checks onto the server.
- One match per pair, with a simple first-come queue. There are no accounts, names, or rooms.
- The server keeps everything in memory, so restarting it ends any matches in progress.

## Troubleshooting

- **Stuck on "Looking for an opponent"**: matches need two players. Open the page on a second device or tab.
- **"Disconnected from server"**: the server restarted or went to sleep. Click **RECONNECT**.
- **Blank page on Railway**: make sure `index.html`, `server.js`, and `package.json` are all in the repo's top level, and that a domain has been generated.
- **Controller not detected**: press a button after connecting it. On some browsers you must also reload the page.
- **A controller button does the wrong thing**: some clone controllers number their buttons differently. The mapping is in the `pollGP` function in `index.html`.
