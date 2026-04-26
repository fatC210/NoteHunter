import type { Grade } from '../types';
import styles from '../styles/Components.module.css';

export function GradeBadge({ grade }: { grade: Grade }) {
  return <span className={`${styles.gradeBadge} ${styles[`grade${grade}`]}`}>{grade}</span>;
}
