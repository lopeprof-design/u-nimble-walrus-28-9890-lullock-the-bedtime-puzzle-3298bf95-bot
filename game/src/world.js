// The session: one slow rotating puzzle, from title to breathing cue.
// Phases: 'title' (the moon waits), 'play' (rings turn), 'breath' (the
// moon is open and the cue runs), 'done' (good night). The world owns the
// rings, the stars, the fireflies and the breath; rendering only draws it.

import { CENTER, RINGS, VIEW } from './config.js';
import { mulberry32, range } from './random.js';
import { allSettled, makeRings, settledCount, stepRings } from './rings.js';
import { makeBreath, startBreath, stepBreath } from './breath.js';
import { progressOf } from './dim.js';

export function makeWorld(seed) {
  const rand = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: range(rand, 20, VIEW.width - 20),
      y: range(rand, 20, VIEW.height - 20),
      r: range(rand, 0.6, 2.1),
      twinkle: range(rand, 0, Math.PI * 2),
      speed: range(rand, 0.2, 0.7),
    });
  }
  const fireflies = [];
  for (let i = 0; i < 7; i += 1) {
    fireflies.push({
      x: range(rand, 80, VIEW.width - 80),
      y: range(rand, 420, VIEW.height - 60),
      phase: range(rand, 0, Math.PI * 2),
      speed: range(rand, 0.15, 0.4),
      drift: range(rand, 6, 18),
    });
  }
  return {
    seed,
    phase: 'title',
    time: 0,
    rings: makeRings(rand),
    stars,
    fireflies,
    breath: makeBreath(),
    // A short line shown under the moon when something settles.
    notice: '',
    noticeTime: 0,
    moonbeam: 0, // 0..1, eases in when the moon opens
  };
}

export function beginSession(world) {
  if (world.phase === 'title') world.phase = 'play';
}

export function restartSession(world) {
  const fresh = makeWorld(world.seed);
  fresh.phase = 'play';
  return fresh;
}

export function worldProgress(world) {
  return progressOf(settledCount(world.rings), RINGS.length);
}

// Called when the player brings a ring home (pointer release or a key
// press): the session notes it and, if that was the last ring, opens the
// moon on the next step.
export function onRingSettled(world) {
  world.notice = 'a ring settles';
  world.noticeTime = 2.4;
}

// One frame of the session. Returns events the session should answer with
// sound or text: { settled: [rings], breathDone: bool }.
export function stepWorld(world, dt, audio) {
  world.time += dt;
  if (world.noticeTime > 0) world.noticeTime -= dt;
  const events = { settled: [], breathDone: false };
  if (world.phase === 'play') {
    stepRings(world.rings, dt);
    if (audio) audio.setProgress(worldProgress(world));
    if (allSettled(world.rings)) {
      world.phase = 'breath';
      world.notice = 'the moon opens';
      world.noticeTime = 3;
      startBreath(world.breath);
    }
  }
  if (world.phase === 'breath') {
    world.moonbeam = Math.min(1, world.moonbeam + dt / 3);
    if (stepBreath(world.breath, dt)) {
      if (world.breath.done) {
        world.phase = 'done';
        events.breathDone = true;
      }
    }
    if (audio) audio.setProgress(1);
  }
  return events;
}

export function moonCenter() {
  return CENTER;
}
