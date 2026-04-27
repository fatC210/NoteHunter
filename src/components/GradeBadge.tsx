import type { Grade } from '../types';
import styles from '../styles/Components.module.css';

interface GradeBadgeProps {
  grade: Grade;
  variant?: 'pill' | 'hero';
}

export function GradeBadge({ grade, variant = 'pill' }: GradeBadgeProps) {
  const badgeClass = variant === 'hero' ? styles.gradeBadgeHero : styles.gradeBadgePill;

  return (
    <span className={`${styles.gradeBadge} ${badgeClass} ${styles[`grade${grade}`]}`}>
      {variant === 'hero' ? <span className={styles.gradeBadgeValue}>{grade}</span> : grade}
    </span>
  );
}
