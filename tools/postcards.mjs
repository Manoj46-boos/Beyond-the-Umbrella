#!/usr/bin/env node
/**
 * postcards.mjs — U: renders ONE PNG per beat group (or a --every N sample)
 * of the film to outDir at a modest size, so the whole film's staging can
 * be judged from a folder of stills. Same drawFrame() the render ships.
 *
 *   node tools/postcards.mjs --out work/postcards --width 960 --height 540 \
 *        [--every 3] [--from-ch 2] [--to-ch 4] [--at 0.6]
 */
import path from 'node:path';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCanvas, registerFont } from 'canvas';

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(REPO, '.render-check-build');

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'work/postcards');
const WIDTH = Number(arg('width', 960));
const HEIGHT = Number(arg('height', 540));
const EVERY = Number(arg('every', 2));       // one postcard per N beats
const FROM_CH = Number(arg('from-ch', 0));   // chapter range (0-based, inclusive)
const TO_CH = Number(arg('to-ch', 99));
const AT = Number(arg('at', 0.55));          // fraction into each beat

const engineSrcs = [
  'theme', 'easing', 'effects', 'stickman', 'stickman-v2', 'charts', 'textfx',
  'collision', 'scene-context', 'scene-props', 'scenes-host', 'scenes-data', 'scenes-text',
  'scenes-wealth', 'scenes-wealth-2', 'scenes-wealth-3',
  'scenes-umbrella', 'scenes-umbrella-2',
  'analytics', 'script-data', 'timeline', 'director', 'thumbnail', 'shorts', 'audio',
].map((f) => path.join(REPO, 'src', 'lib', 'engine', f + '.ts')).filter(fs.existsSync);
const buildStale = !fs.existsSync(path.join(BUILD, 'director.js')) || engineSrcs.some((f) => {
  try { return fs.statSync(f).mtimeMs > fs.statSync(path.join(BUILD, 'director.js')).mtimeMs; } catch { return true; }
});
if (buildStale) {
  execSync(
    ['node_modules/.bin/tsc', ...engineSrcs, '--outDir', BUILD, '--module', 'commonjs',
     '--moduleResolution', 'node', '--target', 'es2022', '--skipLibCheck',
     '--esModuleInterop', '--resolveJsonModule'].join(' '),
    { stdio: 'inherit', cwd: REPO });
}
for (const [f, family, weight] of [
  ['Inter-400.ttf', 'Inter', 400], ['Inter-600.ttf', 'Inter', 600], ['Inter-700.ttf', 'Inter', 700],
  ['Fraunces-400.ttf', 'Fraunces', 400], ['Fraunces-600.ttf', 'Fraunces', 600], ['Fraunces-700.ttf', 'Fraunces', 700],
]) registerFont(path.join(REPO, 'public', 'fonts', f), { family, weight: String(weight) });
globalThis.document = { createElement: () => createCanvas(192, 192) };
globalThis.OffscreenCanvas = class { constructor(w, h) { return createCanvas(w, h); } };

const { SCRIPT } = require(path.join(BUILD, 'script-data.js'));
const { splitSentences } = require(path.join(BUILD, 'easing.js'));
const { buildTimeline } = require(path.join(BUILD, 'timeline.js'));
const { drawFrame } = require(path.join(BUILD, 'director.js'));
const { estWords, keyCiFor } = require(path.join(REPO, 'tools', 'manifest-common.cjs'));

// the estimate manifest (no voice cache needed for stills)
const manifest = { lines: {} };
for (let ci = 0; ci < SCRIPT.length; ci++) {
  for (let bi = 0; bi < SCRIPT[ci].beats.length; bi++) {
    const sents = splitSentences(SCRIPT[ci].beats[bi].vo);
    for (let si = 0; si < sents.length; si++) {
      const key = `${keyCiFor(SCRIPT[ci], ci)}-${bi}-${si}`;
      const { words, durMs } = sents[si] ? estWords(sents[si]) : { words: [], durMs: 600 };
      manifest.lines[key] = { key, durationMs: durMs, words };
    }
  }
}
const tl = buildTimeline(manifest, 30);

fs.mkdirSync(OUT, { recursive: true });
const canvas = createCanvas(WIDTH, HEIGHT);
const ctx = canvas.getContext('2d');
ctx.imageSmoothingQuality = 'high';
const OPTS = {
  captions: 'karaoke', channelName: 'The Underwriter',
  nextVideoTitle: 'The Estate-Planning Episode: Structures That Hold, Structures That Fail',
  watermark: true, progressBar: true,
};

let n = 0;
for (const b of tl.beats) {
  const ch = b.chapter;
  if (ch < FROM_CH || ch > TO_CH) continue;
  if (b.beatIndex % EVERY !== 0) continue;
  const t = b.startMs + (b.endMs - b.startMs) * AT;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  try {
    drawFrame(ctx, tl, t, OPTS);
  } catch (e) {
    console.error(`postcard ${n} FAILED at t=${(t / 1000).toFixed(1)}s (${b.beat.scene.type}/${b.beat.scene.sceneKey}):`, e.message);
  }
  const file = path.join(OUT, `ch${ch + 1}-${String(b.beatIndex).padStart(2, '0')}-${b.beat.scene.type}.png`);
  fs.writeFileSync(file, canvas.toBuffer('image/png'));
  n++;
}
console.log(`[postcards] ${n} stills → ${OUT}`);
