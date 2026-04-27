import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { DIFFICULTIES, MAX_LEVEL, SONG_STYLES } from '../constants';
import { Modal } from '../components/Modal';
import { LevelCard } from '../components/LevelCard';
import { generateSongForLevel, getSongBySlot } from '../db/songDB';
import { useProgressStore } from '../stores/useProgressStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useUiStore } from '../stores/useUiStore';
import type { Difficulty, SongRecord, SongStyle } from '../types';
import { resolveKeyCount } from '../utils/keyCountResolver';
import styles from '../styles/App.module.css';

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
  const requestedDifficulty = location.state && typeof location.state === 'object' ? (location.state as { difficulty?: Difficulty }).difficulty : undefined;

  useEffect(() => {
    if (requestedDifficulty && DIFFICULTIES.includes(requestedDifficulty)) {
      setDifficulty(requestedDifficulty);
    }
  }, [requestedDifficulty]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      Array.from({ length: MAX_LEVEL }, (_, index) =>
        getSongBySlot(mode, difficulty, index + 1),
      ),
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

  const levelCards = useMemo(
    () =>
      Array.from({ length: MAX_LEVEL }, (_, index) => {
        const level = index + 1;
        const song = songs[level];
        const best = progress.scores[level];
        return (
          <LevelCard
            grade={best?.grade}
            hasSong={Boolean(song)}
            key={level}
            keyCount={resolveKeyCount(difficulty, level)}
            level={level}
            locked={level > progress.unlockedLevel}
            onClick={() => {
              if (song) {
                navigate(`/play/${song.id}`);
              }
            }}
          />
        );
      }),
    [difficulty, mode, navigate, progress.scores, progress.unlockedLevel, songs],
  );

  return (
    <section className={styles.pageSection}>
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.kicker}>{t(`mode.${mode}`)}</p>
          <h2>{t('level.progress')} {progress.unlockedLevel}/10</h2>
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
      <div className={styles.panelRow}>
        <div className={styles.panelCard}>
          <strong>{t('level.progress')}</strong>
          <p>
            {t(`mode.${mode}`)} · {t(`difficulty.${difficulty}`)}
          </p>
          <p>{progress.completed ? t('level.completed') : `${progress.unlockedLevel}/${MAX_LEVEL} ${t('level.unlocked')}`}</p>
        </div>
        <div className={styles.panelCard}>
          <strong>{canGenerateNext && nextLevel <= MAX_LEVEL ? `Lv${nextLevel}` : t('level.completed')}</strong>
          <p>
            {progress.completed
              ? t('level.completed')
              : canGenerateNext
                ? t('level.generate')
                : apiKeyStatus === 'valid'
                  ? t('level.missingSong')
                  : t('level.needApiKey')}
          </p>
          <button
            className={styles.primaryButton}
            disabled={!canGenerateNext || progress.completed || apiKeyStatus !== 'valid'}
            onClick={() => setShowGenerate(true)}
            type="button"
          >
            {progress.completed ? t('level.completed') : t('level.generate')}
          </button>
        </div>
      </div>
      {showGenerate ? (
        <Modal onClose={() => setShowGenerate(false)} title={t('generate.title')}>
          <div className={styles.formColumn}>
            <label className={styles.formField}>
              <span>{t('generate.style')}</span>
              <select onChange={(event) => setStyle(event.target.value as SongStyle)} value={style}>
                {SONG_STYLES.map((item) => (
                  <option key={item} value={item}>
                    {t(`style.${item}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.formField}>
              <span>{t('generate.duration')}</span>
              <select onChange={(event) => setDuration(Number(event.target.value))} value={duration}>
                {[30, 60, 90].map((item) => (
                  <option key={item} value={item}>
                    {item}s
                  </option>
                ))}
              </select>
            </label>
            <button
              className={styles.primaryButton}
              onClick={async () => {
                setShowGenerate(false);
                setLoadingMessage(t('generate.loading'));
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
                } catch {
                  pushToast(t('toast.generationFailed'));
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
