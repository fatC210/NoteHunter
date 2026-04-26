import { GRADE_THRESHOLDS } from '../constants';
import type { Grade, JudgeResult } from '../types';

const JUDGE_WEIGHT: Record<JudgeResult, number> = {
  perfect: 1,
  good: 0.7,
  ok: 0.35,
  miss: 0,
};

export function calculateAccuracy(counts: Record<JudgeResult, number>): number {
  const total = counts.perfect + counts.good + counts.ok + counts.miss;
  if (total === 0) {
    return 0;
  }

  const weighted =
    counts.perfect * JUDGE_WEIGHT.perfect +
    counts.good * JUDGE_WEIGHT.good +
    counts.ok * JUDGE_WEIGHT.ok;

  return weighted / total;
}

export function calculateGrade(accuracy: number): Grade {
  const grades = Object.entries(GRADE_THRESHOLDS) as [Grade, number][];
  const match = grades.find(([, threshold]) => accuracy >= threshold);
  return match?.[0] ?? 'D';
}
