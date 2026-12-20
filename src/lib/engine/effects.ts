/**
 * Light premium effects — THE PRIVATE ARCHIVE register.
 * Parchment atmosphere: warm light shafts, paper-fiber grain, ink motes,
 * the UMBRELLA brand emblem (drawn + extruded + the canopy sweep), impact
 * grammar, camera state + parallax.
 */

import { clamp01, drift, easeOutBack, easeOutCubic, hash01, hashRange, springTo } from './easing';
import { PALETTE, rgba, glowBlob, hexLerp } from './theme';
import { AMP, K3D } from './perception';

// ── parallax camera state ────────────────────────────────────────────────────
export const camState = {
  dx: 0, dy: 0, scale: 1,
  exitCharP: 0,
};
export const guardCamState = { dx: 0, dy: 0, scale: 1 };
export const BG_PARALLAX = 0.45;

export function depthShift(depth: number): { dx: number; dy: number; scale: number } {
  const heroAmt = Math.min(1, Math.abs(camState.scale - 1) / 0.12 + Math.abs(camState.dx) / 90);
  const boost = 1 + 0.4 * heroAmt;
  const f = (depth - BG_PARALLAX) * boost;
  return {
    dx: camState.dx * f,
    dy: camState.dy * f,
    scale: 1 + (camState.scale - 1) * depth,
  };
}

// ── Grain (paper fiber — three tiles, quantized flicker) ─────────────────────
const GRAIN_TILES: Array<HTMLCanvasElement | OffscreenCanvas> = [];
const GRAIN_TILE_N = 3;

function getGrainTiles(size = 192): Array<HTMLCanvasElement | OffscreenCanvas> {
  if (GRAIN_TILES.length) return GRAIN_TILES;
  for (let k = 0; k < GRAIN_TILE_N; k++) {
    const c =
      typeof document !== 'undefined'
        ? document.createElement('canvas')
        : new OffscreenCanvas(size, size);
    c.width = size;
    c.height = size;
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    const img = g.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      // parchment fiber: the tile centres just ABOVE the paper's luminance so
      // MULTIPLY lays down faint warm fiber specks (ink dust on paper)
      const v = 236 + (hash01(i / 4 + k * 9241) - 0.5) * 44;
      img.data[i] = v;
      img.data[i + 1] = v * 0.985;
      img.data[i + 2] = v * 0.94;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    GRAIN_TILES.push(c);
  }
  return GRAIN_TILES;
}

export function drawGrain(ctx: CanvasRenderingContext2D, W: number, H: number, alpha = 0.5, t = 0): void {
  const tiles = getGrainTiles();
  const tile = tiles[Math.floor(t / 16.67) % GRAIN_TILE_N] ?? tiles[0];
  ctx.save();
  ctx.globalAlpha = alpha;
  // multiply on the light field — the paper's fiber breathes every frame
  ctx.globalCompositeOperation = 'multiply';
  const pat = ctx.createPattern(tile as CanvasImageSource, 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// ── Bokeh / mote field (parchment register: warm dust in the light) ──────────
export function bokehField(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opts: { intensity?: number; seed?: number; gold?: number } = {}
): void {
  const { intensity = 1, seed = 3 } = opts;
  const N = 10;
  const camX2 = camState.dx * (1 - BG_PARALLAX);
  const camY2 = camState.dy * (1 - BG_PARALLAX);
  for (let i = 0; i < N; i++) {
    const depth = 0.95;
    const speed = 16;
    const bx = (hash01(i * 3.7 + seed) * W + drift(t / 9000 + i * 3, i) * 40 * depth - camX2 * depth + W) % W;
    const by =
      (hash01(i * 7.1 + seed * 5) * H - (t / 1000) * speed - camY2 * depth + Math.sin(t / 5000 + i) * 20 + H * 4) % H;
    const r = (54 + hash01(i * 2.3) * 14) * camState.scale;
    const discA = 0.13 * intensity;
    // the two light families of the archive: warm cream + cool slate
    const warm = i % 3 === 0;
    const discCol = warm ? '#F3E4BC' : '#B9C6C2';
    const g2 = ctx.createRadialGradient(bx, by, r * 0.15, bx, by, r);
    g2.addColorStop(0, rgba(discCol, discA));
    g2.addColorStop(0.75, rgba(discCol, discA * 0.6));
    g2.addColorStop(1, rgba(discCol, 0));
    ctx.save();
    ctx.translate(bx, by);
    ctx.globalAlpha = 1;
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ── Soft light shafts from the upper corner (sun through archive windows) ────
export function lightRays(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opts: { alpha?: number; x?: number; hostX?: number; hostR?: number } = {}
): void {
  const { alpha = 0.5, x = W * 0.86, hostX = -1, hostR = 160 } = opts;
  const crossing = hostX >= 0 && Math.abs(hostX - x) < hostR + W * 0.09;
  if (crossing) {
    const shadowSide = hostX < x ? x : x;
    const dir = hostX < x ? -1 : 1;
    const edge = dir < 0 ? 0 : W;
    const plate = ctx.createLinearGradient(x, 0, edge, 0);
    plate.addColorStop(0, rgba(PALETTE.shadow, 0.12 * (alpha / 0.5)));
    plate.addColorStop(1, rgba(PALETTE.shadow, 0));
    ctx.save();
    ctx.fillStyle = plate;
    ctx.beginPath();
    ctx.rect(Math.min(shadowSide, edge), 0, Math.abs(edge - shadowSide), H);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rot = -0.5 + Math.sin(t / 8000) * 0.04;
  ctx.translate(x, -80);
  ctx.rotate(rot);
  for (let i = 0; i < 5; i++) {
    const wRay = 90 + i * 70;
    const a = (0.10 + hash01(i) * 0.06) * alpha;
    const g = ctx.createLinearGradient(0, 0, 0, H * 1.3);
    g.addColorStop(0, rgba('#F8EDCF', a));
    g.addColorStop(1, rgba('#F8EDCF', 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-wRay / 2, 0);
    ctx.lineTo(wRay / 2, 0);
    ctx.lineTo(wRay * 1.6 + 200, H * 1.3);
    ctx.lineTo(-wRay * 1.6 + 60, H * 1.3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ── Depth of field on reaction windows (pyramid blur + radial mask) ──────────
let DOF_BUF: HTMLCanvasElement | OffscreenCanvas | null = null;
function getDofBuf(): HTMLCanvasElement | OffscreenCanvas {
  if (DOF_BUF) return DOF_BUF;
  DOF_BUF =
    typeof document !== 'undefined'
      ? document.createElement('canvas')
      : new OffscreenCanvas(960, 540);
  DOF_BUF.width = 960;
  DOF_BUF.height = 540;
  return DOF_BUF;
}

export function dofPass(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  strength: number,
  subject: { x: number; y: number; r: number }
): void {
  const k = clamp01(strength);
  if (k < 0.02) return;
  const buf = getDofBuf();
  const g = buf.getContext('2d') as CanvasRenderingContext2D;
  g.clearRect(0, 0, 960, 540);
  g.imageSmoothingQuality = 'high';
  g.drawImage(ctx.canvas, 0, 0, W, H, 0, 0, 960, 540);
  g.drawImage(buf, 0, 0, 960, 540, 0, 0, 480, 270);
  g.drawImage(buf, 0, 0, 480, 270, 0, 0, 960, 540);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.arc(subject.x, subject.y, subject.r, 0, Math.PI * 2, true);
  ctx.clip('evenodd');
  ctx.globalAlpha = 0.85 * k;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(buf, 0, 0, 960, 540, 0, 0, W, H);
  const STEPS = 5;
  for (let i = 0; i < STEPS; i++) {
    const rInner = subject.r + (subject.r * 1.2) * (i / STEPS);
    const rOuter = subject.r + (subject.r * 1.2) * ((i + 1) / STEPS);
    ctx.globalAlpha = 0.85 * k * (1 - i / STEPS);
    ctx.save();
    ctx.beginPath();
    ctx.arc(subject.x, subject.y, rOuter, 0, Math.PI * 2);
    ctx.arc(subject.x, subject.y, rInner, 0, Math.PI * 2, true);
    ctx.clip();
    ctx.drawImage(buf, 0, 0, 960, 540, 0, 0, W, H);
    ctx.restore();
  }
  ctx.restore();
}

// ── Warm sepia vignette (cinematic focus on the parchment field) ─────────────
export function lightVignette(ctx: CanvasRenderingContext2D, W: number, H: number, strength = 1): void {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
  g.addColorStop(0, rgba(PALETTE.shadow, 0));
  g.addColorStop(0.45, rgba(PALETTE.shadow, 0));
  g.addColorStop(1, rgba(PALETTE.shadow, 0.26 * strength));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// ── Sparkle burst — BRASS SEAL GLINTS (tiny umbrella silhouettes read as
// noise at this size; the four-point diamond glint stays, brass-tinted) ──────
export function sparkles(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  t0: number,
  opts: { count?: number; radius?: number; gold?: boolean } = {}
): void {
  const { count = 14, radius = 120, gold = true } = opts;
  const n = Math.min(count, 10);
  const age = t - t0;
  if (age < 0 || age > 900) return;
  const p = age / 900;
  const cam = camState.scale;
  for (let i = 0; i < n; i++) {
    const ang = hash01(i * 12.9) * Math.PI * 2;
    const dist = radius * cam * (0.3 + hash01(i * 4.4) * 0.7) * easeOutCubic(p);
    const x = cx + Math.cos(ang) * dist;
    const y = cy + Math.sin(ang) * dist - p * 30 * cam;
    const a = Math.min(1, p / 0.15) * (1 - p) * 0.9;
    const s = (7 + hash01(i * 7.7) * 8) * (1 - p * 0.55) * cam;
    const col = gold ? PALETTE.goldDisplay : PALETTE.upVivid;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.rotate(hash01(i * 3.1) * Math.PI);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.6);
    ctx.quadraticCurveTo(s * 0.16, -s * 0.16, s * 1.6, 0);
    ctx.quadraticCurveTo(s * 0.16, s * 0.16, 0, s * 1.6);
    ctx.quadraticCurveTo(-s * 0.16, s * 0.16, -s * 1.6, 0);
    ctx.quadraticCurveTo(-s * 0.16, -s * 0.16, 0, -s * 1.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// ── The room watermark emblem ────────────────────────────────────────────────
export function kMotifs(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  alpha = 0.18
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  const x = Math.min(W - 360, W * 0.76 + Math.sin(t / 7000) * 8
    - camState.dx * (1 - BG_PARALLAX) * 0.6);
  const y = H * 0.19 + Math.cos(t / 6000) * 6;
  const s = 92 * camState.scale;
  ctx.globalAlpha = alpha;
  drawK3D(ctx, x, y, s * 0.92, 1, t, false);
  ctx.restore();
}

/** The chapter accent — the archive's own complement object per room family
 *  (the seal, the dial, the bars) at background alpha in the room's corner. */
export function chapterAccent(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  tone: 'up' | 'down' | 'gold' | 'neutral',
  side: 'left' | 'right' | 'none' = 'right'
): void {
  ctx.save();
  if (side === 'none') {
    ctx.restore();
    return;
  }
  const x = side === 'left'
    ? W * 0.155 - Math.sin(t / 7000) * 8
    : Math.min(W - 300, W * 0.84 + Math.sin(t / 7000) * 8
      - camState.dx * (1 - BG_PARALLAX) * 0.6);
  const y = H * 0.72 + Math.cos(t / 6000) * 6;
  if (tone === 'down') {
    // the OXBLOOD DIAL — a small gauge with the needle at the gap's mood
    ctx.globalAlpha = 0.15;
    ctx.strokeStyle = PALETTE.down;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.stroke();
    const ang = Math.PI * 0.62 + Math.sin(t / 5000) * 0.06;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * 38, y + Math.sin(ang) * 38);
    ctx.stroke();
  } else if (tone === 'up') {
    // the SLATE BARS — three rising bars (the structured chapters)
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = PALETTE.up;
    for (let i = 0; i < 3; i++) {
      const bw = 22;
      const bh = 34 + i * 22;
      ctx.fillRect(x - 40 + i * (bw + 12), y + 44 - bh, bw, bh);
    }
  } else {
    // the brass emblem (brass chapters) / soft ink emblem (neutral)
    ctx.globalAlpha = 0.15;
    drawK3D(ctx, x, y - 40, 56, 1, t, false);
  }
  ctx.restore();
}

/** The soft radial SUBJECT HALO — warm paper light behind the subject. */
export function subjectHalo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  strength = 0.5
): void {
  const g = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
  g.addColorStop(0, rgba('#FBF2DC', 0.55 * strength));
  g.addColorStop(0.55, rgba('#F3E4BC', 0.28 * strength));
  g.addColorStop(1, rgba('#F3E4BC', 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

// ── THE BRAND EMBLEM — the open umbrella (Beyond-the-Umbrella) ───────────────
/** The line construction: a canopy arc + three ribs + a pole with a J handle.
 *  (x, y) = the canopy's center; s = half the canopy's span; grow ramps
 *  canopy → ribs → pole/handle. ONE glyph everywhere: wipes, watermarks,
 *  chapter cards, the emblem plate, the end screen. */
export function drawK(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  lineWidth: number,
  color = PALETTE.ink,
  grow = 1
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const canopy = Math.min(1, grow * 2.2);
  const ribs = clamp01(grow * 2.2 - 0.45);
  const pole = clamp01(grow * 2.2 - 1.1);
  // the canopy — one arc from left tip over the crown to the right tip
  if (canopy > 0) {
    ctx.beginPath();
    ctx.moveTo(x - s * canopy, y);
    ctx.bezierCurveTo(
      x - s * 0.75 * canopy, y - s * 1.12 * canopy,
      x + s * 0.75 * canopy, y - s * 1.12 * canopy,
      x + s * canopy, y
    );
    ctx.stroke();
    // the canopy's base line (the scalloped hem — three shallow scallops)
    ctx.beginPath();
    ctx.moveTo(x - s * canopy, y);
    ctx.quadraticCurveTo(x - s * 0.66 * canopy, y + s * 0.10 * canopy, x - s * 0.33 * canopy, y);
    ctx.quadraticCurveTo(x, y + s * 0.10 * canopy, x + s * 0.33 * canopy, y);
    ctx.quadraticCurveTo(x + s * 0.66 * canopy, y + s * 0.10 * canopy, x + s * canopy, y);
    ctx.stroke();
  }
  // the ribs — three spokes from the crown to the hem
  if (ribs > 0) {
    for (const f of [-0.62, 0, 0.62]) {
      ctx.beginPath();
      ctx.moveTo(x + f * s * 0.2, y - s * 0.92 * ribs);
      ctx.lineTo(x + f * s * ribs, y - s * 0.02 * ribs);
      ctx.stroke();
    }
  }
  // the pole + the J handle
  if (pole > 0) {
    const topY = y - s * 1.04 * pole;
    const botY = y + s * 0.85 * pole;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x, botY - s * 0.16 * pole);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + s * 0.16 * pole, botY - s * 0.16 * pole, s * 0.16 * pole, Math.PI, 0, true);
    ctx.stroke();
  }
  ctx.restore();
}

/** The EMBLEM PLATE — the flat brass emblem with the one-light depth wall
 *  and the painted two-tone canopy (the archive's printed-seal material).
 *  `face` and `turn` are kept for call-site compatibility (ignored). */
export function drawK3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  grow: number,
  t: number,
  face = true,
  turn = 0
): void {
  void face;
  void turn;
  ctx.save();
  // the floor shadow — the ONE-LIGHT rule (offset −4, +8), contact core
  const wPh = Math.sin(t / AMP.kWobblePeriodMs);
  if (grow > 0.15) {
    const shX = x - 4 + wPh * s * 0.05 - s * 0.10;
    const shY = y + 8 + s * 1.05;
    const a = 0.40 * clamp01(grow * 1.35);
    const g = ctx.createRadialGradient(shX, shY, 2, shX, shY, s * 0.85);
    g.addColorStop(0, rgba(PALETTE.shadow, a));
    g.addColorStop(0.45, rgba(PALETTE.shadow, a * 0.55));
    g.addColorStop(1, rgba(PALETTE.shadow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(shX, shY, s * 0.95 * (0.88 + 0.12 * grow), s * 0.16 * (0.88 + 0.12 * grow), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.shadow, 0.4);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shX - s * 0.45, shY);
    ctx.lineTo(shX + s * 0.45, shY);
    ctx.stroke();
  }
  // the wobble — the object breathes on the emblem clock
  const pivY = y + s * 0.05;
  ctx.translate(x, pivY);
  ctx.rotate(wPh * AMP.kWobbleDeg * Math.PI / 180);
  ctx.translate(-x, -pivY);
  const W_E = Math.max(6, s * 0.14); // the emblem's stroke weight
  // 1. the one-light depth wall — one flat deep-brass offset copy
  drawK(ctx, x - s * 0.05, y + s * 0.06, s, W_E + s * 0.05, rgba(PALETTE.goldDeep, 0.85), grow);
  // 2. the ink contour (the printed-ink edge)
  drawK(ctx, x, y, s, W_E + s * 0.055, PALETTE.ink, grow);
  // 3. the painted canopy — flat brass with ONE lit zone hard-split along
  //    the light diagonal (upper-right of the canopy catches the key)
  drawK(ctx, x, y, s, W_E, PALETTE.goldDisplay, grow);
  {
    ctx.save();
    ctx.beginPath();
    const cxS = x + s * 0.1;
    const cyS = y - s * 0.35;
    const L = s * 4;
    const uxS = 0.7071, uyS = 0.7071;
    const nxS = 0.7071, nyS = -0.7071;
    ctx.moveTo(cxS - uxS * L, cyS - uyS * L);
    ctx.lineTo(cxS + uxS * L, cyS + uyS * L);
    ctx.lineTo(cxS + uxS * L + nxS * L * 3, cyS + uyS * L + nyS * L * 3);
    ctx.lineTo(cxS - uxS * L + nxS * L * 3, cyS - uyS * L + nyS * L * 3);
    ctx.closePath();
    ctx.clip();
    drawK(ctx, x, y, s, W_E, '#E5C568', grow);
    ctx.restore();
  }
  // the seal glint — one bright dot on the canopy's crown
  if (grow > 0.8) {
    ctx.save();
    ctx.globalAlpha *= clamp01((grow - 0.8) / 0.2);
    const gl = ctx.createRadialGradient(x - s * 0.1, y - s * 0.6, 0.5, x - s * 0.1, y - s * 0.6, Math.max(4, s * 0.09));
    gl.addColorStop(0, 'rgba(255, 252, 240, 0.95)');
    gl.addColorStop(1, 'rgba(255, 252, 240, 0)');
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.ellipse(x - s * 0.1, y - s * 0.6, Math.max(4, s * 0.09), Math.max(3, s * 0.065), -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ── Scene entry helpers (consistent motion grammar) ──────────────────────────
export function slideUp(t: number, dur = 620, dist = 46): { dy: number; a: number } {
  const ANT = 250;
  const e = springTo(0, 1, Math.min(Math.max(t - ANT, 0), dur), 200, 18);
  const coil = t < ANT ? Math.sin((t / ANT) * Math.PI) * 8 : 0;
  const p = clamp01(t / (dur + ANT));
  return { dy: (1 - e) * dist + coil, a: Math.min(1, p * 2.4) };
}

export function entranceOffset(
  p: number,
  seed: number,
  basePx = 46
): { dx: number; dy: number } {
  const kinds = ['coil', 'slide', 'drop', 'wind', 'diag'];
  const k = kinds[Math.floor(Math.abs(seed) * kinds.length) % kinds.length];
  const back = 1 - easeOutBack(p);
  if (k === 'slide') return { dx: -(1 - easeOutCubic(p)) * basePx * 1.6, dy: back * basePx * 0.35 };
  if (k === 'drop') return { dx: 0, dy: -(1 - easeOutCubic(p)) * basePx * 1.25 };
  if (k === 'wind') {
    const w = p < 0.24 ? (0.24 - p) * -basePx * 1.8 : 0;
    return { dx: w, dy: (1 - easeOutCubic(p)) * basePx * 0.8 };
  }
  if (k === 'diag') return { dx: (1 - easeOutCubic(p)) * basePx * 1.1, dy: back * basePx };
  return { dx: 0, dy: back * basePx };
}

export function popIn(t: number, dur = 560): { s: number; a: number } {
  const p = clamp01(t / dur);
  return { s: 0.86 + 0.14 * springTo(0, 1, Math.min(Math.max(p, 0) * dur, dur), 170, 21), a: Math.min(1, p * 2) };
}

/** v2 soft bloom — a 10% warm cream wash decaying over 180ms. */
export function softBloom(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  age: number,
  dur = 180
): void {
  if (age < 0 || age > dur) return;
  const p = age / dur;
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.10;
  ctx.fillStyle = '#F7EDD4';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** v2 scale punch for hard cuts — multiply into the camera scale right after
 *  a cut. */
export function scalePunch(age: number, dur = 200, amp = 0.035): number {
  if (age < 0 || age > dur) return 1;
  const p = age / dur;
  return 1 + amp * Math.sin(p * Math.PI) * (1 - p);
}

// ── THE CANOPY SWEEP — the brand-owned chapter transition ────────────────────
// A giant umbrella emblem sweeps left→right across the frame for the first
// 420ms of every chapter card: the canopy OPENS as it travels (the brand's
// own motion grammar). One clipped emblem per frame, fully deterministic.
export function kWipe(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tMs: number,
  dur = 420
): void {
  if (tMs < 0 || tMs > dur) return;
  const p = tMs / dur;
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const a = Math.sin(p * Math.PI) * 0.6;
  const cx = -W * 0.35 + e * W * 1.7;
  const s = H * 0.30;
  ctx.save();
  ctx.globalAlpha = a;
  // the trailing sweep line — the emblem's travel wake
  ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - s * 1.4, H * 0.5 - s * 1.15);
  ctx.quadraticCurveTo(cx - s * 0.5, H * 0.5 - s * 1.7, cx + s * 0.4, H * 0.5 - s * 1.15);
  ctx.stroke();
  // the emblem itself, canopy opening with the sweep
  drawK3D(ctx, cx, H * 0.5, s, 0.25 + 0.75 * e, tMs, false);
  // the leading edge — a solid brass bar at the sweep's front
  ctx.globalAlpha = Math.min(0.85, a * 1.5);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx + s * 1.25, H * 0.5 - s * 1.05);
  ctx.lineTo(cx + s * 1.25, H * 0.5 + s * 1.05);
  ctx.stroke();
  ctx.restore();
}

/** Deterministic floating brass coins (money-motion accents). */
export function floatCoins(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  n = 5,
  spread = 90
): void {
  const cam = camState.scale;
  for (let i = 0; i < n; i++) {
    const ph = (t / 1600 + hash01(i * 3.3)) % 1;
    const a = Math.sin(ph * Math.PI) * 0.7;
    const x = cx + hashRange(i * 9.1, -spread, spread) * cam;
    const y = cy - ph * 130 * cam;
    const r = (10 + hash01(i * 4.7) * 8) * cam;
    const spin = Math.cos(t / 260 + i);
    const sx = Math.abs(spin) < 0.18 ? (spin < 0 ? -0.18 : 0.18) : spin;
    if (a > 0.18) {
      for (const [gsx, ga] of [[sx * 1.55, 0.20], [sx * 1.95, 0.10]] as Array<[number, number]>) {
        ctx.save();
        ctx.globalAlpha = a * ga;
        ctx.translate(x, y);
        ctx.scale(gsx, 1);
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = Math.max(1.2, r * 0.10);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.scale(sx, 1);
    const face = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.15);
    face.addColorStop(0, '#D8B45A');
    face.addColorStop(0.55, PALETTE.gold);
    face.addColorStop(1, '#7A5E1D');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 244, 204, 0.85)';
    ctx.lineWidth = Math.max(1.4, r * 0.14);
    ctx.beginPath();
    ctx.arc(0, 0, r - ctx.lineWidth * 0.55, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.goldDeep;
    ctx.lineWidth = Math.max(1.2, r * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, r - ctx.lineWidth * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    if (r > 11) {
      ctx.strokeStyle = 'rgba(122, 94, 29, 0.55)';
      ctx.lineWidth = Math.max(1, r * 0.09);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 252, 235, 0.9)';
    ctx.lineWidth = Math.max(1, r * 0.13);
    ctx.beginPath();
    ctx.arc(-r * 0.18, -r * 0.16, r * 0.72, Math.PI * 1.08, Math.PI * 1.55);
    ctx.stroke();
    ctx.restore();
  }
}

// ── THE IMPACT GRAMMAR ───────────────────────────────────────────────────────
export function microShake(t: number, t0: number, amp?: number): { dx: number; dy: number } {
  const age = t - t0;
  if (age < 0 || age > 120) return { dx: 0, dy: 0 };
  const decay = Math.sin((age / 120) * Math.PI);
  const f = Math.floor(t / 33.33);
  const a = amp ?? AMP.microShakePx;
  return {
    dx: (hash01(f * 13.7 + 0.5) - 0.5) * a * 2 * decay,
    dy: (hash01(f * 29.3 + 5.5) - 0.5) * a * 2 * decay,
  };
}

export function strikeScale(
  t: number,
  landAt = 260
): { recoil: number; impact: number; settle: number; scale: number } {
  const wind = clamp01((t - (landAt - 180)) / 120);
  const land = clamp01((t - landAt) / 40);
  const recoil = Math.sin(wind * Math.PI) * -0.06;
  const impact = Math.sin(land * Math.PI) * 0.15;
  const settle = easeOutBack(clamp01((t - landAt) / 620)) * 0.14;
  return { recoil, impact, settle, scale: 0.92 + recoil + impact + settle };
}

export type AccentKind = 'ring' | 'chip' | 'walk';
export function sentenceAccent(
  ctx: CanvasRenderingContext2D,
  sinceOnsetMs: number,
  rect: { x: number; y: number; w: number; h: number },
  kind: AccentKind
): void {
  if (sinceOnsetMs < 0) return;
  if (kind === 'ring') {
    if (sinceOnsetMs > 380) return;
    impactRing(ctx, rect.x + rect.w / 2, rect.y + rect.h / 2, sinceOnsetMs, 0, Math.max(70, Math.min(150, rect.w * 0.3)), 1.35);
    return;
  }
  if (kind === 'chip') {
    if (sinceOnsetMs > 460) return;
    const p = clamp01(sinceOnsetMs / 240);
    if (p >= 1) return;
    const k = 1 + 0.06 * Math.sin(p * Math.PI);
    ctx.save();
    ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
    ctx.scale(k, k);
    ctx.translate(-(rect.x + rect.w / 2), -(rect.y + rect.h / 2));
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.9 * (1 - p);
    const e = easeOutCubic(p);
    ctx.beginPath();
    ctx.moveTo(rect.x, rect.y - 6);
    ctx.lineTo(rect.x + rect.w * e, rect.y - 6);
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (sinceOnsetMs > 640) return;
  const p = clamp01(sinceOnsetMs / 320);
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.globalAlpha = 0.95 * (1 - p * 0.25);
  ctx.strokeStyle = PALETTE.goldDisplay;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rect.x, rect.y - 7);
  ctx.lineTo(rect.x + rect.w * easeOutCubic(p), rect.y - 7);
  ctx.stroke();
  ctx.restore();
}

export function impactRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  t0: number,
  r = 150,
  scale = 1,
  col: string = PALETTE.gold
): void {
  const age = t - t0;
  if (age < 0 || age > 380) return;
  const p = age / 380;
  let rMax = r * scale;
  try {
    const { guardRects } = require('./collision') as { guardRects: () => Array<{ x: number; y: number; w: number; h: number; cls?: string }> };
    for (const gr of guardRects()) {
      if (gr.cls && gr.cls !== 'content') continue;
      const dx = Math.max(gr.x - cx, 0, cx - (gr.x + gr.w));
      const dy = Math.max(gr.y - cy, 0, cy - (gr.y + gr.h));
      const dist = Math.hypot(dx, dy);
      if (dist < rMax) rMax = Math.max(40, dist - 26);
    }
  } catch { /* guard not yet wired */ }
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.8;
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(2.5, 22 * (1 - p)) * (scale > 1 ? 1.4 : 1);
  ctx.beginPath();
  ctx.arc(cx, cy, Math.min(r * scale * (0.22 + 0.78 * easeOutCubic(p)), rMax), 0, Math.PI * 2);
  ctx.stroke();
  if (scale > 1 && age > 130) {
    const p2 = (age - 130) / 380;
    ctx.globalAlpha = (1 - p2) * 0.45;
    ctx.lineWidth = Math.max(2, 14 * (1 - p2));
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(r * scale * (0.22 + 0.78 * easeOutCubic(p2)) * 1.25, rMax), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Atmospheric perspective — two soft overlay fills order the planes. */
export function hazeBands(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  opts: { rearY?: number; midY?: number; tone?: string } = {}
): void {
  const { rearY = H * 0.3, midY = H * 0.52, tone = PALETTE.bgSoft } = opts;
  ctx.save();
  let g = ctx.createLinearGradient(0, rearY - H * 0.17, 0, rearY + H * 0.05);
  g.addColorStop(0, rgba(tone, 0));
  g.addColorStop(0.72, rgba(tone, 0.12));
  g.addColorStop(1, rgba(tone, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, rearY - H * 0.17, W, H * 0.22);
  g = ctx.createLinearGradient(0, midY - H * 0.075, 0, midY + H * 0.075);
  g.addColorStop(0, rgba(tone, 0));
  g.addColorStop(0.5, rgba(tone, 0.20));
  g.addColorStop(1, rgba(tone, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, midY - H * 0.075, W, H * 0.15);
  ctx.restore();
}

void hexLerp;
void K3D;
