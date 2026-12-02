// input.js — keyboard and mouse state plus event wiring: WASD / arrow keys and the
// mouse (move to steer, button to fire, right-click bomb), Enter to start, P pause,
// B bomb, M mute. Handlers for game actions are injected by main.js.
import { S, W, H } from './state.js';
import { audio, toggleMute } from './audio.js';

export const keys = {};
export const mouse = { x: W / 2, y: H - 200, down: false, active: false };

export function attachInput(cv, handlers) {
  addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault();
    if (e.key === 'Enter') handlers.onStart();
    if (e.key.toLowerCase() === 'p') handlers.onPause();
    if (e.key.toLowerCase() === 'b') handlers.onBomb();
    if (e.key.toLowerCase() === 'm') toggleMute();
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  cv.addEventListener('mousemove', (e) => { const p = pos(e); mouse.x = p.x; mouse.y = p.y; mouse.active = true; });
  cv.addEventListener('mousedown', (e) => { if (e.button === 2) { handlers.onBomb(); return; } mouse.down = true; audio(); if (S.mode !== 'play') handlers.onStart(); });
  addEventListener('mouseup', () => { mouse.down = false; });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('touchstart', (e) => { e.preventDefault(); const p = pos(e.touches[0]); mouse.x = p.x; mouse.y = p.y; mouse.down = true; mouse.active = true; if (S.mode !== 'play') handlers.onStart(); }, { passive: false });
  cv.addEventListener('touchmove', (e) => { e.preventDefault(); const p = pos(e.touches[0]); mouse.x = p.x; mouse.y = p.y; }, { passive: false });
  cv.addEventListener('touchend', () => { mouse.down = false; });
}
