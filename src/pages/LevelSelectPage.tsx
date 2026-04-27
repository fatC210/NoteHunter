import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { DIFFICULTIES, MAX_LEVEL, SONG_STYLES } from '../constants';
import { LevelCard } from '../components/LevelCard';
import { Modal } from '../components/Modal';
import { SelectField, type SelectFieldOption } from '../components/SelectField';
import { generateSongForLevel, getSongBySlot } from '../db/songDB';
import { useProgressStore } from '../stores/useProgressStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useUiStore } from '../stores/useUiStore';
import styles from '../styles/App.module.css';
import type { Difficulty, SongRecord, SongStyle } from '../types';
import { resolveKeyCount } from '../utils/keyCountResolver';

export function LevelSelectPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const mode = 'blackbeat';
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [songs, setSongs] = useState<Record<number, SongRecord | undefined>>({});
  const [showGenerate, setShowGenerate] = useState(false);
  const [style, setStyle] = useState<SongStyle>('electronic');
  const [duration, setDuration] = useState(30);
  const progress = useProgressStore((state) => state.progress[mode][difficulty]);
  const canGenerateNext = useProgressStore((state) => state.canGenerateNext(mode, difficulty));
  const unlockNextLevel = useProgressStore((state) => state.unlockNextLevel);
  const apiKey = useSettingsStore((state) => state.apiKey);
  const apiKeyStatus = useSettingsStore((state) => state.apiKeyStatus);
  const setLoadingMessage = useUiStore((state) => state.setLoadingMessage);
  const pushToast = useUiStore((state) => state.pushToast);
  const requestedDifficulty =
    location.state && typeof location.state === 'object'
      ? (location.state as { difficulty?: Difficulty }).difficulty
      : undefined;

  useEffect(() => {
    if (requestedDifficulty && DIFFICULTIES.includes(requestedDifficulty)) {
      setDifficulty(requestedDifficulty);
    }
  }, [requestedDifficulty]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      Array.from({ length: MAX_LEVEL }, (_, index) => getSongBySlot(mode, difficulty, index + 1)),
    ).then((results) => {
      if (cancelled) {
        return;
      }

      const next: Record<number, SongRecord | undefined> = {};
      results.forEach((song, index) => {
        next[index + 1] = song;
      });
      setSongs(next);
    });

    return () => {
      cancelled = true;
    };
  }, [difficulty, mode]);

  const nextLevel = progress.unlockedLevel + 1;
  const canUnlockNextCard =
    canGenerateNext && apiKeyStatus === 'valid' && nextLevel <= MAX_LEVEL && !progress.completed;
  const styleOptions: SelectFieldOption[] = SONG_STYLES.map((item) => ({
    value: item,
    label: t(`style.${item}`),
  }));
  const durationOptions: SelectFieldOption[] = [30, 60, 90].map((item) => ({
    value: String(item),
    label: `${item}s`,
  }));

  const levelCards = useMemo(
    () =>
      Array.from({ length: MAX_LEVEL }, (_, index) => {
        const level = index + 1;
        const song = songs[level];
        const best = progress.scores[level];
        const locked = level > progress.unlockedLevel;
        const isNextLevelCard = locked && level === nextLevel;
        const isNextUnlockTarget = isNextLevelCard && canUnlockNextCard;
        const isMissingGradeRequirement = isNextLevelCard && !canGenerateNext;
        const isMissingApiRequirement = isNextLevelCard && apiKeyStatus !== 'valid';
        const tooltip = locked
          ? isNextUnlockTarget
            ? t('level.unlockNow')
            : isNextLevelCard
              ? isMissingGradeRequirement && isMissingApiRequirement
                ? t('level.needGradeAndApiKey')
                : isMissingGradeRequirement
                  ? t('level.needGrade')
                  : t('level.needApiKey')
              : t('level.unlockLater')
          : undefined;

        return (
          <LevelCard
            grade={best?.grade}
            hasSong={Boolean(song)}
            highlighted={isNextUnlockTarget}
            key={level}
            keyCount={resolveKeyCount(difficulty, level)}
            level={level}
            locked={locked}
            onClick={() => {
              if (locked && song && level === nextLevel && canGenerateNext) {
                unlockNextLevel(mode, difficulty);
                navigate(`/play/${song.id}`);
                return;
              }

              if (!locked && song) {
                navigate(`/play/${song.id}`);
                return;
              }

              if (isNextUnlockTarget && apiKeyStatus === 'valid') {
                setShowGenerate(true);
              }
            }}
            tooltip={tooltip}
          />
        );
      }),
    [
      apiKeyStatus,
      canGenerateNext,
      canUnlockNextCard,
      difficulty,
      navigate,
      nextLevel,
      progress.scores,
      progress.unlockedLevel,
      songs,
      t,
      unlockNextLevel,
    ],
  );

  return (
    <section className={styles.pageSection}>
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.kicker}>{t(`mode.${mode}`)}</p>
          <h2>
            {t('level.progress')} {progress.unlockedLevel}/10
          </h2>
        </div>
        <div className={styles.tabRow}>
          {DIFFICULTIES.map((item) => (
            <button
              className={difficulty === item ? styles.switchActive : styles.switchButton}
              key={item}
              onClick={() => setDifficulty(item)}
              type="button"
            >
              {t(`difficulty.${item}`)}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.levelGrid}>{levelCards}</div>
      {showGenerate ? (
        <Modal onClose={() => setShowGenerate(false)} title={t('generate.title')}>
          <div className={styles.formColumn}>
            <div className={styles.formField}>
              <span>{t('generate.style')}</span>
              <SelectField
                label={t('generate.style')}
                onChange={(value) => setStyle(value as SongStyle)}
                options={styleOptions}
                value={style}
              />
            </div>
            <div className={styles.formField}>
              <span>{t('generate.duration')}</span>
              <SelectField
                label={t('generate.duration')}
                onChange={(value) => setDuration(Number(value))}
                options={durationOptions}
                value={String(duration)}
              />
            </div>
            <button
              className={styles.primaryButton}
              onClick={async () => {
                setShowGenerate(false);
                setLoadingMessage(t('generate.loading'), { fullscreen: true });
                try {
                  const song = await generateSongForLevel({
                    mode,
                    difficulty,
                    level: nextLevel,
                    duration,
                    style,
                    apiKey,
                  });
                  unlockNextLevel(mode, difficulty);
                  pushToast(t('toast.nextUnlocked'));
                  navigate(`/play/${song.id}`);
                } catch (error) {
                  pushToast(
                    error instanceof Error ? error.message : t('toast.generationFailed'),
                  );
                } finally {
                  setLoadingMessage(undefined);
                }
              }}
              type="button"
            >
              {t('generate.submit')}
            </button>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}
