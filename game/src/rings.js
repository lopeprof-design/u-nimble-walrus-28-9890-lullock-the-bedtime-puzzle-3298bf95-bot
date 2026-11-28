// The puzzle itself: three moon rings, each with a gap. A ring drifts slowly
// on its own; the player drags it to turn it. When a ring's gap points at the
// home star (straight up) it settles: it stops drifting and stays put.
// The session is complete when all three gaps meet at the top.

import { RINGS, SETTLE_TOLERANCE } from './config.js';

const TAU = Math.PI * 2;
const UP = -Math.PI / 2;

export function makeRings(rand) {
  return RINGS.map((spec) => ({
    radius: spec.radius,
    width: spec.width,
    drift: spec.drift,
    gap: spec.gap,
    hue: spec.hue,
    // Start each gap well away from the top so the player has turning to do.
    angle: Math.PI * (0.35 + rand() * 1.3),
    settled: false,
  }));
}

// Shortest signed distance between two angles.
export function angleDistance(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

// How far a ring's gap centre is from straight up, in radians.
export function gapError(ring) {
  return Math.abs(angleDistance(ring.angle, UP));
}

export function isSettled(ring) {
  return ring.settled;
}

export function settledCount(rings) {
  return rings.filter((ring) => ring.settled).length;
}

export function allSettled(rings) {
  return rings.every((ring) => ring.settled);
}

// Advance one step of the session. Drifting rings turn a little — except
// near the top, where a ring holds still and waits for the player's hand:
// drift alone must never finish the puzzle, so a ring only settles when
// the player brings it home and lets go (see releaseRing).
export function stepRings(rings, dt) {
  for (const ring of rings) {
    if (ring.settled) continue;
    if (gapError(ring) < 0.45) continue; // hovering near the star, waiting
    ring.angle = (ring.angle + ring.drift * dt) % TAU;
  }
}

// Turn a ring by hand. A dragged ring never settles mid-drag; the session
// checks it again once the player lets go.
export function turnRing(ring, delta) {
  ring.angle = (ring.angle + delta) % TAU;
  ring.settled = false;
}

// On release, a ring within tolerance of the top snaps home.
export function releaseRing(ring) {
  if (gapError(ring) <= SETTLE_TOLERANCE) {
    ring.settled = true;
    ring.angle = UP;
    return true;
  }
  return false;
}

// Which ring, if any, lies under a point (for grabbing with the pointer).
// Returns the ring index, or -1.
export function ringAt(rings, x, y, cx, cy, tolerance) {
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.hypot(dx, dy);
  let best = -1;
  let bestDistance = Infinity;
  for (let i = 0; i < rings.length; i += 1) {
    const d = Math.abs(dist - rings[i].radius);
    if (d < tolerance && d < bestDistance) {
      best = i;
      bestDistance = d;
    }
  }
  return best;
}
