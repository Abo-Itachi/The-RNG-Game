// Scene state, movement, and the per-frame canvas draw.
import { WORLD, buildGrass } from './grass.js';
import {
  CHAR_ROWS, CHAR_PAL, HAND_ROWS, HAND_PAL, MOUND_ROWS, MOUND_PAL,
  rowsToCanvas, outlineCanvas, glowCanvas, ringCanvas,
} from './pixel.js';

const CHAR = rowsToCanvas(CHAR_ROWS, CHAR_PAL);
const HAND = rowsToCanvas(HAND_ROWS, HAND_PAL);
const MOUND = rowsToCanvas(MOUND_ROWS, MOUND_PAL);
const GRASS = buildGrass();

const assetCache = new Map();
function auraAssets(aura) {
  if (!assetCache.has(aura.id)) {
    const edge = aura.edge || aura.color;
    assetCache.set(aura.id, {
      glow: glowCanvas(aura.glow || aura.color, 30, 5, aura.special ? 0.9 : 0.5),
      outline: outlineCanvas(CHAR, edge),
      ring: ringCanvas(edge, 9, 3),
    });
  }
  return assetCache.get(aura.id);
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export function createScene() {
  return {
    px: WORLD.w / 2,
    py: WORLD.h / 2 + 30,
    walk: 0,
    moving: false,
    aura: null,
    hand: { mode: 'none', t: 0 },
    particles: [],
  };
}

// animate=true plays the zombie-hand sequence for Dead; false snaps to the end state.
export function setAura(scene, aura, animate) {
  const prev = scene.aura;
  scene.aura = aura;
  const wasDead = prev && prev.special === 'dead';
  const isDead = aura && aura.special === 'dead';
  if (isDead && !wasDead) {
    scene.hand = animate ? { mode: 'rise', t: 0 } : { mode: 'grip', t: 0 };
  } else if (!isDead && wasDead) {
    scene.hand = animate ? { mode: 'sink', t: 0 } : { mode: 'none', t: 0 };
  } else if (!aura) {
    scene.hand = { mode: 'none', t: 0 };
  }
}

export function step(scene, dt, dx, dy) {
  const speed = 38;
  scene.moving = dx !== 0 || dy !== 0;
  if (scene.moving) {
    const len = Math.hypot(dx, dy);
    scene.px = clamp(scene.px + (dx / len) * speed * dt, 20, WORLD.w - 20);
    scene.py = clamp(scene.py + (dy / len) * speed * dt, 40, WORLD.h - 12);
    scene.walk += dt;
  }

  const hand = scene.hand;
  hand.t += dt;
  if (hand.mode === 'rise' && hand.t >= 0.8) scene.hand = { mode: 'grip', t: 0 };
  if (hand.mode === 'sink' && hand.t >= 0.6) scene.hand = { mode: 'none', t: 0 };

  // Dead gives off green wisps from the ground.
  if (scene.aura && scene.aura.special === 'dead' && Math.random() < dt * 9) {
    scene.particles.push({
      x: scene.px + (Math.random() * 16 - 8),
      y: scene.py - 2,
      vy: -(6 + Math.random() * 8),
      life: 0,
      max: 0.9 + Math.random() * 0.6,
      c: Math.random() < 0.5 ? '#3ddc6a' : '#1f8a3a',
    });
  }
  for (const p of scene.particles) {
    p.life += dt;
    p.y += p.vy * dt;
  }
  scene.particles = scene.particles.filter((p) => p.life < p.max);
}

function drawHand(ctx, scene, px, py) {
  const { mode, t } = scene.hand;
  let off = 0;
  if (mode === 'rise') off = Math.round(8 * (1 - easeOut(clamp(t / 0.8, 0, 1))));
  else if (mode === 'sink') off = Math.round(8 * easeOut(clamp(t / 0.6, 0, 1)));
  else if (mode !== 'grip') return;

  // Shake a little while holding on.
  const shake = mode === 'grip' && Math.floor(t * 6) % 2 === 0 ? 0 : mode === 'grip' ? 1 : 0;
  const hx = px - 5 + shake;
  const hy = py - 6 + off;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, ctx.canvas.width, py + 1); // never show it below the ground line
  ctx.clip();
  ctx.drawImage(HAND, hx, hy);
  ctx.restore();
}

// Returns screen-space anchor info so the DOM labels can follow the character.
export function render(ctx, W, H, scene) {
  ctx.imageSmoothingEnabled = false;
  const camX = clamp(Math.round(scene.px - W / 2), 0, Math.max(0, WORLD.w - W));
  const camY = clamp(Math.round(scene.py - H / 2), 0, Math.max(0, WORLD.h - H));

  ctx.fillStyle = '#2e6a2a';
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(GRASS, -camX, -camY);

  const px = Math.round(scene.px - camX);
  const py = Math.round(scene.py - camY);
  const bob = scene.moving ? Math.floor(scene.walk * 8) % 2 : 0;
  const top = py - 20 - bob;
  const aura = scene.aura;
  const A = aura ? auraAssets(aura) : null;

  // Ground shadow.
  ctx.fillStyle = 'rgba(8,28,6,0.5)';
  ctx.beginPath();
  ctx.ellipse(px, py, 7, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (A) {
    if (aura.special !== 'dead') {
      ctx.drawImage(A.ring, px - A.ring.width / 2, py - A.ring.height / 2);
    }
    ctx.drawImage(A.glow, px - A.glow.width / 2, top + 10 - A.glow.height / 2);
    ctx.drawImage(A.outline, px - 7, top - 1);
  }

  // Dirt under the foot, behind the sprite. Only while the hand is out.
  if (aura && aura.special === 'dead' && scene.hand.mode !== 'none') {
    ctx.drawImage(MOUND, px - 5, py - 1);
  }

  ctx.drawImage(CHAR, px - 6, top);

  if (aura && aura.special === 'dead') drawHand(ctx, scene, px, py);

  for (const p of scene.particles) {
    const a = 1 - p.life / p.max;
    ctx.globalAlpha = a;
    ctx.fillStyle = p.c;
    ctx.fillRect(Math.round(p.x - camX), Math.round(p.y - camY), 1, 1);
  }
  ctx.globalAlpha = 1;

  return { x: px, y: top };
}
