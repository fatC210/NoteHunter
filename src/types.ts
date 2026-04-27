export type Mode = 'blackbeat';
export type Difficulty = 'easy' | 'hard' | 'expert';
export type ThemeId = 'dark-neon' | 'violet-dawn';
export type Language = 'zh-CN' | 'en-US';
export type SongStyle =
  | 'pop'
  | 'classical'
  | 'electronic'
  | 'jazz'
  | '8bit'
  | 'anime'
  | 'random';

export type Grade = 'SSS' | 'SS' | 'S' | 'A' | 'B' | 'C' | 'D';
export type JudgeResult = 'perfect' | 'good' | 'ok' | 'miss';

export interface BeatmapNote {
  id: string;
  time: number;
  lane?: number;
  judged?: boolean;
  result?: JudgeResult;
}

export interface SongRecord {
  id: string;
  name: string;
  mode: Mode;
  difficulty: Difficulty;
  level: number;
  keyCount?: number;
  style: SongStyle;
  bpm: number;
  duration: number;
  audioBlob: Blob;
  beatmap: BeatmapNote[];
  createdAt: number;
  isBuiltIn: boolean;
  playCount: number;
  bestScore: number;
  bestGrade?: Grade;
}

export interface LevelScore {
  score: number;
  grade: Grade;
  accuracy: number;
  maxCombo: number;
  playedAt: number;
  songId: string;
}

export interface DifficultyProgress {
  unlockedLevel: number;
  completed: boolean;
  scores: Record<number, LevelScore>;
}

export interface ModeProgress {
  easy: DifficultyProgress;
  hard: DifficultyProgress;
  expert: DifficultyProgress;
}

export interface ProgressState {
  blackbeat: ModeProgress;
}

export interface AchievementState {
  firstPerfect: boolean;
  clear_easy_blackbeat: boolean;
  clear_hard_blackbeat: boolean;
  clear_expert_blackbeat: boolean;
  allClear: boolean;
}

export interface KeyBindingMap {
  [key: string]: string[];
}

export interface SettingsState {
  theme: ThemeId;
  language: Language;
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  apiKey: string;
  apiKeyStatus: 'idle' | 'validating' | 'valid' | 'invalid';
  apiKeyMessage?: string;
  keyBindings: KeyBindingMap;
}

export interface GameResultPayload {
  songId: string;
  mode: Mode;
  difficulty: Difficulty;
  level: number;
  score: number;
  accuracy: number;
  grade: Grade;
  maxCombo: number;
  counts: Record<JudgeResult, number>;
  isNewRecord: boolean;
  unlockedNext: boolean;
  completedLine: boolean;
}

export interface GamePageNavigationState {
  autoStart?: boolean;
}

export interface GenerateSongInput {
  mode: Mode;
  difficulty: Difficulty;
  level: number;
  duration: number;
  style: SongStyle;
  apiKey?: string;
}
