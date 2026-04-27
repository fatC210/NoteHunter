import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Grade } from '../types';
import styles from '../styles/Components.module.css';

interface LevelCardProps {
  level: number;
  keyCount?: number;
  grade?: Grade;
  locked: boolean;
  hasSong: boolean;
  highlighted?: boolean;
  tooltip?: string;
  onClick: () => void;
}

export function LevelCard({
  level,
  keyCount,
  grade,
  locked,
  hasSong,
  highlighted = false,
  tooltip,
  onClick,
}: LevelCardProps) {
  const { t } = useTranslation();
  const tooltipId = useId();
  const isDisabled = locked && !highlighted;

  return (
    <div className={styles.levelCardWrap}>
      <button
        aria-describedby={tooltip ? tooltipId : undefined}
        aria-disabled={isDisabled}
        className={`${styles.levelCard} ${locked ? styles.levelLocked : ''} ${hasSong ? styles.levelReady : styles.levelPending} ${highlighted ? styles.levelUnlockGlow : ''}`}
        onClick={onClick}
        type="button"
      >
        <div className={styles.levelHeader}>
          <strong>Lv{level}</strong>
          {grade ? (
            <span
              aria-hidden="true"
              className={`${styles.levelGradeMark} ${styles[`grade${grade}`]}`}
            >
              {grade}
            </span>
          ) : locked ? (
            <span aria-hidden="true" className={styles.levelLockIcon}>
              <svg fill="none" viewBox="0 0 16 18" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M4.75 7V5.75C4.75 3.96 6.21 2.5 8 2.5C9.79 2.5 11.25 3.96 11.25 5.75V7"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.8"
                />
                <path
                  d="M3.6 7H12.4C13.1 7 13.67 7.57 13.67 8.27V13.9C13.67 14.6 13.1 15.17 12.4 15.17H3.6C2.9 15.17 2.33 14.6 2.33 13.9V8.27C2.33 7.57 2.9 7 3.6 7Z"
                  fill="url(#lock-body)"
                />
                <path
                  d="M3.6 7H12.4C13.1 7 13.67 7.57 13.67 8.27V13.9C13.67 14.6 13.1 15.17 12.4 15.17H3.6C2.9 15.17 2.33 14.6 2.33 13.9V8.27C2.33 7.57 2.9 7 3.6 7Z"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="0.7"
                />
                <rect fill="rgba(255,255,255,0.25)" height="2.1" rx="1.05" width="5.3" x="5.35" y="7.9" />
                <path
                  d="M8 9.6C7.38 9.6 6.88 10.11 6.88 10.73C6.88 11.13 7.1 11.48 7.42 11.68V13.1H8.58V11.68C8.9 11.48 9.12 11.13 9.12 10.73C9.12 10.11 8.62 9.6 8 9.6Z"
                  fill="#3B2A1D"
                />
                <defs>
                  <linearGradient id="lock-body" x1="2.33" x2="13.67" y1="7" y2="15.17">
                    <stop stopColor="#D8A84F" />
                    <stop offset="1" stopColor="#A86C2A" />
                  </linearGradient>
                </defs>
              </svg>
            </span>
          ) : (
            <span aria-hidden="true" className={styles.levelDot} />
          )}
        </div>
        <div className={styles.levelMeta}>
          {keyCount ? <span>{t('level.keyCount', { count: keyCount })}</span> : null}
          <span>{locked ? t('level.locked') : hasSong ? t('level.unlocked') : t('level.missingSong')}</span>
        </div>
      </button>
      {tooltip ? (
        <span className={styles.levelTooltip} id={tooltipId} role="tooltip">
          {tooltip}
        </span>
      ) : null}
    </div>
  );
}
