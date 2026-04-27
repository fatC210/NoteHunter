import styles from '../styles/Components.module.css';

interface LoadingOverlayProps {
  label: string;
  fullscreen?: boolean;
}

export function LoadingOverlay({ label, fullscreen = false }: LoadingOverlayProps) {
  return (
    <div className={fullscreen ? styles.loadingFullscreen : styles.loadingOverlay}>
      <div className={`${styles.loadingCard} ${fullscreen ? styles.loadingCardFullscreen : ''}`} role="status">
        <div aria-hidden="true" className={styles.loadingVisual}>
          <span className={styles.loadingRing} />
          <span className={styles.loadingRingAlt} />
          <span className={styles.loadingCore} />
        </div>
        <div className={styles.loadingCopy}>
          <p>{label}</p>
          <div aria-hidden="true" className={styles.loadingBars}>
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
