#!/usr/bin/env node
/**
 * fetch-voice.mjs — U: pre-warms the Edge TTS voice cache for the whole
 * script (same keys the render builds). 5 concurrent workers, bounded
 * retries, cached lines skipped.
 */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(REPO, '.render-check-build');
const { SCRIPT } = require(path.join(BUILD, 'script-data.js'));
const { splitSentences } = require(path.join(BUILD, 'easing.js'));
const { keyCiFor } = require(path.join(REPO, 'tools', 'manifest-common.cjs'));

const VOICE_NAME = process.env.VOICE_NAME || 'en-US-AndrewMultilingualNeural';
const VOICE_RATE = Number(process.env.VOICE_RATE ?? -4);
const VOICE_DIR = path.join(REPO, 'voice-cache');
fs.mkdirSync(VOICE_DIR, { recursive: true });

const lines = [];
for (let ci = 0; ci < SCRIPT.length; ci++) {
  for (let bi = 0; bi < SCRIPT[ci].beats.length; bi++) {
    const beat = SCRIPT[ci].beats[bi];
    const sents = beat.vo && beat.vo.trim() ? splitSentences(beat.vo) : [];
    for (let si = 0; si < sents.length; si++) {
      lines.push({ key: `${keyCiFor(SCRIPT[ci], ci)}-${bi}-${si}`, text: sents[si] });
    }
  }
}
const todo = lines.filter((l) => !fs.existsSync(path.join(VOICE_DIR, `${l.key}.mp3`)));
console.log(`[voice] ${lines.length} lines total, ${todo.length} to fetch`);
if (!todo.length) { console.log('[voice] cache complete'); process.exit(0); }

const { EdgeTTS } = await import('@andresaya/edge-tts');
const RETRY_DELAYS = [2000, 8000, 30000];
let cursor = 0, done = 0, failed = 0;
async function worker() {
  const tts = new EdgeTTS({ timeout: 90000 });
  while (cursor < todo.length) {
    const l = todo[cursor++];
    let r = null;
    for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
      try {
        r = await tts.generate(l.text, VOICE_NAME, {
          rate: VOICE_RATE, volume: 0, outputFormat: 'audio-24khz-96kbitrate-mono-mp3',
        });
        break;
      } catch (e) {
        if (attempt === RETRY_DELAYS.length) { r = null; break; }
        await new Promise((res) => setTimeout(res, RETRY_DELAYS[attempt]));
      }
    }
    if (r) {
      try {
        const audio = Buffer.from(r.audio);
        if (audio.length < 512) throw new Error('audio too small');
        fs.writeFileSync(path.join(VOICE_DIR, `${l.key}.mp3`), audio);
        fs.writeFileSync(path.join(VOICE_DIR, `${l.key}.json`), JSON.stringify({
          durationMs: Math.round((r.duration ?? 0) * 1000),
          words: (r.wordBoundaries || []).map((wb) => ({ t: Math.round(wb.offset / 10000), d: Math.round(wb.duration / 10000), w: String(wb.text ?? '') })),
        }));
      } catch { failed++; }
    } else failed++;
    done++;
    if (done % 25 === 0) console.log(`[voice] ${done}/${todo.length} (${failed} failed)`);
  }
}
await Promise.all(Array.from({ length: 5 }, worker));
console.log(`[voice] fetched ${done - failed}/${todo.length} (${failed} failed)`);
