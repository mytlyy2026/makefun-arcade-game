// state.js — NEON VOIDSTRIKE shared game state: arena constants, the score/lives/wave
// state object, the player ship, and the live entity lists every other module reads.
export const W = 960, H = 640;

export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const dist2 = (a, b) => { const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy; };


export const S = {
  mode: 'title', // title | play | over
  t: 0, paused: false, score: 0, best: +(localStorage.getItem('voidstrike-best') || 0),
  lives: 3, coins: 0, bombs: 2, wave: 1, waveKills: 0, waveGoal: 10,
  combo: 0, comboTimer: 0, mult: 1, shake: 0, flash: 0, slowmo: 1,
  spawnTimer: 0, boss: null, banner: '', bannerT: 0, overT: 0, finalScore: 0,
};
export const player = { x: W / 2, y: H - 110, r: 13, speed: 330, fireCd: 0, invuln: 0, shield: 0, spread: 0, rapid: 0, alive: true, thrust: 0 };
export const world = { bullets: [], ebullets: [], enemies: [], parts: [], powers: [], shards: [], floats: [] };
export const stars = [];
for (let i = 0; i < 130; i++) stars.push({ x: rand(0, W), y: rand(0, H), z: rand(0.3, 1), s: rand(1, 2.4) });

