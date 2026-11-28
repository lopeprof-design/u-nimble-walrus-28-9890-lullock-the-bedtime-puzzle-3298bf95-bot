// Lullock — The Slow Moon: bootstrap. Builds the world from the seed in
// the URL (?seed=), stages a screenshot scene when ?shot= is given, and
// otherwise runs the live session: a slow rAF loop that steps the world
// and draws it. In shot mode the loop still runs (stars twinkle, the breath
// circle holds its pose) but nothing is stepped forward, so the frame is
// exactly the staged moment.

import { VIEW } from './config.js';
import { Lullaby } from './audio.js';
import { beginSession, makeWorld, onRingSettled, restartSession, stepWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('moon');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

let world = makeWorld(seed);
const audio = new Lullaby();
let shotMode = false;

if (shot) {
  shotMode = true;
  stageShot(shot, world);
}

attachInput(canvas, () => world, {
  onGesture: () => audio.begin(),
  onBegin: () => {
    audio.begin();
    beginSession(world);
  },
  onSettled: () => {
    audio.chime();
    onRingSettled(world);
  },
  onRestart: () => {
    world = restartSession(world);
  },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) {
    stepWorld(world, dt, audio);
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
