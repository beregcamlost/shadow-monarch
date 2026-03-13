import { useEffect } from 'react';
import styles from './SystemToast.module.scss';

type ToastType = 'success' | 'error' | 'info';

interface SystemToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onClose: () => void;
}

export function SystemToast({
  message,
  type = 'info',
  duration = 3000,
  onClose,
}: SystemToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={`${styles.toast} ${styles[type]}`}>
      <span className={styles.prefix}>[System]</span>
      <span className={styles.message}>{message}</span>
      <button
        className={styles.close}
        onClick={onClose}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}
