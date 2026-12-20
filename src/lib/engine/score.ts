/**
 * The score, as DATA — single source of truth for the three bed renderers:
 * the deterministic DSP fallback in audio.ts, the MIDI exporter
 * (midi-export.ts), and the offline soundfont bed render (sf2.ts +
 * scripts/render-bed.mjs).
 *
 * U — THE PRIVATE ARCHIVE SCORE. The previous film ran 76 BPM D-minor with
 * a string pad + felt piano. This film is a different instrument: 66 BPM,
 * an E-minor / G-major world (one step darker, slower, more deliberative —
 * the pace of a document being read), voiced HARP-forward (Orchestral
 * Harp arpeggios), pizzicato bass, string pad, soft brush and a low kick.
 * The brand motif — "THE CLAUSE" (E4 · G4 · F#4 · B3) — a rising question
 * that falls home, stated at the cold open, under the reversal and at the
 * end screen.
 *
 * Pure data + pure functions. No browser APIs, no audio buffers — runs
 * identically in the studio page, the render harness, and node scripts.
 */

import { seededRandom } from './easing';

export const SR_BGM = 24000;
export const BPM = 66;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const LOOP_BARS = 4;
export const LOOP_DUR = BAR * LOOP_BARS; // ≈ 14.55 s
export const LOOP_LEN = Math.round(LOOP_DUR * SR_BGM);

// ── Note vocabulary ──────────────────────────────────────────────────────────

const NOTE_VALUES: Record<string, number> = {
  C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5,
  'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11,
};

/** 'C3' → MIDI 48 (C4 = 60). Unknown names fall back to 60. */
export function midiOf(note: string): number {
  const m = note.match(/^([A-G]#?)(-?\d)$/);
  if (!m) return 60;
  return NOTE_VALUES[m[1]] + (Number(m[2]) + 1) * 12;
}

/** U: the E-minor / G-major vocabulary — the reading-room register. */
export const CHORDS: Record<string, { root: string; notes: string[] }> = {
  Em9:     { root: 'E2',  notes: ['E3', 'B3', 'G4', 'F#4'] },
  Gmaj9:   { root: 'G2',  notes: ['G3', 'D4', 'B4', 'A4'] },
  Am9:     { root: 'A2',  notes: ['A3', 'E4', 'C4', 'B3'] },
  Cmaj9:   { root: 'C3',  notes: ['C4', 'G3', 'E4', 'D4'] },
  Bm7b5:   { root: 'B1',  notes: ['B2', 'F#3', 'A3', 'E4'] },
  Fsm7b5:  { root: 'F#2', notes: ['F#3', 'A3', 'C#4', 'E4'] },
  Dadd9:   { root: 'D3',  notes: ['D4', 'A3', 'F#4', 'E4'] },
  Csix9:   { root: 'C2',  notes: ['C3', 'G3', 'E4', 'A4'] },
};

/** U: the eight moods of the journey. */
export type Mood = 'still' | 'ledger' | 'engine' | 'court' | 'drift' | 'gallery' | 'frontier' | 'apex';

export const PROGRESSIONS: Record<Mood, string[]> = {
  still:    ['Em9', 'Cmaj9', 'Gmaj9', 'Am9'],
  ledger:   ['Gmaj9', 'Am9', 'Cmaj9', 'Dadd9'],
  engine:   ['Am9', 'Fsm7b5', 'Bm7b5', 'Em9'],
  court:    ['Cmaj9', 'Am9', 'Em9', 'Gmaj9'],
  drift:    ['Am9', 'Fsm7b5', 'Cmaj9', 'Em9'],
  gallery:  ['Gmaj9', 'Dadd9', 'Am9', 'Bm7b5'],
  frontier: ['Em9', 'Cmaj9', 'Bm7b5', 'Am9'],
  apex:     ['Cmaj9', 'Dadd9', 'Gmaj9', 'Em9'],
};

/** All distinct moods used by the chapter map (bed render covers these). */
export const MOODS: Mood[] = ['still', 'ledger', 'engine', 'court', 'drift', 'gallery', 'frontier', 'apex'];

/** U: eight chapters — cold open, gap measured, engine room, follow form,
 *  named insured, valuation drift, the frontier market, the tie-out/close. */
export const CHAPTER_MOODS: Mood[] = [
  'still', 'ledger', 'engine', 'court', 'drift', 'gallery', 'frontier', 'apex',
];

export function levelFor(mood: Mood, vol: number): number {
  const base = 0.5 * vol;
  switch (mood) {
    case 'still':    return base * 0.50;
    case 'ledger':   return base * 0.86;
    case 'engine':   return base * 0.94;
    case 'court':    return base * 0.80;
    case 'drift':    return base * 0.88;
    case 'gallery':  return base * 0.98;
    case 'frontier': return base * 1.05;
    case 'apex':     return base * 1.18;
  }
}

// ── The score ────────────────────────────────────────────────────────────────

export type VoiceName = 'pad' | 'piano' | 'bass' | 'shaker' | 'kick';

/**
 * One played note. `vel`/`pan` are the DSP score's values (rendered 1:1 by
 * the fallback); `midiVelocityFor()` maps them to musical MIDI velocities
 * for the soundfont/MIDI renderers.
 */
export interface ScoreNote {
  voice: VoiceName;
  midi: number;
  startSec: number;
  durSec: number;
  vel: number;
  pan: number;
}

/**
 * General MIDI mapping for the soundfont render: string pad → String
 * Ensemble, harp arpeggio → Orchestral Harp, pizzicato bass → Pizzicato
 * Strings, DSP brush/kick → the GM drum kit (bank 128).
 */
export const GM_MAP: Record<VoiceName, { bank: number; program: number; drum: boolean }> = {
  pad:   { bank: 0,   program: 48, drum: false }, // String Ensemble 1
  piano: { bank: 0,   program: 46, drum: false }, // Orchestral Harp
  bass:  { bank: 0,   program: 45, drum: false }, // Pizzicato Strings
  shaker:{ bank: 128, program: 0,  drum: true  }, // GM kit · closed hi-hat (key 42)
  kick:  { bank: 128, program: 0,  drum: true  }, // GM kit · bass drum 1 (key 36)
};

/** Percussion keys for the drum voices (ignored for melodic voices). */
export const DRUM_KEYS: Record<'shaker' | 'kick', number> = {
  shaker: 42, // Closed Hi-Hat
  kick: 36,   // Bass Drum 1
};

/** DSP score velocity → musical MIDI velocity (1..127), per voice. */
export function midiVelocityFor(n: ScoreNote): number {
  let v: number;
  switch (n.voice) {
    case 'pad':    v = 30 + n.vel * 90;  break;
    case 'piano':  v = 40 + n.vel * 260; break;
    case 'bass':   v = 45 + n.vel * 180; break;
    case 'shaker': v = 25 + n.vel * 350; break;
    case 'kick':   v = 50 + n.vel * 200; break;
  }
  return Math.max(1, Math.min(127, Math.round(v)));
}

/**
 * One 4-bar loop of a mood as note events. Deterministic per
 * (mood, variant) — the seeded stream is consumed in a fixed order so the
 * arpeggios roll identically in every renderer.
 */
export function moodScore(mood: Mood, variant: number): ScoreNote[] {
  const notes: ScoreNote[] = [];
  const rng = seededRandom(variant * 977 + mood.length * 131 + 17);
  const prog = PROGRESSIONS[mood];
  const eighth = BEAT * 0.5;

  // the DSP renderer draws its shaker noise from the same seeded stream;
  // burn those draws here in the same order so the rolls below see the
  // identical stream state.
  const NOISE_DRAWS_PER_HIT = Math.round(0.12 * SR_BGM);
  const burnShakerNoise = (hits: number) => {
    for (let h = 0; h < hits; h++) for (let i = 0; i < NOISE_DRAWS_PER_HIT; i++) rng();
  };

  for (let bar = 0; bar < LOOP_BARS; bar++) {
    const barT = bar * BAR;
    const chordName = prog[bar % 4];
    const chord = CHORDS[chordName];

    // pad — full bar, every chord tone
    chord.notes.forEach((n) => {
      notes.push({ voice: 'pad', midi: midiOf(n), startSec: barT, durSec: BAR * 1.02, vel: 0.30, pan: 0 });
    });
    // pizzicato bass — the root, felt
    notes.push({ voice: 'bass', midi: midiOf(chord.root), startSec: barT, durSec: BAR * 0.55, vel: 0.42, pan: 0 });
    // a second pizzicato pulse mid-bar in the moving moods — the heartbeat
    if (mood === 'frontier' || mood === 'engine' || mood === 'apex' || mood === 'gallery') {
      notes.push({ voice: 'bass', midi: midiOf(chord.root), startSec: barT + BEAT * 2, durSec: BAR * 0.3, vel: 0.24, pan: 0 });
    }

    // percussion bed per mood
    if (mood === 'frontier' || mood === 'apex') {
      notes.push({ voice: 'kick', midi: DRUM_KEYS.kick, startSec: barT, durSec: 0.3, vel: 0.30, pan: 0 });
      notes.push({ voice: 'kick', midi: DRUM_KEYS.kick, startSec: barT + BEAT * 2, durSec: 0.3, vel: 0.22, pan: 0 });
      for (let e = 0; e < 8; e++) {
        const accent = e % 2 === 0 ? 0.85 : 0.45;
        notes.push({ voice: 'shaker', midi: DRUM_KEYS.shaker, startSec: barT + e * eighth, durSec: 0.12, vel: 0.26 * accent, pan: 0 });
      }
      burnShakerNoise(8);
    } else if (mood === 'engine') {
      // the tension register — a low pulse on the bar, one dry brush
      notes.push({ voice: 'kick', midi: DRUM_KEYS.kick, startSec: barT, durSec: 0.3, vel: 0.22, pan: 0 });
      notes.push({ voice: 'shaker', midi: DRUM_KEYS.shaker, startSec: barT + BEAT * 2.5, durSec: 0.12, vel: 0.20, pan: 0 });
      burnShakerNoise(1);
    } else if (mood === 'ledger' || mood === 'gallery') {
      notes.push({ voice: 'shaker', midi: DRUM_KEYS.shaker, startSec: barT + BEAT * 2, durSec: 0.12, vel: 0.22, pan: 0 });
      burnShakerNoise(1);
    }

    // harp arpeggio — the melody of the bed. The archive world rolls SLOWER
    // and sparser than the previous film's piano.
    const arpNotes = [...chord.notes.slice(1), chord.notes[1]];
    const density = mood === 'still' ? 0.30 : mood === 'court' ? 0.42 : mood === 'engine' ? 0.52 : 0.66;
    for (let step = 0; step < 8; step++) {
      if (rng() < density) {
        const ni = (step + bar + variant) % arpNotes.length;
        let note = arpNotes[ni];
        if (rng() < 0.12) {
          note = note.replace(/(\d)$/, (d) => String(Number(d) + 1));
        }
        const swing = (rng() - 0.5) * 0.03;
        const vel = 0.38 + rng() * 0.24;
        const pan = (rng() - 0.5) * 1.2;
        const startSec = Math.max(0, barT + step * eighth + swing);
        notes.push({ voice: 'piano', midi: midiOf(note), startSec, durSec: 2.6, vel, pan });
      }
    }
  }

  return notes;
}

/** Absolute DSP velocities for a mood loop at a given mix volume. */
export function scaledScore(mood: Mood, variant: number, vol: number): ScoreNote[] {
  const lv = levelFor(mood, vol);
  return moodScore(mood, variant).map((n) => ({ ...n, vel: n.vel * lv }));
}

// ── THE SHOW THEME — 8 bars, stated three times ──────────────────────────────
// "THE CLAUSE". Where the previous film stated a four-note descent, this
// one states a RISING QUESTION THAT FALLS HOME: E4 · G4 · F#4 · B3 — the
 // sound of a clause being read aloud, then closing. Same key and chord
// language as the beds (E-minor relative / G-major), 66 BPM, deterministic.

export const THEME_BARS = 8;
export const THEME_DUR = BAR * THEME_BARS; // ≈ 29.1 s

/** The theme's own progression — question → answer → home. */
const THEME_PROGRESSION = ['Em9', 'Cmaj9', 'Gmaj9', 'Am9', 'Em9', 'Cmaj9', 'Gmaj9', 'Em9'];

/** [midi, bar, beat, durBeats, vel, pan] — the melody, phrase by phrase. */

const THEME_MELODY_DATA: Array<[number, number, number, number, number, number]> = [
  // phrase 1 — THE CLAUSE, the rising question: E4 G4 F#4 B3
  [64, 0, 0, 2, 0.46, -0.15],
  [67, 0, 2, 2, 0.42, 0.20],
  [66, 1, 0, 1.5, 0.48, 0.10],
  [59, 1, 1.5, 1.5, 0.40, -0.20],
  // phrase 1 answer — the clause closes: A4 G4
  [69, 1, 3, 1, 0.38, 0.15],
  [67, 2, 0, 2, 0.42, 0.00],
  // phrase 2 — the question returns higher: B4 G4 A4
  [71, 2, 2, 1.5, 0.44, -0.10],
  [67, 2, 3.5, 1, 0.40, 0.20],
  [69, 3, 0.5, 1.5, 0.38, 0.00],
  // settles: G4 F#4
  [67, 3, 2, 1.5, 0.42, -0.20],
  [66, 3, 3.5, 0.5, 0.36, 0.10],
  // phrase 3 — the clause an octave up: E5 D5 B4
  [76, 4, 0, 1.5, 0.46, -0.10],
  [74, 4, 1.5, 1.5, 0.42, 0.20],
  [71, 4, 3, 1, 0.40, -0.15],
  // the held question: A4 B4
  [69, 5, 0, 2, 0.44, 0.10],
  [71, 5, 2, 2, 0.38, -0.20],
  // phrase 4 — the walk home: G4 ... A4 B4
  [67, 6, 0, 2, 0.42, 0.00],
  [69, 6, 2, 0.5, 0.36, 0.20],
  [71, 6, 2.5, 0.5, 0.38, 0.25],
  // resolution — E4 held over Em9: the clause's first note, at rest
  [64, 7, 0, 4, 0.50, 0.00],
];

/**
 * The theme as note events, truncated to `bars` (2 = the clause quote,
 * 4 = the A-phrase statement, 8 = the full arc). Melody in the harp
 * voice, soft pad chords, pizzicato bass, off-beat brush in the back half
 * only — the theme is a foreground gesture over the bed, never a second bed.
 */
export function themeScore(bars: number = THEME_BARS): ScoreNote[] {
  const notes: ScoreNote[] = [];
  const nBars = Math.max(1, Math.min(THEME_BARS, bars));
  for (let bar = 0; bar < nBars; bar++) {
    const barT = bar * BAR;
    const chord = CHORDS[THEME_PROGRESSION[bar]];
    chord.notes.forEach((n) => {
      notes.push({ voice: 'pad', midi: midiOf(n), startSec: barT, durSec: BAR * 1.02, vel: 0.10, pan: 0 });
    });
    notes.push({ voice: 'bass', midi: midiOf(chord.root), startSec: barT, durSec: BAR * 0.55, vel: 0.18, pan: 0 });
    if (bar >= 4) {
      notes.push({ voice: 'shaker', midi: DRUM_KEYS.shaker, startSec: barT + BEAT * 1.5, durSec: 0.12, vel: 0.14, pan: 0 });
      notes.push({ voice: 'shaker', midi: DRUM_KEYS.shaker, startSec: barT + BEAT * 3.5, durSec: 0.12, vel: 0.10, pan: 0 });
    }
  }
  for (const [midi, bar, beat, durBeats, vel, pan] of THEME_MELODY_DATA) {
    const startSec = bar * BAR + beat * BEAT;
    if (startSec >= nBars * BAR - 0.05) continue;
    notes.push({ voice: 'piano', midi, startSec, durSec: durBeats * BEAT, vel, pan });
  }
  return notes;
}

/** The coda — bar 8 alone (the held E4 over Em9): appended after a 4-bar
 *  statement so the end screen both quotes the theme AND resolves it. */
export function themeCoda(): ScoreNote[] {
  return themeScore(THEME_BARS).filter((n) => n.startSec >= 7 * BAR - 0.05)
    .map((n) => ({ ...n, startSec: n.startSec - 7 * BAR }));
}
