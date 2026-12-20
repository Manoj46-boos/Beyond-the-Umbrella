# ☂ Beyond the Umbrella — Video Studio

Renders the complete episode script — **"The Excess Liability Gap: Why Wealthy
Households Are Underinsured"** — as a premium, frame-by-frame documentary and
saves a YouTube-ready MP4. This is a **new engine, not a reskin**: every
material, motion, character and sound decision is different from the previous
film (Architecting-Resilience).

- **~28 minutes** at 1080p/30 — the full script, all 8 chapters, 84 beats
- **Human-like neural voiceover** (free Microsoft Edge voices — Andrew by default)
- **Original score** composed by code (royalty-free, fully monetizable) with
  automatic ducking under the voice
- **Karaoke captions** synced word-by-word — cream paper strips with an
  oxblood redline sweep
- **"The Private Archive" design** — a warm parchment editorial world
  (never black, never navy): aged-paper field, committed ink typography,
  **oxblood** = exposure/gap, **burnished brass** = premium, slate-teal =
  structure, cream document plates with ink hairlines (letterpress, not glass)
- **The Underwriter** — the suited stick-man presenter (charcoal tailoring,
  oxblood tie, brass umbrella lapel pin, round glasses), a different silhouette
  from the previous film's Architect: no cap, visible ink hair crest
- **The UMBRELLA brand emblem** — one glyph everywhere: canopy-sweep chapter
  transitions, the watermark lockup, the wax-seal furniture, the lapel pin
- **31 bespoke scenes built for this script** — the typed policy clause (the
  cold open's two definitions of "loss"), the WON/WON/REVERSED case strip,
  the survey hero cards, the coverage tower, the 11.1%-vs-2.7% severity
  chart, the litigation-funding flow, the follow-form columns, the
  Patterson-UTI courtroom timeline, the declarations-vs-deed mismatch, the
  five-property LLC denial, the entity/endorsement table, the valuation bars,
  the collector cards, agreed value, the January-2025 fire timeline, the
  E&S growth bars, the §1764.1 "NOT PROTECTED" stamp, the steelman panel,
  the contingent-receivable framing, **the Coverage Tie-Out** (the save
  trigger), comment prompts and the end screen
- Chapter cards with the **canopy sweep**, brass folio numerals, the chapter
  map, an oxblood-headed progress rail, and a **thumbnail generator**
- **Offline render QA harness** — `node tools/postcards.mjs` renders a still
  of every beat group for a whole-film contact sheet
- Headless-first: renders frame by frame on node-canvas and streams to ffmpeg

## One-time setup

```bash
npm install                        # node-canvas + typescript (local render)
npm install canvas typescript mp4-muxer --no-save   # Kaggle/headless path
```

## Rendering

The headless path (same as the previous film's Kaggle renderer):

```bash
# fetch the voice cache once (network; cached forever after)
node tools/fetch-voice.mjs

# the full film, 1080p30, voice + score + whooshes + ducking, -14 LUFS
node tools/render-kaggle.mjs --out film.mp4 --fps 30 --width 1920 --height 1080 --with-voice
```

On Kaggle (free CPU notebook):

```
!git clone https://github.com/Manoj46-boos/Beyond-the-Umbrella
%cd Beyond-the-Umbrella
!npm install canvas typescript mp4-muxer @andresaya/edge-tts --no-save
!node tools/fetch-voice.mjs
!node tools/render-kaggle.mjs --out /kaggle/working/film.mp4 --fps 30 --width 1920 --height 1080 --with-voice
```

Preview a single window without touching the voice cache:

```bash
node tools/render-kaggle.mjs --out preview.mp4 --test 6 --width 1280 --height 720 --no-guard --no-gate
```

## QA the whole film's staging in one folder

```bash
node tools/postcards.mjs --out work/postcards --width 800 --height 450 --every 3
```

## The score

`src/lib/engine/score.ts` — **66 BPM, E-minor / G-major**, harp-forward:
string pad, orchestral harp arpeggios, pizzicato bass, soft brush, low kick.
The brand motif is **"The Clause"** (E4 · G4 · F#4 · B3) — a rising question
that falls home — stated at the cold open, under the courtroom reversal, and
at the end screen. Eight chapter moods: still → ledger → engine → court →
drift → gallery → frontier → apex (4 variants each).

```bash
node scripts/render-bed.mjs   # optional: render the sf2 beds (~2s each)
```

No soundfont? The mixer silently falls back to the in-process DSP score —
the film renders identically.

## What's inside

```
src/lib/engine/script-data.ts    ← the complete script, 84 beats, 8 chapters
src/lib/engine/scenes-umbrella*.ts ← the 31 bespoke Private Archive scenes
src/lib/engine/director.ts       ← draws any frame at any time (the camera)
src/lib/engine/theme.ts          ← the Private Archive design system
src/lib/engine/stickman-v2.ts    ← The Underwriter: rig, suit, gestures, visemes
src/lib/engine/score.ts          ← the 66 BPM E-minor score as data
src/lib/engine/audio.ts          ← the DSP composer + mixer with ducking
src/lib/engine/timeline.ts       ← audio-driven, frame-accurate edit list
tools/render-kaggle.mjs          ← the headless full-film renderer
tools/postcards.mjs              ← the whole-film staging contact sheet
tools/fetch-voice.mjs            ← the Edge TTS cache warmer
```

**Every visual and every sound is generated by code** — the presenter, the
documents, the charts, the score, the captions. Zero copyrighted assets:
fully monetizable from day one.

*Educational content only — not insurance, legal or tax advice.*
