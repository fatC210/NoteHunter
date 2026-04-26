import { useTranslation } from 'react-i18next';
import type { Grade } from '../types';
import { GradeBadge } from './GradeBadge';
import styles from '../styles/Components.module.css';

interface LevelCardProps {
  level: number;
  keyCount?: number;
  grade?: Grade;
  locked: boolean;
  hasSong: boolean;
  onClick: () => void;
}

export function LevelCard({
  level,
  keyCount,
  grade,
  locked,
  hasSong,
  onClick,
}: LevelCardProps) {
  const { t } = useTranslation();
  return (
    <button
      className={`${styles.levelCard} ${locked ? styles.levelLocked : ''} ${hasSong ? styles.levelReady : styles.levelPending}`}
      disabled={locked}
      onClick={onClick}
      type="button"
    >
      <div className={styles.levelHeader}>
        <strong>Lv{level}</strong>
        {grade ? <GradeBadge grade={grade} /> : <span>{locked ? '🔒' : '·'}</span>}
      </div>
      <div className={styles.levelMeta}>
        {keyCount ? <span>{t('level.keyCount', { count: keyCount })}</span> : null}
        <span>{locked ? t('level.locked') : hasSong ? t('level.unlocked') : t('level.missingSong')}</span>
      </div>
    </button>
  );
}
