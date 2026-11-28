// Everything the player sees, drawn on one canvas: the night sky, the
// moon's three rings with their gaps, the home star at the top, fireflies
// drifting low, the moonbeam when the moon opens, the breathing circle,
// and the session's few lines of text. The veil darkens the whole scene
// as the session progresses — drawn last, so nothing escapes the dimming.

import { CENTER, COLORS, STRINGS, VIEW } from './config.js';
import { starBrightness, veilOpacity } from './dim.js';
import { breathFill, breathLabel } from './breath.js';
import { worldProgress } from './world.js';
import { settledCount } from './rings.js';

const TAU = Math.PI * 2;
const UP = -Math.PI / 2;

function skyGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(1, COLORS.skyBottom);
  return g;
}

function drawStars(ctx, world, progress) {
  const brightness = starBrightness(progress);
  for (const star of world.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(world.time * star.speed + star.twinkle);
    ctx.globalAlpha = brightness * twinkle;
    ctx.fillStyle = COLORS.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFireflies(ctx, world, progress) {
  const dim = 1 - 0.6 * progress;
  for (const fly of world.fireflies) {
    const x = fly.x + Math.sin(world.time * fly.speed + fly.phase) * fly.drift;
    const y = fly.y + Math.cos(world.time * fly.speed * 0.8 + fly.phase) * 8;
    const glow = 0.35 + 0.3 * Math.sin(world.time * 1.4 + fly.phase * 3);
    ctx.globalAlpha = dim * glow;
    ctx.fillStyle = COLORS.firefly;
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = dim * glow * 0.25;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHomeStar(ctx) {
  const x = CENTER.x;
  const y = CENTER.y - 240;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = COLORS.homeStar;
  ctx.shadowColor = COLORS.homeStar;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  // A four-point star: the place every gap must meet.
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? 13 : 4.5;
    const a = (i / 8) * TAU - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRings(ctx, world) {
  const ringColors = { moon: COLORS.moon, dusk: COLORS.dusk, pearl: COLORS.pearl };
  for (const ring of world.rings) {
    const color = ringColors[ring.hue] ?? COLORS.moon;
    ctx.strokeStyle = color;
    ctx.lineWidth = ring.width;
    ctx.lineCap = 'butt';
    // The ring is an arc with a gap: the gap is where the moonlight gets in.
    const gapStart = ring.angle - ring.gap / 2;
    const gapEnd = ring.angle + ring.gap / 2;
    ctx.globalAlpha = ring.settled ? 0.95 : 0.55;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, ring.radius, gapEnd, gapStart + TAU);
    ctx.stroke();
    // A small bead at the gap's centre, so the player can see where it is.
    const beadX = CENTER.x + Math.cos(ring.angle) * ring.radius;
    const beadY = CENTER.y + Math.sin(ring.angle) * ring.radius;
    ctx.globalAlpha = 1;
    ctx.fillStyle = COLORS.homeStar;
    ctx.beginPath();
    ctx.arc(beadX, beadY, 6, 0, TAU);
    ctx.fill();
    // A settled ring gets a thin bright rim: it has come home.
    if (ring.settled) {
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = COLORS.homeStar;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CENTER.x, CENTER.y, ring.radius + ring.width / 2 + 4, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  // The moon's quiet centre.
  ctx.fillStyle = COLORS.pearl;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, 52, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawMoonbeam(ctx, world) {
  if (world.moonbeam <= 0) return;
  const top = CENTER.y - 240;
  const grad = ctx.createLinearGradient(0, top, 0, CENTER.y);
  grad.addColorStop(0, `rgba(255, 233, 168, ${0.5 * world.moonbeam})`);
  grad.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(CENTER.x - 14, top);
  ctx.lineTo(CENTER.x + 14, top);
  ctx.lineTo(CENTER.x + 60, CENTER.y);
  ctx.lineTo(CENTER.x - 60, CENTER.y);
  ctx.closePath();
  ctx.fill();
}

function drawBreath(ctx, world) {
  const breath = world.breath;
  if (!breath.active) return; // once done, the circle rests and only the good-night line stays
  const fill = breathFill(breath);
  const radius = 46 + fill * 74;
  const cx = CENTER.x;
  const cy = CENTER.y + 8;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = COLORS.homeStar;
  ctx.shadowColor = COLORS.homeStar;
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#1c2340';
  ctx.font = '500 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(breathLabel(breath), cx, cy);
}

function textLine(ctx, text, x, y, font, color, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.globalAlpha = 1;
}

function drawText(ctx, world, progress) {
  const settled = settledCount(world.rings);
  if (world.phase === 'title') {
    textLine(ctx, STRINGS.title, CENTER.x, 86, '600 62px Georgia, serif', COLORS.text);
    textLine(ctx, STRINGS.subtitle, CENTER.x, 118, 'italic 24px Georgia, serif', COLORS.textDim);
    textLine(ctx, STRINGS.hint, CENTER.x, 668, '20px Georgia, serif', COLORS.textDim);
    textLine(ctx, STRINGS.begin + '  —  click anywhere, or press Enter', CENTER.x, 700, '20px Georgia, serif', COLORS.text);
    return;
  }
  if (world.phase === 'play') {
    textLine(ctx, STRINGS.progress(settled), CENTER.x, 96, '20px Georgia, serif', COLORS.textDim);
    if (world.noticeTime > 0) {
      textLine(ctx, world.notice, CENTER.x, 668, 'italic 22px Georgia, serif', COLORS.text, Math.min(1, world.noticeTime));
    } else {
      textLine(ctx, STRINGS.hint, CENTER.x, 668, '18px Georgia, serif', COLORS.textDim, 0.8);
    }
    return;
  }
  if (world.phase === 'breath') {
    textLine(ctx, STRINGS.aligned, CENTER.x, 96, 'italic 24px Georgia, serif', COLORS.text);
    textLine(ctx, `breath ${world.breath.round + 1} of 3`, CENTER.x, 668, '18px Georgia, serif', COLORS.textDim);
    return;
  }
  // done
  textLine(ctx, STRINGS.goodnight, CENTER.x, 668, 'italic 24px Georgia, serif', COLORS.text);
  textLine(ctx, STRINGS.again + '  —  press R', CENTER.x, 700, '18px Georgia, serif', COLORS.textDim);
}

export function render(ctx, world) {
  const progress = worldProgress(world);
  ctx.fillStyle = skyGradient(ctx);
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawStars(ctx, world, progress);
  drawFireflies(ctx, world, progress);
  drawHomeStar(ctx);
  drawMoonbeam(ctx, world);
  drawRings(ctx, world);
  if (world.phase === 'breath') drawBreath(ctx, world);
  drawText(ctx, world, progress);
  // The veil: the whole scene dims as the session winds down.
  const veil = veilOpacity(progress);
  if (veil > 0) {
    ctx.fillStyle = COLORS.veil;
    ctx.globalAlpha = veil;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.globalAlpha = 1;
  }
}
