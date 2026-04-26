import type { Difficulty, JudgeResult, SongStyle } from '../types';

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    const Context = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    audioContext = new Context();
  }

  return audioContext;
}

function writeString(view: DataView, offset: number, value: string): void {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
}

export async function unlockAudio(): Promise<void> {
  const context = getAudioContext();
  if (context.state === 'suspended') {
    await context.resume();
  }
}

function playTone(
  frequency: number,
  duration = 0.12,
  volume = 0.2,
  type: OscillatorType = 'triangle',
): void {
  const context = getAudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + duration + 0.02);
}

export function playJudgeSfx(result: JudgeResult, volume: number): void {
  const baseGain = Math.max(volume, 0.001) * 0.16;
  switch (result) {
    case 'perfect':
      playTone(880, 0.14, baseGain * 1.2, 'sine');
      playTone(1320, 0.08, baseGain * 0.8, 'triangle');
      break;
    case 'good':
      playTone(660, 0.12, baseGain, 'triangle');
      break;
    case 'ok':
      playTone(440, 0.12, baseGain * 0.8, 'square');
      break;
    default:
      playTone(220, 0.18, baseGain * 0.7, 'sawtooth');
  }
}

export function playUiSfx(volume: number): void {
  playTone(540, 0.08, Math.max(volume, 0.001) * 0.08, 'triangle');
}

interface SyntheticDifficultyProfile {
  subdivision: number;
  leadPattern: number[];
  bassPattern: number[];
  accentPattern: number[];
  hatPattern: number[];
  leadMix: number;
  bassMix: number;
  arpMix: number;
  padMix: number;
  kickMix: number;
  hatMix: number;
}

const DIFFICULTY_SYNTH_PROFILES: Record<Difficulty, SyntheticDifficultyProfile> = {
  easy: {
    subdivision: 1,
    leadPattern: [0, 1, 2, 1, 0, 2, 1, 3],
    bassPattern: [0, 0, 2, 2],
    accentPattern: [1, 0.78, 0.88, 0.74],
    hatPattern: [0.2, 0.05, 0.16, 0.05],
    leadMix: 0.34,
    bassMix: 0.16,
    arpMix: 0.05,
    padMix: 0.12,
    kickMix: 0.14,
    hatMix: 0.01,
  },
  hard: {
    subdivision: 2,
    leadPattern: [0, 2, 1, 3, 1, 2, 4, 2, 1, 3, 2, 4],
    bassPattern: [0, 2, 1, 3, 0, 3],
    accentPattern: [1, 0.46, 0.84, 0.58, 0.92, 0.44, 0.72, 0.52],
    hatPattern: [0.6, 0.28, 0.42, 0.22, 0.54, 0.26, 0.4, 0.18],
    leadMix: 0.3,
    bassMix: 0.18,
    arpMix: 0.1,
    padMix: 0.08,
    kickMix: 0.18,
    hatMix: 0.02,
  },
  expert: {
    subdivision: 4,
    leadPattern: [0, 3, 1, 4, 2, 5, 3, 1, 4, 2, 5, 4, 1, 3, 2, 6],
    bassPattern: [0, 3, 1, 4, 2, 5, 1, 4],
    accentPattern: [1, 0.3, 0.72, 0.38, 0.92, 0.34, 0.78, 0.4, 0.96, 0.3, 0.7, 0.36, 0.86, 0.32, 0.74, 0.42],
    hatPattern: [0.82, 0.36, 0.62, 0.28, 0.88, 0.34, 0.66, 0.26, 0.8, 0.38, 0.58, 0.24, 0.9, 0.32, 0.7, 0.3],
    leadMix: 0.26,
    bassMix: 0.2,
    arpMix: 0.14,
    padMix: 0.06,
    kickMix: 0.2,
    hatMix: 0.03,
  },
};

export async function createSyntheticSongAudio(
  duration: number,
  bpm: number,
  style: SongStyle,
  difficulty: Difficulty,
  seed = 0,
): Promise<Blob> {
  const sampleRate = 16000;
  const totalSamples = sampleRate * duration;
  const bytesPerSample = 2;
  const dataSize = totalSamples * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const beatDuration = 60 / bpm;
  const profile = DIFFICULTY_SYNTH_PROFILES[difficulty];
  const stepDuration = beatDuration / profile.subdivision;
  const scaleByStyle: Record<SongStyle, number[]> = {
    pop: [261.63, 329.63, 392, 440, 493.88, 523.25, 587.33],
    classical: [261.63, 293.66, 329.63, 349.23, 392, 440, 523.25],
    electronic: [220, 246.94, 277.18, 329.63, 369.99, 440, 493.88],
    jazz: [233.08, 277.18, 329.63, 392, 415.3, 466.16, 523.25],
    '8bit': [261.63, 311.13, 349.23, 392, 466.16, 523.25, 622.25],
    anime: [293.66, 329.63, 349.23, 392, 440, 523.25, 587.33],
    random: [261.63, 293.66, 349.23, 392, 440, 523.25, 587.33],
  };
  const palette = scaleByStyle[style];

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  const rng = mulberry32(
    seed +
      duration * 17 +
      bpm * 31 +
      (difficulty === 'easy' ? 101 : difficulty === 'hard' ? 211 : 307),
  );
  const leadOffset = Math.floor(rng() * palette.length);
  const bassOffset = Math.floor(rng() * palette.length);
  const arpOffset = Math.floor(rng() * palette.length);
  const padOffset = Math.floor(rng() * palette.length);
  let offset = 44;
  for (let sample = 0; sample < totalSamples; sample += 1) {
    const time = sample / sampleRate;
    const beat = Math.floor(time / beatDuration);
    const beatPhase = (time % beatDuration) / beatDuration;
    const step = Math.floor(time / stepDuration);
    const stepPhase = (time % stepDuration) / stepDuration;
    const measure = Math.floor(beat / 4);

    const leadAccent = profile.accentPattern[step % profile.accentPattern.length] ?? 0.6;
    const hatAccent = profile.hatPattern[step % profile.hatPattern.length] ?? 0.1;
    const leadIndex =
      (profile.leadPattern[(step + leadOffset) % profile.leadPattern.length] + measure) %
      palette.length;
    const bassIndex =
      (profile.bassPattern[(beat + bassOffset) % profile.bassPattern.length] +
        Math.floor(measure / 2)) %
      palette.length;
    const arpIndex =
      (profile.leadPattern[(step * 2 + arpOffset) % profile.leadPattern.length] +
        2 +
        measure) %
      palette.length;
    const padIndex =
      (profile.bassPattern[(measure + padOffset) % profile.bassPattern.length] + 4) %
      palette.length;

    const leadFreq = palette[leadIndex];
    const bassFreq = palette[bassIndex] / 2;
    const arpFreq = palette[arpIndex] * (difficulty === 'expert' ? 2 : 1);
    const padFreq = palette[padIndex] / 2;

    const leadEnvelope = envelope(stepPhase, difficulty === 'easy' ? 0.82 : 0.68) * leadAccent;
    const bassEnvelope = envelope(beatPhase, 0.72);
    const arpEnvelope = envelope(stepPhase, difficulty === 'expert' ? 0.22 : 0.3) * hatAccent;
    const padEnvelope = 0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, beatPhase));
    const kickEnvelope = envelope(beatPhase, 0.16) * (beat % 4 === 0 ? 1.1 : 0.8);
    const hatEnvelope = envelope(stepPhase, 0.08) * hatAccent;

    const leadWave =
      (Math.sin(2 * Math.PI * leadFreq * time) * 0.72 +
        Math.sin(2 * Math.PI * leadFreq * 2 * time) * 0.18) *
      leadEnvelope *
      profile.leadMix;
    const bassWave =
      Math.sin(2 * Math.PI * bassFreq * time) *
      bassEnvelope *
      profile.bassMix;
    const arpWave =
      Math.sign(Math.sin(2 * Math.PI * arpFreq * time)) *
      arpEnvelope *
      profile.arpMix;
    const padWave =
      Math.sin(2 * Math.PI * padFreq * time) *
      Math.sin(2 * Math.PI * (padFreq / 2) * time) *
      padEnvelope *
      profile.padMix;
    const kickWave =
      Math.sin(2 * Math.PI * (48 + 24 * (1 - beatPhase)) * time) *
      kickEnvelope *
      profile.kickMix;
    const hatWave = (rng() - 0.5) * hatEnvelope * profile.hatMix;
    const ambience = (rng() - 0.5) * 0.008;

    const value = Math.max(
      -1,
      Math.min(1, leadWave + bassWave + arpWave + padWave + kickWave + hatWave + ambience),
    );
    view.setInt16(offset, value * 32767, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function envelope(phase: number, length: number): number {
  if (phase >= length) {
    return 0;
  }

  const normalized = 1 - phase / length;
  return normalized * normalized;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let value = Math.imul(t ^ (t >>> 15), t | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
