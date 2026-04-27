import { openDB } from 'idb';
import { BPM_MAP } from '../constants';
import { composeElevenLabsMusic } from '../api/elevenlabs';
import { generateBeatmap } from '../engine/beatmap';
import { createSyntheticSongAudio } from '../engine/audio';
import type {
  Difficulty,
  GenerateSongInput,
  Mode,
  SongRecord,
  SongStyle,
} from '../types';
import { resolveKeyCount } from '../utils/keyCountResolver';
import { createId, slugifySongName } from '../utils/helpers';

const DB_NAME = 'NoteHunterDB';
const SONG_STORE = 'songs';
let builtInSeedPromise: Promise<void> | null = null;

const BUILTIN_BLUEPRINTS: Array<{
  mode: Mode;
  difficulty: Difficulty;
  style: SongStyle;
}> = [
  { mode: 'blackbeat', difficulty: 'easy', style: 'pop' },
  { mode: 'blackbeat', difficulty: 'hard', style: 'electronic' },
  { mode: 'blackbeat', difficulty: 'expert', style: 'anime' },
];

async function getDatabase() {
  return openDB(DB_NAME, 1, {
    upgrade(database) {
      const store = database.createObjectStore(SONG_STORE, {
        keyPath: 'id',
      });
      store.createIndex('slot', ['mode', 'difficulty', 'level'], { unique: true });
      store.createIndex('createdAt', 'createdAt');
      store.createIndex('name', 'name');
    },
  });
}

export async function listSongs(): Promise<SongRecord[]> {
  const database = await getDatabase();
  return database.getAll(SONG_STORE);
}

export async function getSong(id: string): Promise<SongRecord | undefined> {
  const database = await getDatabase();
  return database.get(SONG_STORE, id);
}

export async function getSongBySlot(
  mode: Mode,
  difficulty: Difficulty,
  level: number,
): Promise<SongRecord | undefined> {
  const database = await getDatabase();
  return database.getFromIndex(SONG_STORE, 'slot', [mode, difficulty, level]);
}

export async function saveSong(song: SongRecord): Promise<void> {
  const database = await getDatabase();
  await database.put(SONG_STORE, song);
}

export async function renameSong(id: string, name: string): Promise<void> {
  const song = await getSong(id);
  if (!song) {
    return;
  }

  await saveSong({ ...song, name });
}

export async function deleteSong(id: string): Promise<void> {
  const database = await getDatabase();
  const song = await database.get(SONG_STORE, id);
  if (song?.isBuiltIn && song.level === 1) {
    return;
  }
  await database.delete(SONG_STORE, id);
}

export async function clearSongs(): Promise<void> {
  const database = await getDatabase();
  await database.clear(SONG_STORE);
}

export async function updateSongBest(id: string, score: number, grade?: SongRecord['bestGrade']): Promise<void> {
  const song = await getSong(id);
  if (!song) {
    return;
  }

  await saveSong({
    ...song,
    playCount: song.playCount + 1,
    bestScore: Math.max(song.bestScore, score),
    bestGrade: score >= song.bestScore ? grade : song.bestGrade,
  });
}

export async function ensureBuiltInSongs(): Promise<void> {
  if (!builtInSeedPromise) {
    builtInSeedPromise = (async () => {
      for (const blueprint of BUILTIN_BLUEPRINTS) {
        const existing = await getSongBySlot(blueprint.mode, blueprint.difficulty, 1);
        if (existing) {
          continue;
        }

        const duration = 30;
        const keyCount = resolveKeyCount(blueprint.difficulty, 1);
        const beatmap = generateBeatmap({
          mode: blueprint.mode,
          difficulty: blueprint.difficulty,
          duration,
          level: 1,
          keyCount,
        });
        const audioBlob = await createSyntheticSongAudio(
          duration,
          BPM_MAP[blueprint.difficulty],
          blueprint.style,
          blueprint.difficulty,
          100 + duration,
        );

        try {
          await saveSong({
            id: createId('song'),
            name: `Builtin_${blueprint.mode}_${blueprint.difficulty}_Lv1`,
            mode: blueprint.mode,
            difficulty: blueprint.difficulty,
            level: 1,
            keyCount,
            style: blueprint.style,
            bpm: BPM_MAP[blueprint.difficulty],
            duration,
            audioBlob,
            beatmap,
            createdAt: Date.now(),
            isBuiltIn: true,
            playCount: 0,
            bestScore: 0,
          });
        } catch (error) {
          if (!(error instanceof DOMException) || error.name !== 'ConstraintError') {
            throw error;
          }
        }
      }
    })().finally(() => {
      builtInSeedPromise = null;
    });
  }

  await builtInSeedPromise;
}

export async function generateSongForLevel(input: GenerateSongInput): Promise<SongRecord> {
  const keyCount = resolveKeyCount(input.difficulty, input.level);
  const beatmap = generateBeatmap({
    mode: input.mode,
    difficulty: input.difficulty,
    duration: input.duration,
    level: input.level,
    keyCount,
  });

  let audioBlob: Blob;
  if (input.apiKey) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 60_000);
    try {
      audioBlob = await composeElevenLabsMusic({
        apiKey: input.apiKey,
        mode: input.mode,
        style: input.style,
        difficulty: input.difficulty,
        level: input.level,
        duration: input.duration,
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(timeout);
    }
  } else {
    audioBlob = await createSyntheticSongAudio(
      input.duration,
      BPM_MAP[input.difficulty],
      input.style,
      input.difficulty,
      input.level * 13,
    );
  }

  const song: SongRecord = {
    id: createId('song'),
    name: slugifySongName(input.style, input.mode, input.difficulty, input.level),
    mode: input.mode,
    difficulty: input.difficulty,
    level: input.level,
    keyCount,
    style: input.style,
    bpm: BPM_MAP[input.difficulty],
    duration: input.duration,
    audioBlob,
    beatmap,
    createdAt: Date.now(),
    isBuiltIn: false,
    playCount: 0,
    bestScore: 0,
  };

  await saveSong(song);
  return song;
}
