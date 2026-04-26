import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  MAX_LEVEL,
  STORAGE_KEYS,
  UNLOCK_GRADE,
  createInitialAchievements,
  createInitialProgress,
} from '../constants';
import type {
  AchievementState,
  Difficulty,
  GameResultPayload,
  LevelScore,
  Mode,
  ProgressState,
} from '../types';

interface ProgressStore {
  progress: ProgressState;
  achievements: AchievementState;
  saveResult: (result: GameResultPayload) => void;
  unlockNextLevel: (mode: Mode, difficulty: Difficulty) => void;
  canGenerateNext: (mode: Mode, difficulty: Difficulty) => boolean;
  findBest: (mode: Mode, difficulty: Difficulty, level: number) => LevelScore | undefined;
  resetProgress: () => void;
}

function isGradeAtLeastS(grade: LevelScore['grade']): boolean {
  return grade === 'SSS' || grade === 'SS' || grade === UNLOCK_GRADE;
}

function updateAllClear(achievements: AchievementState): AchievementState {
  const completedKeys = [
    achievements.clear_easy_blackbeat,
    achievements.clear_hard_blackbeat,
    achievements.clear_expert_blackbeat,
  ];

  return {
    ...achievements,
    allClear: completedKeys.every(Boolean),
  };
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      progress: createInitialProgress(),
      achievements: createInitialAchievements(),
      saveResult: (result) =>
        set((state) => {
          const difficultyState = state.progress[result.mode][result.difficulty];
          const previousScore = difficultyState.scores[result.level];
          const nextScores = { ...difficultyState.scores };

          const shouldReplace =
            !previousScore || result.score > previousScore.score || result.accuracy > previousScore.accuracy;

          if (shouldReplace) {
            nextScores[result.level] = {
              score: result.score,
              grade: result.grade,
              accuracy: result.accuracy,
              maxCombo: result.maxCombo,
              playedAt: Date.now(),
              songId: result.songId,
            };
          }

          const completed = difficultyState.completed || result.completedLine;
          const modeProgress = {
            ...state.progress[result.mode],
            [result.difficulty]: {
              ...difficultyState,
              completed,
              scores: nextScores,
            },
          };

          const progress = {
            ...state.progress,
            [result.mode]: modeProgress,
          };

          let achievements = { ...state.achievements };
          if (result.counts.perfect > 0) {
            achievements.firstPerfect = true;
          }

          if (result.completedLine) {
            const key = `clear_${result.difficulty}_${result.mode}` as keyof AchievementState;
            achievements[key] = true;
          }

          achievements = updateAllClear(achievements);

          return { progress, achievements };
        }),
      unlockNextLevel: (mode, difficulty) =>
        set((state) => {
          const entry = state.progress[mode][difficulty];
          if (entry.unlockedLevel >= MAX_LEVEL) {
            return state;
          }

          return {
            progress: {
              ...state.progress,
              [mode]: {
                ...state.progress[mode],
                [difficulty]: {
                  ...entry,
                  unlockedLevel: Math.min(entry.unlockedLevel + 1, MAX_LEVEL),
                },
              },
            },
          };
        }),
      canGenerateNext: (mode, difficulty) => {
        const entry = get().progress[mode][difficulty];
        const currentBest = entry.scores[entry.unlockedLevel];
        if (!currentBest || entry.unlockedLevel >= MAX_LEVEL || entry.completed) {
          return false;
        }
        return isGradeAtLeastS(currentBest.grade);
      },
      findBest: (mode, difficulty, level) => get().progress[mode][difficulty].scores[level],
      resetProgress: () =>
        set({
          progress: createInitialProgress(),
          achievements: createInitialAchievements(),
        }),
    }),
    {
      name: STORAGE_KEYS.progress,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
