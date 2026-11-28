// Dimming and quieting: the session's single progress number, 0..1, and
// what it means for light and sound. Progress is rings settled over rings
// in all. The veil (a dark overlay) and the pad's volume both follow it
// smoothly, so the scene darkens and hushes a little with every ring that
// comes home, and never jumps.

import { DIM } from './config.js';

export function progressOf(settled, total) {
  if (total === 0) return 0;
  return Math.min(1, Math.max(0, settled / total));
}

// Veil opacity at a given progress: 0 at the start, DIM.end when the moon
// opens. Eased, so the first ring dims less than the last.
export function veilOpacity(progress) {
  const eased = progress * progress * (3 - 2 * progress);
  return DIM.start + (DIM.end - DIM.start) * eased;
}

// Star brightness follows the same curve in reverse: the sky keeps its
// stars, but they grow faint as the room darkens.
export function starBrightness(progress) {
  return 1 - 0.55 * progress;
}
