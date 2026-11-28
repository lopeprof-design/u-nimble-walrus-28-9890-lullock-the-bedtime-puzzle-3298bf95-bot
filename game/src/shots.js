// The screenshot scenes behind ?shot=start|play|end. Each one sets the real
// session to a fixed moment — the same world the player plays, staged so a
// still frame shows what the session looks like there. No pixels are faked:
// the canvas draws the staged world exactly as it draws a live one.

const TAU = Math.PI * 2;
const UP = -Math.PI / 2;

// Put a ring's gap at a chosen angle (radians from straight up).
function setGap(ring, offset) {
  ring.angle = UP + offset;
  ring.settled = false;
}

export function stageShot(name, world) {
  const [outer, middle, inner] = world.rings;
  if (name === 'play') {
    // Mid-session: the outer ring has settled, the others are part-way
    // round, the scene has dimmed a little.
    outer.settled = true;
    outer.angle = UP;
    setGap(middle, 0.9);
    setGap(inner, -1.4);
    world.phase = 'play';
    world.notice = 'a ring settles';
    world.noticeTime = 10;
    world.time = 40;
    return;
  }
  if (name === 'end') {
    // The close: every gap home, the moon open, mid in-breath of the
    // second breath, the scene at its dimmest.
    for (const ring of world.rings) {
      ring.settled = true;
      ring.angle = UP;
    }
    world.phase = 'breath';
    world.moonbeam = 1;
    world.breath.active = true;
    world.breath.done = false;
    world.breath.round = 1;
    world.breath.phase = 'in';
    world.breath.phaseTime = 2;
    world.time = 120;
    return;
  }
  // start (and anything else): the title, rings adrift, full light.
  world.phase = 'title';
  world.time = 6;
  setGap(outer, 1.8);
  setGap(middle, -2.2);
  setGap(inner, 0.7);
}
