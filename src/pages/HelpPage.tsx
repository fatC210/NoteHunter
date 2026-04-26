import { useTranslation } from 'react-i18next';
import { KEY_COUNT_TABLE } from '../constants';
import styles from '../styles/App.module.css';

export function HelpPage() {
  const { t } = useTranslation();

  return (
    <section className={styles.pageSection}>
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.kicker}>{t('common.help')}</p>
          <h2>{t('help.title')}</h2>
        </div>
      </div>
      <div className={styles.helpGrid}>
        <article className={styles.panelCard}>
          <h3>{t('help.blackbeatTitle')}</h3>
          <p>{t('help.blackbeat')}</p>
          <p>{t('help.blackbeatPattern', { difficulty: t('difficulty.easy'), keys: KEY_COUNT_TABLE.easy.join(' → ') })}</p>
          <p>{t('help.blackbeatPattern', { difficulty: t('difficulty.hard'), keys: KEY_COUNT_TABLE.hard.join(' → ') })}</p>
          <p>{t('help.blackbeatPattern', { difficulty: t('difficulty.expert'), keys: KEY_COUNT_TABLE.expert.join(' → ') })}</p>
        </article>
        <article className={styles.panelCard}>
          <h3>{t('help.gradeTitle')}</h3>
          <p>{t('help.unlock')}</p>
          <p>{t('help.gradeThresholds')}</p>
        </article>
        <article className={styles.panelCard}>
          <h3>{t('help.apiTitle')}</h3>
          <p>{t('help.api')}</p>
          <p>{t('help.apiDetail')}</p>
        </article>
      </div>
    </section>
  );
}
