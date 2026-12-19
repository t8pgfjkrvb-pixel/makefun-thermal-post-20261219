[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/t8pgfjkrvb-pixel/makefun-thermal-post-20261219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/t8pgfjkrvb-pixel/makefun-thermal-post-20261219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

# THERMAL POST — engineless glider mail run, 12 gates, dive-for-points vs thermal energy management, 73.4% strategy-bot clear rate over 10,000 simulated runs vs 0% all-dive / 0% random

You are a paper-plane postman flying the dusk route with **no engine**. Energy is the
only resource you have: diving converts it into speed and score, golden thermal
columns are the only place to refill it, and 12 mail rings must be threaded before
the tank runs dry. The skill is not reflexes — it is deciding, gate after gate,
whether to spend energy on points or save it to survive.

![Diving through a mail gate](screenshots/1-dive-through-gate.png)
![Riding a thermal to refill energy](screenshots/2-thermal-refill.png)
![Gust forecast and obstacles late in the run](screenshots/3-gust-forecast-obstacles.png)
![Delivery complete settlement](screenshots/4-settlement.png)

## How to play

Thread all **12 mail gates** (they shrink from r=66 to r=37 as the route goes on)
before your energy hits zero. Every second of gliding costs energy; climbing costs
extra; diving costs a lot but pays score. Thermals between gates are the only
refill — detouring to one is sometimes the whole game.

| Input | Action |
|---|---|
| ↑ / ↓ or W / S | Pitch up / down |
| Hold SPACE | Dive: +speed, +score rate, −energy |
| Touch: drag / tap upper or lower half | Pitch |
| Touch: tap or hold the DIVE button | Dive |
| M | Sound on/off (WebAudio synth, no audio files) |
| R | Restart run |
| Enter / tap | Start from menu / settlement |

## Systems

- **Energy economy** — start 52/100; passive drain 1.3/s, climb +1.5/s, dive
  +5.1/s; thermal refill +15/s (and rising air lifts you). Missed gate −3,
  obstacle collision −11 and combo reset, ground scrape −6.
- **Dive-for-points** — diving pays 26 pts/s × (1 + 0.12·combo); a gate pays
  120 + 25·combo, +60 for a perfect center pass, +80 if you thread it diving.
- **Combo** — consecutive gate hits build the multiplier; a miss or a collision
  resets it.
- **Gust forecast** — every segment has a wind push that grows stronger toward
  gate 12; the top-left panel shows arrows for the current gust and the next
  gate's gust, so the push is always telegraphed, never a surprise.
- **Obstacles** — kites, hot-air balloons and birds from gate 3 onward; each is
  labeled in-world and collision costs energy, not instant death.
- **Settlement & rating** — S/A/B/C from score + gates hit + energy left, with a
  full stat breakdown (dive time, thermal time, collisions, best combo).
- **Presentation** — dusk gradient sky, two parallax cloud layers, parallax
  ridges and village lights, glowing mail rings, thermal particle columns,
  paper-plane trail, screen shake + flash on collision, synthesized SFX.
- **Deterministic screenshot scenes** — `?shot=1..4` freezes four seeded scenes
  (dive-through-gate, thermal refill, gust forecast + obstacles, settlement);
  the PNGs in `screenshots/` are real captures of those URLs.

## Balance simulation (measured, not estimated)

`sim.mjs` extracts the **exact core simulation code** embedded in
`game/index.html` (between the `CORE_START`/`CORE_END` markers — no
re-implementation) and plays it at fixed dt=1/60 with three policies over the
**same 10,000 seeds** each. Full output in `sim-results.json`.

| Policy | Clear rate | Avg score | Avg gates hit | Avg energy left |
|---|---|---|---|---|
| Strategy bot (gate targeting, thermal detour when energy < 44, obstacle dodge, dives only when energy > 58 and aligned) | **73.4%** | 2692 | 11.06 / 12 | 12.8 |
| All-dive (pitch at gate, dive held the whole run) | **0.0%** | 1064 | 3.02 / 12 | 0 |
| Random (new random pitch/dive every 0.35 s) | **0.0%** | 239 | 0.73 / 12 | 0 |

Reading: managing energy clears the route about three times in four; holding
dive for points *always* runs the tank dry around gate 3; random flying never
finishes. The difficulty sits exactly on the intended decision — spend or save.

Reproduce: `node sim.mjs` (rewrites `sim-results.json`).

## Run it

- Just open `game/index.html` in any modern browser — single file, no build,
  no assets, no network.
- Or serve it: `node main.ts` then visit http://localhost:8080
  (Node ≥ 22.6 type-stripping, or any static file server pointed at `game/`).
- Screenshots: `node shoot.mjs` (needs playwright-core + a local Chromium;
  also runs a keyboard smoke test and fails on any page error).

## Files

| Path | What |
|---|---|
| `game/index.html` | The whole game: core sim + Canvas renderer + input + SFX |
| `sim.mjs` / `sim-results.json` | Balance simulation and its measured results |
| `shoot.mjs` | Deterministic screenshot capture + smoke test |
| `screenshots/` | 4 real captures of `?shot=1..4` |
| `main.ts` | Minimal static server entry |
| `LICENSE` | MIT |
