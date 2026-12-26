# Aurora Reach — Lantern Courier of the Sky Vale

![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/gboy60134-ai/aurora-reach-open-world/rank.svg)
![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/gboy60134-ai/aurora-reach-open-world/reward.svg)

An entry for the make.fun bounty [Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).

You are the Lantern Courier of the Sky Vale: a 2.5D isometric open world of seven
biomes — Market Town, Gull Harbor and the Lantern Sea, Pinewhisper Forest, the
Crystal Highlands with their waterfall, the Amber Dunes and Sun Ruins, Sunfield
Farms, and the Festival Hills under the Star Observatory. Fourteen named landmarks,
twelve neighbours with their own stories, a six-task story chain that tours the
whole vale, then endless deliveries.

## Play

Serve the static files and open the page in desktop Chrome:

```sh
node serve.ts          # then open http://localhost:8080
```

No build step, no network requests: `game/index.html` and its ES modules are the
whole game. Progress saves to `localStorage`.

| Key | Action |
| --- | --- |
| W A S D / arrows / click | Move (screen-relative) |
| E | Talk, collect a parcel, deliver it |
| F | Ride the teal scooter / board the sailboat |
| M | Noor's illustrated map |
| J / I | Task log / courier satchel |
| Shift | Sprint on foot |
| H / P / N | Help / pause / mute |

Follow the amber dotted route to the objective beacon. Collect 40 sky-stars and
coins, earn XP and levels, watch the day turn to a lantern-lit dusk under the
aurora, and sail the Lantern Sea when the road runs out.

## Layout

- `game/` — the playable game (`index.html`, modular `src/*.js`: world, render,
  map, hud, quests, audio, input, save, iso, shots)
- `screenshots/` — four real renders: cover, harbor delivery, illustrated map, dusk
- `main.ts` — copies `game/` + `screenshots/` to the output and writes `dossier.json`
  with the vendored make.fun library (`vendor/makefun-game.ts`, copied unchanged)
- `DESIGN.md` — palette tokens and the visual system

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.
