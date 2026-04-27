import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { GradeBadge } from '../components/GradeBadge';
import { getSongBySlot } from '../db/songDB';
import type { GameResultPayload, JudgeResult } from '../types';
import styles from '../styles/App.module.css';

export function ResultPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const result = location.state as GameResultPayload | undefined;
  const [nextSongId, setNextSongId] = useState<string | null>(null);

  useEffect(() => {
    if (!result?.unlockedNext) {
      setNextSongId(null);
      return;
    }

    let cancelled = false;
    getSongBySlot(result.mode, result.difficulty, result.level + 1).then((song) => {
      if (!cancelled) {
        setNextSongId(song?.id ?? null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [result]);

  if (!result) {
    return (
      <section className={styles.pageSection}>
        <div className={styles.panelCard}>
          <h2>{t('result.title')}</h2>
          <p>{t('result.missingData')}</p>
        </div>
      </section>
    );
  }

  const judgeOrder: JudgeResult[] = ['perfect', 'good', 'ok', 'miss'];
  const accuracy = Math.round(result.accuracy * 100);
  const recordStatusLabel = result.isNewRecord ? t('result.recordAchieved') : t('result.recordKept');

  return (
    <section className={`${styles.pageSection} ${styles.resultSection}`}>
      <div className={styles.resultHero}>
        <div className={styles.resultHeroCopy}>
          <p className={styles.kicker}>{t('result.title')}</p>
          <h2>{t(`mode.${result.mode}`)} / {t(`difficulty.${result.difficulty}`)} / Lv{result.level}</h2>
        </div>
      </div>

      <div className={styles.resultDashboard}>
        <div className={`${styles.panelCard} ${styles.resultSpotlight}`}>
          <div className={styles.resultScoreGroup}>
            <div className={styles.resultScoreStage}>
              <div className={styles.resultScoreCopy}>
                <strong className={styles.resultScoreLabel}>{t('gameplay.score')}</strong>
                <strong className={styles.resultScoreValue}>{result.score.toLocaleString()}</strong>
              </div>
              <div className={styles.resultGradeWrap}>
                <GradeBadge grade={result.grade} variant="hero" />
              </div>
            </div>
          </div>

          <div className={styles.resultMetaGroup}>
            <div className={styles.resultMetaRow}>
              <div className={styles.resultMetaItem}>
                <span>{t('gameplay.accuracy')}</span>
                <strong>{accuracy}%</strong>
              </div>
              <div className={styles.resultMetaItem}>
                <span>{t('gameplay.combo')}</span>
                <strong>{result.maxCombo}</strong>
              </div>
              <div className={`${styles.resultRecordBadge} ${result.isNewRecord ? styles.resultRecordBadgeActive : ''}`}>
                <span>{t('result.newRecord')}</span>
                <strong>{recordStatusLabel}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className={`${styles.panelCard} ${styles.resultJudgePanel}`}>
          <div className={styles.resultJudgeHeader}>
            <strong>{t('result.judgementBreakdown')}</strong>
          </div>

          <div className={styles.resultJudgeGrid}>
            {judgeOrder.map((key) => (
              <div
                className={`${styles.resultJudgeCard} ${styles[`resultJudge${key[0].toUpperCase()}${key.slice(1)}`]}`}
                key={key}
              >
                <span>{t(`gameplay.judges.${key}`)}</span>
                <strong>{result.counts[key]}</strong>
              </div>
            ))}
          </div>

          {result.unlockedNext ? <p className={`${styles.noticeText} ${styles.resultUnlockNotice}`}>{t('result.unlockNext')}</p> : null}
        </div>

        <div className={`${styles.heroActions} ${styles.resultActions}`}>
          {result.unlockedNext ? (
            <button
              className={styles.primaryButton}
              onClick={() =>
                nextSongId
                  ? navigate(`/play/${nextSongId}`)
                  : navigate('/levels', { state: { difficulty: result.difficulty } })
              }
              type="button"
            >
              Lv{result.level + 1}
            </button>
          ) : null}
          <button className={result.unlockedNext ? styles.secondaryButton : styles.primaryButton} onClick={() => navigate(`/play/${result.songId}`)} type="button">
            {t('common.retry')}
          </button>
          <button className={styles.secondaryButton} onClick={() => navigate('/levels', { state: { difficulty: result.difficulty } })} type="button">
            {t('result.backToLevels')}
          </button>
        </div>
      </div>
    </section>
  );
}
