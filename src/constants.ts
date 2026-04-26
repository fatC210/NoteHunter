import type {
  AchievementState,
  Difficulty,
  DifficultyProgress,
  Grade,
  KeyBindingMap,
  Mode,
  ProgressState,
  SongStyle,
  ThemeId,
} from './types';

export const APP_NAME = 'NoteHunter';

export const MODES: Mode[] = ['blackbeat'];
export const DIFFICULTIES: Difficulty[] = ['easy', 'hard', 'expert'];
export const THEMES: ThemeId[] = ['dark-neon', 'violet-dawn'];
export const SONG_STYLES: SongStyle[] = [
  'pop',
  'classical',
  'electronic',
  'jazz',
  '8bit',
  'anime',
  'random',
];
export const DURATIONS = [30, 60, 90] as const;
export const MAX_LEVEL = 10;

export const BPM_MAP: Record<Difficulty, number> = {
  easy: 80,
  hard: 110,
  expert: 140,
};

export const KEY_COUNT_TABLE: Record<Difficulty, readonly number[]> = {
  easy: [4, 4, 4, 4, 5, 5, 5, 6, 6, 6],
  hard: [6, 6, 6, 6, 7, 7, 7, 8, 8, 8],
  expert: [7, 7, 7, 8, 8, 8, 8, 9, 9, 9],
};

export const DEFAULT_KEY_BINDINGS: KeyBindingMap = {
  easy_4: ['KeyD', 'KeyF', 'KeyJ', 'KeyK'],
  easy_5: ['KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK'],
  easy_6: ['KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'],
  hard_6: ['KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'],
  hard_7: ['KeyS', 'KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK', 'KeyL'],
  hard_8: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
  expert_7: ['KeyS', 'KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK', 'KeyL'],
  expert_8: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
  expert_9: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
};

export const GRADE_THRESHOLDS: Record<Grade, number> = {
  SSS: 0.98,
  SS: 0.93,
  S: 0.85,
  A: 0.75,
  B: 0.6,
  C: 0.4,
  D: 0,
};

export const UNLOCK_GRADE: Grade = 'S';

export const JUDGE_THRESHOLDS = {
  blackbeat: { perfect: 15, good: 35, ok: 60 },
} as const;

export const SCORE_FORMULA = {
  perfect: (combo: number) => 100 + combo * 10,
  good: (combo: number) => 60 + combo * 5,
  ok: (combo: number) => 25 + combo * 2,
  miss: () => 0,
} as const;

export const STORAGE_KEYS = {
  settings: 'notehunter_settings',
  progress: 'notehunter_progress',
  achievements: 'notehunter_achievements',
};

export function createDifficultyProgress(): DifficultyProgress {
  return {
    unlockedLevel: 1,
    completed: false,
    scores: {},
  };
}

export function createInitialProgress(): ProgressState {
  return {
    blackbeat: {
      easy: createDifficultyProgress(),
      hard: createDifficultyProgress(),
      expert: createDifficultyProgress(),
    },
  };
}

export function createInitialAchievements(): AchievementState {
  return {
    firstPerfect: false,
    clear_easy_blackbeat: false,
    clear_hard_blackbeat: false,
    clear_expert_blackbeat: false,
    allClear: false,
  };
}
