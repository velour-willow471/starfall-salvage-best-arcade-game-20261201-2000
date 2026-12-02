# Starfall Salvage

An original arcade game for the make.fun **best arcade game** bounty
(`best-arcade-game-20261201-2000`).

Pilot a salvage drone under a falling sky. Catch the glowing star-cores
before they hit the ridge, dodge the meteors, and clear each wave. Gold
cores are worth 50 points; chain catches to raise your combo multiplier
up to x5. Grab **S** shields and **M** magnets as they fall.

- **Score** at the top centre, **hull credits** (lives) top-left, **wave**
  top-right — all on one screen.
- **Game over** shows your final score, the wave reached, cores caught,
  best combo and meteors dodged.
- Move with **← → ↑ ↓ / WASD** or steer with the **mouse**. **P** pauses,
  **M** mutes, **R** restarts after game over.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Vanilla JavaScript + Canvas 2D, no libraries, no network requests, static
files under `game/`. Sounds are synthesised in WebAudio.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored `buildDossier` library.

Screenshots are real renders of the game's own code (`?shot=` scenes):
`1-cover.jpg` live play, `2-wave.jpg` wave 3 with a shield, `3-title.jpg`
the title screen, `4-gameover.jpg` the game-over screen with final score.
