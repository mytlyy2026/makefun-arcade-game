// main.js — NEON VOIDSTRIKE entry point: wires input to the game core, runs the
// requestAnimationFrame loop, and stages deterministic screenshot scenes (?shot=…).
import { S, W, H, player, world, stars } from './state.js';
import { startGame, gameOver, update, togglePause, useBomb, hurtPlayer } from './core.js';
import { spawnEnemy, spawnBoss, burst, floatText, dropShard } from './spawn.js';
import { attachInput, mouse } from './input.js';
import { initRender, draw } from './render.js';

const cv = document.getElementById('cv');
initRender(cv);
attachInput(cv, {
  onStart: () => { if (S.mode !== 'play') startGame(); },
  onPause: () => togglePause(),
  onBomb: () => useBomb(),
});
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot'); // screenshot staging: action | boss | combo | over
window.__VS = { S, player, startGame, hurtPlayer, get enemies() { return world.enemies; }, get bullets() { return world.bullets; } };
/* ---------- screenshot staging (deterministic busy scenes) ---------- */
function stage(kind) {
  startGame(); player.invuln = 0;
  const put = (type, x, y, hp) => { spawnEnemy(type, x, y); const e = world.enemies[world.enemies.length - 1]; if (hp) { e.hp = hp; } e.y = y; return e; };
  if (kind === 'action' || kind === 'combo') {
    S.wave = 3; S.score = 12850; S.coins = 17; S.lives = 3; S.waveKills = 9; S.waveGoal = 22;
    put('tank', 210, 130, 4); put('weaver', 420, 90); put('drone', 560, 150); put('splitter', 700, 110, 2);
    put('dart', 320, 210); put('drone', 640, 240); put('weaver', 790, 200);
    player.x = 470; player.y = 480; player.spread = 8; player.shield = 1; mouse.x = 520; mouse.y = 180; mouse.active = true;
    for (let i = 0; i < 7; i++) world.bullets.push({ x: 470 + (i % 3 - 1) * 26, y: 420 - i * 42, vx: 0, vy: -640, r: 4 });
    world.ebullets.push({ x: 300, y: 300, vx: 60, vy: 200, r: 4.5 }, { x: 660, y: 330, vx: -40, vy: 210, r: 4.5 });
    burst(560, 150, '#ff2d95', 16, 220); burst(700, 110, '#2dff8f', 12, 200);
    dropShard(520, 380); dropShard(430, 350); world.powers.push({ x: 590, y: 300, vy: 95, t: 1, kind: 'rapid', label: '★', color: '#ffe74c', name: 'RAPID' });
    S.combo = kind === 'combo' ? 31 : 14; S.comboTimer = 2; S.mult = kind === 'combo' ? 6 : 3;
    S.banner = kind === 'combo' ? 'COMBO ×6 — ON FIRE!' : 'WAVE 3'; S.bannerT = kind === 'combo' ? 1.6 : 0;
    floatText(560, 120, '+300', '#ffe74c'); floatText(700, 84, '+750', '#ffe74c');
  }
  if (kind === 'boss') {
    S.wave = 5; S.score = 34200; S.coins = 29; S.lives = 2; S.bombs = 3; S.waveKills = 24; S.waveGoal = 30;
    spawnBoss(); S.boss.hp = Math.floor(S.boss.maxhp * 0.46); S.bannerT = 0;
    put('drone', 180, 260); put('weaver', 770, 240);
    player.x = 480; player.y = 500; player.rapid = 6; mouse.x = 480; mouse.y = 120; mouse.active = true;
    for (let i = 0; i < 6; i++) world.bullets.push({ x: 480, y: 440 - i * 52, vx: 0, vy: -640, r: 4 });
    for (let i = -2; i <= 2; i++) world.ebullets.push({ x: 480 + i * 34, y: 190 + Math.abs(i) * 14, vx: i * 55, vy: 205, r: 5 });
    burst(430, 130, '#ff0055', 20, 260); S.combo = 22; S.mult = 4; S.comboTimer = 2;
  }
  if (kind === 'over') {
    S.wave = 7; S.score = 48650; S.coins = 41; S.lives = 0; S.combo = 0;
    put('drone', 240, 160); put('tank', 720, 140, 5); put('weaver', 520, 90);
    S.bannerT = 0; gameOver(); S.bannerT = 0; S.overT = 2;
  }
  /* freeze the staged scene: render loop keeps drawing, update is skipped for shots */
  S.mode = kind === 'over' ? 'over' : 'play';
  if (kind === 'over') { S.mode = 'over'; }
  window.__staged = kind;
}


/* ---------- main loop ---------- */
let last = performance.now();
function frame(now) {
  let dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (!window.__staged) update(dt); else { S.t += dt; for (const p of world.parts) { p.x += p.vx * dt; p.y += p.vy * dt; } for (const st of stars) { st.y += 40 * dt; if (st.y > H) st.y = -2; } }
  draw();
  requestAnimationFrame(frame);
}
if (SHOT) stage(SHOT);
requestAnimationFrame(frame);
