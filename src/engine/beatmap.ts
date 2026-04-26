import { BPM_MAP } from '../constants';
import type { BeatmapNote, Difficulty, Mode } from '../types';
import { createId } from '../utils/helpers';

interface BeatmapInput {
  duration: number;
  difficulty: Difficulty;
  mode: Mode;
  level: number;
  keyCount?: number;
}

export function generateBeatmap(input: BeatmapInput): BeatmapNote[] {
  const bpm = BPM_MAP[input.difficulty];
  const beatDuration = 60 / bpm;
  const notes: BeatmapNote[] = [];
  const density =
    input.difficulty === 'easy'
      ? 0.5
      : input.difficulty === 'hard'
        ? 1
        : 1.45;
  const levelFactor = 1 + input.level * 0.05;
  const interval = beatDuration / Math.max(density * levelFactor, 0.4);
  const songEnd = input.duration - 1;
  let current = 1.2;
  let laneCursor = 0;

  while (current < songEnd) {
    const lanes = input.keyCount ?? 4;
    const lane = laneCursor % lanes;
    notes.push({
      id: createId('bb'),
      time: current * 1000,
      lane,
    });
    laneCursor += current % (beatDuration * 2) < beatDuration ? 1 : 2;

    current += interval;
  }

  return notes;
}
