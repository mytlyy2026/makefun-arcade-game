// spawn.js — enemy archetypes and spawning: five void-spawn types, the wave-5 boss,
// explosion particle bursts, floating score text, power-up and gold-shard drops.
import { S, W, world, rand } from './state.js';
import { sfx } from './audio.js';

export const ETYPES = {
  drone:   { hp: 1, r: 14, speed: 95,  score: 100, color: '#ff2d95', coin: 0.25 },
  weaver:  { hp: 2, r: 13, speed: 120, score: 150, color: '#b967ff', coin: 0.3 },
  dart:    { hp: 1, r: 10, speed: 210, score: 200, color: '#ff9f1c', coin: 0.2 },
  tank:    { hp: 7, r: 26, speed: 42,  score: 400, color: '#ff3860', coin: 0.7 },
  splitter:{ hp: 3, r: 18, speed: 70,  score: 250, color: '#2dff8f', coin: 0.4 },
};
export function spawnEnemy(forceType, x, y) {
  const pool = ['drone', 'drone', 'weaver', 'dart'];
  if (S.wave >= 2) pool.push('splitter');
  if (S.wave >= 3) pool.push('tank', 'weaver');
  if (S.wave >= 4) pool.push('dart', 'splitter');
  const type = forceType || pool[(Math.random() * pool.length) | 0];
  const d = ETYPES[type];
  world.enemies.push({
    type, x: x !== undefined ? x : rand(40, W - 40), y: y !== undefined ? y : -30,
    hp: d.hp + Math.floor(S.wave / 4), maxhp: d.hp + Math.floor(S.wave / 4), r: d.r,
    speed: d.speed * (1 + S.wave * 0.045), score: d.score, color: d.color,
    t: rand(0, 6.28), fireCd: rand(1.2, 2.6), phase: rand(0, 6.28),
  });
}
export function spawnBoss() {
  const hp = 90 + S.wave * 22;
  S.boss = { type: 'boss', x: W / 2, y: 110, hp, maxhp: hp, r: 58, t: 0, fireCd: 1, color: '#ff0055', score: 5000, phase: 0 };
  world.enemies.push(S.boss);
  S.banner = '⚠ VOID LEVIATHAN — WAVE ' + S.wave + ' ⚠'; S.bannerT = 2.6; sfx.bigBoom();
}
export function burst(x, y, color, n, spd) {
  for (let i = 0; i < n; i++) { const a = rand(0, 6.283), v = rand(spd * 0.25, spd); world.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.3, 0.85), max: 0.85, color, s: rand(1.5, 3.6) }); }
}
export function floatText(x, y, text, color) { world.floats.push({ x, y, text, color, life: 1 }); }
export const POWER_KINDS = [
  { kind: 'spread', label: '◆', color: '#ff2d95', name: 'SPREAD' },
  { kind: 'shield', label: '⬢', color: '#00f0ff', name: 'SHIELD' },
  { kind: 'rapid',  label: '★', color: '#ffe74c', name: 'RAPID' },
  { kind: 'life',   label: '✚', color: '#2dff8f', name: 'REPAIR' },
  { kind: 'bomb',   label: '⬣', color: '#ff9f1c', name: 'BOMB +1' },
];
export function dropPower(x, y) { const p = POWER_KINDS[(Math.random() * POWER_KINDS.length) | 0]; world.powers.push({ x, y, vy: 95, t: 0, ...p }); }
export function dropShard(x, y) { world.shards.push({ x, y, vx: rand(-40, 40), vy: rand(-30, 60), t: 0 }); }

