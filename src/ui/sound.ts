/** Small synthesised sounds, no audio files. */
const KEY = 'math-race.muted';
export let ctx: AudioContext | null = null;
let muted = false;
try {
  muted = localStorage.getItem(KEY) === '1';
} catch {
  // Storage can be blocked; sound is then simply on.
}

export const isMuted = () => muted;
export function toggleMute(): void {
  muted = !muted;
  try {
    localStorage.setItem(KEY, muted ? '1' : '0');
  } catch {
    // Not remembered, still works for this visit.
  }
}

/** Browsers only allow sound after a tap, so call this from one. */
export function unlockSound(): void {
  try {
    // iPhone and iPad: play even when the device is set to silent, like a video does.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
    ctx ??= new AudioContext();
    void ctx.resume();
  } catch {
    ctx = null;
  }
}

function tone(freq: number, start: number, length: number, type: OscillatorType = 'triangle', volume = 0.18): void {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}

export const sounds = {
  steer: () => tone(330, 0, 0.07, 'sine', 0.07),
  riddle: () => [587, 784].forEach((f, i) => tone(f, i * 0.12, 0.2)),
  correct: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.28)),
  // Soft and neutral: a wrong answer is not a punishment.
  wrong: () => [440, 392].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.12)),
  coin: () => [988, 1319].forEach((f, i) => tone(f, i * 0.06, 0.14, 'sine', 0.09)),
  next: () => undefined,
  buy: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.32)),
  bump: () => tone(110, 0, 0.22, 'triangle', 0.3),
  done: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.35)),
};
