# makefun-arcade-game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/mytlyy2026/makefun-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/mytlyy2026/makefun-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**NEON VOIDSTRIKE** — an original neon arcade shooter in plain static files. Pilot a lone starfighter against escalating waves of geometric void-spawn: five enemy archetypes (diamond drones, weaving triangles, homing darts, hex tanks, and penta-splitters that burst into drones), aimed return fire, gold shards to bank, five power-ups (Spread, Shield, Rapid, Repair, Bomb), a combo meter that multiplies score up to ×8, and a boss — the Void Leviathan — every 5th wave, with its own health bar and spread cannon. Particle explosions, screen shake, a scrolling starfield and fully synthesized WebAudio sound effects (no audio files) complete the arcade feel. The HUD never leaves the screen: score top-centre, lives top-left, shards and best score top-right, wave and progress bottom-left, combo bottom-right — and the game-over screen shows the final score, shards banked and waves survived.

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080 — or just open game/index.html in desktop Chrome
# hand the entry in the way the grader does:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

**Controls:** WASD / arrow keys or the mouse to fly · Space or mouse button to fire (shots aim at the cursor) · B or right-click for a screen-clearing bomb · P pause · M mute · Enter to start and to restart instantly. Three lives, +1 bomb per wave; spawn rate, enemy speed, hit points and return fire all rise with the wave number.

Source layout (one job per file): `game/src/state.js` shared state, `audio.js` synthesized SFX, `input.js` keyboard/mouse, `spawn.js` enemies/drops/particles, `core.js` flow + simulation, `render.js` canvas drawing + HUD, `main.js` wiring, loop and screenshot staging.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zesty-walrus-57-9152&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
