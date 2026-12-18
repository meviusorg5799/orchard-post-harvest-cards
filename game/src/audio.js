// Generated WebAudio: soft plucks for planting, chimes for harvest, a little
// market-bell arpeggio for the win. No audio files, no network.
let ctx = null;
let muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'triangle', gain = 0.12) {
  const a = ac(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.02);
}
export const sfx = {
  select: () => tone(660, 0, 0.08, 'sine', 0.05),
  plant: () => { tone(392, 0, 0.14); tone(587, 0.06, 0.16); },
  combo: () => { [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.2, 'triangle', 0.11)); },
  harvest: () => { [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.09, 0.28, 'sine', 0.12)); },
  coin: () => tone(1318, 0, 0.12, 'square', 0.04),
  error: () => tone(196, 0, 0.16, 'sawtooth', 0.05),
  win: () => { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.13)); },
  lose: () => { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, 'sine', 0.1)); },
};
