// The closing breathing cue. Once the moon opens, the puzzle gives way to
// three slow breaths: in for BREATH.inSeconds, out for BREATH.outSeconds.
// The glowing circle grows as the player breathes in and shrinks as they
// breathe out. When the last breath ends, the session is done and rests on
// a good-night line. There is nothing to win or lose here — only the cue.

import { BREATH } from './config.js';

export function makeBreath() {
  return {
    active: false,
    done: false,
    round: 0,
    phase: 'in', // 'in' | 'out'
    phaseTime: 0,
  };
}

export function startBreath(breath) {
  breath.active = true;
  breath.done = false;
  breath.round = 0;
  breath.phase = 'in';
  breath.phaseTime = 0;
}

// Advance the cue by dt seconds. Returns true on the moment a round ends.
export function stepBreath(breath, dt) {
  if (!breath.active || breath.done) return false;
  breath.phaseTime += dt;
  const length = breath.phase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
  if (breath.phaseTime < length) return false;
  breath.phaseTime = 0;
  if (breath.phase === 'in') {
    breath.phase = 'out';
    return false;
  }
  breath.phase = 'in';
  breath.round += 1;
  if (breath.round >= BREATH.rounds) {
    breath.done = true;
    breath.active = false;
    return true;
  }
  return true;
}

// 0..1 through the current phase: how full the breath circle is drawn.
export function breathFill(breath) {
  if (!breath.active && !breath.done) return 0;
  if (breath.done) return 0;
  const length = breath.phase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
  const t = Math.min(1, breath.phaseTime / length);
  // Ease in and out so the circle never starts or stops abruptly.
  const eased = t * t * (3 - 2 * t);
  return breath.phase === 'in' ? 0.35 + 0.65 * eased : 1 - 0.65 * eased;
}

export function breathLabel(breath) {
  if (breath.done) return '';
  return breath.phase === 'in' ? 'breathe in…' : '…and out';
}
