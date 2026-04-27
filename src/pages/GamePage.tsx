import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { JUDGE_THRESHOLDS, SCORE_FORMULA, UNLOCK_GRADE } from '../constants';
import { getSong, updateSongBest } from '../db/songDB';
import { unlockAudio } from '../engine/audio';
import { useProgressStore } from '../stores/useProgressStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { BeatmapNote, GamePageNavigationState, GameResultPayload, JudgeResult, SongRecord } from '../types';
import { calculateAccuracy, calculateGrade } from '../utils/grade';
import { formatKeyCode } from '../utils/helpers';
import styles from '../styles/Game.module.css';

const SPEED_MAP = {
  easy: 0.16,
  hard: 0.22,
  expert: 0.28,
} as const;

type LaneFeedbackState = { pulse: number; result: JudgeResult } | null;
type CountdownAction = 'start' | 'resume';
type HitParticle = { id: string; dx: number; dy: number; size: number; delay: number };
type HitEffect = {
  id: number;
  lane: number;
  result: JudgeResult;
  xPercent: number;
  y: number;
  particles: HitParticle[];
};

const createLaneFeedback = (count: number): LaneFeedbackState[] =>
  Array.from({ length: count }, () => null);

const createHitParticles = (): HitParticle[] =>
  Array.from({ length: 10 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 10 + (index % 2 === 0 ? 0.08 : -0.08);
    const distance = 24 + (index % 4) * 7;
    return {
      id: `particle_${index}`,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance - 6,
      size: 5 + (index % 3),
      delay: index % 2 === 0 ? 0 : 18,
    };
  });

export function GamePage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const songId = params.songId!;
  const routeState = location.state as GamePageNavigationState | null;
  const [song, setSong] = useState<SongRecord>();
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [countdownAction, setCountdownAction] = useState<CountdownAction | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [counts, setCounts] = useState<Record<JudgeResult, number>>({
    perfect: 0,
    good: 0,
    ok: 0,
    miss: 0,
  });
  const [version, setVersion] = useState(0);
  const notesRef = useRef<BeatmapNote[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | undefined>(undefined);
  const rafRef = useRef<number | undefined>(undefined);
  const playfieldRef = useRef<HTMLDivElement | null>(null);
  const countdownTimeoutRef = useRef<number | null>(null);
  const laneFeedbackTimeoutsRef = useRef<number[]>([]);
  const hitEffectTimeoutsRef = useRef<number[]>([]);
  const feedbackPulseRef = useRef(0);
  const finishedRef = useRef(false);
  const autoStartConsumedRef = useRef(false);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const countsRef = useRef(counts);
  const [playfieldSize, setPlayfieldSize] = useState({ width: 640, height: 500 });
  const [laneFeedback, setLaneFeedback] = useState<LaneFeedbackState[]>(createLaneFeedback(4));
  const [hitEffects, setHitEffects] = useState<HitEffect[]>([]);
  const [perfectFlash, setPerfectFlash] = useState<{ pulse: number; xPercent: number } | null>(null);
  const [boardShake, setBoardShake] = useState<{ x: number; y: number } | null>(null);
  const progressState = useProgressStore((state) => state.progress);
  const saveResult = useProgressStore((state) => state.saveResult);
  const keyBindings = useSettingsStore((state) => state.keyBindings);
  const masterVolume = useSettingsStore((state) => state.masterVolume);
  const musicVolume = useSettingsStore((state) => state.musicVolume);

  useEffect(() => {
    getSong(songId).then((data) => {
      setSong(data);
      notesRef.current = (data?.beatmap ?? []).map((note) => ({ ...note }));
    });
  }, [songId]);

  useEffect(() => {
    autoStartConsumedRef.current = false;
  }, [songId]);

  useEffect(() => () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
    }
    if (countdownTimeoutRef.current) {
      window.clearTimeout(countdownTimeoutRef.current);
    }
    laneFeedbackTimeoutsRef.current.forEach((timeout) => {
      window.clearTimeout(timeout);
    });
    hitEffectTimeoutsRef.current.forEach((timeout) => {
      window.clearTimeout(timeout);
    });
    audioRef.current?.pause();
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
    }
  }, []);

  useEffect(() => {
    const element = playfieldRef.current;
    if (!element) {
      return undefined;
    }

    const syncPlayfieldHeight = () => {
      const rect = element.getBoundingClientRect();
      if (rect.height > 0 && rect.width > 0) {
        setPlayfieldSize({ width: rect.width, height: rect.height });
      }
    };

    syncPlayfieldHeight();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncPlayfieldHeight);
      return () => {
        window.removeEventListener('resize', syncPlayfieldHeight);
      };
    }

    const observer = new ResizeObserver(() => {
      syncPlayfieldHeight();
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [song?.id]);

  useEffect(() => {
    if (countdownValue === null || countdownAction === null) {
      return undefined;
    }

    countdownTimeoutRef.current = window.setTimeout(() => {
      if (countdownValue > 1) {
        setCountdownValue(countdownValue - 1);
        return;
      }

      const runCountdownAction = async () => {
        const audio = audioRef.current;
        if (!audio) {
          setCountdownValue(null);
          setCountdownAction(null);
          return;
        }

        try {
          if (countdownAction === 'start') {
            audio.currentTime = 0;
          }
          await audio.play();
          if (countdownAction === 'start') {
            setStarted(true);
          }
          setPaused(false);
          setCountdownValue(null);
          setCountdownAction(null);
        } catch {
          setCountdownValue(null);
          setCountdownAction(null);
        }
      };

      void runCountdownAction();
    }, 1000);

    return () => {
      if (countdownTimeoutRef.current) {
        window.clearTimeout(countdownTimeoutRef.current);
        countdownTimeoutRef.current = null;
      }
    };
  }, [countdownAction, countdownValue]);

  const bindingKey = song?.keyCount ? `${song.difficulty}_${song.keyCount}` : '';
  const bindings = bindingKey ? keyBindings[bindingKey] : [];
  const speed = song ? SPEED_MAP[song.difficulty] : 0.16;
  const thresholds = JUDGE_THRESHOLDS.blackbeat;
  const missWindow = thresholds.ok / speed;
  const laneCount = song?.keyCount ?? 4;
  const laneGap = 2;
  const laneWidth = Math.max(44, (playfieldSize.width - Math.max(0, laneCount - 1) * laneGap) / laneCount);
  const noteHeight = Math.round(Math.max(44, Math.min(110, Math.min(laneWidth, playfieldSize.height * 0.22))));
  const safeZonePadding = Math.round(Math.max(16, Math.min(30, noteHeight * 0.28)));
  const judgmentOffset = safeZonePadding;
  const judgmentTop = playfieldSize.height - judgmentOffset - noteHeight;
  const rowUnit = noteHeight + 2;
  const rowOffset = `${Math.round((currentTime * speed) % rowUnit)}px`;

  useEffect(() => {
    countsRef.current = counts;
  }, [counts]);

  useEffect(() => {
    laneFeedbackTimeoutsRef.current.forEach((timeout) => {
      window.clearTimeout(timeout);
    });
    hitEffectTimeoutsRef.current.forEach((timeout) => {
      window.clearTimeout(timeout);
    });
    laneFeedbackTimeoutsRef.current = [];
    hitEffectTimeoutsRef.current = [];
    setLaneFeedback(createLaneFeedback(laneCount));
    setHitEffects([]);
  }, [laneCount]);

  const triggerPerfectScreenFx = (lane: number, pulse: number): void => {
    setPerfectFlash({
      pulse,
      xPercent: ((lane + 0.5) / laneCount) * 100,
    });
    const nextOffset = () => ({
      x: (Math.random() - 0.5) * 1,
      y: (Math.random() - 0.5) * 1,
    });

    setBoardShake(nextOffset());
    window.requestAnimationFrame(() => {
      setBoardShake(nextOffset());
      window.requestAnimationFrame(() => {
        setBoardShake(null);
      });
    });
  };

  const triggerJudgeFeedback = (result: JudgeResult, lane?: number): void => {
    const pulse = ++feedbackPulseRef.current;
    if (lane === undefined) {
      return;
    }

    if (laneFeedbackTimeoutsRef.current[lane]) {
      window.clearTimeout(laneFeedbackTimeoutsRef.current[lane]);
    }

    setLaneFeedback((current) => {
      const next = current.length === laneCount ? [...current] : createLaneFeedback(laneCount);
      next[lane] = { pulse, result };
      return next;
    });

    laneFeedbackTimeoutsRef.current[lane] = window.setTimeout(() => {
      setLaneFeedback((current) => {
        if (!current[lane] || current[lane]?.pulse !== pulse) {
          return current;
        }
        const next = [...current];
        next[lane] = null;
        return next;
      });
    }, 260);

    const effect: HitEffect = {
      id: pulse,
      lane,
      result,
      xPercent: ((lane + 0.5) / laneCount) * 100,
      y: judgmentTop + noteHeight / 2,
      particles: createHitParticles(),
    };
    setHitEffects((current) => [...current, effect]);
    hitEffectTimeoutsRef.current.push(
      window.setTimeout(() => {
        setHitEffects((current) => current.filter((item) => item.id !== pulse));
      }, 520),
    );

    if (result === 'perfect') {
      triggerPerfectScreenFx(lane, pulse);
    }
  };

  const visibleNotes = useMemo(() => {
    if (!song) {
      return [];
    }
    return notesRef.current.filter(
      (note) => !note.judged || Math.abs(note.time - currentTime) < 2500,
    );
  }, [currentTime, song, version]);

  const commitJudge = (note: BeatmapNote, result: JudgeResult): void => {
    if (note.judged) {
      return;
    }

    note.judged = true;
    note.result = result;
    const comboBeforeHit = comboRef.current;
    const nextCombo = result === 'perfect' ? comboBeforeHit + 1 : 0;
    const addedScore = SCORE_FORMULA[result](comboBeforeHit);
    const nextCounts = {
      ...countsRef.current,
      [result]: countsRef.current[result] + 1,
    };

    comboRef.current = nextCombo;
    maxComboRef.current = Math.max(maxComboRef.current, nextCombo);
    scoreRef.current += addedScore;
    countsRef.current = nextCounts;

    setCombo(nextCombo);
    setMaxCombo(maxComboRef.current);
    setScore(scoreRef.current);
    setCounts(nextCounts);
    triggerJudgeFeedback(result, note.lane);
    setVersion((value) => value + 1);
  };

  const finishGame = async (): Promise<void> => {
    if (!song || finishedRef.current) {
      return;
    }
    finishedRef.current = true;
    if (countdownTimeoutRef.current) {
      window.clearTimeout(countdownTimeoutRef.current);
      countdownTimeoutRef.current = null;
    }
    setCountdownValue(null);
    setCountdownAction(null);
    audioRef.current?.pause();
    const accuracy = calculateAccuracy(countsRef.current);
    const grade = calculateGrade(accuracy);
    const best = progressState[song.mode][song.difficulty].scores[song.level];
    const isNewRecord = !best || scoreRef.current >= best.score;
    const unlockedNext =
      song.level < 10 &&
      (grade === 'SSS' || grade === 'SS' || grade === UNLOCK_GRADE) &&
      progressState[song.mode][song.difficulty].unlockedLevel === song.level;
    const completedLine =
      song.level === 10 &&
      (grade === 'SSS' || grade === 'SS' || grade === UNLOCK_GRADE);
    const payload: GameResultPayload = {
      songId: song.id,
      mode: song.mode,
      difficulty: song.difficulty,
      level: song.level,
      score: scoreRef.current,
      accuracy,
      grade,
      maxCombo: maxComboRef.current,
      counts: countsRef.current,
      isNewRecord,
      unlockedNext,
      completedLine,
    };

    saveResult(payload);
    await updateSongBest(song.id, payload.score, payload.grade);
    navigate('/result', {
      replace: true,
      state: payload,
    });
  };

  useEffect(() => {
    if (!started || paused || !song) {
      return undefined;
    }

    const loop = () => {
      const audio = audioRef.current;
      if (!audio) {
        return;
      }
      const time = audio.currentTime * 1000;
      setCurrentTime(time);
      for (const note of notesRef.current) {
        if (!note.judged && time - note.time > missWindow) {
          commitJudge(note, 'miss');
        }
      }
      if (audio.ended) {
        void finishGame();
        return;
      }
      rafRef.current = window.requestAnimationFrame(loop);
    };

    rafRef.current = window.requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [finishGame, missWindow, paused, song, started]);

  useEffect(() => {
    if (!started || paused || !song) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const lane = bindings.findIndex((code) => code === (event.code === 'Space' ? 'Space' : event.code));
      if (lane === -1) {
        return;
      }

      const candidate = notesRef.current.find(
        (note) => !note.judged && note.lane === lane,
      );
      if (!candidate) {
        const nextCounts = { ...countsRef.current, miss: countsRef.current.miss + 1 };
        countsRef.current = nextCounts;
        setCounts(nextCounts);
        setCombo(0);
        comboRef.current = 0;
        triggerJudgeFeedback('miss', lane);
        return;
      }

      const offset = Math.abs(candidate.time - currentTime) * speed;
      const result: JudgeResult =
        offset <= thresholds.perfect
          ? 'perfect'
          : offset <= thresholds.good
            ? 'good'
            : offset <= thresholds.ok
              ? 'ok'
              : 'miss';
      commitJudge(candidate, result);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [bindings, currentTime, paused, song, speed, started, thresholds.good, thresholds.ok, thresholds.perfect]);

  const beginGame = async (): Promise<void> => {
    if (!song || started || countdownValue !== null) {
      return;
    }

    await unlockAudio();
    audioRef.current?.pause();
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
    }
    const audioUrl = URL.createObjectURL(song.audioBlob);
    audioUrlRef.current = audioUrl;
    const audio = new Audio(audioUrl);
    audio.preload = 'auto';
    audio.volume = masterVolume * musicVolume;
    audioRef.current = audio;
    audio.load();
    setCountdownAction('start');
    setCountdownValue(3);
  };

  useEffect(() => {
    if (!song || !routeState?.autoStart || autoStartConsumedRef.current || started || countdownValue !== null) {
      return;
    }

    autoStartConsumedRef.current = true;
    void beginGame();
  }, [countdownValue, routeState?.autoStart, song, started]);

  if (!song) {
    return <div className={styles.emptyState}>{t('gameplay.loadingSong')}</div>;
  }

  const laneBoardStyle: CSSProperties = {
    gridTemplateColumns: `repeat(${laneCount}, minmax(0, 1fr))`,
    ['--note-height' as string]: `${noteHeight}px`,
    ['--row-gap' as string]: '2px',
    ['--row-offset' as string]: rowOffset,
  };

  const togglePause = async (): Promise<void> => {
    if (!audioRef.current || countdownValue !== null) {
      return;
    }
    if (paused) {
      setCountdownAction('resume');
      setCountdownValue(3);
    } else {
      audioRef.current.pause();
      setCountdownAction(null);
      setCountdownValue(null);
      if (countdownTimeoutRef.current) {
        window.clearTimeout(countdownTimeoutRef.current);
        countdownTimeoutRef.current = null;
      }
      setPaused(true);
    }
  };

  return (
    <section className={styles.gameShell}>
      <div className={styles.hud}>
        <div className={styles.statCard}>
          <span>{t('gameplay.score')}</span>
          <strong>{score}</strong>
        </div>
        <div className={styles.statCard}>
          <span>{t('gameplay.combo')}</span>
          <strong>{combo}</strong>
        </div>
        <div className={styles.statCard}>
          <span>{t('gameplay.accuracy')}</span>
          <strong>{Math.round(calculateAccuracy(counts) * 100)}%</strong>
        </div>
        <div className={styles.controlRow}>
          {!started ? (
            <button
              className={styles.primaryButton}
              disabled={countdownValue !== null}
              onClick={() => void beginGame()}
              type="button"
            >
              {t('common.start')}
            </button>
          ) : (
            <button
              className={styles.secondaryButton}
              disabled={countdownValue !== null}
              onClick={() => void togglePause()}
              type="button"
            >
              {paused ? t('gameplay.resume') : t('gameplay.pause')}
            </button>
          )}
          <button className={styles.secondaryButton} onClick={() => void finishGame()} type="button">
            {t('gameplay.finishNow')}
          </button>
          <button
            className={styles.secondaryButton}
            onClick={() => navigate('/levels', { replace: true })}
            type="button"
          >
            {t('gameplay.quit')}
          </button>
        </div>
      </div>
      <div
        className={styles.gameplayCard}
        style={{ transform: `translate3d(${boardShake?.x ?? 0}px, ${boardShake?.y ?? 0}px, 0)` }}
      >
        {perfectFlash ? (
          <div
            className={styles.playfieldFlash}
            key={perfectFlash.pulse}
            style={{ ['--flash-x' as string]: `${perfectFlash.xPercent}%` }}
          />
        ) : null}
        <div className={styles.gameInfoBar}>
          {!started && countdownValue === null ? <p className={styles.gameHint}>{t('gameplay.countdown')}</p> : null}
          <div className={styles.keyHintPanel}>
            <span className={styles.keyHintLabel}>{t('gameplay.keyHints')}</span>
            <div className={styles.keyHintRow}>
              {bindings.map((code, index) => (
                <span className={styles.keyHint} key={`${code}_${index}`}>
                  {formatKeyCode(code)}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.laneBoard} ref={playfieldRef} style={laneBoardStyle}>
          {countdownValue !== null ? (
            <div className={styles.countdownOverlay}>
              <div className={styles.countdownPulse} key={countdownValue}>
                <span className={styles.countdownCaption}>READY</span>
                <span className={styles.countdownNumber}>{countdownValue}</span>
              </div>
            </div>
          ) : null}
          {Array.from({ length: laneCount }, (_, lane) => (
            <div className={styles.lane} key={lane}>
              <div
                className={[
                  styles.judgmentLine,
                  laneFeedback[lane] ? styles.judgmentLineActive : '',
                  laneFeedback[lane] ? styles[`judge${laneFeedback[lane]!.result[0].toUpperCase()}${laneFeedback[lane]!.result.slice(1)}`] : '',
                ].filter(Boolean).join(' ')}
                style={{ bottom: `${judgmentOffset}px` }}
              />
              {laneFeedback[lane] ? (
                <div
                  className={[
                    styles.laneImpact,
                    styles[`judge${laneFeedback[lane]!.result[0].toUpperCase()}${laneFeedback[lane]!.result.slice(1)}`],
                  ].join(' ')}
                  key={laneFeedback[lane]!.pulse}
                  style={{ bottom: `${judgmentOffset}px` }}
                />
              ) : null}
              {visibleNotes
                .filter((note) => note.lane === lane && !note.judged)
                .map((note) => {
                  const y = judgmentTop - (note.time - currentTime) * speed;
                  return (
                    <div
                      className={styles.tile}
                      key={note.id}
                      style={{ transform: `translateY(${y}px)` }}
                    />
                  );
                })}
            </div>
          ))}
          {hitEffects.map((effect) => {
            const resultClass = styles[`judge${effect.result[0].toUpperCase()}${effect.result.slice(1)}`];
            return (
              <div
                className={styles.hitEffect}
                key={effect.id}
                style={{ left: `${effect.xPercent}%`, top: `${effect.y}px` }}
              >
                <div className={`${styles.hitRipple} ${resultClass}`} />
                <div className={`${styles.hitLabel} ${resultClass}`}>
                  {t(`gameplay.judges.${effect.result}`)}
                </div>
                {effect.particles.map((particle) => (
                  <span
                    className={`${styles.hitParticle} ${resultClass}`}
                    key={`${effect.id}_${particle.id}`}
                    style={{
                      ['--particle-dx' as string]: `${particle.dx}px`,
                      ['--particle-dy' as string]: `${particle.dy}px`,
                      ['--particle-size' as string]: `${particle.size}px`,
                      ['--particle-delay' as string]: `${particle.delay}ms`,
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
