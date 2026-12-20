/**
 * U — THE PRIVATE ARCHIVE SCENES, part two.
 * The measured chapters: the survey cards, the case files, the follow-form
 * courtroom, the named-insured registry, valuation drift, the frontier
 * market, the steelman, the receivable framing, and THE COVERAGE TIE-OUT.
 */

import { SceneCtx, declareOnScreenHeadline } from './scene-context';
import { clamp01, easeOutCubic, easeOutBack, hash01, hashStr, landIn } from './easing';
import { entranceOffset } from './effects';
import {
  PALETTE, rgba, paintBg, scenePlate, card, chip, chipWidth,
  roundRect, FONT_DISPLAY, FONT_UI,
  TYPE_FLOOR, LABEL_FLOOR, drawTextStack, setFont,
} from './theme';
import { impactRing, sparkles, microShake, drawK3D, drawK, camState, depthShift, strikeScale } from './effects';
import { registerRect, registerText, declareHostContact } from './collision';
import { registerHeroObject } from './composition';
import { drawStickmanV2, talkAt } from './stickman-v2';
import { Stickman, POSES, blendPose } from './stickman';
import { sourceTag, sceneTitle, wrapText, countUp, parseNumericLabel, formatNumericLabel } from './charts';
import { sideHost, qChip, uKicker, archBg, documentSheet } from './scenes-umbrella';
import { HERO } from './perception';

// ── the survey cards (hero + chips) ──────────────────────────────────────────

export function statCardsScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, g.chapterTone ?? 'up', 0.95, 'ledger', { furniture: true });
  sceneTitle(ctx, String((s as { sceneTitle?: string }).sceneTitle ?? 'The numbers, plainly'), 180, 220, clamp01(t / 600));
  {
    const shake = microShake(t, 1300);
    if (shake.dx !== 0 || shake.dy !== 0) ctx.translate(shake.dx, shake.dy);
  }
  const cards = (s.cards as any[]) || [];
  const heroI = Number.isFinite(s.heroIndex) ? Number(s.heroIndex) : cards.length - 1;
  const hero = cards[heroI] ?? { big: '', label: '', tone: 'gold' };
  const chips = cards.slice(0, heroI);
  const heroDepth = depthShift(0.7);
  const chipDepth = depthShift(0.55);
  const hx0 = 200, hy0 = H * 0.22, hw = 1120, hh = 380;
  registerRect('statCards:hero', hx0 + heroDepth.dx, hy0 + heroDepth.dy, hw, hh);
  registerHeroObject(String(g.beat.scene.sceneKey ?? g.beat.scene.type), 'hero-card', hw, hh, W, H);
  ctx.save();
  ctx.translate(heroDepth.dx, heroDepth.dy);
  const heroP = clamp01((t - 300) / 900);
  card(ctx, hx0, hy0, hw, hh, { r: 10, tint: hero.tone === 'down' ? PALETTE.down : undefined });
  // the living sheen — one light pass per spoken sentence
  if (heroP > 0.2) {
    const sheenT = (g.sentenceOnsetT / 2400) % 1;
    const sheenX = hx0 - 300 + sheenT * (hw + 900);
    const sh = ctx.createLinearGradient(sheenX - 240, hy0, sheenX + 240, hy0 + hh);
    sh.addColorStop(0, 'rgba(255,255,255,0)');
    sh.addColorStop(0.5, `rgba(255,255,255,${0.12 * heroP})`);
    sh.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.fillStyle = sh;
    roundRect(ctx, hx0, hy0, hw, hh, 10);
    ctx.fill();
    ctx.restore();
  }
  if (heroP > 0) {
    ctx.save();
    ctx.globalAlpha = heroP;
    // the hero numeral — counts, centered
    let bigSize = 190;
    setFont(ctx, bigSize, 700);
    const targetW = (hw - 160) * 0.62;
    if (ctx.measureText(String(hero.big)).width < targetW) {
      while (ctx.measureText(String(hero.big)).width < targetW && bigSize < 252) {
        bigSize += 4;
        setFont(ctx, bigSize, 700);
      }
    }
    while (ctx.measureText(String(hero.big)).width > hw - 160 && bigSize > 100) {
      bigSize -= 4;
      setFont(ctx, bigSize, 700);
    }
    ctx.textAlign = 'center';
    const ncx = hx0 + hw / 2, ncy = hy0 + 232;
    const reFlash = heroP >= 1 && g.speaking ? 1 : 0;
    const sentPop = g.sentenceIndex >= 1 ? Math.sin(Math.PI * clamp01(g.sentenceOnsetT / 420)) : 0;
    const popAmp = Math.max(0.045 * reFlash * (g.speaking ? 1 : 0), 0.09 * sentPop);
    const parsedHero = parseNumericLabel(String(hero.big));
    const heroTxt = parsedHero && !/[A-Za-z]/.test(String(hero.big))
      ? countUp(400, 900, t, 0, parsedHero.value, (v) => formatNumericLabel(parsedHero, v))
      : String(hero.big);
    if (popAmp > 0.001) {
      ctx.save();
      ctx.translate(ncx, ncy - 76);
      ctx.scale(1 + popAmp, 1 + popAmp);
      ctx.translate(-ncx, -(ncy - 76));
      ctx.fillStyle = hero.tone === 'down' ? PALETTE.down : PALETTE.goldInk;
      ctx.fillText(heroTxt, ncx, ncy);
      ctx.restore();
    } else {
      ctx.fillStyle = hero.tone === 'down' ? PALETTE.down : PALETTE.goldInk;
      ctx.fillText(heroTxt, ncx, ncy);
    }
    setFont(ctx, bigSize, 700);
    const bigW = ctx.measureText(heroTxt).width;
    registerText('statCards:heroBig', ncx - bigW / 2 - 6, ncy - bigSize * 0.82, bigW + 12, bigSize * 0.98);
    // the label
    setFont(ctx, 40, 600);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.inkSoft;
    const labelLines = wrapText(ctx, String(hero.label ?? ''), hw - 140, 40, 600).slice(0, 2);
    labelLines.forEach((ln, j) => ctx.fillText(ln, hx0 + hw / 2, hy0 + 306 + j * (40 + 8)));
    ctx.textAlign = 'left';
    ctx.restore();
  }
  impactRing(ctx, hx0 + hw * 0.35, hy0 + 180, t, 1300, 190);
  if (t > 1300 && t < 2200) sparkles(ctx, hx0 + hw * 0.35, hy0 + 180, t, t - 1300, { count: 9, radius: 150 });
  if (g.sentenceIndex >= 1 && g.sentenceOnsetT < 380) {
    impactRing(ctx, hx0 + hw / 2, hy0 + 232, g.sentenceOnsetT, 0, 210, 1.05, PALETTE.gold);
  }
  ctx.restore();
  // the demoted chips
  ctx.save();
  ctx.translate(chipDepth.dx, chipDepth.dy);
  chips.forEach((c, i) => {
    const cp2 = clamp01((t - 1500 - i * 550) / 700);
    if (cp2 <= 0) return;
    const cx2 = 200 + i * 580;
    const cy2 = hy0 + hh + 18;
    ctx.save();
    ctx.globalAlpha = cp2;
    registerRect(`statCards:chip${i}`, cx2, cy2, 540, 84);
    const sq = landIn(1500 + i * 550, 620, t);
    if (sq.scale !== 1) {
      ctx.translate(cx2 + 270, cy2 + 42);
      ctx.scale(sq.scale, sq.scale);
      ctx.translate(-(cx2 + 270), -(cy2 + 42));
    }
    ctx.fillStyle = PALETTE.white;
    roundRect(ctx, cx2, cy2, 540, 84, 42);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = c.tone === 'down' ? rgba(PALETTE.down, 0.5) : c.tone === 'gold' ? rgba(PALETTE.gold, 0.5) : rgba(PALETTE.sage, 0.5);
    roundRect(ctx, cx2, cy2, 540, 84, 42);
    ctx.stroke();
    setFont(ctx, 62, 700);
    ctx.textAlign = 'left';
    ctx.fillStyle = c.tone === 'down' ? PALETTE.down : c.tone === 'gold' ? PALETTE.goldInk : PALETTE.ink;
    const parsedChip = parseNumericLabel(String(c.big));
    const chipTxt = parsedChip && !/[A-Za-z]/.test(String(c.big))
      ? countUp(1500 + i * 550 + 700, 900, t, 0, parsedChip.value, (v) => formatNumericLabel(parsedChip, v))
      : String(c.big);
    const bw = ctx.measureText(chipTxt).width;
    ctx.fillText(chipTxt, cx2 + 34, cy2 + 58);
    registerText(`statCards:chipBig${i}`, cx2 + 30, cy2 + 10, bw + 10, 56);
    setFont(ctx, 30, 600);
    ctx.fillStyle = 'rgba(38,32,26,0.92)';
    const short0 = String(c.label ?? '').split(' · ')[0];
    let lSize = 30;
    setFont(ctx, lSize, 600);
    let gl = wrapText(ctx, short0, 540 - 84 - bw - 22 - 20, lSize, 600);
    while (gl.length > 2 && lSize > 24) {
      lSize -= 2;
      setFont(ctx, lSize, 600);
      gl = wrapText(ctx, short0, 540 - 84 - bw - 22 - 20, lSize, 600);
    }
    gl.slice(0, 2).forEach((ln, li) => {
      ctx.fillText(ln, cx2 + 34 + bw + 22, cy2 + (gl.length > 1 ? 36 : 54) + li * 30);
    });
    ctx.restore();
  });
  ctx.restore();
  sourceTag(ctx, W, s.source as string, H - 60);
  sideHost(g, 1480, {
    gesture: 'pointL', seed: 19, rig: 1.5, faceDir: 'left', groundY: H * 0.615,
    datum: { x: hx0, y: hy0, w: hw, h: hh, hand: 'palm' },
  });
  declareHostContact('statCards:hero');
}

// ── the concern split ────────────────────────────────────────────────────────

export function concernSplitScene(g: SceneCtx): void {
  const { ctx, W, H, t } = g;
  archBg(g, 'up', false, true);
  uKicker(ctx, 'THE WORRY, MEASURED · REAL AND SHALLOW', t, 96);
  const st = g.stageT;
  const panels = [
    { head: '3 IN 4', sub: 'express at least some concern about a judgment', tone: 'gold', x: W * 0.115 },
    { head: '6 IN 10', sub: 'are only slightly concerned — or not at all', tone: 'down', x: W * 0.525 },
  ];
  panels.forEach((P2, i) => {
    const pp = clamp01((st - 260 - i * 700) / 660);
    if (pp <= 0) return;
    const py = H * 0.185, pw = W * 0.36, ph = H * 0.36;
    ctx.save();
    ctx.globalAlpha = pp;
    ctx.translate(0, (1 - easeOutCubic(pp)) * 36);
    card(ctx, P2.x, py, pw, ph, { r: 10, tint: P2.tone === 'down' ? PALETTE.down : undefined });
    ctx.fillStyle = P2.tone === 'down' ? PALETTE.down : PALETTE.goldInk;
    ctx.font = `700 110px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(P2.head, P2.x + 36, py + 150);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `600 ${LABEL_FLOOR}px ${FONT_UI}`;
    const sl = wrapText(ctx, P2.sub, pw - 72, LABEL_FLOOR, 600).slice(0, 3);
    drawTextStack(ctx, sl, P2.x + 36, py + 220, LABEL_FLOOR, { weight: 600, fg: PALETTE.ink, maxWidth: pw - 72, registerId: `concern:${i}` });
    ctx.restore();
    registerRect(`concern:panel${i}`, P2.x, py, pw, ph);
  });
  // the verdict line
  const vp = clamp01((st - 1800) / 600);
  if (vp > 0) {
    ctx.save();
    ctx.globalAlpha = vp;
    setFont(ctx, 48, 700, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('The worry is real. And it is shallow.', W / 2, H * 0.66);
    ctx.restore();
    registerText('concern:verdict', W / 2 - 520, H * 0.66 - 52, 1040, 70);
    if (st > 1800 && st < 2060) impactRing(ctx, W / 2, H * 0.66 - 20, st, 1800, 200, 1.3);
  }
  sideHost(g, W * 0.875, {
    gesture: 'present', seed: 22, rig: 1.42, faceDir: 'left',
    groundY: H * 0.645,
    datumList: panels.map((P2) => ({ x: P2.x, y: H * 0.185, w: W * 0.36, h: H * 0.36, hand: 'palm' })),
  });
}

// ── the reasons (34% / 33%) ──────────────────────────────────────────────────

export function reasonChipsScene(g: SceneCtx): void {
  const { ctx, W, H, t } = g;
  archBg(g, 'up', false, true);
  uKicker(ctx, 'WHY THEY SKIPPED IT · THE TWO ANSWERS', t, 96);
  const st = g.stageT;
  const reasons = [
    { big: '34%', label: 'say the risk is low', plain: '"It will not happen to me."', tone: 'gold' },
    { big: '33%', label: 'say legal strategies reduce the need', plain: '"If it does, I have good lawyers."', tone: 'down' },
  ];
  reasons.forEach((R, i) => {
    const rp = clamp01((st - 300 - i * 800) / 680);
    if (rp <= 0) return;
    const rx = W * (0.115 + i * 0.42), ry = H * 0.20, rw = W * 0.34, rh = H * 0.38;
    ctx.save();
    ctx.globalAlpha = rp;
    ctx.translate(0, (1 - easeOutCubic(rp)) * 36);
    card(ctx, rx, ry, rw, rh, { r: 10, tint: R.tone === 'down' ? PALETTE.down : undefined });
    ctx.fillStyle = R.tone === 'down' ? PALETTE.down : PALETTE.goldInk;
    ctx.font = `700 120px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(R.big, rx + 34, ry + 160);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `600 ${LABEL_FLOOR}px ${FONT_UI}`;
    const ll = wrapText(ctx, R.label, rw - 68, LABEL_FLOOR, 600).slice(0, 2);
    drawTextStack(ctx, ll, rx + 34, ry + 230, LABEL_FLOOR, { weight: 600, fg: PALETTE.ink, maxWidth: rw - 68, registerId: `reason:${i}a` });
    // the plain-language footer
    const pp = clamp01((st - 700 - i * 800) / 500);
    if (pp > 0) {
      ctx.globalAlpha = rp * pp;
      ctx.fillStyle = rgba('#FDFAF2', 0.9);
      roundRect(ctx, rx + 30, ry + rh - 92, rw - 60, 64, 10);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.3);
      ctx.lineWidth = 1.6;
      roundRect(ctx, rx + 30, ry + rh - 92, rw - 60, 64, 10);
      ctx.stroke();
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = `600 30px ${FONT_DISPLAY}`;
      ctx.fillText(R.plain, rx + 52, ry + rh - 52);
    }
    ctx.restore();
    registerRect(`reason:card${i}`, rx, ry, rw, rh);
  });
  // the joint diagnosis
  const dp = clamp01((st - 2300) / 600);
  if (dp > 0) {
    ctx.save();
    ctx.globalAlpha = dp;
    setFont(ctx, 42, 600, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('Both assume a lawsuit is managed after it arrives.', W / 2, H * 0.70);
    ctx.restore();
    registerText('reason:diagnosis', W / 2 - 640, H * 0.70 - 48, 1280, 64);
  }
  sideHost(g, W * 0.885, {
    gesture: 'pointL', seed: 24, rig: 1.40, faceDir: 'left',
    groundY: H * 0.645,
    datumList: reasons.map((_, i) => ({ x: W * (0.115 + i * 0.42), y: H * 0.20, w: W * 0.34, h: H * 0.38, hand: 'point' })),
  });
}

// ── the dog-bite case file ───────────────────────────────────────────────────

export function dogbiteCardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'down', true, true);
  uKicker(ctx, 'THE MODERN VERDICT · A CASE FILE', t, 96);
  const st = g.stageT;
  const dx = W * 0.14, dy = H * 0.185, dw = W * 0.42, dh = H * 0.48;
  const ap = clamp01(st / 520);
  if (ap > 0) {
    ctx.save();
    ctx.globalAlpha = ap;
    ctx.translate(0, (1 - easeOutCubic(ap)) * 30);
    documentSheet(ctx, dx, dy, dw, dh, { tab: 'CASE DIGEST · GEORGIA', seal: true });
    // the verdict stamp — the case's one number
    const vs = clamp01((st - 600) / 500);
    if (vs > 0) {
      ctx.save();
      ctx.translate(dx + dw / 2, dy + dh * 0.42);
      ctx.rotate(-0.06);
      const k = 1 + (1 - easeOutBack(vs)) * 0.5;
      ctx.scale(k, k);
      setFont(ctx, 128, 700, FONT_DISPLAY);
      const tw2 = ctx.measureText('$4.2M').width;
      ctx.fillStyle = PALETTE.down;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$4.2M', 0, 0);
      ctx.strokeStyle = PALETTE.down;
      ctx.lineWidth = 7;
      roundRect(ctx, -tw2 / 2 - 40, -78, tw2 + 80, 156, 12);
      ctx.stroke();
      ctx.restore();
      if (st > 600 && st < 860) impactRing(ctx, dx + dw / 2, dy + dh * 0.42, st, 600, 220, HERO.ringScale, PALETTE.down);
    }
    // the facts
    const fp = clamp01((st - 1100) / 600);
    if (fp > 0) {
      ctx.globalAlpha = ap * fp;
      setFont(ctx, 34, 600);
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'left';
      const facts = [
        'PLAINTIFF — an 82-year-old woman',
        'CAUSE — a dog bite',
        'POLICY BESIDE IT — $3M (would have come up short)',
      ];
      drawTextStack(ctx, facts, dx + 34, dy + dh - 120, 34, { weight: 600, fg: PALETTE.ink, maxWidth: dw - 68, registerId: 'dogbite:facts' });
    }
    ctx.restore();
    registerHeroObject(String(g.s.sceneKey ?? 'dogbite'), 'dogbite-card', dw, dh, W, H);
  }
  // the reading column
  const rp = clamp01((st - 900) / 600);
  if (rp > 0) {
    ctx.save();
    ctx.globalAlpha = rp;
    const rx = dx + dw + 70;
    setFont(ctx, 46, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ('Three million sounds\nlike a great deal of money\nuntil you meet the verdict.').split('\n').forEach((ln, i) => ctx.fillText(ln, rx, H * 0.26 + i * 58));
    ctx.restore();
    registerText('dogbite:reading', rx - 4, H * 0.26 - 40, W - rx - W * 0.17, 200);
  }
  sideHost(g, W * 0.885, {
    gesture: 'pointL', seed: 26, rig: 1.42, faceDir: 'left',
    groundY: H * 0.645,
    datum: { x: dx, y: dy, w: dw, h: dh, hand: 'palm' },
  });
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── litigation funding — the money flow ──────────────────────────────────────

export function litFundingScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'down', false, true);
  uKicker(ctx, 'THE INVISIBLE INDUSTRY · THIRD-PARTY LITIGATION FUNDING', t, 96);
  const st = g.stageT;
  const nodes = [
    { x: W * 0.115, y: H * 0.24, label: 'INVESTORS', sub: '$17B deployed globally', tone: 'gold' },
    { x: W * 0.40, y: H * 0.24, label: 'THE FUNDER', sub: 'pays the legal costs', tone: 'down' },
    { x: W * 0.40, y: H * 0.55, label: 'THE PLAINTIFF', sub: 'owes nothing if the case loses', tone: 'up' },
    { x: W * 0.685, y: H * 0.40, label: 'THE VERDICT', sub: 'a share of the award', tone: 'down' },
  ];
  nodes.forEach((N, i) => {
    const np = clamp01((st - 300 - i * 700) / 600);
    if (np <= 0) return;
    ctx.save();
    ctx.globalAlpha = np;
    ctx.translate(0, (1 - easeOutCubic(np)) * 30);
    const nw = 360, nh = 150;
    card(ctx, N.x, N.y, nw, nh, { r: 10, tint: N.tone === 'down' ? PALETTE.down : undefined });
    ctx.fillStyle = N.tone === 'down' ? PALETTE.down : N.tone === 'gold' ? PALETTE.goldInk : PALETTE.up;
    ctx.font = `700 34px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(N.label, N.x + 30, N.y + 44);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `600 28px ${FONT_UI}`;
    const sl = wrapText(ctx, N.sub, nw - 60, 28, 600).slice(0, 2);
    drawTextStack(ctx, sl, N.x + 30, N.y + 92, 28, { weight: 600, fg: PALETTE.inkSoft, maxWidth: nw - 60, registerId: `lit:node${i}` });
    ctx.restore();
    registerRect(`lit:node${i}`, N.x, N.y, 360, 150);
  });
  // the flow lines — money moves left to right
  {
    const fp = clamp01((st - 1000) / 900);
    if (fp > 0) {
      ctx.save();
      ctx.globalAlpha = fp;
      ctx.strokeStyle = rgba(PALETTE.down, 0.7);
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      const seg = easeOutCubic(fp);
      const arrow = (x0: number, y0: number, x1: number, y1: number, p: number): void => {
        const ex = x0 + (x1 - x0) * p, ey = y0 + (y1 - y0) * p;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        if (p > 0.9) {
          const ang = Math.atan2(y1 - y0, x1 - x0);
          ctx.beginPath();
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex - Math.cos(ang - 0.5) * 18, ey - Math.sin(ang - 0.5) * 18);
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex - Math.cos(ang + 0.5) * 18, ey - Math.sin(ang + 0.5) * 18);
          ctx.stroke();
        }
      };
      arrow(nodes[0].x + 360, nodes[0].y + 75, nodes[1].x, nodes[1].y + 75, Math.min(1, seg * 2));
      arrow(nodes[1].x + 180, nodes[1].y + 150, nodes[2].x + 180, nodes[2].y, Math.max(0, Math.min(1, seg * 2 - 0.6)));
      arrow(nodes[1].x + 360, nodes[1].y + 75, nodes[3].x, nodes[3].y + 75, Math.max(0, Math.min(1, seg * 2 - 1)));
      ctx.restore();
      declareHostContact('lit:node0', 'lit:node1', 'lit:node2', 'lit:node3');
    }
  }
  // the plain verdict line
  const vp = clamp01((st - 2400) / 600);
  if (vp > 0) {
    ctx.save();
    ctx.globalAlpha = vp;
    setFont(ctx, 44, 700, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('Someone else pays for the lawsuit — and only wins if it wins big.', W / 2, H * 0.78);
    ctx.restore();
    registerText('lit:verdict', W / 2 - 700, H * 0.78 - 48, 1400, 64);
  }
  sideHost(g, W * 0.90, {
    gesture: 'present', seed: 28, rig: 1.40, faceDir: 'left',
    groundY: H * 0.645,
    datum: { x: W * 0.115, y: H * 0.24, w: W * 0.62 + 360, h: H * 0.50, hand: 'point' },
  });
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── follow form compare (also the admitted vs surplus columns) ───────────────

export function followFormCompareScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'up', false, true);
  uKicker(ctx, s.esMode ? 'ADMITTED VS SURPLUS LINES · THE FUNDAMENTALS' : 'THE TWO PRODUCTS · NOT INTERCHANGEABLE', t, 96);
  const st = g.stageT;
  const isEs = !!s.esMode;
  const cols = isEs
    ? {
        left: { name: 'ADMITTED', tone: 'up', rows: ['Licensed by the state', 'Rates and forms approved', 'GUARANTY FUND BEHIND IT', '$300K–$500K if it fails'] },
        right: { name: 'SURPLUS LINES (E&S)', tone: 'down', rows: ['Not licensed where it sells', 'Sets its own rates and wording', 'EXCLUDED FROM THE GUARANTY FUND', 'You are a creditor if it fails'] },
      }
    : {
        left: { name: 'EXCESS LIABILITY', tone: 'up', rows: ['Follows the underlying form', 'Raises the limit', 'If primary excludes, it excludes', 'HEIGHT only'] },
        right: { name: 'PERSONAL UMBRELLA', tone: 'gold', rows: ['Raises the limit', 'BROADENS the scope', 'Picks up libel · slander · false arrest', 'WIDTH as well as height'] },
      };
  const cw = W * 0.36, gap = W * 0.03, x0 = W * 0.085, cy = H * 0.19, chh = H * 0.44;
  [cols.left, cols.right].forEach((C, i) => {
    const cp = clamp01((st - 380 - i * 420) / 680);
    if (cp <= 0) return;
    const cx = x0 + i * (cw + gap);
    ctx.save();
    ctx.globalAlpha = cp;
    const ent = entranceOffset(cp, hashStr(String(g.s.sceneKey ?? 's') + i), 46);
    ctx.translate(ent.dx, ent.dy);
    card(ctx, cx, cy, cw, chh, { r: 10 });
    // the column head
    ctx.fillStyle = i === 0 ? rgba(PALETTE.up, 0.10) : rgba(PALETTE.gold, 0.14);
    roundRect(ctx, cx, cy, cw, 64, 10);
    ctx.fill();
    let headSize = LABEL_FLOOR;
    ctx.font = `700 ${headSize}px ${FONT_UI}`;
    while (ctx.measureText(C.name).width > cw - 44 && headSize > 28) {
      headSize -= 2;
      ctx.font = `700 ${headSize}px ${FONT_UI}`;
    }
    ctx.fillStyle = i === 0 ? PALETTE.up : PALETTE.goldInk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(C.name, cx + cw / 2, cy + 33);
    // the rows
    C.rows.forEach((row, ri) => {
      const rp = clamp01((st - 800 - i * 420 - ri * 260) / 480);
      if (rp <= 0) return;
      ctx.globalAlpha = cp * rp;
      const ry = cy + 110 + ri * 62;
      const isKey = ri === 2;
      ctx.fillStyle = isKey ? (i === 0 ? rgba(PALETTE.up, 0.14) : rgba(PALETTE.down, 0.10)) : rgba(PALETTE.ink, 0.05);
      roundRect(ctx, cx + 22, ry, cw - 44, 50, 8);
      ctx.fill();
      ctx.fillStyle = isKey ? (i === 0 ? PALETTE.up : PALETTE.down) : PALETTE.ink;
      let rs = 30;
      ctx.font = `600 ${rs}px ${FONT_UI}`;
      while (ctx.measureText(row).width > cw - 88 && rs > 24) {
        rs -= 1;
        ctx.font = `600 ${rs}px ${FONT_UI}`;
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(row, cx + 44, ry + 25);
    });
    ctx.restore();
    registerRect(`ff:col${i}`, cx, cy, cw, chh);
  });
  // the verdict line
  const vp = clamp01((st - 2100) / 600);
  if (vp > 0) {
    ctx.save();
    ctx.globalAlpha = vp;
    setFont(ctx, 46, 700, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(isEs ? 'The capacity moved — the protection narrowed.' : 'Excess makes the wall taller. Umbrella makes it wider.', W / 2, H * 0.72);
    ctx.restore();
    registerText('ff:verdict', W / 2 - 700, H * 0.72 - 52, 1400, 68);
  }
  sideHost(g, W * 0.90, {
    gesture: 'present', seed: 30, rig: 1.40, faceDir: 'left',
    groundY: H * 0.645,
    datumList: [
      { x: x0, y: cy, w: cw, h: chh, hand: 'palm' },
      { x: x0 + cw + gap, y: cy, w: cw, h: chh, hand: 'palm' },
    ],
  });
  registerHeroObject(String(g.s.sceneKey ?? 'ff'), 'compare-cols', cw * 2 + gap, chh, W, H);
}

// ── the courtroom timeline (Patterson-UTI) ───────────────────────────────────

export function courtTimelineScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'gold', true, true);
  uKicker(ctx, 'THE FULL ARC · WON, WON, REVERSED', t, 96);
  const st = g.stageT;
  const events = [
    { label: 'THE TOWER', sub: 'underlying covers "ultimate net loss" — expressly including defense costs', on: !!s.setup, tone: 'up' },
    { label: 'THE REFUSAL', sub: 'Ohio Casualty pays the settlements — refuses the defense fees', on: !!s.dispute, tone: 'down' },
    { label: 'TRIAL + APPEAL', sub: 'two courts: follow form covers defense expenses', on: !!s.wins, tone: 'up' },
    { label: 'TEXAS SUPREME COURT', sub: 'reversed — judgment for Ohio Casualty', on: !!s.reversed, tone: 'down' },
  ];
  const lx = W * 0.14;
  const rowH = 108;
  // the spine
  ctx.save();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.35);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx + 26, H * 0.185);
  ctx.lineTo(lx + 26, H * 0.185 + 4 * rowH + 10);
  ctx.stroke();
  ctx.restore();
  events.forEach((E, i) => {
    const ep = clamp01((st - 200 - i * 850) / 620);
    const on = E.on;
    if (ep <= 0 && !on) return;
    const y = H * 0.185 + i * rowH;
    ctx.save();
    ctx.globalAlpha = on ? Math.max(ep, clamp01(st / 600)) : ep * 0.45;
    // the spine node
    ctx.beginPath();
    ctx.arc(lx + 26, y + 40, on ? 12 : 8, 0, Math.PI * 2);
    ctx.fillStyle = on ? (E.tone === 'down' ? PALETTE.down : PALETTE.up) : rgba(PALETTE.ink, 0.4);
    ctx.fill();
    // the event plate
    const bx = lx + 70, bw = W * 0.44, bh = 88;
    card(ctx, bx, y, bw, bh, { r: 8, tint: on && E.tone === 'down' ? PALETTE.down : undefined, border: on });
    ctx.fillStyle = on ? PALETTE.ink : PALETTE.inkFaint;
    ctx.font = `700 30px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(E.label, bx + 26, y + 30);
    ctx.font = `400 27px ${FONT_UI}`;
    const sl = wrapText(ctx, E.sub, bw - 52, 27, 400).slice(0, 2);
    drawTextStack(ctx, sl, bx + 26, y + 62, 27, { weight: 400, fg: on ? PALETTE.inkSoft : PALETTE.inkFaint, maxWidth: bw - 52, registerId: `court:ev${i}` });
    // the reversal strike
    if (on && E.tone === 'down' && i === 3) {
      const sp = clamp01((st - 200 - 3 * 850 - 500) / 400);
      if (sp > 0) {
        ctx.globalAlpha = sp;
        ctx.strokeStyle = PALETTE.down;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(bx + 16, y + 14);
        ctx.lineTo(bx + bw * 0.24 * easeOutCubic(sp), y + bh - 14);
        ctx.stroke();
        if (sp < 1) impactRing(ctx, bx + bw * 0.12, y + bh / 2, st, 200 + 3 * 850 + 500, 150, HERO.ringScale, PALETTE.down);
      }
    }
    ctx.restore();
    if (on) registerRect(`court:ev${i}`, bx, y, bw, bh);
  });
  sideHost(g, W * 0.87, {
    gesture: 'presentLow', seed: 32, rig: 1.42, faceDir: 'left',
    groundY: H * 0.645,
    datumList: events.map((_, i) => ({ x: lx + 70, y: H * 0.185 + i * rowH, w: W * 0.44, h: 88, hand: 'point' })),
  });
}

// ── the declarations mismatch ────────────────────────────────────────────────

export function declarationsMismatchScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'up', true, true);
  uKicker(ctx, 'THE GAP THAT IS NOT A CLAUSE — IT IS A NAME', t, 96);
  const st = g.stageT;
  // the declarations page — left
  const dw = W * 0.36, dh = H * 0.30;
  const p1 = clamp01(st / 480);
  if (p1 > 0) {
    ctx.save();
    ctx.globalAlpha = p1;
    ctx.translate(0, (1 - easeOutCubic(p1)) * 28);
    documentSheet(ctx, W * 0.09, H * 0.19, dw, dh, { tab: 'POLICY DECLARATIONS' });
    ctx.fillStyle = PALETTE.up;
    ctx.font = `700 34px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.fillText('NAMED INSURED:', W * 0.09 + 30, H * 0.19 + 100);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 40px ${FONT_DISPLAY}`;
    ctx.fillText('John and Jane Doe', W * 0.09 + 30, H * 0.19 + 152);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `400 28px ${FONT_UI}`;
    ctx.fillText('personal activities · personally owned property', W * 0.09 + 30, H * 0.19 + 208);
    ctx.restore();
    registerRect('dec:left', W * 0.09, H * 0.19, dw, dh);
  }
  // the deed — right
  const p2 = clamp01((st - 400) / 480);
  if (p2 > 0) {
    ctx.save();
    ctx.globalAlpha = p2;
    ctx.translate(0, (1 - easeOutCubic(p2)) * 28);
    documentSheet(ctx, W * 0.55, H * 0.19, dw, dh, { tab: 'THE DEED' });
    ctx.fillStyle = PALETTE.goldInk;
    ctx.font = `700 34px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.fillText('OWNER OF RECORD:', W * 0.55 + 30, H * 0.19 + 100);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 40px ${FONT_DISPLAY}`;
    ctx.fillText('Doe Holdings LLC', W * 0.55 + 30, H * 0.19 + 152);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `400 28px ${FONT_UI}`;
    ctx.fillText('a separate legal person', W * 0.55 + 30, H * 0.19 + 208);
    ctx.restore();
    registerRect('dec:right', W * 0.55, H * 0.19, dw, dh);
  }
  // the connector — dashed, and it FAILS
  {
    const cp = clamp01((st - 900) / 700);
    if (cp > 0) {
      ctx.save();
      ctx.globalAlpha = cp;
      const y1 = H * 0.19 + dh * 0.55, y2 = H * 0.19 + dh * 0.55;
      ctx.strokeStyle = rgba(PALETTE.ink, 0.45);
      ctx.lineWidth = 3.4;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.moveTo(W * 0.09 + dw + 10, y1);
      ctx.lineTo(W * 0.55 - 10 - (W * 0.46 - dw - 20) * (1 - easeOutCubic(cp)), y2);
      ctx.stroke();
      ctx.setLineDash([]);
      // the failure — the oxblood X where the line should land
      const xp = clamp01((st - 1500) / 400);
      if (xp > 0) {
        const xx = W * 0.55 - 34, xy = y2;
        ctx.globalAlpha = cp * xp;
        ctx.strokeStyle = PALETTE.down;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(xx - 16, xy - 16);
        ctx.lineTo(xx + 16 * easeOutCubic(xp), xy + 16);
        ctx.moveTo(xx + 16, xy - 16);
        ctx.lineTo(xx - 16 * easeOutCubic(xp), xy + 16);
        ctx.stroke();
        if (xp < 1) impactRing(ctx, xx, xy, st, 1500, 120, 1.3, PALETTE.down);
      }
      ctx.restore();
    }
  }
  // the structures — what families actually hold
  if (s.structures) {
    const sp = clamp01((st - 500) / 600);
    if (sp > 0) {
      ctx.save();
      ctx.globalAlpha = sp;
      const chips = ['THE HOUSE — IN AN LLC', 'RENTALS — FAMILY PARTNERSHIP', 'ASSETS — IRREVOCABLE TRUST'];
      chips.forEach((c, i) => {
        qChip(ctx, c, W * 0.09 + 8, H * 0.545 + i * 66, { tone: 'gold', size: 28, land: { t0: 500 + i * 200, t: st } });
      });
      ctx.restore();
    }
  }
  // the trap — the verdict stamp
  if (s.trap) {
    const tp = clamp01((st - 700) / 520);
    if (tp > 0) {
      ctx.save();
      ctx.translate(W * 0.735, H * 0.585);
      ctx.rotate(-0.05);
      const k = 1 + (1 - easeOutBack(tp)) * 0.4;
      ctx.scale(k, k);
      setFont(ctx, 56, 700, FONT_DISPLAY);
      const txt = 'NOT A NAMED INSURED';
      const tw2 = ctx.measureText(txt).width;
      ctx.fillStyle = PALETTE.down;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 0);
      ctx.strokeStyle = PALETTE.down;
      ctx.lineWidth = 6;
      roundRect(ctx, -tw2 / 2 - 30, -46, tw2 + 60, 92, 10);
      ctx.stroke();
      ctx.restore();
      if (st > 700 && st < 940) impactRing(ctx, W * 0.735, H * 0.585, st, 700, 200, HERO.ringScale, PALETTE.down);
      registerText('dec:trap', W * 0.735 - 320, H * 0.585 - 48, 640, 96);
    }
  }
  sideHost(g, W * 0.90, {
    gesture: 'present', seed: 34, rig: 1.40, faceDir: 'left',
    groundY: H * 0.645,
    datumList: [
      { x: W * 0.09, y: H * 0.19, w: dw, h: dh, hand: 'palm' },
      { x: W * 0.55, y: H * 0.19, w: dw, h: dh, hand: 'palm' },
    ],
  });
  declareHostContact('dec:left', 'dec:right');
}

// ── the five-property LLC denial ─────────────────────────────────────────────

export function llcDenialScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'down', true, true);
  uKicker(ctx, 'THE VENBROOK CASE · FIVE PROPERTIES, ONE LLC, NO COVER', t, 96);
  const st = g.stageT;
  // the umbrella above — and the denial letter
  const up = clamp01(st / 600);
  if (up > 0) {
    ctx.save();
    ctx.globalAlpha = up;
    drawK(ctx, W * 0.5, H * 0.30, 60, 5, rgba(PALETTE.gold, 0.9), clamp01(up * 1.4));
    ctx.fillStyle = PALETTE.goldInk;
    ctx.font = `700 30px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE PERSONAL UMBRELLA', W * 0.5, H * 0.175);
    ctx.restore();
  }
  // the five property tiles inside the LLC
  const tiles: number[] = [0, 1, 2, 3, 4];
  const tw2 = 170, gap = 26;
  const x0 = W * 0.5 - (tiles.length * tw2 + (tiles.length - 1) * gap) / 2;
  const ty = H * 0.385;
  // the LLC box
  const bp = clamp01((st - 300) / 600);
  if (bp > 0) {
    ctx.save();
    ctx.globalAlpha = bp;
    ctx.strokeStyle = rgba(PALETTE.ink, 0.55);
    ctx.lineWidth = 3;
    roundRect(ctx, x0 - 34, ty - 30, tiles.length * tw2 + (tiles.length - 1) * gap + 68, tw2 + 130, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 30px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('DOE PROPERTY HOLDINGS LLC', x0 - 14, ty - 44);
    ctx.restore();
    registerRect('llc:box', x0 - 34, ty - 60, tiles.length * tw2 + (tiles.length - 1) * gap + 68, tw2 + 140);
  }
  tiles.forEach((_, i) => {
    const tp = clamp01((st - 500 - i * 220) / 420);
    if (tp <= 0) return;
    const x = x0 + i * (tw2 + gap);
    ctx.save();
    ctx.globalAlpha = tp;
    const isClaim = i === 2;
    card(ctx, x, ty, tw2, tw2, { r: 8, tint: isClaim ? PALETTE.down : undefined });
    // the little house
    ctx.strokeStyle = isClaim ? PALETTE.down : PALETTE.ink;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    const hx = x + tw2 / 2, hy = ty + tw2 * 0.42;
    ctx.moveTo(hx - 34, hy + 6);
    ctx.lineTo(hx, hy - 30);
    ctx.lineTo(hx + 34, hy + 6);
    ctx.stroke();
    ctx.strokeRect(hx - 24, hy + 6, 48, 30);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `600 24px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText(isClaim ? 'CLAIM' : `PROP ${i + 1}`, hx, ty + tw2 - 16);
    ctx.restore();
    registerRect(`llc:tile${i}`, x, ty, tw2, tw2);
  });
  // the denial letter — the umbrella does not respond
  const dp = clamp01((st - 1900) / 600);
  if (dp > 0) {
    ctx.save();
    ctx.globalAlpha = dp;
    ctx.translate(0, (1 - easeOutCubic(dp)) * 30);
    const dw2 = W * 0.44;
    documentSheet(ctx, W * 0.5 - dw2 / 2, H * 0.60, dw2, H * 0.17, { tab: 'THE DENIAL' });
    setFont(ctx, 30, 600);
    ctx.fillStyle = PALETTE.down;
    ctx.textAlign = 'left';
    ctx.fillText('Denied — not excluded, not the limit.', W * 0.5 - dw2 / 2 + 30, H * 0.60 + 74);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('The LLC that owns the property is not a named insured.', W * 0.5 - dw2 / 2 + 30, H * 0.60 + 118);
    ctx.restore();
    registerHeroObject(String(g.s.sceneKey ?? 'llc'), 'llc-denial', dw2, H * 0.17, W, H);
    if (st > 1900 && st < 2160) impactRing(ctx, W * 0.5, H * 0.68, st, 1900, 220, HERO.ringScale, PALETTE.down);
  }
  sideHost(g, W * 0.905, {
    gesture: 'pointL', seed: 36, rig: 1.38, faceDir: 'left',
    groundY: H * 0.645,
    datum: { x: x0 - 34, y: ty - 60, w: tiles.length * tw2 + (tiles.length - 1) * gap + 68, h: tw2 + 140, hand: 'point' },
  });
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── the entity / endorsement table ───────────────────────────────────────────

export function entityTableScene(g: SceneCtx): void {
  const { ctx, W, H, t } = g;
  archBg(g, 'up', false, true);
  uKicker(ctx, 'THE FIX IS MECHANICAL · TITLE MUST MATCH POLICY', t, 96);
  const st = g.stageT;
  const rows = [
    { s: 'THE HOLDING COMPANY', a: 'Add as named insured — by endorsement' },
    { s: 'THE REAL-ESTATE LLC', a: 'Add as named insured — every property entity' },
    { s: 'THE FAMILY PARTNERSHIP', a: 'Add as named insured — rentals and assets' },
    { s: 'THE TRUST', a: 'Confirm the trustee and the trust are scheduled' },
  ];
  const rx = W * 0.10, ry = H * 0.20, rw = W * 0.62;
  const rh = 78;
  rows.forEach((R, i) => {
    const rp = clamp01((st - 300 - i * 560) / 560);
    if (rp <= 0) return;
    const y = ry + i * (rh + 12);
    ctx.save();
    ctx.globalAlpha = rp;
    ctx.translate((1 - easeOutBack(rp)) * 44, 0);
    ctx.fillStyle = i % 2 === 0 ? rgba('#FDFAF2', 0.9) : rgba(PALETTE.goldWash, 0.55);
    roundRect(ctx, rx, y, rw, rh, 8);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.4);
    ctx.lineWidth = 1.6;
    roundRect(ctx, rx, y, rw, rh, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 30px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(R.s, rx + 26, y + 28);
    ctx.fillStyle = PALETTE.up;
    ctx.font = `600 27px ${FONT_UI}`;
    ctx.fillText(R.a, rx + 26, y + 60);
    // the check tick
    const cp = clamp01((st - 300 - i * 560 - 320) / 300);
    if (cp > 0) {
      ctx.strokeStyle = PALETTE.up;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx + rw - 62, y + rh / 2);
      ctx.lineTo(rx + rw - 48, y + rh / 2 + 12 * cp);
      ctx.lineTo(rx + rw - 30, y + rh / 2 - 14 * cp);
      ctx.stroke();
    }
    ctx.restore();
    registerRect(`et:row${i}`, rx, y, rw, rh);
  });
  // the law line
  const lp = clamp01((st - 2600) / 600);
  if (lp > 0) {
    ctx.save();
    ctx.globalAlpha = lp;
    setFont(ctx, 42, 700, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.down;
    ctx.fillText('Where title and policy disagree, the policy wins.', W * 0.42, H * 0.80);
    ctx.restore();
    registerText('et:law', W * 0.42 - 560, H * 0.80 - 48, 1120, 64);
  }
  sideHost(g, W * 0.885, {
    gesture: 'present', seed: 38, rig: 1.40, faceDir: 'left',
    groundY: H * 0.645,
    datumList: rows.map((_, i) => ({ x: rx, y: ry + i * (rh + 12), w: rw, h: rh, hand: 'point' })),
  });
}

// ── valuation bars ───────────────────────────────────────────────────────────

export function valuationBarsScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'gold', false, true);
  uKicker(ctx, 'THE SAME HOUSE · TWO NUMBERS', t, 96);
  const st = g.stageT;
  const bx = W * 0.12, bw = W * 0.42;
  const bars = [
    { label: 'MARKET VALUE', v: 1.0, label2: 'what a buyer pays', tone: 'up' },
    { label: 'REPLACEMENT COST', v: 1.25, label2: 'what a builder charges', tone: 'down' },
  ];
  const trackW = bw - 220;
  bars.forEach((B, i) => {
    const bp = clamp01((st - 300 - i * 700) / 700);
    if (bp <= 0) return;
    const y = H * (0.27 + i * 0.23);
    ctx.save();
    ctx.globalAlpha = bp;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 32px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.fillText(B.label, bx, y - 14);
    // the track
    ctx.fillStyle = rgba(PALETTE.ink, 0.08);
    roundRect(ctx, bx, y, trackW, 56, 8);
    ctx.fill();
    // the fill
    const fw = trackW * B.v * easeOutCubic(bp);
    ctx.fillStyle = B.tone === 'down' ? rgba(PALETTE.down, 0.8) : rgba(PALETTE.up, 0.8);
    roundRect(ctx, bx, y, fw, 56, 8);
    ctx.fill();
    // the count-up
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 40px ${FONT_DISPLAY}`;
    ctx.fillText(countUp(300 + i * 700, 700, st, 0, Math.round(B.v * 100), (v) => `${Math.round(v)}%`), bx + trackW + 24, y + 42);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `400 28px ${FONT_UI}`;
    ctx.fillText(B.label2, bx, y + 92);
    ctx.restore();
    registerRect(`val:bar${i}`, bx, y - 20, trackW + 160, 110);
  });
  // the shortfall bracket
  const sp = clamp01((st - 1800) / 600);
  if (sp > 0) {
    ctx.save();
    ctx.globalAlpha = sp;
    ctx.strokeStyle = PALETTE.down;
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 7]);
    const x1 = bx + trackW * 1.0, x2 = bx + trackW * 1.25;
    const by1 = H * 0.27;
    ctx.beginPath();
    ctx.moveTo(x1, by1 + 62);
    ctx.lineTo(x1, by1 + 94);
    ctx.lineTo(x2, by1 + 94);
    ctx.lineTo(x2, by1 + 62);
    ctx.stroke();
    ctx.setLineDash([]);
    setFont(ctx, 30, 700);
    ctx.fillStyle = PALETTE.down;
    ctx.textAlign = 'center';
    ctx.fillText('THE SHORTFALL — 20–30%', (x1 + x2) / 2, by1 + 128);
    ctx.restore();
    registerText('val:shortfall', (x1 + x2) / 2 - 240, by1 + 96, 480, 64);
  }
  // the reading column
  const rp = clamp01((st - 900) / 600);
  if (rp > 0) {
    ctx.save();
    ctx.globalAlpha = rp;
    const rx = bx + bw + 80;
    setFont(ctx, 42, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ('A policy that insures the second\nat the first one\'s level\nleaves a shortfall the owner funds.').split('\n').forEach((ln, i) => ctx.fillText(ln, rx, H * 0.28 + i * 54));
    if (s.gallagher) {
      setFont(ctx, 30, 600);
      ctx.fillStyle = PALETTE.goldInk;
      const gl = wrapText(ctx, 'Gallagher 2026: AI-enhanced modeling is exposing "pernicious gaps" — reinspections push replacement values up. "Underinsurance remains one of the most pervasive challenges in the segment."', W - rx - W * 0.17, 30, 600).slice(0, 5);
      drawTextStack(ctx, gl, rx, H * 0.28 + 220, 30, { weight: 600, fg: PALETTE.goldInk, maxWidth: W - rx - W * 0.17, registerId: 'val:gallagher' });
    }
    ctx.restore();
  }
  sideHost(g, W * 0.90, {
    gesture: 'present', seed: 40, rig: 1.38, faceDir: 'left',
    groundY: H * 0.645,
    datumList: bars.map((_, i) => ({ x: bx, y: H * (0.24 + i * 0.22) - 20, w: trackW + 160, h: 110, hand: 'point' })),
  });
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── collector cards ──────────────────────────────────────────────────────────

export function collectorCardsScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'gold', true, true);
  uKicker(ctx, s.young ? 'THE YOUNG COLLECTORS · THE MEASURABLE MISCONCEPTION' : 'THE COLLECTIONS GAP', t, 96);
  const st = g.stageT;
  const cards = s.young
    ? [
        { big: '78%', label: 'buy for investment', tone: 'gold' },
        { big: '>1/2', label: 'remain uninsured', tone: 'down' },
        { big: '46%', label: 'of the uninsured believe homeowners covers them', tone: 'down' },
      ]
    : [
        { big: '64%', label: 'hold collections worth more than $500K', tone: 'gold' },
        { big: '$3K', label: 'the typical jewelry sub-limit', tone: 'down' },
        { big: 'EXCLUDED', label: 'on loan · in transit · off-site', tone: 'down' },
      ];
  cards.forEach((C, i) => {
    const cp = clamp01((st - 300 - i * 620) / 620);
    if (cp <= 0) return;
    const cx = W * (0.09 + i * 0.29), cy = H * 0.20, cw = W * 0.26, ch = H * 0.40;
    ctx.save();
    ctx.globalAlpha = cp;
    const ent = entranceOffset(cp, hashStr(`col${i}`), 44);
    ctx.translate(ent.dx, ent.dy);
    card(ctx, cx, cy, cw, ch, { r: 10, tint: C.tone === 'down' ? PALETTE.down : undefined });
    ctx.fillStyle = C.tone === 'down' ? PALETTE.down : PALETTE.goldInk;
    let size = 96;
    setFont(ctx, size, 700, FONT_DISPLAY);
    while (ctx.measureText(C.big).width > cw - 64 && size > 56) {
      size -= 4;
      setFont(ctx, size, 700, FONT_DISPLAY);
    }
    ctx.textAlign = 'left';
    ctx.fillText(C.big, cx + 32, cy + 170);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `600 ${LABEL_FLOOR}px ${FONT_UI}`;
    const ll = wrapText(ctx, C.label, cw - 64, LABEL_FLOOR, 600).slice(0, 3);
    drawTextStack(ctx, ll, cx + 32, cy + 240, LABEL_FLOOR, { weight: 600, fg: PALETTE.ink, maxWidth: cw - 64, registerId: `col:${i}` });
    ctx.restore();
    registerRect(`col:card${i}`, cx, cy, cw, ch);
  });
  // the verdict
  const vp = clamp01((st - 2300) / 600);
  if (vp > 0) {
    ctx.save();
    ctx.globalAlpha = vp;
    setFont(ctx, 42, 700, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('An asset class, insured as household goods.', W / 2, H * 0.70);
    ctx.restore();
    registerText('col:verdict', W / 2 - 560, H * 0.70 - 48, 1120, 64);
  }
  sideHost(g, W * 0.91, {
    gesture: 'present', seed: 42, rig: 1.38, faceDir: 'left',
    groundY: H * 0.645,
    datumList: cards.map((_, i) => ({ x: W * (0.09 + i * 0.29), y: H * 0.20, w: W * 0.26, h: H * 0.40, hand: 'palm' })),
  });
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── agreed value ─────────────────────────────────────────────────────────────

export function agreedValueCardScene(g: SceneCtx): void {
  const { ctx, W, H, t } = g;
  archBg(g, 'gold', true, true);
  uKicker(ctx, 'THE MECHANISM · AGREED VALUE', t, 96);
  const st = g.stageT;
  const dx = W * 0.14, dy = H * 0.20, dw = W * 0.44, dh = H * 0.44;
  const ap = clamp01(st / 520);
  if (ap > 0) {
    ctx.save();
    ctx.globalAlpha = ap;
    ctx.translate(0, (1 - easeOutCubic(ap)) * 30);
    documentSheet(ctx, dx, dy, dw, dh, { tab: 'AGREED-VALUE POLICY', seal: true });
    // the locked figure
    const lp = clamp01((st - 500) / 560);
    if (lp > 0) {
      ctx.save();
      ctx.translate(dx + dw / 2, dy + dh * 0.40);
      ctx.rotate(-0.03);
      const k = 1 + (1 - easeOutBack(lp)) * 0.35;
      ctx.scale(k, k);
      setFont(ctx, 104, 700, FONT_DISPLAY);
      ctx.fillStyle = PALETTE.up;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SET IN ADVANCE', 0, -60);
      setFont(ctx, 52, 700, FONT_DISPLAY);
      ctx.fillText('TOTAL LOSS PAYS THE APPRAISAL', 0, 30);
      ctx.strokeStyle = PALETTE.up;
      ctx.lineWidth = 5;
      roundRect(ctx, -dw * 0.42, -110, dw * 0.84, 170, 10);
      ctx.stroke();
      ctx.restore();
      if (st > 500 && st < 760) impactRing(ctx, dx + dw / 2, dy + dh * 0.4, st, 500, 220, 1.3, PALETTE.up);
    }
    // the refresh discipline
    const rp = clamp01((st - 1300) / 600);
    if (rp > 0) {
      ctx.globalAlpha = ap * rp;
      ctx.fillStyle = PALETTE.ink;
      ctx.font = `600 32px ${FONT_UI}`;
      ctx.textAlign = 'left';
      ctx.fillText('Refresh the appraisal every 3–5 years — so the agreed number does not itself drift.', dx + 34, dy + dh - 60);
    }
    ctx.restore();
    registerHeroObject(String(g.s.sceneKey ?? 'agreed'), 'agreed-card', dw, dh, W, H);
  }
  // the reading column
  const rp2 = clamp01((st - 800) / 600);
  if (rp2 > 0) {
    ctx.save();
    ctx.globalAlpha = rp2;
    const rx = dx + dw + 70;
    setFont(ctx, 42, 700, FONT_DISPLAY);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ('You and the insurer agree\non the price before anything\nburns — nothing to dispute after.').split('\n').forEach((ln, i) => ctx.fillText(ln, rx, H * 0.28 + i * 56));
    ctx.restore();
    registerText('agreed:reading', rx - 4, H * 0.28 - 40, W - rx - W * 0.17, 200);
  }
  sideHost(g, W * 0.90, {
    gesture: 'presentLow', seed: 44, rig: 1.38, faceDir: 'left',
    groundY: H * 0.645,
    datum: { x: dx, y: dy, w: dw, h: dh, hand: 'palm' },
  });
}

// ── the fire timeline ────────────────────────────────────────────────────────

export function fireTimelineScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'down', false, true);
  uKicker(ctx, 'JANUARY 2025 · THE DATE-STAMPED EVENTS', t, 96);
  const st = g.stageT;
  const events = [
    { d: 'JAN 7, 2025', label: 'PALISADES + EATON FIRES', sub: '16,249 structures destroyed' },
    { d: 'CONTAINED', label: 'THE LARGEST WILDFIRE LOSS EVER', sub: '~$40B insured · Gallagher Re' },
    { d: '2025', label: 'THE FAIR PLAN ASSESSMENT', sub: '~$4B loss · $1B levied on member insurers' },
  ];
  const lx = W * 0.11;
  const rowH = 122;
  ctx.save();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.35);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx + 26, H * 0.20);
  ctx.lineTo(lx + 26, H * 0.20 + 3 * rowH);
  ctx.stroke();
  ctx.restore();
  events.forEach((E, i) => {
    const ep = clamp01((st - 260 - i * 800) / 600);
    if (ep <= 0) return;
    const y = H * 0.20 + i * rowH;
    ctx.save();
    ctx.globalAlpha = ep;
    ctx.beginPath();
    ctx.arc(lx + 26, y + 44, 11, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? PALETTE.down : PALETTE.ink;
    ctx.fill();
    const bx = lx + 66, bw = W * 0.46, bh = 100;
    card(ctx, bx, y, bw, bh, { r: 8, tint: i === 0 ? PALETTE.down : undefined });
    ctx.fillStyle = PALETTE.down;
    ctx.font = `700 27px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let dTxt = E.d; let ds2 = 27;
    while (bx + 26 + ctx.measureText(dTxt).width > bx + bw * 0.42 && ds2 > 21) { ds2 -= 1; ctx.font = `700 ${ds2}px ${FONT_UI}`; }
    ctx.fillText(dTxt, bx + 26, y + 30);
    ctx.fillStyle = PALETTE.ink;
    let ls3 = 31;
    ctx.font = `700 ${ls3}px ${FONT_UI}`;
    while (bx + 26 + ctx.measureText(E.label).width > bx + bw - 40 && ls3 > 22) { ls3 -= 1; ctx.font = `700 ${ls3}px ${FONT_UI}`; }
    ctx.fillText(E.label, bx + 26 + ds2 * 9, y + 30);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `400 26px ${FONT_UI}`;
    ctx.fillText(E.sub, bx + 26, y + 72);
    ctx.restore();
    registerRect(`fire:ev${i}`, bx, y, bw, bh);
  });
  // the loss bars (losses mode)
  if (s.losses) {
    const lp = clamp01((st - 2700) / 700);
    if (lp > 0) {
      ctx.save();
      ctx.globalAlpha = lp;
      const bars = [
        { label: 'INSURED LOSS', v: 40, tone: 'down' },
        { label: 'FAIR PLAN SHARE', v: 4, tone: 'down' },
        { label: 'THE ASSESSMENT', v: 1, tone: 'gold' },
      ];
      const bx0 = W * 0.60, bw0 = W * 0.26;
      bars.forEach((B, i) => {
        const by = H * (0.24 + i * 0.14);
        const fw = bw0 * (0.25 + 0.75 * (B.v / 40));
        ctx.fillStyle = B.tone === 'gold' ? rgba(PALETTE.gold, 0.8) : rgba(PALETTE.down, 0.75);
        roundRect(ctx, bx0, by, fw * easeOutCubic(clamp01(lp * 1.4 - i * 0.2)), 40, 6);
        ctx.fill();
        ctx.fillStyle = PALETTE.ink;
        ctx.font = `700 30px ${FONT_UI}`;
        ctx.textAlign = 'left';
        ctx.fillText(`$${B.v}B`, bx0 + fw + 16, by + 30);
        setFont(ctx, 26, 600);
        ctx.fillStyle = PALETTE.inkSoft;
        ctx.fillText(B.label, bx0, by - 8);
        registerRect(`fire:bar${i}`, bx0, by - 26, fw + 120, 76);
      });
      ctx.restore();
    }
  }
  sideHost(g, W * 0.92, {
    gesture: 'present', seed: 46, rig: 1.36, faceDir: 'left',
    groundY: H * 0.645,
    datumList: events.map((_, i) => ({ x: lx + 66, y: H * 0.20 + i * rowH, w: W * 0.46, h: 96, hand: 'point' })),
  });
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── E&S growth ──────────────────────────────────────────────────────────────

export function esGrowthScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'down', false, true);
  uKicker(ctx, 'WHERE THE CAPACITY WENT · THE E&S MARKET', t, 96);
  const st = g.stageT;
  const bars = [
    { big: '$3.96B', label: 'E&S residential premium · 2024', tone: 'down' },
    { big: '+31.8%', label: 'growth in one year', tone: 'down' },
    { big: '+22%', label: 'policy count', tone: 'gold' },
  ];
  bars.forEach((B, i) => {
    const bp = clamp01((st - 300 - i * 620) / 620);
    if (bp <= 0) return;
    const bx = W * (0.10 + i * 0.28), by = H * 0.22, bw = W * 0.24, bh = H * 0.38;
    ctx.save();
    ctx.globalAlpha = bp;
    const ent = entranceOffset(bp, hashStr(`es${i}`), 44);
    ctx.translate(ent.dx, ent.dy);
    card(ctx, bx, by, bw, bh, { r: 10, tint: B.tone === 'down' ? PALETTE.down : undefined });
    ctx.fillStyle = B.tone === 'down' ? PALETTE.down : PALETTE.goldInk;
    let size = 88;
    setFont(ctx, size, 700, FONT_DISPLAY);
    while (ctx.measureText(B.big).width > bw - 60 && size > 52) {
      size -= 4;
      setFont(ctx, size, 700, FONT_DISPLAY);
    }
    ctx.textAlign = 'left';
    ctx.fillText(B.big, bx + 30, by + 150);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `600 ${LABEL_FLOOR}px ${FONT_UI}`;
    const ll = wrapText(ctx, B.label, bw - 60, LABEL_FLOOR, 600).slice(0, 3);
    drawTextStack(ctx, ll, bx + 30, by + 230, LABEL_FLOOR, { weight: 600, fg: PALETTE.ink, maxWidth: bw - 60, registerId: `es:${i}` });
    ctx.restore();
    registerRect(`es:card${i}`, bx, by, bw, bh);
  });
  // the verdict
  const vp = clamp01((st - 2200) / 600);
  if (vp > 0) {
    ctx.save();
    ctx.globalAlpha = vp;
    setFont(ctx, 44, 700, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('A primary channel now — for exactly the states the market left.', W / 2, H * 0.70);
    ctx.restore();
    registerText('es:verdict', W / 2 - 680, H * 0.70 - 50, 1360, 66);
  }
  sideHost(g, W * 0.905, {
    gesture: 'present', seed: 48, rig: 1.36, faceDir: 'left',
    groundY: H * 0.645,
    datumList: bars.map((_, i) => ({ x: W * (0.10 + i * 0.28), y: H * 0.22, w: W * 0.24, h: H * 0.38, hand: 'palm' })),
  });
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── the disclosure stamp ─────────────────────────────────────────────────────

export function stampCardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, g.chapterTone ?? 'down', 0.88, null, { furniture: false });
  declareOnScreenHeadline(String(s.stamp ?? 'NOT PROTECTED') + ' ' + String(s.sub ?? ''));
  {
    const shake = microShake(t, 500, HERO.shakePx);
    if (shake.dx !== 0 || shake.dy !== 0) ctx.translate(shake.dx, shake.dy);
  }
  const cx = W / 2;
  const cy = H * 0.42;
  const ap = clamp01(t / 500);
  const drawStamp = (dx: number, alphaMul: number): void => {
    if (alphaMul <= 0) return;
    ctx.save();
    ctx.translate(cx + dx, cy);
    ctx.rotate(-0.06);
    ctx.globalAlpha = ap * alphaMul;
    const strike = strikeScale(t, 500);
    const scale = 1 + (1 - easeOutBack(ap)) * 0.55 + strike.recoil * 1.4 + strike.impact * 1.2;
    ctx.scale(scale, scale);
    const txt = String(s.stamp ?? 'NOT PROTECTED');
    setFont(ctx, 128, 700, FONT_DISPLAY);
    const tw2 = ctx.measureText(txt).width;
    // the knockout plate
    ctx.save();
    ctx.fillStyle = 'rgba(253,250,242,0.94)';
    roundRect(ctx, -tw2 / 2 - 56, -124, tw2 + 112, 190, 14);
    ctx.fill();
    ctx.restore();
    // the stamp frame — the wax-seal red
    ctx.strokeStyle = PALETTE.down;
    ctx.lineWidth = 12;
    roundRect(ctx, -tw2 / 2 - 76, -140, tw2 + 152, 222, 16);
    ctx.stroke();
    ctx.fillStyle = PALETTE.down;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(txt, 0, 24);
    ctx.restore();
  };
  const SMEAR = t >= 500 && t < 566;
  if (SMEAR) drawStamp(W * 0.015, t < 540 ? 0.35 : 0.16);
  drawStamp(0, 1);
  impactRing(ctx, cx, cy, t, 500, 260, HERO.ringScale, PALETTE.down);
  // the sub + source
  const cp = clamp01((t - 700) / 700);
  if (cp > 0) {
    ctx.save();
    ctx.globalAlpha = cp;
    setFont(ctx, 40, 600);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.textAlign = 'center';
    ctx.fillText(String(s.sub ?? ''), cx, cy + 170);
    ctx.restore();
  }
  // the seal
  const sp2 = clamp01((t - 900) / 500);
  if (sp2 > 0) {
    ctx.save();
    ctx.globalAlpha = sp2;
    ctx.strokeStyle = rgba(PALETTE.gold, 0.8);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx + 460, cy - 168, 40, 0, Math.PI * 2);
    ctx.stroke();
    drawK(ctx, cx + 460, cy - 178, 26, 4, rgba(PALETTE.gold, 0.9), clamp01(sp2 * 1.3));
    ctx.restore();
  }
  // the host nodding
  const hp = clamp01((t - 900) / 600);
  if (hp > 0) {
    const pose = { ...POSES.close, headTilt: Math.sin(t / 700) * 4 };
    drawStickmanV2(ctx, W * 0.21, H * 0.597, 1.3, t, { pose, alpha: hp, look: 0.6, parallax: true }, 32);
  }
  sourceTag(ctx, W, (s as { source?: string }).source, H - 60);
}

// ── the steelman panel ───────────────────────────────────────────────────────

export function skepticPanelScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'up', false, true);
  uKicker(ctx, 'THE CASE AGAINST BUYING MORE · AT FULL STRENGTH', t, 96);
  const st = g.stageT;
  const args = [
    { n: '01', head: 'THE PANIC IS OVERSTATED', body: 'The extreme tail is not inflating faster than the middle. A rational principal does not insure against the newspaper.', on: !!(s.first || s.second || s.third) || true },
    { n: '02', head: 'THE ENTITIES DO REAL WORK', body: 'Trusts, LLCs and partnerships genuinely separate assets from creditors. Self-insurance is legitimate at scale.', on: !!(s.second || s.third) },
    { n: '03', head: 'LOOK WHAT YOU ARE BUYING', body: 'Non-admitted carriers, no guaranty backstop, premium rising at 11% a year. Would you lend to this counterparty?', on: !!s.third },
  ];
  const cw = W * 0.27, gap = W * 0.022, x0 = W * 0.085, cy = H * 0.20, ch = H * 0.42;
  args.forEach((A, i) => {
    const ap = clamp01((st - 300 - i * 800) / 640);
    const on = A.on;
    if (ap <= 0) return;
    const cx = x0 + i * (cw + gap);
    ctx.save();
    ctx.globalAlpha = ap * (on ? 1 : 0.35);
    const ent = entranceOffset(ap, hashStr(`sk${i}`), 44);
    ctx.translate(ent.dx, ent.dy);
    card(ctx, cx, cy, cw, ch, { r: 10, border: on });
    // the numeral
    ctx.fillStyle = on ? PALETTE.goldInk : PALETTE.inkFaint;
    ctx.font = `700 64px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(A.n, cx + 30, cy + 84);
    // the head
    ctx.fillStyle = on ? PALETTE.ink : PALETTE.inkFaint;
    let hs = 34;
    ctx.font = `700 ${hs}px ${FONT_UI}`;
    while (ctx.measureText(A.head).width > cw - 60 && hs > 26) {
      hs -= 1;
      ctx.font = `700 ${hs}px ${FONT_UI}`;
    }
    const hl = wrapText(ctx, A.head, cw - 60, hs, 700).slice(0, 2);
    drawTextStack(ctx, hl, cx + 30, cy + 140, hs, { weight: 700, fg: on ? PALETTE.ink : PALETTE.inkFaint, maxWidth: cw - 60, registerId: `sk:${i}h` });
    // the body
    ctx.font = `400 28px ${FONT_UI}`;
    const bl = wrapText(ctx, A.body, cw - 60, 28, 400).slice(0, 5);
    drawTextStack(ctx, bl, cx + 30, cy + 220, 28, { weight: 400, fg: on ? PALETTE.inkSoft : PALETTE.inkFaint, maxWidth: cw - 60, registerId: `sk:${i}b` });
    ctx.restore();
    registerRect(`sk:card${i}`, cx, cy, cw, ch);
  });
  // the honesty line
  const vp = clamp01((st - 2700) / 600);
  if (vp > 0) {
    ctx.save();
    ctx.globalAlpha = vp;
    setFont(ctx, 44, 700, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('That is the argument at full strength. It answers a different question.', W / 2, H * 0.74);
    ctx.restore();
    registerText('sk:verdict', W / 2 - 680, H * 0.74 - 50, 1360, 66);
  }
  sideHost(g, W * 0.915, {
    gesture: 'think', seed: 50, rig: 1.34, faceDir: 'left',
    groundY: H * 0.645,
    datumList: args.map((_, i) => ({ x: x0 + i * (cw + gap), y: cy, w: cw, h: ch, hand: 'point' })),
  });
}

// ── the receivable framing ───────────────────────────────────────────────────

export function receivableCardScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, g.chapterTone ?? 'up', 0.9, null, { furniture: false });
  const st = g.stageT;
  const cw = W * 0.66, cx0 = (W - cw) / 2, cy0 = H * 0.17, ch = H * 0.47;
  const ap = clamp01(st / 520);
  if (ap > 0) {
    ctx.save();
    ctx.globalAlpha = ap;
    ctx.translate(0, (1 - easeOutCubic(ap)) * 34);
    qChip(ctx, 'THE BALANCE-SHEET FRAMING', cx0 + 34, cy0 - 26, { tone: 'gold', size: 28 });
    card(ctx, cx0, cy0, cw, ch, { r: 10 });
    // the ledger line — what a policy IS
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 72px ${FONT_DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText('Your insurance is not an asset.', cx0 + 48, cy0 + 120);
    ctx.fillStyle = PALETTE.down;
    ctx.fillText('It is a claim on someone else\'s balance sheet.', cx0 + 48, cy0 + 210);
    // the brass rule
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, cx0 + 48, cy0 + 250, 96, 6, 3);
    ctx.fill();
    // the contingent receivable definition
    setFont(ctx, 34, 400);
    const bl = wrapText(ctx, 'A contingent receivable — a promise to pay, from a specific company, under specific wording, if a specific trigger is met.', cw - 96, 34, 400).slice(0, 3);
    drawTextStack(ctx, bl, cx0 + 48, cy0 + 310, 34, { weight: 400, fg: PALETTE.inkSoft, maxWidth: cw - 96, registerId: 'recv:def' });
    // the three checks
    if (s.terms) {
      const tp = clamp01((st - 800) / 700);
      if (tp > 0) {
        const checks = ['THE WORDING', 'THE NAMED INSURED', 'THE COUNTERPARTY\'S CREDIT'];
        checks.forEach((c, i) => {
          const cp = clamp01((st - 800 - i * 260) / 320);
          if (cp <= 0) return;
          const bx = cx0 + 48 + i * (cw - 96) / 3;
          const by = cy0 + ch - 110;
          ctx.globalAlpha = ap * cp;
          ctx.fillStyle = rgba(PALETTE.goldWash, 0.8);
          roundRect(ctx, bx, by, (cw - 96) / 3 - 24, 56, 8);
          ctx.fill();
          ctx.strokeStyle = rgba(PALETTE.gold, 0.6);
          ctx.lineWidth = 2;
          roundRect(ctx, bx, by, (cw - 96) / 3 - 24, 56, 8);
          ctx.stroke();
          ctx.fillStyle = PALETTE.goldInk;
          let cs = 27;
          ctx.font = `700 ${cs}px ${FONT_UI}`;
          while (ctx.measureText(c).width > (cw - 96) / 3 - 60 && cs > 22) {
            cs -= 1;
            ctx.font = `700 ${cs}px ${FONT_UI}`;
          }
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(c, bx + 22, by + 28);
        });
      }
    }
    ctx.restore();
    registerHeroObject(String(g.s.sceneKey ?? 'recv'), 'receivable-card', cw, ch, W, H);
  }
  sideHost(g, W * 0.88, {
    gesture: 'presentLow', seed: 52, rig: 1.42, faceDir: 'left',
    groundY: H * 0.645,
    datum: { x: cx0, y: cy0, w: cw, h: ch, hand: 'palm' },
  });
}

// ── comment prompt ───────────────────────────────────────────────────────────

export function commentPromptScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, g.chapterTone ?? 'up', 0.85, null, { furniture: false });
  const q = s.question as string;
  const ap = clamp01(t / 800);
  {
    const kp = clamp01((t - 200) / 500);
    if (kp > 0) {
      ctx.save();
      ctx.globalAlpha = kp;
      const kx = 'YOUR TURN — ARGUE WITH THE NUMBERS';
      setFont(ctx, 34, 700);
      const tw2 = ctx.measureText(kx).width;
      ctx.fillStyle = PALETTE.goldWash;
      roundRect(ctx, W / 2 - tw2 / 2 - 30, H * 0.20 - 30, tw2 + 60, 60, 30);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.7);
      roundRect(ctx, W / 2 - tw2 / 2 - 30, H * 0.20 - 30, tw2 + 60, 60, 30);
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldInk;
      ctx.textAlign = 'center';
      ctx.fillText(kx, W / 2, H * 0.20 + 10);
      ctx.restore();
    }
  }
  ctx.save();
  ctx.globalAlpha = ap;
  ctx.textAlign = 'center';
  let qSize = 76;
  setFont(ctx, qSize, 700);
  let qLines = wrapText(ctx, q, 1560, qSize, 700).slice(0, 2);
  while ((qLines.length > 1 && ctx.measureText(qLines[0]).width > 1560) || qLines.join(' ').length < q.length) {
    if (qSize <= 52) break;
    qSize -= 4;
    setFont(ctx, qSize, 700);
    qLines = wrapText(ctx, q, 1560, qSize, 700).slice(0, 2);
  }
  ctx.fillStyle = PALETTE.ink;
  qLines.forEach((ln, i) => ctx.fillText(ln, W / 2, H * 0.32 + i * (qSize + 12)));
  setFont(ctx, 34, 400);
  ctx.fillStyle = PALETTE.inkSoft;
  const sub = s.sub as string;
  const subW = Math.min(1240, W - 260);
  let subLines = [sub];
  if (ctx.measureText(sub).width > subW) {
    const words = sub.split(/\s+/);
    subLines = [];
    let cur = '';
    for (const w of words) {
      const tryLine = cur ? cur + ' ' + w : w;
      if (ctx.measureText(tryLine).width <= subW || !cur) cur = tryLine;
      else { subLines.push(cur); cur = w; }
    }
    if (cur) subLines.push(cur);
    if (subLines.length > 2) subLines = subLines.slice(0, 2);
  }
  ctx.textAlign = 'center';
  subLines.forEach((ln, i) => {
    ctx.fillText(ln, W * 0.42, H * 0.42 + i * 52);
  });
  ctx.textAlign = 'left';
  ctx.restore();
  // the comment field — cream chips
  const comments = [
    'ran it — the LLC was the gap', 'limit drifted $1.2M below value',
    'E&S. I read §1764.1 first', 'FAIR + DIC — the backstop is fragile',
    'the residual was the number',
  ];
  const rowComments: string[][] = [[], []];
  const rowW = [0, 0];
  comments.forEach((c, i) => {
    setFont(ctx, 34, 600);
    const tw2 = ctx.measureText(c).width;
    const AV = 30;
    const plateW = tw2 + 52 + AV;
    const row = i % 2;
    if (rowW[row] + plateW + (rowComments[row].length ? 28 : 0) > W * 0.62) return;
    rowW[row] += plateW + (rowComments[row].length ? 28 : 0);
    rowComments[row].push(c);
  });
  rowComments.forEach((rowC, row) => {
    const y = H * (0.585 + row * 0.135);
    let bx = W / 2 - rowW[row] / 2;
    rowC.forEach((c, k) => {
      const i = row + k * 2;
      const bp = clamp01((t - 600 - k * 500) / 800);
      if (bp <= 0) return;
      setFont(ctx, 34, 600);
      const tw2 = ctx.measureText(c).width;
      const AV = 30;
      const plateW = tw2 + 52 + AV;
      const x = bx + plateW / 2;
      bx += plateW + 28;
      const toneCol = i % 2 ? PALETTE.down : PALETTE.gold;
      ctx.save();
      ctx.globalAlpha = bp * 0.95;
      ctx.fillStyle = i % 2 ? rgba(PALETTE.downSoft, 0.8) : PALETTE.goldWash;
      roundRect(ctx, x - plateW / 2, y - 34, plateW, 62, 30);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 12, y + 26);
      ctx.lineTo(x - 2, y + 44);
      ctx.lineTo(x + 10, y + 26);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? rgba(PALETTE.downSoft, 0.8) : PALETTE.goldWash;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - plateW / 2 + 30, y - 3, 11, 0, Math.PI * 2);
      ctx.fillStyle = rgba(toneCol, 0.85);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - plateW / 2 + 30, y - 3, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'left';
      ctx.fillText(c, x - tw2 / 2 + 6, y + 6);
      ctx.restore();
    });
  });
  const pose = Stickman.poseAt(t, { gesture: 'pointR', speaking: false });
  drawStickmanV2(ctx, W * 0.805, H * 0.635, 1.25, t, { pose, alpha: clamp01(t / 700), look: -0.5, parallax: true, pointAt: { x: W * 0.36, y: H * 0.22, w: W * 0.36, h: H * 0.22, hand: 'point' } }, 36);
}

// ── the end screen ───────────────────────────────────────────────────────────

export function endScreenScene(g: SceneCtx): void {
  const { ctx, W, H, t, channelName, nextVideoTitle } = g;
  paintBg(ctx, W, H, t, g.chapterTone);
  scenePlate(ctx, W, H, 'gold');
  const ap = clamp01(t / 800);
  const nx = W * 0.515;
  const ny = 250;
  ctx.save();
  ctx.globalAlpha = ap;
  ctx.translate(camState.dx * 0.45, camState.dy * 0.45 + (1 - easeOutCubic(ap)) * 40);
  card(ctx, nx, ny, 700, 470, { r: 12 });
  ctx.fillStyle = PALETTE.goldWash;
  roundRect(ctx, nx + 24, ny + 16, 612, 132, 14);
  ctx.fill();
  drawK3D(ctx, nx + 150, ny + 88, 50, clamp01((t - 300) / 900), t, false);
  // the real mini-chart — the film's argument curve
  {
    const cp = clamp01((t - 500) / 1100);
    if (cp > 0) {
      const series: [number, number][] = [
        [0, 100], [4, 101], [8, 103], [12, 108], [16, 116], [20, 126],
        [24, 138], [28, 152], [32, 168], [36, 186], [40, 205],
      ];
      const px0 = nx + 306, px1 = nx + 612;
      const py0 = ny + 58, py1 = ny + 130;
      const vmin = 95, vmax = 210;
      const mx = 40;
      const fx = (u: number): number => px0 + (u / mx) * (px1 - px0);
      const fy = (v: number): number => py1 - ((v - vmin) / (vmax - vmin)) * (py1 - py0);
      ctx.strokeStyle = rgba(PALETTE.inkSoft, 0.35);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px0, py1 + 12);
      ctx.lineTo(px1, py1 + 12);
      ctx.stroke();
      const drawnU = cp * mx;
      ctx.strokeStyle = PALETTE.down;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      let ep: [number, number] | null = null;
      for (const [u, v] of series) {
        if (u > drawnU) break;
        const p: [number, number] = [fx(u), fy(v)];
        if (!ep) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
        ep = p;
      }
      ctx.stroke();
      if (ep && cp >= 0.999) {
        const pop = 0.6 + 0.4 * clamp01((t - 500 - 1100) / 140);
        ctx.fillStyle = PALETTE.down;
        ctx.beginPath();
        ctx.arc(ep[0], ep[1], 6.5 * pop, 0, Math.PI * 2);
        ctx.fill();
      }
      const bp3 = clamp01((t - 900) / 400);
      if (bp3 > 0) {
        ctx.globalAlpha *= bp3;
        setFont(ctx, 38, 700);
        const bt2 = '+11.1% · every year';
        const bw2 = ctx.measureText(bt2).width;
        ctx.fillStyle = PALETTE.down;
        roundRect(ctx, px1 - bw2 - 30, py0 - 58, bw2 + 34, 54, 17);
        ctx.fill();
        ctx.fillStyle = '#FDFAF2';
        ctx.textAlign = 'left';
        ctx.fillText(bt2, px1 - bw2 - 13, py0 - 21);
        ctx.globalAlpha /= Math.max(bp3, 1e-6);
      }
    }
  }
  setFont(ctx, 38, 700);
  ctx.fillStyle = PALETTE.goldInk;
  ctx.textAlign = 'left';
  ctx.fillText('NEXT WEEK', nx + 24, ny + 194);
  {
    let hs = 64;
    ctx.font = `700 ${hs}px ${FONT_DISPLAY}`;
    const hookWrap = (): string[] => {
      const words = nextVideoTitle.split(' ');
      const out: string[] = [];
      let cur = '';
      for (const wd of words) {
        const test = cur ? cur + ' ' + wd : wd;
        if (ctx.measureText(test).width > 612 && cur) { out.push(cur); cur = wd; }
        else cur = test;
      }
      if (cur) out.push(cur);
      return out;
    };
    let hookRows = hookWrap();
    while (hookRows.length > 3 && hs > 46) {
      hs -= 2;
      ctx.font = `700 ${hs}px ${FONT_DISPLAY}`;
      hookRows = hookWrap();
    }
    if (hookRows.length > 3) {
      hookRows = hookRows.slice(0, 3);
      hookRows[2] = hookRows[2].replace(/[.,;:—-]*\s*$/, '…');
    }
    ctx.fillStyle = PALETTE.ink;
    const hp = Math.min(78, hs + 14);
    const hy0 = ny + (hookRows.length > 2 ? 258 : 278);
    const hp3 = hookRows.length > 2 ? Math.min(hp, 50) : hp;
    hookRows.slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, nx + 24, hy0 + i * hp3);
    });
    registerText('endScreen:hook', nx + 12, hy0 - 26, 656, (hookRows.length - 1) * hp3 + 52);
  }
  ctx.restore();
  // the presenter — waving goodbye
  const waveMix = clamp01((Math.sin(t / 900) - 0.15) / 0.3);
  const pose = blendPose(POSES.present, POSES.wave, clamp01((Math.sin(t / 900 - 0.15) - 0.15) / 0.3) * 0 + waveMix);
  pose.rAU += Math.sin(t / 900) * 4;
  drawStickmanV2(ctx, W * 0.26, H * 0.655, 1.45, t, { pose, alpha: clamp01((t - 800) / 600), look: 0.5, parallax: true, parallaxAmt: 0.45 }, 37);
  // the WATCH NEXT chip
  {
    const ap2 = clamp01((t - 1400) / 600);
    if (ap2 > 0) {
      ctx.save();
      ctx.globalAlpha = ap2;
      const ax = nx + 300;
      const ay = Math.min(ny + 366 + 24 + 32, 730) + camState.dy * 0.45;
      const chipW = 470, chipH = 64;
      const chx = ax - chipW / 2, chy = ay - chipH / 2 - 4;
      ctx.fillStyle = rgba(PALETTE.shadow, 0.16);
      roundRect(ctx, chx - 6, chy + 12, chipW, chipH, 37);
      ctx.fill();
      ctx.fillStyle = PALETTE.up;
      roundRect(ctx, chx, chy, chipW, chipH, 37);
      ctx.fill();
      setFont(ctx, 38, 700, FONT_UI);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#FDFAF2';
      ctx.fillText('WATCH NEXT', ax - 34, ay + 13);
      const bounce = Math.sin(t / 480) * 6;
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ax + 132, ay - 22 + bounce * 0.4);
      ctx.lineTo(ax + 186, ay + 2 + bounce * 0.4);
      ctx.lineTo(ax + 132, ay + 26 + bounce * 0.4);
      ctx.stroke();
      ctx.restore();
    }
  }
  // the subscribe strip
  {
    const sp = clamp01((t - 2200) / 700);
    if (sp > 0) {
      ctx.save();
      ctx.globalAlpha = sp * 0.95;
      const bx = 748, by = 100, bw = 500, bh = 116;
      registerRect('endScreen:subscribe', bx - 6, by, bw + 6, bh + 14);
      ctx.fillStyle = rgba(PALETTE.shadow, 0.16);
      roundRect(ctx, bx - 6, by + 12, bw, bh, 18);
      ctx.fill();
      ctx.fillStyle = rgba('#FDFAF2', 0.94);
      roundRect(ctx, bx, by, bw, bh, 18);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, bw, bh, 18);
      ctx.stroke();
      const avY = by + 40;
      ctx.fillStyle = '#FFFCF4';
      ctx.beginPath();
      ctx.arc(bx + 48, avY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.ink, 0.5);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx + 48, avY, 26, 0, Math.PI * 2);
      ctx.stroke();
      drawK(ctx, bx + 48, avY - 10, 17, 5, PALETTE.gold, 1);
      setFont(ctx, 34, 700, FONT_UI);
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = 'left';
      ctx.fillText('SUBSCRIBE', bx + 92, avY + 12);
      const bellX = bx + 92 + ctx.measureText('SUBSCRIBE').width + 30;
      const bellY = avY - 7;
      ctx.strokeStyle = rgba(PALETTE.ink, 0.72);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bellX - 12, bellY + 10);
      ctx.quadraticCurveTo(bellX - 12, bellY - 14, bellX, bellY - 14);
      ctx.quadraticCurveTo(bellX + 12, bellY - 14, bellX + 12, bellY + 10);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bellX - 15, bellY + 10);
      ctx.lineTo(bellX + 15, bellY + 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bellX, bellY + 16, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      setFont(ctx, 36, 600);
      const promiseTxt = 'every source, linked below';
      let ps = 36;
      while (bx + 48 + ctx.measureText(promiseTxt).width > bx + bw - 20 && ps > 30) {
        ps -= 1;
        setFont(ctx, ps, 600);
      }
      ctx.fillStyle = rgba(PALETTE.ink, 0.88);
      ctx.fillText(promiseTxt, bx + 48, by + 98);
      ctx.restore();
    }
  }
  // the channel lockup
  const tp = clamp01((t - 500) / 700);
  if (tp > 0) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = tp;
    ctx.textAlign = 'left';
    setFont(ctx, 44, 700);
    ctx.fillStyle = PALETTE.goldInk;
    ctx.fillText(channelName.toUpperCase(), 40, 120);
    setFont(ctx, 40, 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('read the clauses, before a court does', 40, 168);
    ctx.restore();
  }
}

// ── THE COVERAGE TIE-OUT — the artifact (save trigger) ───────────────────────

export function tieOutGridScene(g: SceneCtx): void {
  const { ctx, W, H, t, s } = g;
  archBg(g, 'gold', true, true);
  uKicker(ctx, 'THE COVERAGE TIE-OUT · A RECONCILIATION, NOT A CHECKLIST', t, 96);
  const st = g.stageT;
  const rows = [
    { asset: 'THE RESIDENCE', title: 'JOHN & JANE DOE', ins: 'DOE ✓ · $2M', ok: true },
    { asset: 'THE HOUSE (BELMONT)', title: 'DOE HOLDINGS LLC', ins: 'NOT NAMED ✗', ok: false },
    { asset: 'THE COLLECTION', title: 'JANE DOE', ins: 'DOE ✓ · $50K SUB-LIMIT', ok: false },
    { asset: 'RENTALS (3)', title: 'DOE FAMILY LP', ins: 'NOT NAMED ✗', ok: false },
  ];
  const gx = W * 0.09, gw = W * 0.66;
  const colW = gw * 0.44;
  const rh = 84;
  // the column headers
  const hp = clamp01(st / 500);
  if (hp > 0) {
    ctx.save();
    ctx.globalAlpha = hp;
    setFont(ctx, 32, 700);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.fillText('EVERY ASSET · ITS LEGAL TITLE', gx, H * 0.165);
    ctx.fillText('THE POLICY · NAMED INSURED · LIMIT', gx + gw * 0.56, H * 0.165);
    // the double-entry rule
    ctx.strokeStyle = rgba(PALETTE.ink, 0.4);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(gx, H * 0.175);
    ctx.lineTo(gx + gw, H * 0.175);
    ctx.stroke();
    ctx.restore();
  }
  rows.forEach((R, i) => {
    const rp = clamp01((st - 400 - i * 620) / 560);
    if (rp <= 0) return;
    const y = H * 0.20 + i * (rh + 12);
    ctx.save();
    ctx.globalAlpha = rp;
    // the asset cell
    ctx.fillStyle = rgba('#FDFAF2', 0.9);
    roundRect(ctx, gx, y, colW, rh, 8);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.ink, 0.35);
    ctx.lineWidth = 1.8;
    roundRect(ctx, gx, y, colW, rh, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 28px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(R.asset, gx + 22, y + 30);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = `600 26px ${FONT_UI}`;
    ctx.fillText(R.title, gx + 22, y + 60);
    // the policy cell
    const px = gx + gw * 0.56;
    ctx.fillStyle = R.ok ? rgba('#FDFAF2', 0.9) : rgba(PALETTE.downSoft, 0.85);
    roundRect(ctx, px, y, colW, rh, 8);
    ctx.fill();
    ctx.strokeStyle = R.ok ? rgba(PALETTE.up, 0.5) : rgba(PALETTE.down, 0.6);
    ctx.lineWidth = 1.8;
    roundRect(ctx, px, y, colW, rh, 8);
    ctx.stroke();
    ctx.fillStyle = R.ok ? PALETTE.up : PALETTE.down;
    ctx.font = `700 28px ${FONT_UI}`;
    ctx.fillText(R.ins, px + 22, y + 30);
    ctx.fillStyle = R.ok ? PALETTE.inkSoft : PALETTE.down;
    ctx.font = `600 25px ${FONT_UI}`;
    ctx.fillText(R.ok ? 'reconciled' : 'THE GAP', px + 22, y + 60);
    // the connecting line — clean, or broken
    const lp = clamp01((st - 400 - i * 620 - 300) / 380);
    if (lp > 0) {
      const yMid = y + rh / 2;
      const x1 = gx + colW + 8, x2 = px - 8;
      if (R.ok) {
        ctx.strokeStyle = rgba(PALETTE.up, 0.8);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x1, yMid);
        ctx.lineTo(x1 + (x2 - x1) * easeOutCubic(lp), yMid);
        ctx.stroke();
      } else {
        // the failing line — oxblood, broken in the middle
        const seg = easeOutCubic(lp);
        ctx.strokeStyle = PALETTE.down;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x1, yMid);
        ctx.lineTo(x1 + (x2 - x1) * seg * 0.34, yMid);
        ctx.moveTo(x1 + (x2 - x1) * (0.4 + seg * 0.2), yMid + 8);
        ctx.lineTo(x1 + (x2 - x1) * seg, yMid);
        ctx.stroke();
        if (seg > 0.95) {
          // the X at the break
          const xm = x1 + (x2 - x1) * 0.44;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(xm - 12, yMid - 12);
          ctx.lineTo(xm + 12, yMid + 12);
          ctx.moveTo(xm + 12, yMid - 12);
          ctx.lineTo(xm - 12, yMid + 12);
          ctx.stroke();
          if (lp > 0.9 && lp < 1) impactRing(ctx, xm, yMid, st, 400 + i * 620 + 300, 90, 1.2, PALETTE.down);
        }
      }
    }
    ctx.restore();
    registerRect(`tie:row${i}`, gx, y, gw, rh);
  });
  // the three checks
  if (s.checks) {
    const cp = clamp01((st - 2600) / 600);
    if (cp > 0) {
      ctx.save();
      ctx.globalAlpha = cp;
      const checks = ['01 · TITLE = NAMED INSURED?', '02 · LIMIT ≥ VALUE?', '03 · WORDING FOLLOWS?'];
      checks.forEach((c, i) => {
        qChip(ctx, c, gx + 8 + i * 460, H * 0.63, { tone: 'gold', size: 28, land: { t0: 2600 + i * 220, t: st } });
      });
      ctx.restore();
    }
  }
  // the unreconciled surface — the one number
  if (s.total) {
    const tp = clamp01((st - 3400) / 700);
    if (tp > 0) {
      ctx.save();
      ctx.globalAlpha = tp;
      ctx.translate(0, (1 - easeOutCubic(tp)) * 24);
      // the resolved band
      const bw = W * 0.66, bx = (W - bw) / 2, by = H * 0.735, bh = 96;
      ctx.fillStyle = rgba(PALETTE.down, 0.10);
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();
      ctx.strokeStyle = PALETTE.down;
      ctx.lineWidth = 3;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.stroke();
      ctx.fillStyle = PALETTE.down;
      let ts3 = 44;
      ctx.font = `700 ${ts3}px ${FONT_DISPLAY}`;
      ctx.textBaseline = 'middle';
      while (ctx.measureText('THE UNRECONCILED SURFACE').width > bw * 0.55 && ts3 > 26) {
        ts3 -= 2;
        ctx.font = `700 ${ts3}px ${FONT_DISPLAY}`;
      }
      ctx.textAlign = 'left';
      ctx.fillText('THE UNRECONCILED SURFACE', bx + 34, by + bh / 2);
      ctx.textAlign = 'right';
      let rs3 = 34;
      ctx.font = `700 ${rs3}px ${FONT_DISPLAY}`;
      while (ctx.measureText('$ ___ · your own statements').width > bw * 0.38 && rs3 > 22) {
        rs3 -= 2;
        ctx.font = `700 ${rs3}px ${FONT_DISPLAY}`;
      }
      ctx.fillText('$ ___ · your own statements', bx + bw - 34, by + bh / 2);
      ctx.restore();
      registerText('tie:total', bx + 20, by, bw - 40, bh);
      if (st > 3400 && st < 3660) impactRing(ctx, bx + bw / 2, by + bh / 2, st, 3400, 240, HERO.ringScale, PALETTE.down);
    }
  }
  sideHost(g, W * 0.905, {
    gesture: 'present', seed: 54, rig: 1.38, faceDir: 'left',
    groundY: H * 0.645,
    datumList: rows.map((_, i) => ({ x: gx, y: H * 0.20 + i * (rh + 12), w: gw, h: rh, hand: 'point' })),
  });
  declareHostContact('tie:row0', 'tie:row1', 'tie:row2', 'tie:row3');
}

void TYPE_FLOOR;
void chipWidth;
void chip;
void talkAt;
