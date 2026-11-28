// The sound of Lullock: a soft pad made only from the Web Audio API, no
// audio files. Two slow oscillators through a low-pass filter, so quiet it
// sits under the room rather than in front of it. The pad starts only after
// the player begins (browsers require a gesture), and its volume follows
// the session's progress: it quiets as the scene dims, never in a jump.
// A single soft chime marks a ring settling.

import { VOLUME } from './config.js';

export class Lullaby {
  constructor() {
    this.context = null;
    this.padGain = null;
    this.started = false;
  }

  // Called from the player's first gesture. Safe to call in a headless
  // browser or where audio is unavailable: it just stays silent.
  begin() {
    if (this.started) return;
    this.started = true;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      this.context = ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.connect(gain);
      gain.connect(ctx.destination);
      this.padGain = gain;
      // A fifth, slow and warm: 110 Hz and 164.8 Hz, detuned a hair apart
      // so the pad breathes on its own.
      for (const [frequency, detune] of [
        [110, -4],
        [164.81, 3],
        [220, 5],
      ]) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = frequency;
        osc.detune.value = detune;
        osc.connect(filter);
        osc.start();
      }
      gain.gain.linearRampToValueAtTime(VOLUME.start, ctx.currentTime + 3);
    } catch {
      this.context = null;
      this.padGain = null;
    }
  }

  // Ease the pad towards the volume the session's progress asks for.
  setProgress(progress) {
    if (!this.context || !this.padGain) return;
    const target = VOLUME.start + (VOLUME.end - VOLUME.start) * progress;
    this.padGain.gain.linearRampToValueAtTime(target, this.context.currentTime + 2.5);
  }

  // One soft bell when a ring settles: a sine at 523 Hz fading over 2 s.
  chime() {
    if (!this.context) return;
    try {
      const ctx = this.context;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 523.25;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 2.1);
    } catch {
      // A failed chime is never worth breaking the session over.
    }
  }
}
