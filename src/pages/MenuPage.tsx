import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DIFFICULTIES, KEY_COUNT_TABLE, MAX_LEVEL } from '../constants';
import { listSongs } from '../db/songDB';
import { useProgressStore } from '../stores/useProgressStore';
import type { SongRecord } from '../types';
import styles from '../styles/App.module.css';

export function MenuPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const appName = t('app.title');
  const progress = useProgressStore((state) => state.progress.blackbeat);
  const [songs, setSongs] = useState<SongRecord[]>([]);

  useEffect(() => {
    let cancelled = false;

    void listSongs()
      .then((items) => {
        if (!cancelled) {
          setSongs(items);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  const songStats = useMemo(() => {
    const builtIn = songs.filter((song) => song.isBuiltIn).length;
    const generated = songs.length - builtIn;

    return {
      total: songs.length,
      builtIn,
      generated,
    };
  }, [songs]);

  const totalUnlocked = DIFFICULTIES.reduce((sum, difficulty) => sum + progress[difficulty].unlockedLevel, 0);
  const totalLevels = DIFFICULTIES.length * MAX_LEVEL;
  const totalRecords = DIFFICULTIES.reduce(
    (sum, difficulty) => sum + Object.keys(progress[difficulty].scores).length,
    0,
  );
  const campaignProgress = Math.round((totalUnlocked / totalLevels) * 100);

  const difficultyCards = DIFFICULTIES.map((difficulty) => {
    const entry = progress[difficulty];
    const minKeys = KEY_COUNT_TABLE[difficulty][0];
    const maxKeys = KEY_COUNT_TABLE[difficulty][KEY_COUNT_TABLE[difficulty].length - 1];

    return (
      <article className={styles.menuDifficultyCard} key={difficulty}>
        <div className={styles.menuDifficultyHeader}>
          <strong>{t(`difficulty.${difficulty}`)}</strong>
          <span>{t('menu.difficultyKeys', { min: minKeys, max: maxKeys })}</span>
        </div>
        <p>
          {entry.completed
            ? t('menu.difficultyCleared')
            : t('menu.difficultyUnlocked', {
                count: entry.unlockedLevel,
                total: MAX_LEVEL,
              })}
        </p>
      </article>
    );
  });

  return (
    <section className={styles.menuLayout}>
      <div className={styles.menuHeroGrid}>
        <div className={styles.menuHeroCard}>
          <div className={styles.menuHeroCopy}>
            <p className={styles.kicker}>{t('menu.eyebrow')}</p>
            <h1 className={styles.menuHeadline}>{appName}</h1>
          </div>
          <div className={styles.heroActions}>
            <button className={styles.primaryButton} onClick={() => navigate('/levels')} type="button">
              {t('mode.blackbeat')}
            </button>
            <button className={styles.secondaryButton} onClick={() => navigate('/library')} type="button">
              {t('menu.libraryCta')}
            </button>
          </div>
          <div className={styles.menuStatRow}>
            <article className={styles.menuStatCard}>
              <span>{t('menu.statUnlocked')}</span>
              <strong>
                {totalUnlocked}/{totalLevels}
              </strong>
            </article>
            <article className={styles.menuStatCard}>
              <span>{t('menu.statSongs')}</span>
              <strong>{songStats.total}</strong>
            </article>
            <article className={styles.menuStatCard}>
              <span>{t('menu.statRecords')}</span>
              <strong>{totalRecords}</strong>
            </article>
          </div>
        </div>

        <aside className={styles.menuModeCard}>
          <div className={styles.menuPanelHeading}>
            <div>
              <h2>{t('mode.blackbeat')}</h2>
            </div>
            <span className={styles.menuPill}>{campaignProgress}%</span>
          </div>
          <div aria-hidden="true" className={styles.menuProgressTrack}>
            <span className={styles.menuProgressFill} style={{ width: `${campaignProgress}%` }} />
          </div>
          <div className={styles.menuDifficultyList}>{difficultyCards}</div>
        </aside>
      </div>
    </section>
  );
}
