// audio.js — synthesized WebAudio sound effects (oscillator beeps, no audio files).

let AC = null, muted = false;
export function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function beep(freq, dur, type, vol, slide) {
  const ac = audio(); if (!ac || muted) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  shoot() { beep(880 + Math.random() * 120, 0.07, 'square', 0.025, -500); },
  boom() { beep(160, 0.28, 'sawtooth', 0.09, -120); },
  bigBoom() { beep(90, 0.6, 'sawtooth', 0.14, -60); beep(55, 0.8, 'triangle', 0.12, -20); },
  hit() { beep(220, 0.15, 'square', 0.08, -140); },
  power() { beep(520, 0.09, 'sine', 0.07); setTimeout(() => beep(780, 0.09, 'sine', 0.07), 70); setTimeout(() => beep(1180, 0.14, 'sine', 0.07), 140); },
  coin() { beep(1320, 0.06, 'sine', 0.045); setTimeout(() => beep(1760, 0.09, 'sine', 0.045), 45); },
  wave() { beep(392, 0.12, 'triangle', 0.08); setTimeout(() => beep(587, 0.16, 'triangle', 0.08), 110); },
  over() { beep(440, 0.3, 'triangle', 0.09, -160); setTimeout(() => beep(330, 0.5, 'triangle', 0.09, -120), 260); },
};


export function toggleMute() { muted = !muted; }
