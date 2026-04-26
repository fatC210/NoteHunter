import { useEffect } from 'react';
import { useUiStore } from '../stores/useUiStore';
import styles from '../styles/Components.module.css';

export function ToastViewport() {
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);

  useEffect(() => {
    const timers = toasts.map((toast) =>
      window.setTimeout(() => removeToast(toast.id), 2600),
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [removeToast, toasts]);

  return (
    <div className={styles.toastViewport}>
      {toasts.map((toast) => (
        <div className={styles.toast} key={toast.id}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}
