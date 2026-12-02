// render.js — all canvas drawing: neon starfield and nebula background, the player
// ship and geometric enemies, bullets, particles, power-ups, and the persistent HUD
// (score top-centre, lives top-left, shards top-right, wave progress bottom-left),
// plus the title and game-over screens.
import { S, W, H, player, world, stars, rand, clamp } from './state.js';
let ctx = null;
export function initRender(canvas) { ctx = canvas.getContext('2d'); }
function glow(color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
function noGlow() { ctx.shadowBlur = 0; }

export function drawShip(x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  glow(color, 16); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(5, -2); ctx.lineTo(17, 12); ctx.lineTo(6, 9); ctx.lineTo(3, 15); ctx.lineTo(-3, 15); ctx.lineTo(-6, 9); ctx.lineTo(-17, 12); ctx.lineTo(-5, -2); ctx.closePath(); ctx.fill();
  noGlow(); ctx.fillStyle = '#eaffff'; ctx.beginPath(); ctx.arc(0, -4, 3.6, 0, 6.283); ctx.fill();
  ctx.restore();
}
export function drawEnemy(e) {
  ctx.save(); ctx.translate(e.x, e.y); glow(e.color, 15);
  ctx.strokeStyle = e.color; ctx.fillStyle = 'rgba(10,0,30,0.85)'; ctx.lineWidth = 2.4;
  const r = e.r, rot = e.t * (e.type === 'tank' ? 0.5 : 1.4);
  ctx.rotate(e.type === 'boss' ? 0 : rot);
  ctx.beginPath();
  if (e.type === 'drone') { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }
  else if (e.type === 'weaver') { for (let i = 0; i < 3; i++) { const a = i * 2.094 - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }
  else if (e.type === 'dart') { ctx.moveTo(0, r); ctx.lineTo(r * 0.75, -r * 0.6); ctx.lineTo(0, -r * 0.25); ctx.lineTo(-r * 0.75, -r * 0.6); }
  else if (e.type === 'tank') { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }
  else if (e.type === 'splitter') { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }
  else if (e.type === 'boss') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.sin(e.t * 2) * 0.08; const rr = i % 2 ? r * 0.72 : r; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } }
  ctx.closePath(); ctx.fill(); ctx.stroke(); noGlow();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, e.type === 'boss' ? 13 : 3.4, 0, 6.283); ctx.fill();
  ctx.restore();
  if ((e.type === 'tank' || e.type === 'boss' || e.type === 'splitter') && e.hp < e.maxhp) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(e.x - e.r, e.y - e.r - 11, e.r * 2, 4.5);
    ctx.fillStyle = e.color; ctx.fillRect(e.x - e.r, e.y - e.r - 11, e.r * 2 * Math.max(0, e.hp / e.maxhp), 4.5);
  }
}
export function heart(x, y, s, on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = on ? '#ff2d78' : 'rgba(255,45,120,0.18)'; if (on) glow('#ff2d78', 10);
  ctx.beginPath(); ctx.moveTo(0, 7); ctx.bezierCurveTo(-11, -3, -6, -11, 0, -5); ctx.bezierCurveTo(6, -11, 11, -3, 0, 7); ctx.fill(); noGlow(); ctx.restore();
}
export function panel(x, y, w, h) { ctx.fillStyle = 'rgba(8,2,32,0.72)'; ctx.strokeStyle = 'rgba(0,240,255,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke(); }

export function drawHUD() {
  /* top bar: score centre, lives top-left, coins+bombs top-right, wave chip */
  panel(10, 10, 252, 52); panel(W / 2 - 150, 10, 300, 52); panel(W - 262, 10, 252, 52);
  ctx.textAlign = 'left'; ctx.fillStyle = '#7deffc'; ctx.font = '700 11px "Segoe UI", sans-serif';
  ctx.fillText('LIVES', 22, 28);
  for (let i = 0; i < Math.max(3, S.lives); i++) heart(34 + i * 26, 46, 1.05, i < S.lives);
  ctx.fillStyle = '#8fd8e8'; ctx.font = '700 12px "Segoe UI", sans-serif';
  ctx.fillStyle = '#ff9f1c'; ctx.fillText('BOMBS ×' + S.bombs, 150, 42);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.font = '900 30px "Segoe UI", sans-serif';
  glow('#00f0ff', 12); ctx.fillText(String(S.score).padStart(7, '0'), W / 2, 46); noGlow();
  ctx.fillStyle = '#7deffc'; ctx.font = '700 10px "Segoe UI", sans-serif'; ctx.fillText('S C O R E', W / 2, 22);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffe74c'; ctx.font = '900 21px "Segoe UI", sans-serif';
  glow('#ffe74c', 8); ctx.fillText('◆ ' + S.coins, W - 24, 34); noGlow();
  ctx.fillStyle = '#8fd8e8'; ctx.font = '700 12px "Segoe UI", sans-serif';
  ctx.fillText('BEST ' + S.best, W - 24, 54);
  /* wave + progress */
  panel(10, H - 44, 300, 34);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ff2d95'; ctx.font = '900 16px "Segoe UI", sans-serif';
  glow('#ff2d95', 8); ctx.fillText(S.wave % 5 === 0 ? 'WAVE ' + S.wave + ' · BOSS' : 'WAVE ' + S.wave, 22, H - 22); noGlow();
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(176, H - 32, 120, 9);
  ctx.fillStyle = '#00f0ff'; const prog = S.boss ? 1 - S.boss.hp / S.boss.maxhp : clamp(S.waveKills / S.waveGoal, 0, 1);
  ctx.fillRect(176, H - 32, 120 * prog, 9);
  /* combo meter */
  if (S.combo >= 2) {
    panel(W - 252, H - 44, 242, 34);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffe74c'; ctx.font = '900 19px "Segoe UI", sans-serif';
    glow('#ffe74c', 12); ctx.fillText('COMBO ×' + S.mult + '  (' + S.combo + ' hits)', W - 22, H - 21); noGlow();
  }
  /* active power timers */
  ctx.textAlign = 'left'; ctx.font = '700 12px "Segoe UI", sans-serif'; let py = 76;
  if (player.spread > 0) { ctx.fillStyle = '#ff2d95'; ctx.fillText('◆ SPREAD ' + player.spread.toFixed(0) + 's', 16, py); py += 17; }
  if (player.rapid > 0) { ctx.fillStyle = '#ffe74c'; ctx.fillText('★ RAPID ' + player.rapid.toFixed(0) + 's', 16, py); py += 17; }
  if (player.shield > 0) { ctx.fillStyle = '#00f0ff'; ctx.fillText('⬢ SHIELD UP', 16, py); py += 17; }
  if (S.boss) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(W / 2 - 220, 86, 440, 10); ctx.fillStyle = '#ff0055'; glow('#ff0055', 10); ctx.fillRect(W / 2 - 220, 86, 440 * Math.max(0, S.boss.hp / S.boss.maxhp), 10); noGlow(); ctx.textAlign = 'center'; ctx.fillStyle = '#ffb3c8'; ctx.font = '700 11px "Segoe UI", sans-serif'; ctx.fillText('VOID LEVIATHAN', W / 2, 80); }
  if (S.bannerT > 0) { ctx.textAlign = 'center'; ctx.globalAlpha = clamp(S.bannerT, 0, 1); ctx.fillStyle = '#ffffff'; ctx.font = '900 34px "Segoe UI", sans-serif'; glow('#ff2d95', 20); ctx.fillText(S.banner, W / 2, 150); noGlow(); ctx.globalAlpha = 1; }
  if (S.paused) { ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 44px "Segoe UI", sans-serif'; glow('#00f0ff', 18); ctx.fillText('PAUSED', W / 2, H / 2); noGlow(); }
}
export function draw() {
  ctx.save();
  if (S.shake > 0) ctx.translate(rand(-S.shake, S.shake) * 0.5, rand(-S.shake, S.shake) * 0.5);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a0230'); g.addColorStop(0.55, '#070218'); g.addColorStop(1, '#160538');
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  /* nebula blobs + grid horizon */
  for (const [nx, ny, nr, nc] of [[180 + Math.sin(S.t * 0.1) * 30, 150, 190, '123,45,255'], [800, 430, 210, '255,45,149'], [480, 560, 160, '0,120,255']]) { const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr); ng.addColorStop(0, 'rgba(' + nc + ',0.20)'); ng.addColorStop(1, 'rgba(' + nc + ',0)'); ctx.fillStyle = ng; ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2); }
  ctx.strokeStyle = 'rgba(0,240,255,0.07)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = ((S.t * 40) % 48); y <= H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (const st of stars) { ctx.globalAlpha = 0.35 + st.z * 0.65; ctx.fillStyle = st.z > 0.8 ? '#aef7ff' : '#ffffff'; ctx.fillRect(st.x, st.y, st.s, st.s * (S.mode === 'play' ? 3 : 1.4)); }
  ctx.globalAlpha = 1;
  /* world.shards */
  for (const s of world.shards) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.t * 4); glow('#ffe74c', 12); ctx.fillStyle = '#ffe74c'; ctx.fillRect(-4.5, -4.5, 9, 9); noGlow(); ctx.restore(); }
  /* power-ups */
  for (const p of world.powers) { ctx.save(); ctx.translate(p.x, p.y + Math.sin(p.t * 5) * 3); glow(p.color, 16); ctx.strokeStyle = p.color; ctx.lineWidth = 2; ctx.fillStyle = 'rgba(5,0,20,0.9)'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 6.283); ctx.fill(); ctx.stroke(); noGlow(); ctx.fillStyle = p.color; ctx.font = '900 15px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.label, 0, 5.5); ctx.restore(); }
  /* world.bullets */
  for (const b of world.bullets) { glow('#00f0ff', 12); ctx.fillStyle = '#bffbff'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 3, 7, Math.atan2(b.vy, b.vx) + Math.PI / 2, 0, 6.283); ctx.fill(); }
  noGlow();
  for (const b of world.ebullets) { glow('#ff3860', 12); ctx.fillStyle = '#ff5c7a'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#ffd7de'; ctx.beginPath(); ctx.arc(b.x, b.y, 2, 0, 6.283); ctx.fill(); }
  noGlow();
  for (const e of world.enemies) drawEnemy(e);
  /* player */
  if (S.mode !== 'over' && player.alive) {
    if (!(player.invuln > 0 && (S.t * 14 | 0) % 2 === 0)) {
      const fl = 12 + Math.random() * 12 * player.thrust;
      ctx.save(); ctx.translate(player.x, player.y + 14); glow('#ff9f1c', 14); ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(0, fl); ctx.lineTo(5, 0); ctx.closePath(); ctx.fill(); noGlow(); ctx.restore();
      if (player.shield > 0) { ctx.strokeStyle = 'rgba(0,240,255,0.85)'; ctx.lineWidth = 2; glow('#00f0ff', 14); ctx.beginPath(); ctx.arc(player.x, player.y, 26 + Math.sin(S.t * 6) * 2, 0, 6.283); ctx.stroke(); noGlow(); }
      drawShip(player.x, player.y, 1, '#00e5ff');
    }
  }
  /* particles & floating text */
  for (const p of world.parts) { ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.font = '900 15px "Segoe UI", sans-serif';
  for (const f of world.floats) { ctx.globalAlpha = clamp(f.life, 0, 1); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); }
  ctx.globalAlpha = 1;
  if (S.flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + (S.flash * 0.5) + ')'; ctx.fillRect(-20, -20, W + 40, H + 40); }
  ctx.restore();
  drawHUD();
  if (S.mode === 'title') drawTitle();
  if (S.mode === 'over') drawOver();
}
export function bigTitle(text, y, size, color, glowColor) { ctx.textAlign = 'center'; ctx.font = '900 ' + size + 'px "Segoe UI", sans-serif'; glow(glowColor || color, 22); ctx.fillStyle = color; ctx.fillText(text, W / 2, y); noGlow(); }
export function drawTitle() {
  ctx.fillStyle = 'rgba(4,0,18,0.62)'; ctx.fillRect(0, 0, W, H);
  bigTitle('NEON VOIDSTRIKE', 190, 58, '#00f0ff');
  ctx.textAlign = 'center'; ctx.fillStyle = '#ff2d95'; ctx.font = '700 17px "Segoe UI", sans-serif';
  ctx.fillText('— blast the void-spawn · chain combos · fell the Leviathan —', W / 2, 224);
  drawShip(W / 2, 292, 1.7, '#00e5ff');
  ctx.fillStyle = '#d9f6ff'; ctx.font = '16px "Segoe UI", sans-serif';
  ctx.fillText('Survive escalating waves. Every 5th wave the VOID LEVIATHAN arrives.', W / 2, 356);
  ctx.fillText('Grab power-ups, bank gold world.shards, and keep your combo alive for ×8 score.', W / 2, 382);
  panel(W / 2 - 210, 408, 420, 52);
  ctx.fillStyle = '#ffe74c'; ctx.font = '900 21px "Segoe UI", sans-serif';
  ctx.fillText((S.t * 2 | 0) % 2 ? '▶  PRESS ENTER OR CLICK TO LAUNCH  ◀' : '   PRESS ENTER OR CLICK TO LAUNCH   ', W / 2, 441);
  ctx.fillStyle = '#8fd8e8'; ctx.font = '13px "Segoe UI", sans-serif';
  ctx.fillText('WASD / mouse to fly · Space to fire · B = bomb · P = pause · M = mute', W / 2, 492);
  if (S.best > 0) { ctx.fillStyle = '#ffe74c'; ctx.font = '700 15px "Segoe UI", sans-serif'; ctx.fillText('BEST SCORE  ' + S.best, W / 2, 524); }
}
export function drawOver() {
  ctx.fillStyle = 'rgba(10,0,24,' + clamp(0.35 + S.overT * 0.3, 0, 0.78) + ')'; ctx.fillRect(0, 0, W, H);
  bigTitle('GAME OVER', 178, 62, '#ff2d78', '#ff0055');
  ctx.textAlign = 'center'; ctx.fillStyle = '#d9f6ff'; ctx.font = '17px "Segoe UI", sans-serif';
  ctx.fillText('The void claims another pilot… but the leaderboard remembers.', W / 2, 214);
  panel(W / 2 - 230, 244, 460, 168);
  ctx.fillStyle = '#7deffc'; ctx.font = '700 13px "Segoe UI", sans-serif'; ctx.fillText('F I N A L   S C O R E', W / 2, 274);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 52px "Segoe UI", sans-serif'; glow('#00f0ff', 16);
  ctx.fillText(String(S.finalScore).padStart(7, '0'), W / 2, 328); noGlow();
  ctx.fillStyle = '#ffe74c'; ctx.font = '700 17px "Segoe UI", sans-serif';
  ctx.fillText('◆ Shards banked: ' + S.coins + '      Waves survived: ' + S.wave, W / 2, 362);
  ctx.fillStyle = S.finalScore >= S.best && S.finalScore > 0 ? '#2dff8f' : '#8fd8e8'; ctx.font = '700 16px "Segoe UI", sans-serif';
  ctx.fillText(S.finalScore >= S.best && S.finalScore > 0 ? '★ NEW BEST SCORE! ★' : 'Best: ' + S.best, W / 2, 390);
  ctx.fillStyle = '#ffe74c'; ctx.font = '900 19px "Segoe UI", sans-serif';
  ctx.fillText('PRESS ENTER TO FLY AGAIN', W / 2, 458);
}

