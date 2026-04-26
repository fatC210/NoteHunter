import styles from '../styles/Components.module.css';

interface LoadingOverlayProps {
  label: string;
  fullscreen?: boolean;
}

export function LoadingOverlay({ label, fullscreen = false }: LoadingOverlayProps) {
  return (
    <div className={fullscreen ? styles.loadingFullscreen : styles.loadingOverlay}>
      <div className={styles.loadingCard}>
        <div className={styles.spinner} />
        <p>{label}</p>
      </div>
    </div>
  );
}
