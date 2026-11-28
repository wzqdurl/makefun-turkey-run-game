# Gobble & Go — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/wzqdurl/makefun-turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/wzqdurl/makefun-turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming, the farmer is sharpening the carving knife, and one turkey — Gobbles — is not going to be dinner. **Gobble & Go** is a complete, original side-scrolling escape game that runs offline in a desktop browser from its own files: outrun the farmer through three acts (the farmyard at dawn, the cornfield at noon, the kitchen yard at dusk), jump fences and hay bales, slide under mud and gravy, smash through foxes with a feather dash, hide in haystacks, and grab corn and pumpkin pie on the way to 3,000 metres and freedom.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no external assets — every sprite is drawn in code and every sound is synthesized with WebAudio.

## How to play

| Input | Action |
| --- | --- |
| Space / ↑ / W / tap right side | Jump (twice in the air) |
| ↓ / S / swipe down | Slide — or hide in a haystack (H) |
| Shift / X / tap left side | Feather dash — smashes through foxes and pumpkins |
| P / Esc | Pause · M mute · Enter start / restart |

- **The farmer chases you.** Every stumble lets him close in; clean running pushes him back. If he reaches you, you're caught.
- **3 hearts.** A hit costs one and a lot of ground. Lose them all and it's over.
- **3 stages, rising speed and density.** Reach 3,000 m to escape. Corn +10, pie +50, golden feather refills a dash, near misses +25.
- **Best score** is kept on your machine between runs.

## Files

- `game/index.html` + `game/style.css` — the page shell
- `game/src/config.js` — tuning, stages, obstacle definitions
- `game/src/random.js` — seeded RNG for reproducible runs
- `game/src/audio.js` — WebAudio synth: effects and the banjo-ish loop
- `game/src/sprites.js` — all art drawn in code: turkey, farmer, fox, props
- `game/src/world.js` — spawning and collision
- `game/src/render.js` — parallax farm, three palettes, screen shake
- `game/src/hud.js` — HUD, title, pause and end screens
- `game/src/game.js` — state machine, physics, the chase, scoring
- `game/src/shots.js` — deterministic `?shot=` states for screenshots
- `game/src/main.js` — bootstrap and input wiring
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `screenshots/` — real renders of this game, taken with Playwright

## Screenshots

1. Title screen · 2. Mid-run in the cornfield · 3. The farmer closing in by the oven · 4. Caught — run again

---

<sub>Entered on [make.fun](https://make.fun/?ref=wzqdurl&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
