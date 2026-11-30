## Lullock — the bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/0xzur4/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/0xzur4/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a complete, original, playable web app for desktop Chrome: one slow rotating puzzle that gradually dims and quiets, then ends on a short breathing cue. No score, no timer, no fail state, no fast action — a calm wind-down for an adult who plays to switch off.

### How a session goes

Eight moon discs ride a ring around a sleeping crescent. Drag the ring slowly (or nudge it with the arrow keys) and each moon settles into its ring of light when it passes home, with a soft chime. Every settled moon deepens the night: the dusk sky darkens, stars come out, and the low drone quiets toward a whisper. When all eight moons are home, the ring gives way to a breathing circle: four slow breaths, in and out, and then good night.

### How to open it

Serve `game/` with any static HTTP server and open `index.html` — no install, no network, no build step. For example, from this repository:

```
node serve.ts
```

then open http://localhost:8080. `main.ts` hands the entry in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library (`MAKEFUN_OUTPUT_DIR=out node main.ts` outside the grader).

### Files

- `game/index.html` — the page; `game/src/` holds one file per job: `config.js` (tuning and palette), `puzzle.js` (ring, settling, dim, breathing), `render.js` (sky, moons, breathing circle), `input.js` (drag and keys), `audio.js` (synthesised drone and chimes), `shots.js` (`?shot=` presets for the screenshots), `main.js` (the session loop).
- `screenshots/` — 1-start, 2-play, 3-dimmed, 4-breath: the session as it goes, from dusk to the breathing cue.
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` — the hand-in program, the local server, and the dossier library.

### License

MIT — see [LICENSE](LICENSE).
