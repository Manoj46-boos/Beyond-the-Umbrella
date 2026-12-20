/**
 * U — THE PRIVATE ARCHIVE SCENES, part one.
 * The cold open and the measured chapters: the clause documents, the
 * reversal strip, the survey cards, the statement slams, the editorial
 * host, the pull-quote, the inflation chart, the coverage tower.
 *
 * Every scene is a pure function of the SceneCtx clock — scrub-safe,
 * guard-registered, on the Private Archive material system (parchment
 * plates, ink hairlines, oxblood = exposure, brass = premium, slate =
 * structure).
 */

import { SceneCtx, wordOnsetMs, declareOnScreenHeadline } from './scene-context';
import { clamp01, easeOutCubic, easeInOutSine, easeOutBack, hash01, hashStr, landIn } from './easing';
import {
  PALETTE, rgba, paintBg, scenePlate, chapterFamily, card, chip,
  roundRect, glowBlob, FONT_DISPLAY, FONT_UI,
  TYPE_FLOOR, LABEL_FLOOR, drawTextStack, setFont, toneRoom, deskRule,
} from './theme';
import { impactRing, sparkles, subjectHalo, microShake, camState, sentenceAccent, entranceOffset, drawK3D, drawK } from './effects';
import { registerRect, registerText, declareHostContact } from './collision';
import { registerHeroObject } from './composition';
import { registerFigure } from './scale-law';
import { drawStickmanV2, talkAt } from './stickman-v2';
import { Stickman, POSES, blendPose, nodPulse, accentPulse, launchPulse, walkIn, take } from './stickman';
import { sourceTag, sceneTitle, wrapText, countUp } from './charts';
import { reactionAt, reactionStart } from './scene-context';
import { RIG, AMP, HERO } from './perception';

// ── shared helpers ───────────────────────────────────────────────────────────

/** The archive room: parchment field + tone plate + the per-chapter floor. */
export function archBg(g: SceneCtx, plate?: 'up' | 'down' | 'gold' | 'neutral', furniture = true, deep = false): void {
  const { ctx, W, H, t } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, plate ?? (g.chapterIdx % 2 === 1 ? 'gold' : 'up'), 0.95, chapterFamily(g.chapterIdx), { furniture });
  if (deep) {
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 1.05);
    vg.addColorStop(0, 'rgba(84,67,44,0)');
    vg.addColorStop(1, 'rgba(84,67,44,0.20)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }
  // the archive floor — the reading-room desk plane (per-chapter draft)
  const chK = g.chapterIdx;
  const pitch = 38 + (chK % 3) * 8;
  const rowsN = 3 + (chK % 2);
  const hzY = H * (0.65 + ((chK * 7) % 3) * 0.012);
  ctx.save();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.14);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(W * 0.04, hzY);
  ctx.lineTo(W * 0.46, hzY);
  ctx.moveTo(W * 0.54, hzY);
  ctx.lineTo(W * 0.96, hzY);
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.06);
  for (let i = 1; i <= rowsN; i++) {
    const y = hzY + i * pitch;
    const inset = i * 92;
    ctx.beginPath();
    ctx.moveTo(W * 0.04 + inset, y);
    ctx.lineTo(W * 0.96 - inset, y);
    ctx.stroke();
  }
  ctx.restore();
}

interface SideHostOpts {
  gesture?: string;
  seed?: number;
  groundY?: number;
  rig?: number;
  faceDir?: 'left' | 'right';
  reaction?: number;
  reactionPose?: string;
  contact?: { x: number; y: number; hand?: 'palm' | 'fist' | 'point'; bend?: 1 | -1; easeAt?: number };
  pointAt?: { x: number; y: number; w: number; h: number; hand?: 'point' | 'palm' | 'fist'; enforce?: boolean; touch?: boolean };
  datum?: { x: number; y: number; w: number; h: number; hand?: 'point' | 'palm' | 'fist' };
  datumList?: Array<{ x: number; y: number; w: number; h: number; hand?: 'point' | 'palm' | 'fist' }>;
  walk?: boolean;
  faceTarget?: number;
}

/** The side presenter — the Underwriter at companion scale, sentence-keyed
 *  gesture cycle, contact verb against the scene's hero object. */
export function sideHost(g: SceneCtx, x: number, opts: SideHostOpts = {}): void {
  const { ctx, H } = g;
  const {
    gesture = 'present', seed = 3, groundY = H * 0.66,
    rig: rigIn = 1.55, faceDir = 'left', reaction = 0, reactionPose = 'aha', faceTarget = 1.4,
    contact, pointAt, datum, datumList, walk,
  } = opts;
  const key = String(g.s.sceneKey ?? 'host');
  const arrivalTier = Math.floor(hashStr(key) * 3) % 3;
  const nudge = (hashStr(key + '·n') - 0.5) * 44;
  const rig = Math.min(rigIn, RIG.PRESENTER_SIDE);
  const datumList2 = Array.isArray(datumList) && datumList.length ? datumList : null;
  const activeIdx = datumList2 ? Math.min(datumList2.length - 1, g.sentenceIndex) : -1;
  const rotated = datumList2 ? datumList2[activeIdx] : undefined;
  const U4_LEAD_MS = 200;
  let rotated2 = rotated;
  if (rotated && datumList2 && activeIdx > 0) {
    const prev = datumList2[activeIdx - 1];
    const bp2 = clamp01((g.sentenceOnsetT - U4_LEAD_MS) / 480);
    if (bp2 > 0 && bp2 < 1) {
      const e2 = easeOutCubic(bp2);
      rotated2 = {
        x: prev.x + (rotated.x - prev.x) * e2,
        y: prev.y + (rotated.y - prev.y) * e2,
        w: prev.w + (rotated.w - prev.w) * e2,
        h: prev.h + (rotated.h - prev.h) * e2,
        hand: rotated.hand,
      };
    }
  }
  const aim = rotated2 ?? datum ?? pointAt;
  let aimInReach = true;
  let contact2 = contact ?? (aim
    ? (() => {
        const edgeX = faceDir === 'left' ? aim.x + (aim.w ?? 0) + 10 : aim.x - 10;
        const edgeY = aim.y + Math.min((aim.h ?? 0) * 0.42, 130);
        const reach = 118 * rig;
        const dx = edgeX - x;
        const dy = edgeY - (groundY - 120);
        const outOfReach = Math.hypot(dx, dy) > reach;
        aimInReach = !outOfReach;
        return {
          x: outOfReach ? (faceDir === 'left' ? x - reach * 0.95 : x + reach * 0.95) : edgeX,
          y: outOfReach ? (groundY - 120) + (dy / (Math.hypot(dx, dy) || 1)) * reach * 0.95 : edgeY,
          hand: (aim.hand ?? 'point') as 'point' | 'palm' | 'fist',
          easeAt: rotated ? U4_LEAD_MS : undefined,
        };
      })()
    : {
        x: faceDir === 'left' ? x - 62 : x + 62,
        y: groundY - 58,
        hand: 'palm',
      });
  const r0s = reactionStart(key, g.t, g.d);
  if (r0s >= 0 && g.t - r0s < 600) {
    contact2 = { x: x + nudge - 26, y: groundY - 158, hand: 'palm' };
  }
  const CALM_POOL = ['present', 'presentLow', 'palmTable'] as const;
  const calmKey = hashStr(key + '·pool');
  const gestureIn = gesture === 'present'
    ? CALM_POOL[Math.floor(calmKey * CALM_POOL.length) % CALM_POOL.length]
    : gesture;
  const gid = hashStr(g.sentenceId ?? `${x}`);
  const cycle = ['talkB', gestureIn, 'talkC', gestureIn, 'pointR', 'talkA'];
  const gi = Math.floor(gid * cycle.length) % cycle.length;
  let pose = blendPose(
    Stickman.poseAt(g.t, { gesture: gestureIn, speaking: g.speaking, seed, sentenceId: g.sentenceId, prevSentenceId: g.prevSentenceId, sentenceT: g.sentenceT, wordTimes: g.gWordTimes, words: g.wordTexts, pointBias: faceDir }),
    POSES[cycle[gi]],
    0.22
  );
  if (reaction > 0) pose = blendPose(pose, POSES[reactionPose] ?? POSES.aha, reaction);
  const r0 = reactionStart(key, g.t, g.d);
  if (r0 >= 0) pose = take(pose, g.t, r0);
  const talk = g.speaking ? talkAt(g.beatT, g.wordTimes) : 0;
  const smr = g.speaking ? accentPulse(g.beatT, g.wordTimes, g.wordTexts) : 0;
  const walk2 = walk ?? arrivalTier === 1;
  let px = x + nudge;
  let walkPhase: number | undefined;
  if (walk2 && g.sceneT < 1100) {
    const runVar = hash01(seed * 3.31);
    const runway = 560 + runVar * 280;
    const cadence = 0.95 + hash01(seed * 7.77) * 0.3;
    const from = faceDir === 'left' ? px + runway : px - runway;
    const w = walkIn(g.sceneT, from, px, 1100 / cadence, POSES[gesture] ?? POSES.present, rig, seed + 1.7);
    px = w.x;
    if (w.walking) { pose = w.pose; walkPhase = w.phase; }
  }
  const alpha = 0.85 + 0.15 * clamp01(g.sceneT / 180);
  if (rotated) {
    const yawP = clamp01(g.sentenceOnsetT / 300);
    const yawSign = (rotated.x + (rotated.w ?? 0) / 2) < px ? -1 : 1;
    pose.headYaw = Math.max(-AMP.headYawDeg, Math.min(AMP.headYawDeg,
      (pose.headYaw ?? 0) * 0.2 + yawSign * AMP.headYawDeg * yawP));
  }
  const look = faceDir === 'left' ? -0.35 : 0.35;
  drawStickmanV2(ctx, px, groundY, rig, g.t, {
    pose, alpha, look,
    scarf: true, hostBody: true, parallax: true,
    nod: g.speaking ? nodPulse(g.beatT, g.wordTimes) : 0,
    talk, smear: smr, armSmear: smr,
    walkPhase,
    squash: (walkPhase !== undefined ? Math.max(0, Math.sin(walkPhase * Math.PI * 2) * 0.5) : 0)
      + smr * 0.08 * Math.max(1, RIG.PRESENTER_WIDE / Math.max(rig, 0.4)),
    stretch: (walkPhase !== undefined ? Math.max(0, -Math.sin(walkPhase * Math.PI * 2) * 0.4) : 0)
      + (g.speaking ? launchPulse(g.beatT, g.wordTimes) * 0.5 : 0),
    faceScale: 1.12 + (faceTarget - 1.12) * reaction,
    wordTexts: g.wordTexts, wordTimes: g.wordTimes, beatT: g.beatT,
    sceneT: g.sceneT,
    contact: contact2, pointAt,
    subject: true, figureTag: `${key}-host`,
  }, seed);
  registerFigure(key, `${key}-host`, 'participant', rig, H, true);
  if (rotated && aimInReach && contact2 && contact2.easeAt !== undefined) {
    const arrival = activeIdx === 0 ? contact2.easeAt + 480 : (g.beatT - g.sentenceOnsetT) + U4_LEAD_MS + 480;
    const dtap = g.t - arrival;
    if (dtap >= 0 && dtap < 320) {
      impactRing(ctx, contact2.x, contact2.y, g.t, arrival, 78, 1.35);
      ctx.save();
      ctx.globalAlpha = 0.85 * (1 - dtap / 320);
      ctx.fillStyle = PALETTE.goldDisplay;
      ctx.beginPath();
      ctx.arc(contact2.x, contact2.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/** The verdict chip — cream paper, tone dot, brass hairline. */
export function qChip(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: { tone?: string; w?: number; size?: number; align?: 'left' | 'center'; maxW?: number; land?: { t0: number; t: number } } = {}
): number {
  const { tone = 'gold', w, size = 34, align = 'left', maxW, land } = opts;
  let fit = size;
  let rows = [text];
  if (maxW && maxW > 0) {
    ctx.font = `700 ${size}px ${FONT_UI}`;
    let tw = ctx.measureText(text).width;
    while (tw + 96 > maxW && fit > 30) {
      fit -= 1;
      ctx.font = `700 ${fit}px ${FONT_UI}`;
      tw = ctx.measureText(text).width;
    }
    if (tw + 96 > maxW) {
      const wrapped = wrapText(ctx, text, maxW - 96, fit, 700);
      if (wrapped.length > 2) {
        throw new Error(`qChip: copy cannot fit two rows at the 30px floor — widen maxW: "${text}"`);
      }
      rows = wrapped.slice(0, 2);
    }
  }
  const twoRow = rows.length > 1;
  const chipH = twoRow ? 96 : 58;
  const tn = tone === 'up' ? PALETTE.up : tone === 'down' ? PALETTE.down : tone === 'gold' ? PALETTE.goldDisplay : PALETTE.ink;
  ctx.save();
  ctx.font = `700 ${fit}px ${FONT_UI}`;
  const tw2 = twoRow
    ? Math.max(...rows.map((r: string) => ctx.measureText(r).width))
    : ctx.measureText(text).width;
  const cw = w ?? tw2 + 96;
  const cx = align === 'center' ? x - cw / 2 : x;
  registerRect(`qchip:${text.slice(0, 24)}@${Math.round(y)}`, cx, y, cw, chipH);
  if (land) {
    const L = landIn(land.t0, 620, land.t);
    if (L.alpha <= 0) { ctx.restore(); return cw; }
    ctx.globalAlpha = L.alpha;
    ctx.translate(0, L.dy);
    ctx.translate(cx + cw / 2, y + chipH / 2);
    ctx.scale(L.scale, L.scale);
    ctx.translate(-(cx + cw / 2), -(y + chipH / 2));
  }
  ctx.fillStyle = rgba('#FDFAF2', 0.94);
  roundRect(ctx, cx, y, cw, chipH, 12);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
  ctx.lineWidth = 2;
  roundRect(ctx, cx, y, cw, chipH, 12);
  ctx.stroke();
  ctx.fillStyle = tn;
  ctx.beginPath();
  ctx.arc(cx + 34, y + chipH / 2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (twoRow) {
    ctx.fillText(rows[0], cx + 58, y + 30);
    ctx.fillText(rows[1], cx + 58, y + 68);
  } else {
    ctx.fillText(text, cx + 58, y + 30);
  }
  ctx.restore();
  return cw;
}

/** The section kicker — a small-caps brass eyebrow inline with the watermark. */
export function uKicker(ctx: CanvasRenderingContext2D, text: string, t: number, y = 72): void {
  const a = clamp01((t - 120) / 400);
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  const x = 508;
  ctx.font = `600 ${LABEL_FLOOR}px ${FONT_UI}`;
  let kickerSize = LABEL_FLOOR;
  while (x + 58 + ctx.measureText(text).width > 1760 && kickerSize > 30) {
    kickerSize -= 1;
    ctx.font = `600 ${kickerSize}px ${FONT_UI}`;
  }
  ctx.fillStyle = rgba(PALETTE.gold, 0.85);
  ctx.fillRect(x, y - 3, 44, 6);
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  try { (ctx as unknown as { letterSpacing?: string }).letterSpacing = `${(kickerSize * 0.06).toFixed(2)}px`; } catch { /* ok */ }
  ctx.fillText(text, x + 58, y);
  try { (ctx as unknown as { letterSpacing?: string }).letterSpacing = '0px'; } catch { /* ok */ }
  ctx.restore();
}

/** A document sheet — the archive's paper artifact: cream page, ink rules,
 *  a letterhead rule and a case tab. */
export function documentSheet(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  opts: { tab?: string; alpha?: number; seal?: boolean } = {}
): void {
  const { tab, alpha = 1, seal } = opts;
  registerRect(`doc@${Math.round(x)},${Math.round(y)}`, x, y, w, h);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = rgba(PALETTE.shadow, 0.20);
  roundRect(ctx, x - 4, y + 9, w, h, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.card;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.55);
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 6);
  ctx.stroke();
  // the letterhead double rule
  ctx.strokeStyle = rgba(PALETTE.ink, 0.6);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 66);
  ctx.lineTo(x + w - 26, y + 66);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 72);
  ctx.lineTo(x + w - 26, y + 72);
  ctx.stroke();
  // the case tab
  if (tab) {
    ctx.fillStyle = rgba(PALETTE.goldWash, 0.9);
    roundRect(ctx, x + 22, y + 18, Math.min(w - 44, 300), 34, 6);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
    ctx.lineWidth = 1.6;
    roundRect(ctx, x + 22, y + 18, Math.min(w - 44, 300), 34, 6);
    ctx.stroke();
    ctx.fillStyle = PALETTE.goldInk;
    ctx.font = `700 26px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tab.toUpperCase(), x + 38, y + 36);
  }
  // the seal — a small brass ring bottom-right
  if (seal) {
    ctx.strokeStyle = rgba(PALETTE.gold, 0.7);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x + w - 52, y + h - 52, 20, 0, Math.PI * 2);
    ctx.stroke();
    drawK(ctx, x + w - 52, y + h - 58, 14, 3, rgba(PALETTE.gold, 0.8), 1);
  }
  ctx.restore();
}

/** The typewriter — clause text that types on, caret blinking, letterpress. */
function typedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number, y: number, maxW: number,
  p: number, size: number
): number {
  setFont(ctx, size, 400, FONT_DISPLAY);
  const lines = wrapText(ctx, text, maxW, size, 400);
  const totalChars = text.length;
  const shown = Math.round(totalChars * easeOutCubic(p));
  let consumed = 0;
  let ly = y;
  let lastLine = 0;
  for (const ln of lines) {
    const lineChars = ln.length;
    if (consumed + lineChars <= shown) {
      ctx.fillText(ln, x, ly);
      consumed += lineChars + 1;
      lastLine = ly;
      ly += size * 1.42;
    } else {
      const part = ln.slice(0, Math.max(0, shown - consumed));
      ctx.fillText(part, x, ly);
      // the caret — deterministic from the typing progress
      const cw = ctx.measureText(part).width;
      const blink = (Math.floor(p * 40) % 2 === 0 ? 1 : 0.4);
      ctx.fillStyle = rgba(PALETTE.down, 0.9 * blink);
      ctx.fillRect(x + cw + 6, ly - size * 0.72, 3.5, size * 0.94);
      ctx.fillStyle = PALETTE.ink;
      lastLine = ly;
      break;
    }
  }
  return lastLine;
}

// ── 01 · the cold open: the clause reveal ────────────────────────────────────

export function clauseRevealScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'gold', true, true);
  uKicker(ctx, String(s.doc ?? 'THE POLICY, READ ALOUD'), t, 96);
  const st = g.stageT;
  // the document sheet
  const dx = W * 0.115, dy = H * 0.175, dw = W * 0.50, dh = H * 0.545;
  const dp = clamp01(st / 420);
  if (dp > 0) {
    ctx.save();
    ctx.globalAlpha = dp;
    ctx.translate(0, (1 - easeOutCubic(dp)) * 30);
    documentSheet(ctx, dx, dy, dw, dh, { tab: String(s.doc ?? '').split('·')[0] || 'THE POLICY', seal: true });
    // the label — the defined word
    ctx.fillStyle = PALETTE.goldInk;
    ctx.font = `700 46px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(String(s.label ?? '"LOSS"'), dx + 34, dy + 122);
    // the typed clause
    const clause = String(s.text ?? '');
    const typed = typedText(ctx, clause, dx + 34, dy + 186, dw - 68, clamp01((st - 500) / 2600), 33);
    registerText('clause:typed', dx + 30, dy + 150, dw - 60, Math.max(120, typed - dy - 150 + 30));
    // the cite
    const cp = clamp01((st - 3200) / 500);
    if (cp > 0 && s.cite) {
      ctx.globalAlpha = cp;
      setFont(ctx, 28, 600);
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.textAlign = 'left';
      ctx.fillText(String(s.cite), dx + 34, dy + dh - 30);
    }
    ctx.restore();
    registerHeroObject(String(g.s.sceneKey ?? 'clause'), 'clause-sheet', dw, dh, W, H);
  }
  // the reading lamp — the document's light
  glowBlob(ctx, dx + dw * 0.5, dy + 40, 320, PALETTE.gold, 0.18);
  // the side presenter, reading
  sideHost(g, W * 0.86, {
    gesture: 'presentLow', seed: 7, rig: 1.42, faceDir: 'left',
    datum: { x: dx, y: dy, w: dw, h: dh, hand: 'point' },
    groundY: H * 0.645,
  });
  declareHostContact(`doc@${Math.round(dx)},${Math.round(dy)}`);
  sourceTag(ctx, W, (s as { cite?: string }).cite, H - 60);
}

export function clauseStackScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'gold', true, true);
  uKicker(ctx, String(s.doc ?? 'TWO POLICIES · STACKED'), t, 96);
  const st = g.stageT;
  const dx = W * 0.115, dw = W * 0.46;
  const second = s.second as { label: string; text: string } | undefined;
  // clause one — the upper policy
  const p1 = clamp01(st / 420);
  const dh = H * 0.215;
  if (p1 > 0) {
    ctx.save();
    ctx.globalAlpha = p1;
    ctx.translate(0, (1 - easeOutCubic(p1)) * 26);
    documentSheet(ctx, dx, H * 0.16, dw, dh, { tab: 'EXCESS · THE UPPER POLICY' });
    ctx.fillStyle = PALETTE.goldInk;
    ctx.font = `700 40px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(String(s.label ?? '"LOSS"'), dx + 32, H * 0.16 + 92);
    setFont(ctx, 30, 400, FONT_DISPLAY);
    const l1 = wrapText(ctx, String(s.text ?? ''), dw - 66, 30, 400).slice(0, 3);
    drawTextStack(ctx, l1, dx + 32, H * 0.16 + 138, 30, { weight: 400, fg: PALETTE.ink, maxWidth: dw - 66, registerId: 'clauseStack:t1' });
    ctx.restore();
    registerHeroObject(String(g.s.sceneKey ?? 'clauseStack'), 'clause-upper', dw, dh, W, H);
  }
  // the follow-form link between them
  if (s.paradox) {
    const lp = clamp01((st - 700) / 600);
    if (lp > 0) {
      ctx.save();
      ctx.globalAlpha = lp;
      // the "follow form" claim — dashed link
      ctx.strokeStyle = rgba(PALETTE.ink, 0.5);
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.moveTo(dx + dw * 0.5, H * 0.16 + dh + 4);
      ctx.lineTo(dx + dw * 0.5, H * 0.435 - 4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = rgba('#FDFAF2', 0.94);
      roundRect(ctx, dx + dw * 0.5 + 26, H * 0.40 - 22, 320, 44, 10);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
      ctx.lineWidth = 2;
      roundRect(ctx, dx + dw * 0.5 + 26, H * 0.40 - 22, 320, 44, 10);
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `700 28px ${FONT_UI}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('"FOLLOW FORM" — WE COPY IT', dx + dw * 0.5 + 44, H * 0.40);
      // the redline — the claim that breaks
      const rp = clamp01((st - 1300) / 500);
      if (rp > 0) {
        ctx.globalAlpha = lp * rp;
        ctx.strokeStyle = PALETTE.down;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(dx + dw * 0.5 + 38, H * 0.40 - 16);
        ctx.lineTo(dx + dw * 0.5 + 38 + 292 * easeOutCubic(rp), H * 0.40 + 16);
        ctx.stroke();
        qChip(ctx, 'IT DOES NOT FOLLOW', dx + dw * 0.5 + 430, H * 0.655, { tone: 'down', size: 30, land: { t0: 1300, t: st } });
      }
      ctx.restore();
    }
  }
  // clause two — the policy beneath
  if (second) {
    const p2 = clamp01((st - 300) / 480);
    if (p2 > 0) {
      ctx.save();
      ctx.globalAlpha = p2;
      ctx.translate(0, (1 - easeOutCubic(p2)) * 26);
      documentSheet(ctx, dx, H * 0.435, dw, dh, { tab: 'PRIMARY · THE POLICY BENEATH' });
      ctx.fillStyle = PALETTE.up;
      ctx.font = `700 40px ${FONT_DISPLAY}`;
      ctx.textAlign = 'left';
      ctx.fillText(second.label, dx + 32, H * 0.435 + 92);
      setFont(ctx, 30, 400, FONT_DISPLAY);
      const l2 = wrapText(ctx, second.text, dw - 66, 30, 400).slice(0, 3);
      drawTextStack(ctx, l2, dx + 32, H * 0.435 + 138, 30, { weight: 400, fg: PALETTE.ink, maxWidth: dw - 66, registerId: 'clauseStack:t2' });
      ctx.restore();
      registerRect(`clauseStack:lower@${Math.round(dx)}`, dx, H * 0.435, dw, dh);
    }
  }
  // the presenter walks the pair
  sideHost(g, W * 0.86, {
    gesture: s.paradox ? 'pointL' : 'present',
    seed: 9, rig: 1.45, faceDir: 'left',
    datumList: [
      { x: dx, y: H * 0.16, w: dw, h: dh, hand: 'palm' },
      { x: dx, y: H * 0.435, w: dw, h: dh, hand: 'palm' },
    ],
    groundY: H * 0.645,
  });
  sourceTag(ctx, W, (s as { cite?: string }).cite, H - 60);
}

export function reversalStripScene(g: SceneCtx): void {
  const { ctx, W, H, t } = g;
  archBg(g, 'gold', true, true);
  uKicker(ctx, 'THE CASE FILE · OHIO CASUALTY v. PATTERSON-UTI', t, 96);
  const st = g.stageT;
  const steps = [
    { label: 'TRIAL', verdict: 'WON', tone: 'up' },
    { label: 'APPEAL', verdict: 'WON', tone: 'up' },
    { label: 'TEXAS SUPREME COURT', verdict: 'REVERSED', tone: 'down' },
  ];
  const cw = 380, gap = 110;
  const x0 = (W - (3 * cw + 2 * gap)) / 2;
  const cy = H * 0.40;
  steps.forEach((S, i) => {
    const sp = clamp01((st - 300 - i * 900) / 620);
    if (sp <= 0) return;
    const x = x0 + i * (cw + gap);
    ctx.save();
    ctx.globalAlpha = sp;
    const ent = entranceOffset(sp, hashStr(`rev${i}`), 50);
    ctx.translate(ent.dx, ent.dy);
    // the connector from the previous step
    if (i > 0) {
      ctx.strokeStyle = rgba(PALETTE.ink, 0.45);
      ctx.lineWidth = 3.4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(x - gap + 14, cy + 60);
      ctx.lineTo(x - 14, cy + 60);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // the step plate
    const isReversal = i === 2 && st > 300 + 2 * 900 + 620;
    card(ctx, x, cy, cw, 240, { r: 12, tint: isReversal ? PALETTE.down : undefined });
    // the step number + label
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `700 30px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1).padStart(2, '0'), x + 30, cy + 44);
    ctx.fillStyle = PALETTE.ink;
    let ls4 = 30;
    ctx.font = `700 ${ls4}px ${FONT_UI}`;
    while (ctx.measureText(S.label).width > cw - 110 && ls4 > 22) {
      ls4 -= 1;
      ctx.font = `700 ${ls4}px ${FONT_UI}`;
    }
    ctx.fillText(S.label, x + 84, cy + 44);
    // the verdict — the stamp
    const vs = clamp01((st - 300 - i * 900 - 380) / 420);
    if (vs > 0) {
      ctx.save();
      ctx.translate(x + cw / 2, cy + 150);
      ctx.rotate(isReversal ? -0.05 : -0.03);
      const k = 1 + (1 - easeOutBack(vs)) * 0.4;
      ctx.scale(k, k);
      setFont(ctx, 64, 700, FONT_DISPLAY);
      const tw2 = ctx.measureText(S.verdict).width;
      ctx.fillStyle = S.tone === 'down' ? PALETTE.down : PALETTE.up;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(S.verdict, 0, 0);
      ctx.strokeStyle = S.tone === 'down' ? PALETTE.down : PALETTE.up;
      ctx.lineWidth = 6;
      roundRect(ctx, -tw2 / 2 - 30, -46, tw2 + 60, 92, 10);
      ctx.stroke();
      ctx.restore();
      if (vs > 0 && vs < 1 && i === 2) impactRing(ctx, x + cw / 2, cy + 150, st, 300 + 2 * 900 + 380, 190, HERO.ringScale, PALETTE.down);
    }
    ctx.restore();
    registerRect(`rev:step${i}`, x, cy, cw, 240);
  });
  // the caption line — what the reversal means
  const cp = clamp01((st - 2900) / 600);
  if (cp > 0) {
    ctx.save();
    ctx.globalAlpha = cp;
    setFont(ctx, 40, 600, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.fillText('The highest court read the upper policy\'s own words.', W / 2, H * 0.62 + 60);
    ctx.restore();
    registerText('rev:caption', W / 2 - 620, H * 0.62 + 20, 1240, 60);
  }
  sideHost(g, W * 0.87, {
    gesture: 'presentLow', seed: 12, rig: 1.42, faceDir: 'left',
    datumList: steps.map((_, i) => ({ x: x0 + i * (cw + gap), y: cy, w: cw, h: 240, hand: 'point' })),
    groundY: H * 0.645,
  });
}

// ── the statement slam (bigText) ─────────────────────────────────────────────

export function bigTextScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, g.chapterTone ?? 'up', 0.88, null, { furniture: false });
  // the letterpress room — a soft one-light shadow under the block
  {
    const shake = microShake(t, 340, HERO.shakePx);
    if (shake.dx !== 0 || shake.dy !== 0) ctx.translate(shake.dx, shake.dy);
  }
  const lines = (s.lines as string[]) || [];
  declareOnScreenHeadline(lines.join(' '));
  // the ghost chapter numeral — the archive's folio mark
  {
    const gnAlpha = clamp01((g.stageT - 500) / 700) * 0.30;
    if (gnAlpha > 0 && lines.length) {
      ctx.save();
      ctx.globalAlpha = gnAlpha;
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `700 240px ${FONT_DISPLAY}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(g.chapterIdx + 1).padStart(2, '0'), 64, 750);
      ctx.restore();
    }
  }
  // the kicker chip (optional)
  if (s.kicker) {
    const kp = clamp01((t - 120) / 400);
    if (kp > 0) {
      ctx.save();
      ctx.globalAlpha = kp;
      qChip(ctx, String(s.kicker), W / 2, H * 0.135, { tone: 'gold', align: 'center', size: 30 });
      ctx.restore();
    }
  }
  const drawBlock = (dx: number, alphaMul: number): void => {
    const strike = strikeScaleLocal(g.stageT, 340);
    lines.forEach((ln, i) => {
      const ap = clamp01((g.stageT - 80) / 260);
      if (ap <= 0 || alphaMul <= 0) return;
      ctx.save();
      ctx.globalAlpha = ap * alphaMul;
      ctx.textAlign = 'center';
      const scale = strike.scale;
      const size = i === 0 ? 148 : 84;
      // long statements center slightly left — the count host owns 1500+
      const cxLine = ctx.measureText ? W * 0.46 : W / 2;
      ctx.translate(cxLine, H * (s.kicker ? 0.335 : 0.32) + i * 200);
      ctx.scale(scale, scale);
      setFont(ctx, size, 700, FONT_DISPLAY);
      if (i === 0) {
        let s3 = size;
        while (ctx.measureText(ln).width < 1400 && s3 < 190) {
          s3 += 2;
          setFont(ctx, s3, 700, FONT_DISPLAY);
        }
        const BLOCK_MAX = 0.90 + HERO.blockTravel;
        const CAM_MAX = 0.94 + AMP.bigTextDolly + 0.04;
        while (ctx.measureText(ln).width * BLOCK_MAX * CAM_MAX > 1700 && s3 > 64) {
          s3 -= 2;
          setFont(ctx, s3, 700, FONT_DISPLAY);
        }
      } else {
        let s2 = 84;
        setFont(ctx, s2, 700, FONT_DISPLAY);
        while (ctx.measureText(ln).width > 1460 && s2 > 56) {
          s2 -= 2;
          setFont(ctx, s2, 700, FONT_DISPLAY);
        }
      }
      // the letterpress shadow — soft one-light under the words
      ctx.fillStyle = rgba(PALETTE.shadow, 0.16);
      ctx.fillText(ln, dx - 4, 0);
      ctx.fillStyle = i === 1 ? PALETTE.down : PALETTE.inkDeep;
      ctx.fillText(ln, dx, 0);
      ctx.restore();
    });
  };
  const SMEAR = g.stageT >= 340 && g.stageT < 406;
  drawBlock(SMEAR ? W * 0.015 : 0, SMEAR ? (g.stageT < 380 ? 0.35 : 0.16) : 0);
  drawBlock(0, 1);
  impactRing(ctx, W / 2, H * 0.36, g.stageT, 340, 210, HERO.ringScale, PALETTE.down);
  // the supportive underline — oxblood, wiped left→right
  const up2 = clamp01((g.stageT - 1500) / 700);
  if (up2 > 0) {
    ctx.save();
    ctx.globalAlpha = up2;
    ctx.strokeStyle = PALETTE.down;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    const w = 480 * easeOutCubic(up2);
    ctx.beginPath();
    ctx.moveTo(W / 2 - 280, H * 0.615);
    ctx.lineTo(W / 2 - 280 + w, H * 0.615);
    ctx.stroke();
    ctx.restore();
  }
  // the underline re-ignites at the 55% seam
  {
    const seamAt3 = Math.max(1600, g.d * 0.55);
    const reP = clamp01((t - seamAt3) / 620);
    if (reP > 0 && reP < 1) {
      ctx.save();
      ctx.globalAlpha = 0.95 * (1 - reP * 0.3);
      ctx.strokeStyle = PALETTE.down;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(W / 2 - 280, H * 0.615);
      ctx.lineTo(W / 2 - 280 + 480 * easeOutCubic(reP), H * 0.615);
      ctx.stroke();
      ctx.restore();
      impactRing(ctx, W / 2 - 280 + 480, H * 0.615, t, seamAt3, 110, 1);
    }
  }
  // the count host — receives the slam, then wry
  const hp0 = 600;
  const hp = g.stageT < hp0 ? 0 : 0.85 + 0.15 * clamp01((g.stageT - hp0) / 180);
  if (hp > 0) {
    const pose0 = Stickman.poseAt(g.stageT, { gesture: 'count2', speaking: false });
    const shockW = g.stageT < 2200 ? clamp01((2200 - g.stageT) / 900) : 0;
    const wryW = g.stageT >= 2200 && g.stageT < 3400 ? Math.sin(clamp01((g.stageT - 2200) / 1200) * Math.PI) : 0;
    let pose = pose0;
    if (shockW > 0) pose = blendPose(pose, POSES.shock, 0.85 * shockW);
    if (wryW > 0) pose = blendPose(pose, POSES.wry, 0.8 * wryW);
    const sinceLand = g.stageT - 600;
    const squash = sinceLand >= 0 && sinceLand < 300 ? Math.sin((sinceLand / 300) * Math.PI) : 0;
    drawStickmanV2(ctx, 1500, H * 0.645, 1.45, g.stageT, { pose, alpha: hp, look: -0.6, parallax: true, squash, contact: { x: 1170, y: H * 0.615 - 10, hand: 'palm' } }, 31);
  }
}

/** local strike helper (same math as effects.strikeScale) */
export function strikeScaleLocal(t: number, landAt = 260): { scale: number } {
  const wind = clamp01((t - (landAt - 180)) / 120);
  const land = clamp01((t - landAt) / 40);
  const recoil = Math.sin(wind * Math.PI) * -0.06;
  const impact = Math.sin(land * Math.PI) * 0.15;
  const settle = easeOutBack(clamp01((t - landAt) / 620)) * 0.14;
  return { scale: 0.92 + recoil + impact + settle };
}

// ── the editorial host ───────────────────────────────────────────────────────

export function hostScene(g: SceneCtx): void {
  const { ctx, W, H, t } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, g.chapterTone ?? 'up', 0.95, chapterFamily(g.chapterIdx));
  subjectHalo(ctx, W * 0.28, H * 0.46, 520, 0.85);
  ctx.strokeStyle = rgba(PALETTE.shadow, 0.07);
  ctx.lineWidth = 1.5;
  [W * 0.36, W * 0.62].forEach((x) => {
    ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, H - 160); ctx.stroke();
  });
  // the host — walking in, presenting toward the type column
  const BLOCKS = [W * 0.24, W * 0.285, W * 0.325];
  const blockX = (idx: number): number => BLOCKS[Math.max(0, Math.min(BLOCKS.length - 1, idx))];
  const hxTarget = g.sentenceId
    ? BLOCKS[Math.floor(hashStr(g.sentenceId) * BLOCKS.length) % BLOCKS.length]
    : W * 0.325;
  const entrance = g.s.entrance as string | undefined;
  const HOST_SCALE = RIG.PRESENTER_WIDE;
  let hx = hxTarget;
  let pose: import('./stickman').Pose;
  let walkPhase: number | undefined;
  if (entrance === 'walk' && t < 1900) {
    const arrive = Stickman.poseAt(t, {
      gesture: (g.s.gesture ?? 'present'),
      speaking: g.speaking,
      sentenceId: g.sentenceId, prevSentenceId: g.prevSentenceId,
      sentenceT: g.sentenceT, wordTimes: g.gWordTimes, pointBias: 'right',
    });
    const walkFrom = Math.max(120, hxTarget - 980);
    const r = hxTarget - walkFrom >= 120 ? walkIn(t, walkFrom, hxTarget, 1900, arrive, HOST_SCALE, 5.2) : null;
    if (r) {
      hx = r.x;
      pose = r.walking ? r.pose : arrive;
      if (r.walking) walkPhase = r.phase;
    } else {
      hx = hxTarget; pose = arrive;
    }
  } else {
    pose = Stickman.poseAt(t, {
      gesture: (g.s.gesture ?? 'present'),
      speaking: g.speaking,
      sentenceId: g.sentenceId, prevSentenceId: g.prevSentenceId,
      sentenceT: g.sentenceT, wordTimes: g.gWordTimes, pointBias: 'right',
    });
    if ((g.s.expression as string) === 'serious') { pose.browAngle = 13; pose.smile = 0; }
  }
  const r0 = reactionStart(String(g.s.sceneKey ?? ''), t, g.d);
  if (r0 >= 0) pose = take(pose, t, r0);
  const hx2 = W * 0.47;
  const nodP = g.speaking ? nodPulse(g.beatT, g.wordTimes) : 0;
  const talk = g.speaking ? talkAt(g.beatT, g.wordTimes) : 0;
  const smr = g.speaking ? accentPulse(g.beatT, g.wordTimes, g.wordTexts) * (walkPhase !== undefined ? 0 : 1) : 0;
  drawStickmanV2(
    ctx, hx, H * 0.652, HOST_SCALE, t,
    {
      pose, alpha: 0.85 + 0.15 * clamp01(g.sceneT / 180), look: 0.8, scarf: true, nod: nodP, talk,
      smear: smr, walkPhase,
      squash: walkPhase !== undefined ? Math.max(0, Math.sin((walkPhase ?? 0) * Math.PI * 2) * 0.4) : 0,
      parallax: true, parallaxAmt: 0.55, hostBody: true,
      stretch: Math.min(1,
        (walkPhase !== undefined ? Math.max(0, -Math.sin(walkPhase * Math.PI * 2) * 0.3) : 0)
        + (g.speaking ? launchPulse(g.beatT, g.wordTimes) : 0)),
      wordTexts: g.wordTexts, wordTimes: g.wordTimes, beatT: g.beatT,
      pointAt: walkPhase !== undefined ? undefined : { x: hx2 - 20, y: 240, w: 40, h: 320, strength: 1 },
    },
    11
  );
  // the kicker chip
  const kick = (g.s.kicker as string) ?? 'THE UNDERWRITER';
  let kSize = 34;
  setFont(ctx, kSize, 600);
  let kw = ctx.measureText(kick).width;
  const kickSafe = Math.max(420, W - 48 - hx2);
  while (kw + 48 > kickSafe && kSize > 28) {
    kSize -= 2;
    setFont(ctx, kSize, 600);
    kw = ctx.measureText(kick).width;
  }
  let kickTxt = kick;
  if (kw + 48 > kickSafe) {
    const words = kick.split(' ');
    while (words.length > 1 && ctx.measureText(words.join(' ') + '…').width + 48 > kickSafe) words.pop();
    kickTxt = words.join(' ') + '…';
    kw = ctx.measureText(kickTxt).width;
  }
  const kickAp = clamp01((t - 150) / 500) * clamp01((t - 4400) / 600);
  if (kickAp > 0) {
    ctx.save();
    ctx.globalAlpha = kickAp;
    ctx.fillStyle = PALETTE.goldWash;
    roundRect(ctx, hx2, 168, Math.min(kw + 48, kickSafe), 52, 26);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.8);
    ctx.lineWidth = 2;
    roundRect(ctx, hx2, 168, Math.min(kw + 48, kickSafe), 52, 26);
    ctx.stroke();
    ctx.fillStyle = PALETTE.goldInk;
    ctx.textAlign = 'left';
    ctx.fillText(kickTxt, hx2 + 24, 202);
    ctx.restore();
  }
  // the serif headline + sub
  const head = (g.s.headline as string) ?? 'The coverage lived\nin the wording.';
  const lines = head.split('\n');
  const sub = (g.s.sub as string) ?? '';
  const hp = clamp01((t - 300) / 650);
  if (hp > 0) {
    declareOnScreenHeadline(lines.join(' '));
    ctx.save();
    ctx.globalAlpha = hp;
    const maxHeadW = Math.min(W - hx2 - 200, W - 48 - hx2);
    registerRect('host:headline', hx2, 240, maxHeadW + 20, 320);
    registerText('host:headlineTxt', hx2, 240, maxHeadW + 20, 320);
    declareHostContact('host:headline', 'host:headlineTxt');
    let hSize = 88;
    setFont(ctx, hSize, 700, FONT_DISPLAY);
    while (Math.max(...lines.map((l) => ctx.measureText(l).width)) > maxHeadW && hSize > 54) {
      hSize -= 3;
      setFont(ctx, hSize, 700, FONT_DISPLAY);
    }
    const lineCols = [PALETTE.ink, PALETTE.down, PALETTE.ink];
    lines.slice(0, 3).forEach((l, i) => {
      ctx.fillStyle = lineCols[Math.min(i, lineCols.length - 1)];
      ctx.fillText(l, hx2, 330 + i * hSize * 1.11);
    });
    const hairY = 330 + (Math.min(lines.length, 3) - 1) * hSize * 1.11 + 40;
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, hx2, hairY, 96, 6, 3);
    ctx.fill();
    setFont(ctx, 34, 400);
    ctx.fillStyle = PALETTE.inkSoft;
    if (sub) {
      const colW = maxHeadW;
      const subFit = sub.split('\n').flatMap((ln) => wrapText(ctx, ln, colW, 34, 400)).slice(0, 4);
      subFit.forEach((ln, i) => ctx.fillText(ln, hx2, hairY + 64 + i * 44));
    }
    ctx.restore();
  }
}

// ── the pull-quote ───────────────────────────────────────────────────────────

export function quoteCardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, g.chapterTone ?? 'up', 0.72, null, { furniture: false });
  {
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 1.05);
    vg.addColorStop(0, 'rgba(84,67,44,0)');
    vg.addColorStop(1, 'rgba(84,67,44,0.20)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }
  const lines = (s.lines as string[]) || [];
  declareOnScreenHeadline(lines.join(' '));
  const quoteRect = { x: 396, y: H * 0.30, w: 980, h: 80 };
  sentenceAccent(ctx, g.sentenceOnsetT, quoteRect, 'walk');
  const ap = clamp01(t / 700);
  const ruleX = 340;
  const textX = 396;
  const blockR = 1420;
  const accent = PALETTE.gold;
  // the editorial column — the paper plane
  {
    const bp = clamp01((t - 40) / 600);
    if (bp > 0) {
      ctx.save();
      ctx.globalAlpha = ap * 0.82 * easeOutCubic(bp);
      ctx.fillStyle = PALETTE.card;
      ctx.fillRect(0, 168, 1420, 560 * easeOutCubic(bp));
      ctx.globalAlpha = ap * 0.5 * easeOutCubic(bp);
      ctx.fillStyle = rgba(PALETTE.gold, 0.5);
      ctx.fillRect(0, 168, W, 3.5);
      ctx.restore();
    }
  }
  // the eyebrow
  {
    const kp = clamp01((t - 120) / 500);
    if (kp > 0) {
      ctx.save();
      ctx.globalAlpha = ap * kp;
      ctx.fillStyle = accent;
      ctx.fillRect(ruleX, 226, 44 * easeOutCubic(kp), 7);
      setFont(ctx, 34, 700);
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'left';
      ctx.fillText(String(s.kicker ?? 'THE QUOTE').toUpperCase(), ruleX + 64, 241);
      ctx.restore();
    }
  }
  // the giant ghost mark
  {
    const gp = clamp01((t - 200) / 700);
    if (gp > 0) {
      ctx.save();
      ctx.globalAlpha = gp * 0.26;
      const breath = 1 + Math.sin(t / 2400) * 0.025;
      ctx.translate(180, 340);
      ctx.scale(breath, breath);
      setFont(ctx, 360, 700, FONT_DISPLAY);
      ctx.textAlign = 'left';
      ctx.fillStyle = accent;
      ctx.fillText('\u201C', -70, 130);
      ctx.restore();
    }
  }
  const quoteWrap = 980;
  let qSize = 58;
  setFont(ctx, qSize, 700, FONT_DISPLAY);
  let wrapped = lines.map((ln) => wrapText(ctx, ln, quoteWrap, qSize, 700));
  while (wrapped.reduce((a, ls) => a + ls.length, 0) > 5 && qSize > 46) {
    qSize -= 4;
    setFont(ctx, qSize, 700, FONT_DISPLAY);
    wrapped = lines.map((ln) => wrapText(ctx, ln, quoteWrap, qSize, 700));
  }
  setFont(ctx, qSize, 700, FONT_DISPLAY);
  const rows = wrapped.reduce((a, ls) => a + ls.length, 0);
  const leading = rows > 4 ? 64 : 72;
  const qY0 = 340;
  const ruleEnd = qY0 + Math.max(0, rows - 1) * leading + 48;
  {
    const rp = clamp01((t - 60) / 900);
    if (rp > 0) {
      const e = easeOutCubic(rp);
      ctx.save();
      ctx.globalAlpha = ap;
      ctx.fillStyle = accent;
      ctx.fillRect(ruleX, 288, 8, (ruleEnd - 288) * e);
      ctx.restore();
    }
  }
  ctx.fillStyle = PALETTE.ink;
  let lnY = qY0;
  lines.forEach((ln, i) => {
    const lp = clamp01((t - 350 - i * 420) / 650);
    if (lp <= 0) return;
    ctx.globalAlpha = ap * easeOutCubic(lp);
    wrapped[i].forEach((wl) => {
      ctx.fillText(wl, textX, lnY);
      lnY += leading;
    });
    lnY += 14;
  });
  // the foot rule — connects the quote to the host's palm
  const footY = 596;
  {
    const fp = clamp01((t - 560) / 500);
    if (fp > 0) {
      const e = easeOutCubic(fp);
      const ruleStart = blockR - 380;
      ctx.save();
      ctx.globalAlpha = ap;
      ctx.strokeStyle = rgba(PALETTE.goldDeep, 0.55);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ruleStart, footY);
      ctx.lineTo(ruleStart + (blockR - ruleStart) * e, footY);
      ctx.stroke();
      const ip = clamp01((t - 620) / 400);
      if (ip > 0) {
        ctx.globalAlpha = ap * ip;
        const ix = blockR - 44;
        const iy = footY;
        const pop = 0.6 + 0.4 * easeOutBack(ip);
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(ix, iy, 9 * pop, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  registerRect('quoteCard:quote', ruleX, 220, blockR - ruleX, footY - 200);
  // the emblem — the archive's mark in the lower-right quadrant
  {
    const kp2 = clamp01((t - 500) / 700);
    if (kp2 > 0) {
      ctx.save();
      ctx.globalAlpha = kp2 * 0.12;
      drawK3D(ctx, W * 0.85, H * 0.66, H * 0.15, clamp01((t - 500) / 800), t, false);
      ctx.restore();
    }
  }
  const hp = clamp01((t - 800) / 600);
  if (hp > 0) {
    const gesture = (s.hostGesture as string) || (t % 5000 < 2500 ? 'think' : 'present');
    const pose = Stickman.poseAt(t, { gesture, speaking: false });
    drawStickmanV2(ctx, 1585, H * 0.685, 1.55, t, { pose, alpha: hp, look: -0.7, parallax: true, contact: { x: 1428, y: footY - 6, hand: 'palm' } }, 33);
  }
}

// ── the inflation chart (AM Best + arXiv) ────────────────────────────────────

export function inflationChartScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'down', false, true);
  uKicker(ctx, s.arxiv ? 'THE SELF-CORRECTION · THE WIDE FINDING' : 'THE MEASUREMENT · SEVERITY VS INFLATION', t, 96);
  const st = g.stageT;
  const px0 = W * 0.10, py0 = H * 0.22, pw = W * 0.52, ph = H * 0.42;
  const chartP = clamp01(st / 700);
  if (chartP > 0) {
    ctx.save();
    ctx.globalAlpha = chartP;
    card(ctx, px0, py0, pw, ph, { r: 10 });
    // the ledger grid
    ctx.strokeStyle = rgba(PALETTE.ink, 0.12);
    ctx.lineWidth = 1.4;
    for (let r = 0; r <= 4; r++) {
      const gy = py0 + 30 + (ph - 60) * (r / 4);
      ctx.beginPath();
      ctx.moveTo(px0 + 30, gy);
      ctx.lineTo(px0 + pw - 30, gy);
      ctx.stroke();
    }
    // the axes labels
    setFont(ctx, 28, 600);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = 'right';
    const isArxiv = !!s.arxiv;
    for (let r = 0; r <= 4; r++) {
      const v = isArxiv ? [1, 1.4, 1.8, 2.2, 2.6][r] : [0, 3, 6, 9, 12][r];
      ctx.fillText(String(v) + (isArxiv ? '×' : '%'), px0 + 24, py0 + 30 + (ph - 60) * (r / 4) + 8);
    }
    // the series — severity vs (arxiv: the doubling curve | cpi 2.7%)
    const draw = (pts: [number, number][], col: string, weight: number, fillP: number): void => {
      const n = pts.length - 1;
      const drawnN = n * easeOutCubic(fillP);
      ctx.strokeStyle = col;
      ctx.lineWidth = weight;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        if (i > drawnN) break;
        const gx = px0 + 40 + (pw - 80) * (i / n);
        const gy = py0 + 30 + (ph - 60) * (1 - pts[i][1]);
        if (i === 0) ctx.moveTo(gx, gy);
        else ctx.lineTo(gx, gy);
      }
      ctx.stroke();
    };
    if (isArxiv) {
      // the doubling curve: verdict severity index 2020→2024 (1.0 → 2.2×)
      draw([[0, 0.0], [1, 0.10], [2, 0.16], [3, 0.38], [4, 0.72]], PALETTE.down, 8, clamp01((st - 600) / 1600));
    } else {
      // severity +11.1%/yr vs CPI 2.7%/yr over a decade
      const sev: [number, number][] = [];
      const cpi: [number, number][] = [];
      for (let i = 0; i <= 10; i++) {
        sev.push([i, Math.min(1, (Math.pow(1.111, i) - 1) / 1.4)]);
        cpi.push([i, Math.min(1, (Math.pow(1.027, i) - 1) / 1.4)]);
      }
      draw(sev, PALETTE.down, 8, clamp01((st - 600) / 1600));
      draw(cpi, PALETTE.up, 6, clamp01((st - 1300) / 1200));
      // the gap arrow
      const gapP = clamp01((st - 2100) / 600);
      if (gapP > 0) {
        ctx.globalAlpha = chartP * gapP;
        setFont(ctx, 32, 700);
        ctx.fillStyle = PALETTE.down;
        ctx.textAlign = 'left';
        ctx.fillText('4× FASTER', px0 + pw * 0.52, py0 + ph * 0.28);
      }
    }
    // the legend
    setFont(ctx, 30, 700);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.down;
    ctx.fillText(isArxiv ? 'VERDICT SEVERITY (INDEX)' : 'CLAIM SEVERITY +11.1%/YR', px0 + 44, py0 + ph + 44);
    if (!isArxiv) {
      ctx.fillStyle = PALETTE.up;
      ctx.fillText('GENERAL INFLATION +2.7%/YR', px0 + 44, py0 + ph + 84);
    }
    ctx.restore();
    registerHeroObject(String(g.s.sceneKey ?? 'chart'), 'inflation-chart', pw, ph, W, H);
  }
  // the reading column
  {
    const rp = clamp01((st - 900) / 600);
    if (rp > 0) {
      ctx.save();
      ctx.globalAlpha = rp;
      const rx = px0 + pw + 60;
      const rw = W - rx - W * 0.185;
      setFont(ctx, 44, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'left';
      const head = s.arxiv ? 'The tide rises across\nthe whole harbor.' : 'The claims your umbrella pays\ngrow ~4× faster.';
      head.split('\n').forEach((ln, i) => ctx.fillText(ln, rx, py0 + 60 + i * 56));
      setFont(ctx, 32, 400);
      ctx.fillStyle = PALETTE.inkSoft;
      const body = s.arxiv
        ? 'Social inflation lifts moderate losses much as it lifts nuclear ones. Severity more than doubled 2020–24 — strongest where tort caps are absent.'
        : 'Set the coverage once, never revisit it, and the protection quietly shrinks while the premium stays flat.';
      const bl = wrapText(ctx, body, rw, 32, 400).slice(0, 5);
      drawTextStack(ctx, bl, rx, py0 + 200, 32, { weight: 400, fg: PALETTE.inkSoft, maxWidth: rw, registerId: 'chart:body' });
      ctx.restore();
    }
  }
  sideHost(g, W * 0.875, {
    gesture: 'present', seed: 15, rig: 1.42, faceDir: 'left',
    datum: { x: px0, y: py0, w: pw, h: ph, hand: 'point' },
    groundY: H * 0.645,
  });
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── the coverage tower ───────────────────────────────────────────────────────

export function coverageTowerScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'up', true, true);
  uKicker(ctx, s.tightening ? 'THE TOWER · TIGHTER EVERY YEAR' : 'THE FIRST LINE OF DEFENSE · TYPICAL LIMITS', t, 96);
  const st = g.stageT;
  const tx = W * 0.14, tw = W * 0.44;
  // the base — the primary policies
  const baseP = clamp01(st / 600);
  if (baseP > 0) {
    ctx.save();
    ctx.globalAlpha = baseP;
    ctx.translate(0, (1 - easeOutCubic(baseP)) * 30);
    // the PRIMARY slab — a thin base
    const by = H * 0.52, bh = 110;
    card(ctx, tx, by, tw, bh, { r: 8 });
    ctx.fillStyle = PALETTE.up;
    ctx.font = `700 34px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PRIMARY — HOMEOWNERS + AUTO', tx + 28, by + 38);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 52px ${FONT_DISPLAY}`;
    ctx.fillText('$300K–$500K', tx + 28, by + 86);
    registerRect('tower:primary', tx, by, tw, bh);
    ctx.restore();
  }
  // the gap — the distance one serious injury crosses
  {
    const gp = clamp01((st - 700) / 700);
    if (gp > 0 && !s.tightening) {
      ctx.save();
      ctx.globalAlpha = gp;
      // the exposure arrow climbing past the base
      ctx.strokeStyle = PALETTE.down;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const ax = tx + tw * 0.72;
      ctx.moveTo(ax, H * 0.52 + 80);
      ctx.lineTo(ax, H * 0.52 - 130 * easeOutCubic(gp));
      ctx.stroke();
      ctx.fillStyle = PALETTE.down;
      ctx.beginPath();
      ctx.moveTo(ax - 12, H * 0.52 - 130 * easeOutCubic(gp) - 4);
      ctx.lineTo(ax + 12, H * 0.52 - 130 * easeOutCubic(gp) - 4);
      ctx.lineTo(ax, H * 0.52 - 130 * easeOutCubic(gp) - 26);
      ctx.closePath();
      ctx.fill();
      setFont(ctx, 30, 700);
      ctx.textAlign = 'left';
      ctx.fillText('ONE SERIOUS INJURY', ax + 26, H * 0.52 - 110);
      ctx.restore();
    }
  }
  // the umbrella line — dashed where most families have nothing
  {
    const up = clamp01((st - 1300) / 700);
    if (up > 0) {
      ctx.save();
      ctx.globalAlpha = up;
      const uy = H * 0.30;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.85);
      ctx.lineWidth = 4;
      ctx.setLineDash(s.tightening ? [4, 10] : [16, 12]);
      ctx.beginPath();
      ctx.moveTo(tx, uy);
      ctx.lineTo(tx + tw, uy);
      ctx.stroke();
      ctx.setLineDash([]);
      drawK(ctx, tx + tw - 60, uy - 66, 42, 4, rgba(PALETTE.gold, 0.9), clamp01(up * 1.4));
      ctx.fillStyle = PALETTE.goldInk;
      setFont(ctx, 32, 700);
      ctx.textAlign = 'left';
      ctx.fillText(s.tightening ? 'THE UMBRELLA — TIGHT CAPACITY ABOVE $25M' : 'THE UMBRELLA LAYER — WHERE 74% HAVE NOTHING', tx + 8, uy - 18);
      ctx.restore();
      registerRect('tower:umbrella', tx, uy - 12, tw, 24);
    }
  }
  // the reading column
  {
    const rp = clamp01((st - 400) / 600);
    if (rp > 0) {
      ctx.save();
      ctx.globalAlpha = rp;
      const rx = tx + tw + 80;
      const rw = W - rx - W * 0.19;
      setFont(ctx, 44, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'left';
      const head = s.tightening
        ? 'Fifty million wanted.\nTwenty-five sold.'
        : 'One exhausts it.\nThe umbrella begins above it.';
      head.split('\n').forEach((ln, i) => ctx.fillText(ln, rx, H * 0.24 + i * 56));
      setFont(ctx, 32, 400);
      ctx.fillStyle = PALETTE.inkSoft;
      const body = s.tightening
        ? 'Underlying limits must rise first, capacity above $25M is tight, and the carrier may be one you have never heard of.'
        : 'Standard policies cap personal liability at $300–500K — what the primary pays before any umbrella begins. One serious injury can exhaust it.';
      const bl = wrapText(ctx, body, rw, 32, 400).slice(0, 5);
      drawTextStack(ctx, bl, rx, H * 0.24 + 150, 32, { weight: 400, fg: PALETTE.inkSoft, maxWidth: rw, registerId: 'tower:body' });
      ctx.restore();
    }
  }
  sideHost(g, W * 0.88, {
    gesture: 'present', seed: 18, rig: 1.42, faceDir: 'left',
    datum: { x: tx, y: H * 0.28, w: tw, h: H * 0.35, hand: 'point' },
    groundY: H * 0.645,
  });
}

// ── the plain-English card ───────────────────────────────────────────────────

export function plainCardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, g.chapterTone ?? 'up', 0.85, null, { furniture: false });
  const st = g.stageT;
  const tone = (s.tone as string) ?? 'gold';
  const wide = !!s.wide;
  const cw = wide ? W * 0.72 : W * 0.60;
  const cx0 = (W - cw) / 2;
  const cy0 = H * 0.185;
  const ch = wide ? H * 0.50 : H * 0.46;
  const ap = clamp01(st / 520);
  if (ap > 0) {
    ctx.save();
    ctx.globalAlpha = ap;
    ctx.translate(0, (1 - easeOutCubic(ap)) * 34);
    const scale = 0.96 + 0.04 * easeOutBack(ap);
    ctx.translate(cx0 + cw / 2, cy0 + ch / 2);
    ctx.scale(scale, scale);
    ctx.translate(-(cx0 + cw / 2), -(cy0 + ch / 2));
    card(ctx, cx0, cy0, cw, ch, { r: 10, tint: tone === 'down' ? PALETTE.down : undefined });
    // the IN PLAIN TERMS tab — inside the card, top-left
    qChip(ctx, 'IN PLAIN TERMS', cx0 + 40, cy0 + 20, { tone, size: 28 });
    // the wax-seal accent
    ctx.save();
    ctx.globalAlpha = ap;
    ctx.strokeStyle = rgba(PALETTE.gold, 0.7);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx0 + cw - 66, cy0 + 66, 26, 0, Math.PI * 2);
    ctx.stroke();
    drawK(ctx, cx0 + cw - 66, cy0 + 56, 17, 3, rgba(PALETTE.gold, 0.8), 1);
    ctx.restore();
    // the headline
    setFont(ctx, 62, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    const hl = wrapText(ctx, String(s.headline ?? ''), cw - 96, 62, 700).slice(0, 2);
    hl.forEach((ln, i) => ctx.fillText(ln, cx0 + 48, cy0 + 128 + i * 70));
    // the brass rule
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, cx0 + 48, cy0 + 128 + hl.length * 70 - 40, 96, 6, 3);
    ctx.fill();
    // the body
    setFont(ctx, 36, 400);
    const bl = wrapText(ctx, String(s.body ?? ''), cw - 96, 36, 400).slice(0, 6);
    drawTextStack(ctx, bl, cx0 + 48, cy0 + 128 + hl.length * 70 + 40, 36, { weight: 400, fg: PALETTE.inkSoft, maxWidth: cw - 96, registerId: 'plain:body' });
    ctx.restore();
    registerHeroObject(String(g.s.sceneKey ?? 'plain'), 'plain-card', cw, ch, W, H);
    if (st > 300 && st < 560) impactRing(ctx, cx0 + cw / 2, cy0 + ch / 2, st, 300, 240, 1.3);
  }
  void tone;
}
