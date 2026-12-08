# Neon Pitch — Starlight Cup

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Wibuhekeltzy/makefun-neon-pitch-soccer/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Wibuhekeltzy/makefun-neon-pitch-soccer/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Entry for the [make.fun bounty](https://make.fun/bounty/best-soccer-game-20261207-1600).

A complete, original 7v7 arcade soccer game built for the make.fun
"Make the best soccer game" bounty (`best-soccer-game-20261207-1600`).
You lead the **Azure Rovers** against the AI **Crimson Comets** in the
Starlight Cup final: a full 90-minute match compressed into 2 real minutes,
under floodlights, in front of a bouncing crowd.

Everything is original — teams, names, fictional sponsors, art and code.
No external assets, no network requests: plain static files under `game/`,
split into named modules (`config`, `world`, `audio`, `actions`, `ai`,
`update`, `render`, `input`, `main`).

![Kickoff](screenshots/1-kickoff.jpg)
![Through on goal](screenshots/2-mid-play.jpg)
![Goal](screenshots/3-goal.jpg)
![Full time](screenshots/4-full-time.jpg)

## Play

Open `game/index.html` in desktop Chrome, or serve it with Node 22+:

```sh
node main.ts --serve    # http://localhost:4173
```

With no arguments, `node main.ts` is the bounty hand-in: it copies `game/`
and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` via the vendored make.fun library.

## Controls

| Input | Action |
|---|---|
| `WASD` / arrows | Move the highlighted Rover |
| `Shift` | Sprint |
| Mouse | Aim shots and passes |
| Left click / `J` (hold) | Charge and release a shot |
| Right click / `K` | Pass to the best team-mate in your aim direction |
| `Space` / click | Tackle when defending |
| `Q` / `Tab` | Switch controlled player |
| `P` | Pause |
| `R` | Restart match |
| `M` | Mute |

## What's in the match

- **Two full teams** (goalkeeper, defence, midfield, attack) with formation
  shape that shifts with the ball, support runs, pressing and tackling AI.
- **Goalkeeper AI** that tracks the ball, rushes one-on-ones, catches
  softer shots and parries hard ones.
- **Real match flow**: kickoff, goals with confetti and a score banner,
  throw-ins, corners, goal kicks, shots off the post, a running clock
  (90 match minutes), scoreboard, possession bar, and a full-time screen
  with the result, shots and possession — then Play Again.
- **Ball physics**: dribbling touch, rolling friction, shot power charging,
  post rebounds, interceptions and deflections.
- **Presentation**: striped pitch with full markings and netted goals,
  animated crowd, floodlights, fictional ad boards, player shadows,
  numbered kits, aim guide, power bar, floating event text, screen shake
  and a tiny WebAudio synth for whistles, kicks and goals (no audio files).

## Layout

```
main.ts            hand-in program (copies game/ + screenshots/, writes dossier.json)
game/index.html    page shell: canvas, CSS, module load order
game/src/*.js      config, world, audio, actions, ai, update, render, input, main
screenshots/       real renders of the game (see below)
vendor/makefun-game.ts  make.fun kit library, unchanged
.makefun/owner.json     wallet claim file
LICENSE            MIT
```

## Screenshots

The JPEGs in `screenshots/` are headless-Chrome renders of `game/index.html`
itself, staged deterministically with query hooks built into the game:
`?shot=kickoff`, `?shot=play`, `?shot=goal`, `?shot=fulltime`
(plus `&seed=<n>`). The same hooks are exposed as `window.__neonPitch`.

## License

MIT — see `LICENSE`.
