import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DIFFICULTIES, KEY_COUNT_TABLE, MAX_LEVEL } from '../constants';
import { listSongs } from '../db/songDB';
import { useProgressStore } from '../stores/useProgressStore';
import type { SongRecord } from '../types';
import styles from '../styles/App.module.css';

export function MenuPage() {
  const { t, i18n } = useTranslation();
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
  const isEnglish = i18n.language === 'en-US';
  const guideCopy = isEnglish
    ? {
        title: 'How to play',
        lead:
          'Start from any unlocked stage. Hit the mapped key at the judgment line, then earn S or above to open the next stage.',
        rules: [
          {
            title: 'Hit timing',
            text: 'Press the matching lane key exactly at the judgment line. A miss breaks your combo.',
          },
          {
            title: 'Unlock rule',
            text: 'Reach grade S or above on the current stage before the next one can unlock.',
          },
          {
            title: 'Library growth',
            text: `You can play ${songStats.builtIn} built-in tracks right away. Validate the API to generate more songs.`,
          },
        ],
      }
    : {
        title: '玩法说明',
        lead: '从任意已解锁关卡开始。黑块落到判定线时按对应键，单关达到 S 级及以上后，才能继续解锁下一关。',
        rules: [
          {
            title: '判定时机',
            text: '黑块落到判定线时按对应键，漏按会断连击。',
          },
          {
            title: '解锁条件',
            text: '当前关达到 S 级及以上，才能继续推进后续关卡。',
          },
          {
            title: '曲库扩充',
            text: `现在可直接游玩 ${songStats.builtIn} 首内置曲；验证 API 后可继续生成新歌。`,
          },
        ],
      };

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
    <section className={isEnglish ? `${styles.menuLayout} ${styles.menuLayoutEnglish}` : styles.menuLayout}>
      <div className={styles.menuHeroGrid}>
        <div className={styles.menuHeroCard}>
          <div className={styles.menuHeroBody}>
            <div className={styles.menuHeroTop}>
              <div className={styles.menuHeroLead}>
                <div className={styles.menuHeroHeadingRow}>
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
                </div>
                <article className={styles.menuIntroCard}>
                  <strong className={styles.menuIntroTitle}>{guideCopy.title}</strong>
                  <p className={styles.menuIntroLead}>{guideCopy.lead}</p>
                  <div className={styles.menuRuleList}>
                    {guideCopy.rules.map((rule) => (
                      <article className={styles.menuRuleItem} key={rule.title}>
                        <strong>{rule.title}</strong>
                        <span>{rule.text}</span>
                      </article>
                    ))}
                  </div>
                </article>
              </div>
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
