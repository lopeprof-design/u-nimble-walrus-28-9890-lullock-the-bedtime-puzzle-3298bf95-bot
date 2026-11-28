// Input: pointer and keyboard, both slow by design. Drag a ring to turn
// it; the ring follows the pointer's angle around the moon. Arrow keys
// turn the last-grabbed (or outer) ring a little at a time. Enter begins,
// R starts again. A drag never settles a ring mid-drag — the ring is
// checked only when the player lets go, so a slow hand is never punished.
//
// The world is read through getWorld on every event, so a restart (which
// swaps in a fresh world) is seen by input at once.

import { CENTER } from './config.js';
import { angleDistance, releaseRing, ringAt, turnRing } from './rings.js';

export function attachInput(canvas, getWorld, hooks) {
  const state = {
    dragging: -1, // ring index under the pointer, or -1
    lastAngle: 0,
    selected: 0, // ring the arrow keys turn
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function pointerAngle(point) {
    return Math.atan2(point.y - CENTER.y, point.x - CENTER.x);
  }

  canvas.addEventListener('pointerdown', (event) => {
    const world = getWorld();
    hooks.onGesture();
    if (world.phase === 'title') {
      hooks.onBegin();
      return;
    }
    if (world.phase !== 'play') return;
    const point = canvasPoint(event);
    const index = ringAt(world.rings, point.x, point.y, CENTER.x, CENTER.y, 34);
    if (index >= 0) {
      state.dragging = index;
      state.selected = index;
      state.lastAngle = pointerAngle(point);
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (state.dragging < 0) return;
    const world = getWorld();
    if (world.phase !== 'play') return;
    const point = canvasPoint(event);
    const angle = pointerAngle(point);
    const delta = angleDistance(angle, state.lastAngle);
    state.lastAngle = angle;
    turnRing(world.rings[state.dragging], delta);
  });

  function endDrag() {
    if (state.dragging < 0) return;
    const world = getWorld();
    const ring = world.rings[state.dragging];
    state.dragging = -1;
    if (world.phase === 'play' && releaseRing(ring)) {
      hooks.onSettled(ring);
    }
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    const world = getWorld();
    if (event.key === 'Enter' && world.phase === 'title') {
      hooks.onGesture();
      hooks.onBegin();
      return;
    }
    if (event.key.toLowerCase() === 'r' && (world.phase === 'done' || world.phase === 'breath')) {
      hooks.onRestart();
      return;
    }
    if (world.phase !== 'play') return;
    // 1, 2, 3 pick a ring; the arrow keys turn it a gentle step.
    if (event.key >= '1' && event.key <= '3') {
      state.selected = Number(event.key) - 1;
      return;
    }
    const step = 0.045;
    const ring = world.rings[state.selected];
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      hooks.onGesture();
      turnRing(ring, -step);
      if (releaseRing(ring)) hooks.onSettled(ring);
      event.preventDefault();
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      hooks.onGesture();
      turnRing(ring, step);
      if (releaseRing(ring)) hooks.onSettled(ring);
      event.preventDefault();
    }
  });

  return state;
}
