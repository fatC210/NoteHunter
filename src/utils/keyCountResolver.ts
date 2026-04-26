import { KEY_COUNT_TABLE, MAX_LEVEL } from '../constants';
import type { Difficulty } from '../types';

export function resolveKeyCount(difficulty: Difficulty, level: number): number {
  if (level < 1 || level > MAX_LEVEL) {
    throw new Error(`Invalid level ${level}. Expected 1-${MAX_LEVEL}.`);
  }

  return KEY_COUNT_TABLE[difficulty][level - 1];
}
