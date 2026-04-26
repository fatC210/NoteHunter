import { BPM_MAP } from '../constants';
import type { Difficulty, Mode, SongStyle } from '../types';
import { buildPrompt } from '../utils/helpers';

const API_ROOT = 'https://api.elevenlabs.io/v1';

export async function validateElevenLabsApiKey(apiKey: string): Promise<{
  valid: boolean;
  message: string;
}> {
  if (!apiKey.trim()) {
    return { valid: false, message: 'API key is empty.' };
  }

  try {
    const response = await fetch(`${API_ROOT}/models`, {
      headers: {
        'xi-api-key': apiKey,
      },
    });

    if (!response.ok) {
      return { valid: false, message: `HTTP ${response.status}` };
    }

    return { valid: true, message: 'OK' };
  } catch (error) {
    return {
      valid: false,
      message: error instanceof Error ? error.message : 'Validation failed.',
    };
  }
}

export async function composeElevenLabsMusic(input: {
  apiKey: string;
  mode: Mode;
  style: SongStyle;
  difficulty: Difficulty;
  level: number;
  duration: number;
  signal?: AbortSignal;
}): Promise<Blob> {
  const prompt = buildPrompt(
    input.style,
    input.difficulty,
    input.duration,
    input.mode,
    input.level,
  );
  const response = await fetch(`${API_ROOT}/music?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'xi-api-key': input.apiKey,
    },
    body: JSON.stringify({
      prompt,
      music_length_ms: input.duration * 1000,
      model_id: 'music_v1',
      force_instrumental: true,
      seed: Math.floor(Math.random() * 1_000_000),
      tags: [
        `${BPM_MAP[input.difficulty]} BPM`,
        input.mode,
        input.difficulty,
        input.style,
        `level-${input.level}`,
      ],
    }),
    signal: input.signal,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `ElevenLabs request failed with ${response.status}`);
  }

  return response.blob();
}
