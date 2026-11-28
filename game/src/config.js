// Lullock — The Slow Moon: every number the session is tuned by.
// One slow rotating puzzle: three moon rings drift gently, the player turns
// them until their gaps meet at the top, the scene dims and quiets as rings
// lock, and a short breathing cue closes the session. Nothing here is fast:
// no score, no timer, no fail state.

export const VIEW = { width: 1280, height: 720 };
export const CENTER = { x: 640, y: 382 };

// The moon: three concentric rings. Each ring turns on its own at a slow
// drift until the player sets it; a locked ring stops drifting.
export const RINGS = [
  { radius: 210, width: 46, drift: 0.055, gap: 0.62, hue: 'moon' },
  { radius: 152, width: 40, drift: -0.042, gap: 0.55, hue: 'dusk' },
  { radius: 100, width: 34, drift: 0.034, gap: 0.48, hue: 'pearl' },
];
// A ring counts as settled when its gap centre is within this many radians
// of straight up (towards the home star).
export const SETTLE_TOLERANCE = 0.09;
// How close a pointer drag must start to a ring to grab it, in pixels.
export const GRAB_TOLERANCE = 34;

// Dimming and quieting: progress 0..1 (rings settled / 3). The veil over the
// scene and the pad's volume both follow this curve, never jumping.
export const DIM = { start: 0.0, end: 0.52 };
export const VOLUME = { start: 0.5, end: 0.14 };

// The breathing cue: seconds per in-breath and out-breath, and how many
// breaths close the session.
export const BREATH = { inSeconds: 4, outSeconds: 6, rounds: 3 };

// Palette: a low-contrast night that stays readable as it darkens.
export const COLORS = {
  skyTop: '#1c2340',
  skyBottom: '#0d1126',
  star: '#e8e4d2',
  moon: '#e9e2c8',
  dusk: '#c9b98f',
  pearl: '#f2ecd8',
  ringLine: '#8f86a8',
  homeStar: '#ffe9a8',
  firefly: '#ffd98a',
  text: '#efe9d6',
  textDim: '#b9b4a4',
  veil: '#070a18',
};

export const STRINGS = {
  title: 'Lullock',
  subtitle: 'the slow moon',
  hint: 'Drag a ring to turn it — bring every gap to the star at the top.',
  begin: 'Begin the wind-down',
  settled: 'a ring settles',
  aligned: 'the moon opens',
  breatheIn: 'breathe in…',
  breatheOut: '…and out',
  goodnight: 'Good night. Lullock will keep the light low.',
  again: 'Begin again',
  progress: (settled) => `${settled} of 3 rings home`,
};
