import type { Difficulty, Mode, SongStyle } from '../types';
import { buildPrompt } from '../utils/helpers';

const API_ROOT = 'https://api.elevenlabs.io/v1';

function extractElevenLabsErrorMessage(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') {
    return undefined;
  }

  if ('detail' in payload) {
    const { detail } = payload as { detail?: unknown };
    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }

    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => {
          if (!item || typeof item !== 'object') {
            return undefined;
          }

          if ('msg' in item && typeof item.msg === 'string' && item.msg.trim()) {
            return item.msg;
          }

          if ('message' in item && typeof item.message === 'string' && item.message.trim()) {
            return item.message;
          }

          return undefined;
        })
        .filter((message): message is string => Boolean(message));

      if (messages.length > 0) {
        return messages.join('; ');
      }
    }

    if (detail && typeof detail === 'object' && 'message' in detail) {
      const { message } = detail as { message?: unknown };
      if (typeof message === 'string' && message.trim()) {
        return message;
      }
    }
  }

  if ('message' in payload) {
    const { message } = payload as { message?: unknown };
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }

  return undefined;
}

async function readElevenLabsError(response: Response): Promise<string> {
  const rawText = await response.text();
  if (!rawText.trim()) {
    return `ElevenLabs request failed with HTTP ${response.status}`;
  }

  try {
    const payload = JSON.parse(rawText) as unknown;
    const parsedMessage = extractElevenLabsErrorMessage(payload);
    if (parsedMessage) {
      return `ElevenLabs request failed with HTTP ${response.status}: ${parsedMessage}`;
    }
  } catch {
    // Fall back to the raw body when the error response is not JSON.
  }

  return `ElevenLabs request failed with HTTP ${response.status}: ${rawText}`;
}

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
    }),
    signal: input.signal,
  });

  if (!response.ok) {
    throw new Error(await readElevenLabsError(response));
  }

  return response.blob();
}
