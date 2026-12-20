import { settleSquash } from './easing';
/**
 * Design system — "THE PRIVATE ARCHIVE" (Beyond-the-Umbrella).
 *
 * A warm parchment editorial world: aged paper, ink typography, oxblood
 * redaction marks, burnished brass. The register of a private risk archive
 * — case files, policy clauses, ledgers, wax seals — NOT a screen. The
 * value structure is INVERTED from the previous film: a light parchment
 * field with committed dark ink, never black, never navy.
 *
 *   parchment field · warm ink · oxblood = exposure/gap ·
 *   brass = the premium accent · slate-teal = structure/control ·
 *   cream-paper document plates with ink hairlines (letterpress, not glass)
 */

import { registerRect, registerFixed, declareHostContact, collisionGuard, CAPTION_CLEARANCE } from './collision';
import { drawStageWorld } from './stage';

export interface Palette {
  bgTop: string;
  bgBottom: string;
  bgSoft: string;
  ink: string;
  inkSoft: string;
  inkFaint: string;
  card: string;
  cardBorder: string;
  shadow: string;
  grid: string;
  track: string;
  sage: string;
  goldNumeral: string;
  gold: string;
  goldDeep: string;
  goldDisplay: string;
  goldInk: string;
  goldWash: string;
  up: string;
  upSoft: string;
  down: string;
  downSoft: string;
  upVivid: string;
  downVivid: string;
  inkDeep: string;
  muted: string;
  chipBg: string;
  white: string;
}

export const PALETTE: Palette = {
  // THE ARCHIVE FIELD — warm parchment, layered (never flat, never white,
  // never black): an aged-paper wall into a deeper paper floor.
  bgTop: '#F4EEE1',
  bgBottom: '#E7DFCB',
  bgSoft: '#EFE8D6',
  // Warm ink — the committed dark mass of every frame.
  ink: '#26201A',
  inkSoft: '#57503F',
  inkFaint: '#8B8064',
  // The document plate: cream paper with an ink hairline (letterpress).
  card: '#FBF7EC',
  cardBorder: '#A6956C',
  shadow: '#54432C', // warm sepia — every shadow in the film
  grid: '#C9BFA6',
  track: '#DDD3BC',
  sage: '#9C927C',
  // BRASS — the premium accent family (display numerals, rules, seals).
  goldNumeral: '#A8862F',
  gold: '#A8862F',
  goldDeep: '#8A6C22',
  goldDisplay: '#C39B33',
  goldInk: '#7A5E1D',
  goldWash: '#F0E4C6',
  // Slate-teal — the "structured / controlled" register.
  up: '#2F5D5A',
  upSoft: '#DEE7E0',
  // OXBLOOD — the "exposure / gap / loss" register (the redline).
  down: '#8A3038',
  downSoft: '#F0DFDA',
  upVivid: '#3E7B76',
  downVivid: '#A93E48',
  inkDeep: '#171310',
  muted: '#6E6552',
  chipBg: '#F3EAD6',
  white: '#FDFAF2',
};

export const TYPE_FLOOR = 44;
export const LABEL_FLOOR = 42;
export const READ_FLOOR = 26;

export function typeFloorWarn(site: string, size: number): void {
  if (process.env.NODE_ENV !== 'production' && typeof console !== 'undefined') {
    console.warn(`[theme] TYPE_FLOOR clamp at ${site}: text wanted <${size}px>`);
  }
}

// ── Typography ───────────────────────────────────────────────────────────────
export const FONT_DISPLAY =
  '"Fraunces", Georgia, "Times New Roman", "Songti SC", serif';
export const FONT_UI =
  '"Inter", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const FONT_UI_SEMI =
  '"Inter", "Segoe UI Variable Display", "Segoe UI Semibold", "Segoe UI", Roboto, sans-serif';

export const TONE = (tone?: string): { main: string; soft: string; vivid?: string } => {
  switch (tone) {
    case 'up':
      return { main: PALETTE.up, soft: PALETTE.upSoft, vivid: PALETTE.upVivid };
    case 'down':
      return { main: PALETTE.down, soft: PALETTE.downSoft, vivid: PALETTE.downVivid };
    case 'gold':
      return { main: PALETTE.goldDisplay, soft: PALETTE.goldWash, vivid: PALETTE.goldDisplay };
    case 'muted':
      return { main: PALETTE.sage, soft: rgba(PALETTE.sage, 0.16) };
    default:
      return { main: PALETTE.ink, soft: PALETTE.bgSoft };
  }
};

// ── Layout metrics ───────────────────────────────────────────────────────────
export const M = {
  marginX: 110,
  marginTop: 96,
  titleY: 150,
  sourceY: 1012,
  captionY: 952,
  chapterLabelY: 74,
};

export const CAPTION_ZONE_TOP = 800;
export { CAPTION_CLEARANCE } from './collision';

/** rgba() helper: pass a #rrggbb color and alpha. */
export function rgba(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function hexLerp(a: string, b: string, t: number): string {
  const pa = a.replace('#', '');
  const pb = b.replace('#', '');
  const ch = (i: number) =>
    Math.round(
      lerpH(parseInt(pa.slice(i, i + 2), 16), parseInt(pb.slice(i, i + 2), 16), t)
    );
  return `#${ch(0).toString(16).padStart(2, '0')}${ch(2).toString(16).padStart(2, '0')}${ch(4)
    .toString(16)
    .padStart(2, '0')}`;
}
const lerpH = (a: number, b: number, t: number): number => a + (b - a) * t;

// ── Canvas drawing helpers ───────────────────────────────────────────────────
export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  if (w < 10 || h < 10) {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.closePath();
    return;
  }
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** The document plate — cream paper, warm layered shadow, ink hairline.
 *  The archive's ONE material: every card reads as a paper document
 *  resting on the parchment field, lit from the upper right. */
export function card(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { r?: number; alpha?: number; border?: boolean; glow?: string; tint?: string; settle?: { t: number; landT: number } } = {}
): void {
  const { r = 10, alpha = 1, border = true, glow, tint } = opts;
  registerRect(`card@${Math.round(x)},${Math.round(y)}`, x, y, w, h);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (opts.settle) {
    const sq = settleSquash(opts.settle.t - opts.settle.landT);
    if (sq.sy !== 1) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(sq.sx, sq.sy);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
  }
  const sh = tint ?? PALETTE.shadow;
  const a1 = tint ? 0.26 : 0.22;
  const a2 = tint ? 0.17 : 0.14;
  ctx.fillStyle = rgba(sh, a1);
  roundRect(ctx, x - 5, y + 11, w, h, r);
  ctx.fill();
  ctx.fillStyle = rgba(sh, a2);
  roundRect(ctx, x - 4, y + 6, w, h, r);
  ctx.fill();
  if (glow) {
    ctx.fillStyle = glow;
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, r + 3);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.card;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  // the paper top-light — a warm brass whisper along the top edge
  {
    const tg = ctx.createLinearGradient(0, y, 0, y + Math.min(h, 42));
    tg.addColorStop(0, rgba(PALETTE.gold, 0.12));
    tg.addColorStop(1, rgba(PALETTE.gold, 0));
    ctx.fillStyle = tg;
    roundRect(ctx, x, y, w, Math.min(h, 42), r);
    ctx.fill();
  }
  if (border) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.cardBorder;
    roundRect(ctx, x, y, w, h, r);
    ctx.stroke();
  }
  ctx.restore();
}

export function setFont(
  ctx: CanvasRenderingContext2D,
  size: number,
  weight: 300 | 400 | 600 | 700 = 400,
  family = FONT_UI
): void {
  const s = Math.max(size, 22);
  if (s !== size) typeFloorWarn('setFont', size);
  ctx.font = `${weight} ${s}px ${family}`;
}

export function setFontTracked(
  ctx: CanvasRenderingContext2D,
  size: number,
  weight: 300 | 400 | 600 | 700 = 600,
  trackEm = 0.06,
  family = FONT_UI
): void {
  setFont(ctx, size, weight, family);
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${(size * trackEm).toFixed(2)}px`;
  } catch { /* engine without letterSpacing support: weight-only */ }
}

export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  size: number,
  weight: 300 | 400 | 600 | 700 = 400,
  family = FONT_UI,
  fill = PALETTE.ink
): number {
  let s = size;
  setFont(ctx, s, weight, family);
  while (ctx.measureText(text).width > maxW && s > TYPE_FLOOR) {
    s -= 2;
    setFont(ctx, s, weight, family);
  }
  if (ctx.measureText(text).width > maxW && s <= TYPE_FLOOR) {
    typeFloorWarn(`fitText("${text.slice(0, 24)}…")`, s);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  registerRect(`fitText:${text.slice(0, 18)}`, x, y - s, ctx.measureText(text).width, s * 1.2);
  return s;
}

/** Draws a small pill chip; returns total width. The archive chip: cream
 *  paper, brass hairline, ink text. */
export function chip(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size?: number;
    padX?: number;
    padY?: number;
    bg?: string;
    fg?: string;
    border?: string;
    weight?: 300 | 400 | 600 | 700;
    alpha?: number;
    iconDot?: string;
    settle?: { t: number; landT: number };
  } = {}
): number {
  const {
    size = 36,
    padX = 22,
    padY = 13,
    bg = PALETTE.chipBg,
    fg = PALETTE.ink,
    border = rgba(PALETTE.gold, 0.5),
    weight = 600,
    alpha = 1,
    iconDot,
  } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, size, weight);
  const tw = ctx.measureText(text).width;
  const dotW = iconDot ? size * 0.9 + 10 : 0;
  const w = tw + padX * 2 + dotW;
  const h = size + padY * 2;
  registerRect(`chip:${text.slice(0, 14)}`, x, y, w, h);
  if (opts.settle) {
    const sq = settleSquash(opts.settle.t - opts.settle.landT);
    if (sq.sy !== 1) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(sq.sx, sq.sy);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
  }
  ctx.fillStyle = rgba(PALETTE.shadow, 0.08);
  roundRect(ctx, x - 4, y + 6, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = border;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  if (iconDot) {
    ctx.fillStyle = iconDot;
    ctx.beginPath();
    ctx.arc(x + padX + size * 0.45, y + h / 2, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fg;
  ctx.fillText(text, x + padX + dotW, y + h / 2 + size * 0.36);
  ctx.restore();
  return w;
}

export function chipWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  opts: { size?: number; padX?: number; iconDot?: boolean } = {}
): number {
  const { size = 28, padX = 22, iconDot } = opts;
  setFont(ctx, size, 600);
  return ctx.measureText(text).width + padX * 2 + (iconDot ? size * 0.9 + 10 : 0);
}

// ── The value-plane system ───────────────────────────────────────────────────
export type ValuePlane = 'card' | 'room' | 'desk';

export function valuePlaneFor(chapterIdx: number): ValuePlane {
  const rot: ValuePlane[] = ['card', 'room', 'desk'];
  return rot[((chapterIdx % 3) + 3) % 3];
}

export function roomFill(tone: string): string {
  const tn = TONE(tone);
  return tone === 'gold'
    ? mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.30)
    : mixHex(tn.soft, tn.main, 0.26);
}

/** The ROOM plane slab — a tone field at the room register: architecturally
 *  sharp (4px corner), flat, with the brass rule at the caller's accent slot. */
export function toneRoom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone: string,
  opts: { ruleX?: number; ruleY?: number; ruleW?: number; ruleH?: number; grow?: number; alpha?: number;
          heroMaterial?: boolean } = {}
): void {
  const { ruleX = x + 34, ruleY = y + 26, ruleW = 64, ruleH = 8, grow = 1, alpha = 1,
          heroMaterial = false } = opts;
  registerRect(`toneRoom@${Math.round(x)},${Math.round(y)}`, x, y, w, h);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (heroMaterial) {
    ctx.fillStyle = rgba(PALETTE.shadow, 0.28);
    roundRect(ctx, x - 5, y + 11, w, h, 8);
    ctx.fill();
  }
  ctx.fillStyle = roomFill(tone);
  roundRect(ctx, x, y, w, h, heroMaterial ? 8 : 4);
  ctx.fill();
  if (heroMaterial) {
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 2.5;
    roundRect(ctx, x, y, w, h, 8);
    ctx.stroke();
  }
  ctx.fillStyle = tone === 'gold' ? PALETTE.goldDisplay : PALETTE.gold;
  if (grow > 0) roundRect(ctx, ruleX, ruleY, Math.max(2, ruleW * grow), ruleH, ruleH / 2);
  ctx.fill();
  ctx.restore();
}

/** The DESK plane rule — one warm-ink hairline the value sits on, ledger-style. */
export function deskRule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  grow = 1,
  alpha = 1
): void {
  if (grow <= 0) return;
  registerRect(`deskRule@${Math.round(x)},${Math.round(y)}`, x, y, Math.max(2, w * grow), 4);
  declareHostContact(`deskRule@${Math.round(x)},${Math.round(y)}`);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = roomLookNow() === 'lab' ? rgba(PALETTE.ink, 0.62) : rgba(PALETTE.ink, 0.6);
  ctx.lineWidth = LINE_WEIGHTS.rule;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w * grow, y);
  ctx.stroke();
  ctx.restore();
}

export function glowBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.6, rgba(color, alpha * 0.35));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sa: number, sb: number) => Math.round(sa + (sb - sa) * t);
  const r = ch((pa >> 16) & 255, (pb >> 16) & 255);
  const g = ch((pa >> 8) & 255, (pb >> 8) & 255);
  const bl = ch(pa & 255, pb & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

// ── Two committed looks: the STUDY (parchment, editorial) and the PLATE ──────
// (data beats — one register deeper parchment, so data ink separates).
export type RoomLook = 'studio' | 'lab';
let roomLook: RoomLook = 'studio';
export function setRoomLook(look: RoomLook): void { roomLook = look; }
export function roomLookNow(): RoomLook { return roomLook; }
export const LAB_PLATE = '#EAE1CB';
export const LAB_PLATE_STRENGTH = 0.5;
export function roomInk(): { ink: string; inkSoft: string; inkFaint: string } {
  if (roomLook !== 'lab') {
    return { ink: PALETTE.ink, inkSoft: PALETTE.inkSoft, inkFaint: PALETTE.inkFaint };
  }
  return { ink: '#1E1813', inkSoft: 'rgba(30,24,19,0.78)', inkFaint: 'rgba(30,24,19,0.52)' };
}

export const LINE_WEIGHTS = {
  hairline: 1.5,
  rule: 3,
  chart: 8,
  headContour: 4.5
} as const;

export function scenePlate(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tone: 'up' | 'down' | 'gold' | 'neutral' = 'neutral',
  strength = 0.9,
  family: string | null = null,
  opts: { furniture?: boolean } = {}
): void {
  // the room wash — the tone field one register off the parchment base
  const softBase =
    tone === 'up' ? PALETTE.upSoft
    : tone === 'down' ? PALETTE.downSoft
    : tone === 'gold' ? PALETTE.goldWash
    : '#EDE5D0';
  let soft = mixHex(
    softBase,
    tone === 'down' ? PALETTE.down
    : tone === 'gold' ? PALETTE.gold
    : PALETTE.up,
    0.10
  );
  // the chapter hue law — one wall hue per chapter
  {
    const tint: Record<number, [string, number]> = {
      0: [PALETTE.gold, 0.16],
      1: [PALETTE.up, 0.12],
      2: [PALETTE.down, 0.12],
      3: ['#5B5342', 0.12],
      4: [PALETTE.up, 0.12],
      5: [PALETTE.gold, 0.14],
      6: [PALETTE.down, 0.14],
      7: ['#5B5342', 0.12],
    };
    const t2 = washChapter >= 0 ? tint[washChapter] : undefined;
    if (t2 && t2[1] > 0) soft = mixHex(soft, t2[0], t2[1]);
  }
  ctx.save();
  ctx.fillStyle = rgba(soft, strength * 0.34);
  ctx.fillRect(0, 0, W, H);
  // the PLATE look — data beats one register deeper so ink separates
  if (roomLook === 'lab') {
    ctx.fillStyle = rgba(LAB_PLATE, LAB_PLATE_STRENGTH);
    ctx.fillRect(0, 0, W, H);
  }
  // THE FLOOR BAND — the desk surface the archive sits on
  {
    const bandTop = H * 0.66;
    const fg = ctx.createLinearGradient(0, bandTop, 0, H);
    fg.addColorStop(0, rgba(PALETTE.shadow, 0.10));
    fg.addColorStop(0.45, rgba(PALETTE.shadow, 0.075));
    fg.addColorStop(1, rgba(PALETTE.shadow, 0.13));
    ctx.fillStyle = fg;
    ctx.fillRect(0, bandTop, W, H - bandTop);
    const hz = ctx.createLinearGradient(0, bandTop - 3, 0, bandTop + 24);
    hz.addColorStop(0, rgba(PALETTE.gold, 0.14));
    hz.addColorStop(1, rgba(PALETTE.gold, 0));
    ctx.fillStyle = hz;
    ctx.fillRect(0, bandTop - 3, W, 27);
  }
  // ── ARCHIVE FURNITURE ──────────────────────────────────────────────────────
  if (H > W) {
    // portrait: architecture-free
  } else if (opts.furniture !== false && family !== null) {
    {
      ctx.lineCap = 'round';
      if (tone === 'up' || tone === 'down') {
        // THE DOCUMENT CORNER — a paper page edge with clause rules, top-right
        const wx = W * 0.79, wy = H * 0.10, ww = W * 0.082, wh = H * 0.185;
        ctx.save();
        const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        wg.addColorStop(0, rgba(PALETTE.gold, 0.22));
        wg.addColorStop(1, rgba(PALETTE.gold, 0.06));
        ctx.fillStyle = wg;
        roundRect(ctx, wx, wy, ww, wh, 6);
        ctx.fill();
        ctx.fillStyle = rgba(PALETTE.shadow, 0.18);
        roundRect(ctx, wx + 7, wy + 9, ww, wh, 6);
        ctx.fill();
        ctx.fillStyle = rgba(PALETTE.card, 0.92);
        roundRect(ctx, wx, wy, ww, wh, 6);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.ink, 0.4);
        ctx.lineWidth = 2.4;
        roundRect(ctx, wx, wy, ww, wh, 6);
        ctx.stroke();
        ctx.strokeStyle = rgba(PALETTE.ink, 0.24);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(wx, wy + wh * 0.30);
        ctx.lineTo(wx + ww, wy + wh * 0.30);
        ctx.stroke();
        for (let r = 0; r < 3; r++) {
          ctx.beginPath();
          ctx.moveTo(wx + ww * 0.16, wy + wh * (0.44 + r * 0.15));
          ctx.lineTo(wx + ww * (0.84 - r * 0.12), wy + wh * (0.44 + r * 0.15));
          ctx.stroke();
        }
        ctx.restore();
        // THE DESK EDGE — ink hairline + leg, bottom-right
        const dy2 = H * 0.905;
        ctx.save();
        ctx.fillStyle = rgba(PALETTE.ink, 0.20);
        roundRect(ctx, W * 0.60, dy2 - 10, W * 0.37, 12, 5);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.ink, 0.5);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(W * 0.60, dy2);
        ctx.lineTo(W * 0.97, dy2);
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(W * 0.855, dy2);
        ctx.lineTo(W * 0.855, dy2 + H * 0.045);
        ctx.stroke();
        ctx.restore();
      } else if (tone === 'gold') {
        // THE LAMP GLOW — the reading lamp's warm pool
        glowBlob(ctx, W * 0.105, H * 0.11, W * 0.09, PALETTE.gold, 0.38);
        // THE FLOOR MATERIAL — sparse plank ticks over the floor band
        ctx.save();
        ctx.strokeStyle = rgba(PALETTE.ink, 0.13);
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 14; i++) {
          const px2 = ((i * 173) % W);
          const py2 = H * 0.70 + ((i * 97) % Math.round(H * 0.24));
          ctx.beginPath();
          ctx.moveTo(px2 - 26, py2);
          ctx.lineTo(px2 + 26, py2);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        glowBlob(ctx, W * 0.885, H * 0.155, W * 0.11, PALETTE.gold, 0.20);
      }
      // THE SEAL RAIL — the archive's signature wall piece (left column)
      if (family === 'archive' || family === 'court' || family === 'registry'
          || family === 'gallery' || family === 'frontier') {
        const sx = 66, sy = H * 0.315;
        ctx.save();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(sx + 56, sy + 56, 42, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.3);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sx + 56, sy + 56, 34, 0, Math.PI * 2); ctx.stroke();
        // the tiny umbrella mark inside the seal
        ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(sx + 56, sy + 52, 20, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
        for (const f of [-0.6, 0, 0.6]) {
          ctx.beginPath();
          ctx.moveTo(sx + 56, sy + 52);
          ctx.lineTo(sx + 56 + Math.sin(f) * 20, sy + 52 - Math.cos(f) * 20 + 8);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(sx + 56, sy + 52);
        ctx.lineTo(sx + 56, sy + 76);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx + 61, sy + 76, 5, -Math.PI * 0.1, Math.PI * 0.9);
        ctx.stroke();
        // the ruled ledger lines under the seal
        ctx.strokeStyle = rgba(PALETTE.ink, 0.24);
        ctx.lineWidth = 2.4;
        for (let r = 0; r < 3; r++) {
          ctx.beginPath();
          ctx.moveTo(sx + 8, sy + 128 + r * 18);
          ctx.lineTo(sx + 104, sy + 128 + r * 18);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }
  setRoomFamily(family ?? null);
  ctx.restore();
}

/** The FIXED room rail — screen-space, outside the camera. Per-family brass
 *  ornaments on the top rail, permanent relative to the watermark. */
export function drawRoomRail(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  family: string,
  channelName?: string
): void {
  ctx.save();
  ctx.lineCap = 'round';
  let startX = W * 0.17;
  if (channelName) {
    ctx.font = '600 ' + TYPE_FLOOR + 'px Inter, sans-serif';
    startX = Math.min(W * 0.62, Math.max(startX, 82 + ctx.measureText(channelName.toUpperCase()).width + 30));
  }
  const span0 = W * 0.94 - W * 0.17;
  const span1 = W - 56 - startX;
  ctx.translate(startX - W * 0.17, 0);
  ctx.scale(span1 / span0, 1);
  const fy = 34;
  const rail = (x0: number, x1: number, y: number): void => {
    ctx.strokeStyle = rgba(PALETTE.ink, 0.30);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
  };
  if (family === 'archive') {
    rail(W * 0.17, W * 0.94, fy + 16);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = rgba(PALETTE.ink, 0.30);
    for (let i = 0; i < 22; i++) {
      const tx = W * 0.17 + i * (W * 0.77 / 21);
      const th = i % 5 === 0 ? 14 : 7;
      ctx.beginPath();
      ctx.moveTo(tx, fy + 16);
      ctx.lineTo(tx, fy + 16 - th);
      ctx.stroke();
    }
    const cx = W * 0.26;
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, fy - 2, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = rgba(PALETTE.gold, 0.6);
    ctx.beginPath();
    ctx.arc(cx, fy - 2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (family === 'ledger') {
    rail(W * 0.17, W * 0.94, fy + 10);
    rail(W * 0.17, W * 0.94, fy + 16);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 9; i++) {
      const tx = W * 0.22 + i * (W * 0.058);
      ctx.beginPath();
      ctx.moveTo(tx, fy + 10);
      ctx.lineTo(tx, fy + (i % 3 === 0 ? -2 : 4));
      ctx.stroke();
    }
  } else if (family === 'engine') {
    ctx.strokeStyle = rgba(PALETTE.ink, 0.30);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.17, fy + 20);
    ctx.lineTo(W * 0.86, fy + 4);
    ctx.stroke();
    ctx.fillStyle = rgba(PALETTE.down, 0.55);
    ctx.beginPath();
    ctx.moveTo(W * 0.87, fy + 2);
    ctx.lineTo(W * 0.90, fy + 12);
    ctx.lineTo(W * 0.855, fy + 14);
    ctx.closePath();
    ctx.fill();
  } else if (family === 'court') {
    const bx = W * 0.24;
    ctx.strokeStyle = rgba(PALETTE.ink, 0.32);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(bx - 60, fy + 6);
    ctx.lineTo(bx + 60, fy + 6);
    ctx.moveTo(bx, fy + 6);
    ctx.lineTo(bx, fy + 22);
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bx + s * 60, fy + 6);
      ctx.lineTo(bx + s * 60, fy + 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx + s * 60, fy + 18, 12, 0, Math.PI);
      ctx.stroke();
    }
    rail(W * 0.38, W * 0.94, fy + 22);
  } else if (family === 'registry') {
    rail(W * 0.17, W * 0.94, fy + 14);
    ctx.fillStyle = rgba(PALETTE.gold, 0.5);
    roundRect(ctx, W * 0.20, fy + 4, 120, 12, 4);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.30);
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 12; i++) {
      const tx = W * 0.40 + i * (W * 0.042);
      ctx.beginPath();
      ctx.moveTo(tx, fy + 14);
      ctx.lineTo(tx, fy + (i % 4 === 0 ? -2 : 4));
      ctx.stroke();
    }
  } else if (family === 'gallery') {
    ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
    ctx.lineWidth = 2.6;
    for (const [cx2, dir] of [[W * 0.22, 1], [W * 0.78, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx2 - dir * 26, fy - 2);
      ctx.lineTo(cx2, fy - 2);
      ctx.lineTo(cx2, fy + 16);
      ctx.stroke();
    }
    rail(W * 0.30, W * 0.70, fy + 16);
  } else if (family === 'frontier') {
    ctx.strokeStyle = rgba(PALETTE.ink, 0.30);
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.moveTo(W * 0.30, fy + 12);
    ctx.lineTo(W * 0.94, fy + 12);
    ctx.stroke();
    ctx.setLineDash([]);
    const cx = W * 0.235;
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, fy + 10, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, fy + 10);
    ctx.lineTo(cx + 8, fy + 2);
    ctx.stroke();
  } else if (family === 'atelier') {
    rail(W * 0.17, W * 0.94, fy + 8);
    rail(W * 0.17, W * 0.94, fy + 22);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(W * 0.185, fy + 15);
    ctx.quadraticCurveTo(W * 0.205, fy + 2, W * 0.225, fy + 15);
    ctx.stroke();
  }
  registerFixed('roomrail', Math.round(startX), 12, Math.max(120, Math.round(W * 0.94) - Math.round(startX)), 46);
  ctx.restore();
}

let roomFamily: string | null = null;
export function setRoomFamily(f: string | null): void { roomFamily = f; }
export function getRoomFamily(): string | null { return roomFamily; }

let washChapter = -1;
export function setWashChapter(i: number): void { washChapter = i; }

/** The chapter index → its room family. Eight chapters, eight rooms. */
export function chapterFamily(chapterIdx: number): string | null {
  return ([
    'archive',   // ch1 — the cold open: two definitions of loss
    'ledger',    // ch2 — the gap, measured
    'engine',    // ch3 — why the number keeps moving
    'court',     // ch4 — follow form
    'registry',  // ch5 — the named insured
    'gallery',   // ch6 — valuation drift
    'frontier',  // ch7 — the market that stopped writing
    'atelier',   // ch8 — the case against / the tie-out
  ] as (string | null)[])[chapterIdx] ?? null;
}

/** Paints the standard scene background: the ARCHIVE FIELD. Four committed
 *  planes: the parchment wall, the daylight key (upper left), the warm
 *  tone blooms, and the faint LEDGER RULES — the drift the eye reads as paper. */
export function paintBg(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t = 0,
  chapterTone: 'up' | 'down' | 'gold' | 'neutral' = 'neutral'
): void {
  ctx.fillStyle = PALETTE.bgTop;
  ctx.fillRect(-96, -96, W + 192, H + 192);
  {
    const wall = ctx.createLinearGradient(0, -96, 0, H + 96);
    wall.addColorStop(0, mixHex(PALETTE.bgTop, '#EFE7D4', 0.4));
    wall.addColorStop(0.55, PALETTE.bgTop);
    wall.addColorStop(1, PALETTE.bgBottom);
    ctx.fillStyle = wall;
    ctx.fillRect(-96, -96, W + 192, H + 192);
  }
  const pulse = 0.5 + 0.5 * Math.sin(t / 6000);
  let wash =
    chapterTone === 'up' ? PALETTE.up
    : chapterTone === 'down' ? PALETTE.down
    : chapterTone === 'gold' ? PALETTE.gold
    : PALETTE.up;
  {
    const tint: Record<number, [string, number]> = {
      0: [PALETTE.gold, 0.4],
      1: [PALETTE.up, 0.2],
      2: [PALETTE.down, 0.22],
      3: ['#5B5342', 0.25],
      4: [PALETTE.up, 0.22],
      5: [PALETTE.gold, 0.3],
      6: [PALETTE.down, 0.3],
      7: ['#5B5342', 0.22],
    };
    const t2 = tint[washChapter];
    if (t2 && t2[1] > 0) wash = mixHex(wash, t2[0], t2[1]);
  }
  // two breathing tone blooms — the chapter's own weather on the paper
  glowBlob(ctx, W * 0.82, H * 0.16 + driftY(t), W * 0.5, wash, 0.07 + 0.015 * pulse);
  glowBlob(ctx, W * 0.1, H * 0.9, W * 0.42, wash, 0.05 + 0.012 * (1 - pulse));
  // the daylight key — warm paper light from the upper left
  {
    const key = ctx.createLinearGradient(0, 0, W * 0.6, H * 0.85);
    key.addColorStop(0, rgba('#FFF8E8', 0.30));
    key.addColorStop(1, rgba('#FFF8E8', 0));
    ctx.fillStyle = key;
    ctx.fillRect(-96, -96, W + 192, H + 192);
  }
  // the LEDGER RULES — the paper's own ruling, drifting with the breath
  {
    ctx.save();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.055);
    ctx.lineWidth = 1;
    const step = 120;
    const off = (t / 320) % step;
    ctx.beginPath();
    for (let gy = -step; gy <= H + step; gy += step) {
      ctx.moveTo(-96, gy + off);
      ctx.lineTo(W + 96, gy + off);
    }
    ctx.stroke();
    ctx.restore();
  }
  drawStageWorld(ctx, W, H, t);
}

const driftY = (t: number): number => Math.sin(t / 5200) * 26;

export function inkStroke(
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

/** The horizon console — a low archive table with one family object, drawn
 *  in SCREEN space by the director (fixed relative to the frame). */
export function drawChapterRoom(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  family: string
): void {
  ctx.save();
  ctx.lineCap = 'round';
  {
    const py = H * 0.655, px0 = W * 0.055, pw = W * 0.075;
    ctx.strokeStyle = rgba(PALETTE.ink, 0.20);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px0, py);
    ctx.lineTo(px0 + pw, py);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(px0 + pw * 0.14, py);
    ctx.lineTo(px0 + pw * 0.14, py + H * 0.045);
    ctx.moveTo(px0 + pw * 0.86, py);
    ctx.lineTo(px0 + pw * 0.86, py + H * 0.045);
    ctx.stroke();
    ctx.fillStyle = rgba(PALETTE.ink, 0.18);
    // the family object ON the console
    if (family === 'ledger' || family === 'gallery') {
      // the ledger volume — a bound book
      ctx.beginPath();
      ctx.roundRect(px0 + pw * 0.24, py - H * 0.048, pw * 0.38, H * 0.048, 3);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px0 + pw * 0.43, py - H * 0.048);
      ctx.lineTo(px0 + pw * 0.43, py);
      ctx.stroke();
    } else {
      // the shared console object — a low instrument box with a dial
      ctx.beginPath();
      ctx.roundRect(px0 + pw * 0.24, py - H * 0.044, pw * 0.36, H * 0.044, 4);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.45);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px0 + pw * 0.42, py - H * 0.022, H * 0.013, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ── The typography law: ONE leading primitive ────────────────────────────────
export interface TextStackOpts {
  minPitch?: number;
  weight?: number;
  font?: string;
  fg?: string;
  align?: CanvasTextAlign;
  maxWidth?: number;
  registerId?: string;
  screen?: boolean;
}

const textStackLints: Array<{ id: string; size: number; pitch: number }> = [];

export function collectTextStackLints(): Array<{ id: string; size: number; pitch: number }> {
  return textStackLints;
}

export function drawTextStack(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  size: number,
  opts: TextStackOpts = {}
): number {
  if (!lines.length) return 0;
  const pitch = Math.max(size * 1.18, opts.minPitch ?? 0);
  const W8 = (opts.weight ?? 600) as 400 | 300 | 600 | 700;
  let drawSize = size;
  if (opts.maxWidth) {
    setFont(ctx, drawSize, W8, opts.font ?? FONT_UI);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    while (widest > opts.maxWidth && drawSize > 26) {
      drawSize -= 2;
      setFont(ctx, drawSize, W8, opts.font ?? FONT_UI);
    }
  } else {
    setFont(ctx, drawSize, W8, opts.font ?? FONT_UI);
  }
  const realPitch = Math.max(drawSize * 1.18, opts.minPitch ?? 0);
  if (opts.fg) ctx.fillStyle = opts.fg;
  if (opts.align) ctx.textAlign = opts.align;
  ctx.textBaseline = 'alphabetic';
  lines.forEach((ln, i) => ctx.fillText(ln, x, y + i * realPitch));
  if (opts.registerId) {
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    registerTextSafe(opts.registerId,
      opts.align === 'center' ? x - widest / 2 - 4 : opts.align === 'right' ? x - widest - 4 : x - 4,
      y - drawSize * 0.82,
      widest + 8,
      lines.length * realPitch + drawSize * 0.16,
      opts.screen);
  }
  if (collisionGuard.enabled) {
    textStackLints.push({ id: opts.registerId ?? 'anon-stack', size: drawSize, pitch: realPitch });
  }
  return lines.length * realPitch;
}

function registerTextSafe(id: string, x: number, y: number, w: number, h: number, screen = false): void {
  try {
    const mod = require_collision();
    mod.registerText(id, x, y, w, h, screen);
  } catch {
    /* guard unavailable — skip */
  }
}

let _collisionMod: { registerText: Function } | null = null;
function require_collision(): { registerText: Function } {
  if (!_collisionMod) {
    _collisionMod = require('./collision');
  }
  return _collisionMod!;
}
