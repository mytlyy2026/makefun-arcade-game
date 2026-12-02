// core.js — game flow and simulation: starting and ending runs, wave progression,
// combat resolution (kills, combo multiplier, player damage, bombs, power-up effects)
// and the per-frame update of player, enemies, bullets, shards and particles.
import { S, W, H, player, world, stars, rand, clamp, dist2 } from './state.js';
import { sfx, audio } from './audio.js';
import { keys, mouse } from './input.js';
import { ETYPES, spawnEnemy, spawnBoss, burst, floatText, dropPower, dropShard } from './spawn.js';
/* ---------- flow ---------- */
export function startGame() {
  audio();
  Object.assign(S, { mode: 'play', score: 0, lives: 3, coins: 0, bombs: 2, wave: 1, waveKills: 0, waveGoal: 10, combo: 0, mult: 1, boss: null, banner: 'WAVE 1 — GOOD HUNTING, PILOT', bannerT: 2.4, spawnTimer: 0.4 });
  world.bullets = []; world.ebullets = []; world.enemies = []; world.parts = []; world.powers = []; world.shards = []; world.floats = [];
  Object.assign(player, { x: W / 2, y: H - 110, fireCd: 0, invuln: 1.2, shield: 0, spread: 0, rapid: 0, alive: true });
  S.paused = false; sfx.wave();
}
export function nextWave() {
  S.wave++; S.waveKills = 0; S.waveGoal = 10 + S.wave * 4;
  if (S.wave % 5 === 0) { spawnBoss(); } else { S.banner = 'WAVE ' + S.wave; S.bannerT = 2; sfx.wave(); }
  S.bombs = Math.min(5, S.bombs + 1);
}
export function gameOver() {
  S.mode = 'over'; S.overT = 0; S.finalScore = S.score;
  if (S.score > S.best) { S.best = S.score; localStorage.setItem('voidstrike-best', String(S.best)); }
  burst(player.x, player.y, '#00f0ff', 70, 340); burst(player.x, player.y, '#ff2d95', 50, 260);
  S.shake = 16; sfx.over();
}
export function useBomb() {
  if (S.mode !== 'play' || S.paused || S.bombs <= 0) return;
  S.bombs--; S.flash = 0.9; S.shake = 14; sfx.bigBoom();
  for (const e of [...world.enemies]) killEnemy(e, true);
  world.ebullets = [];
}

/* ---------- combat ---------- */
export function killEnemy(e, byBomb) {
  e.dead = true;
  const gain = Math.round(e.score * S.mult);
  if (!byBomb) { S.score += gain; }
  S.waveKills++;
  burst(e.x, e.y, e.color, e.type === 'boss' ? 90 : 18, e.type === 'boss' ? 380 : 240);
  floatText(e.x, e.y - 10, '+' + gain, '#ffe74c');
  if (e.type === 'boss') { S.boss = null; S.shake = 18; S.flash = 0.7; sfx.bigBoom(); dropPower(e.x - 30, e.y); dropPower(e.x + 30, e.y); for (let i = 0; i < 8; i++) dropShard(e.x + rand(-40, 40), e.y + rand(-20, 20)); }
  else sfx.boom();
  if (e.type === 'splitter') { spawnEnemy('drone', e.x - 16, e.y); spawnEnemy('drone', e.x + 16, e.y); const d1 = world.enemies[world.enemies.length - 1], d2 = world.enemies[world.enemies.length - 2]; if (d1) d1.y = e.y; if (d2) d2.y = e.y; }
  if (Math.random() < (ETYPES[e.type] ? ETYPES[e.type].coin : 0.3)) dropShard(e.x, e.y);
  if (Math.random() < 0.09) dropPower(e.x, e.y);
  S.combo++; S.comboTimer = 2.2; S.mult = 1 + Math.min(7, Math.floor(S.combo / 6));
}
export function hurtPlayer() {
  if (player.invuln > 0) return;
  if (player.shield > 0) { player.shield = 0; player.invuln = 1; burst(player.x, player.y, '#00f0ff', 22, 220); floatText(player.x, player.y - 26, 'SHIELD DOWN', '#00f0ff'); sfx.hit(); return; }
  S.lives--; S.combo = 0; S.mult = 1; player.invuln = 1.6; S.shake = 12;
  burst(player.x, player.y, '#ff3860', 30, 280); sfx.hit();
  if (S.lives <= 0) { player.alive = false; gameOver(); }
  else floatText(player.x, player.y - 26, 'HULL BREACH!', '#ff3860');
}

/* ---------- update ---------- */
export function update(dt) {
  S.t += dt;
  for (const st of stars) { st.y += (30 + st.z * 130) * dt * (S.mode === 'play' ? 1.6 : 0.5); if (st.y > H) { st.y = -2; st.x = rand(0, W); } }
  if (S.bannerT > 0) S.bannerT -= dt;
  if (S.flash > 0) S.flash -= dt * 2.2;
  if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 30);
  world.parts = world.parts.filter(p => (p.life -= dt) > 0); for (const p of world.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.98; p.vy *= 0.98; }
  world.floats = world.floats.filter(f => (f.life -= dt * 0.8) > 0); for (const f of world.floats) f.y -= 34 * dt;
  if (S.mode === 'over') { S.overT += dt; return; }
  if (S.mode !== 'play' || S.paused) return;

  /* player movement: keys, or drift toward mouse while held */
  let mx = 0, my = 0;
  if (keys['a'] || keys['arrowleft']) mx -= 1;
  if (keys['d'] || keys['arrowright']) mx += 1;
  if (keys['w'] || keys['arrowup']) my -= 1;
  if (keys['s'] || keys['arrowdown']) my += 1;
  if (mx || my) { const l = Math.hypot(mx, my); player.x += mx / l * player.speed * dt; player.y += my / l * player.speed * dt; mouse.active = false; }
  else if (mouse.active) { const dx = mouse.x - player.x, dy = mouse.y - player.y, d = Math.hypot(dx, dy); if (d > 6) { const v = Math.min(d * 7, player.speed * 1.5) * dt; player.x += dx / d * v; player.y += dy / d * v; } }
  player.x = clamp(player.x, 24, W - 24); player.y = clamp(player.y, 90, H - 26);
  player.thrust = (mx || my || mouse.active) ? 1 : 0.4;
  if (player.invuln > 0) player.invuln -= dt;
  if (player.spread > 0) player.spread -= dt;
  if (player.rapid > 0) player.rapid -= dt;

  /* firing — aims at cursor when mouse is in play, else straight up */
  player.fireCd -= dt;
  const firing = keys[' '] || mouse.down;
  if (firing && player.fireCd <= 0) {
    player.fireCd = player.rapid > 0 ? 0.085 : 0.16;
    let aim = -Math.PI / 2;
    if (mouse.active || mouse.down) aim = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    const shots = player.spread > 0 ? [-0.16, 0, 0.16] : [0];
    for (const off of shots) world.bullets.push({ x: player.x, y: player.y - 12, vx: Math.cos(aim + off) * 640, vy: Math.sin(aim + off) * 640, r: 4 });
    sfx.shoot();
    world.parts.push({ x: player.x - Math.cos(aim) * -14, y: player.y - 14, vx: rand(-20, 20), vy: rand(30, 70), life: 0.16, max: 0.16, color: '#00f0ff', s: 2.4 });
  }
  world.bullets = world.bullets.filter(b => (b.x += b.vx * dt, b.y += b.vy * dt, b.y > -20 && b.y < H + 20 && b.x > -20 && b.x < W + 20));

  /* combo decay */
  if (S.comboTimer > 0) { S.comboTimer -= dt; if (S.comboTimer <= 0) { S.combo = 0; S.mult = 1; } }

  /* spawning & waves */
  const bossWave = S.wave % 5 === 0;
  if (!bossWave) {
    S.spawnTimer -= dt;
    const interval = Math.max(0.34, 1.05 - S.wave * 0.07);
    if (S.spawnTimer <= 0 && S.waveKills + world.enemies.length < S.waveGoal) { S.spawnTimer = interval; spawnEnemy(); if (S.wave >= 3 && Math.random() < 0.35) spawnEnemy(); }
    if (S.waveKills >= S.waveGoal && world.enemies.length === 0) nextWave();
  } else if (!S.boss && world.enemies.filter(e => !e.dead).length === 0 && S.waveKills > 0) nextWave();

  /* world.enemies */
  for (const e of world.enemies) {
    e.t += dt;
    if (e.type === 'boss') {
      e.x = W / 2 + Math.sin(e.t * 0.6) * 250; e.y = 112 + Math.sin(e.t * 1.3) * 22;
      e.fireCd -= dt;
      if (e.fireCd <= 0) { e.fireCd = Math.max(0.55, 1.15 - S.wave * 0.03); for (let i = -2; i <= 2; i++) { const a = Math.PI / 2 + i * 0.24 + Math.sin(e.t) * 0.2; world.ebullets.push({ x: e.x, y: e.y + 40, vx: Math.cos(a) * 215, vy: Math.sin(a) * 215, r: 5 }); } if (Math.random() < 0.5) spawnEnemy('drone'); }
    } else {
      e.y += e.speed * dt;
      if (e.type === 'weaver') e.x += Math.sin(e.t * 3.4 + e.phase) * 130 * dt;
      if (e.type === 'dart') { e.x += clamp(player.x - e.x, -1, 1) * 42 * dt; }
      if (e.type === 'tank') { e.x += Math.sin(e.t * 1.1 + e.phase) * 26 * dt; }
      e.fireCd -= dt;
      const canShoot = e.y > 10 && e.y < H * 0.62;
      if (canShoot && e.fireCd <= 0 && (e.type === 'tank' || e.type === 'weaver' || S.wave >= 2)) {
        e.fireCd = rand(1.6, 3.1) - Math.min(0.7, S.wave * 0.05);
        const a = Math.atan2(player.y - e.y, player.x - e.x);
        world.ebullets.push({ x: e.x, y: e.y + e.r, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, r: 4.5 });
      }
      if (e.y > H + 34) { e.dead = true; if (e.type !== 'drone') S.waveKills += 0; hurtEscaped(e); }
    }
    if (!e.dead && player.alive && dist2(e, player) < (e.r + player.r - 2) ** 2) { killEnemy(e, true); S.score = Math.max(0, S.score - 0); hurtPlayer(); }
  }
  world.enemies = world.enemies.filter(e => !e.dead);

  /* enemy world.bullets */
  world.ebullets = world.ebullets.filter(b => (b.x += b.vx * dt, b.y += b.vy * dt, b.y < H + 20 && b.y > -20 && b.x > -20 && b.x < W + 20));
  for (const b of world.ebullets) if (player.alive && dist2(b, player) < (b.r + player.r - 3) ** 2) { b.y = H + 99; hurtPlayer(); }

  /* player world.bullets vs world.enemies */
  for (const b of world.bullets) for (const e of world.enemies) {
    if (!e.dead && dist2(b, e) < (b.r + e.r) ** 2) { b.y = -99; e.hp--; burst(b.x, b.y, '#ffffff', 3, 120); if (e.hp <= 0) killEnemy(e, false); break; }
  }
  world.bullets = world.bullets.filter(b => b.y > -20);
  world.enemies = world.enemies.filter(e => !e.dead);

  /* power-ups & world.shards */
  for (const p of world.powers) { p.y += p.vy * dt; p.t += dt; if (player.alive && dist2(p, player) < 34 ** 2) { p.got = true; applyPower(p); } }
  world.powers = world.powers.filter(p => !p.got && p.y < H + 24);
  for (const s of world.shards) { s.t += dt; const dx = player.x - s.x, dy = player.y - s.y, d = Math.hypot(dx, dy); if (d < 130) { s.x += dx / d * 260 * dt; s.y += dy / d * 260 * dt; } else { s.x += s.vx * dt; s.y += s.vy * dt; } if (player.alive && d < 24) { s.got = true; S.coins++; S.score += 25 * S.mult; sfx.coin(); } }
  world.shards = world.shards.filter(s => !s.got && s.y < H + 20);
}
function hurtEscaped(e) { /* an enemy slipping past costs combo, not a life — keeps runs fair */ if (e.type === 'tank') { S.combo = 0; S.mult = 1; floatText(e.x, H - 40, 'IT GOT PAST!', '#ff9f1c'); } }
function applyPower(p) {
  sfx.power(); floatText(player.x, player.y - 30, p.name + '!', p.color);
  if (p.kind === 'spread') player.spread = 12;
  if (p.kind === 'rapid') player.rapid = 10;
  if (p.kind === 'shield') player.shield = 1;
  if (p.kind === 'life') { S.lives = Math.min(6, S.lives + 1); S.score += 100; }
  if (p.kind === 'bomb') S.bombs = Math.min(5, S.bombs + 1);
  burst(player.x, player.y, p.color, 16, 180);
}


export function togglePause() { if (S.mode === 'play') S.paused = !S.paused; }
