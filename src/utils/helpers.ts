import { BPM_MAP } from '../constants';
import type { Difficulty, Mode, SongStyle } from '../types';

const KEY_CODE_LABELS: Record<string, string> = {
  Semicolon: ';',
  Space: 'Space',
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function formatSeconds(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${rest}`;
}

export function formatKeyCode(code: string): string {
  const mapped = KEY_CODE_LABELS[code];
  if (mapped) {
    return mapped;
  }

  return code.replace('Key', '').replace('Digit', '');
}

export function slugifySongName(
  style: SongStyle,
  mode: Mode,
  difficulty: Difficulty,
  level: number,
): string {
  const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 12);
  return `${style}_${mode}_${difficulty}_Lv${level}_${timestamp}`;
}

const DIFFICULTY_PROMPTS: Record<Difficulty, string> = {
  easy:
    'keep the groove clean and readable with light percussion, wide spacing, a simple memorable hook, and low syncopation',
  hard:
    'make the groove punchier with stronger drum accents, denser bass motion, sharper transitions, and moderate syncopation',
  expert:
    'push the rhythm forward with layered percussion, rapid motifs, aggressive syncopation, and a more intense arrangement arc',
};

const MODE_PROMPTS: Record<Mode, string> = {
  blackbeat:
    'prioritize crisp attacks, percussive energy, and clear pulse for a lane-based rhythm action game',
};

export function buildPrompt(
  style: SongStyle,
  difficulty: Difficulty,
  duration: number,
  mode: Mode,
  level: number,
): string {
  const styleText = style === 'random' ? 'inventive genre-blending' : style;
  return [
    `Compose a brand-new original rhythm game track in a ${styleText} style.`,
    `Target ${BPM_MAP[difficulty]} BPM and ${duration} seconds total length.`,
    `Difficulty profile: ${difficulty}. ${DIFFICULTY_PROMPTS[difficulty]}.`,
    `Gameplay profile: ${MODE_PROMPTS[mode]}.`,
    `Treat level ${level} as its own standalone track identity with a fresh melodic hook, drum pattern, and arrangement.`,
    'Do not make this a sped-up or slowed-down variation of another difficulty version.',
    'The easy, hard, and expert versions must sound like different songs while still fitting the same overall style family.',
  ].join(' ');
}

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
