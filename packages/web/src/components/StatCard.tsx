import type { ReactNode, CSSProperties } from 'react';
import { useCountUp } from '../hooks/useCountUp';
import styles from './StatCard.module.scss';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number;
  color?: string;
}

export function StatCard({ icon, label, value, color = '#7B2FF2' }: StatCardProps) {
  const count = useCountUp(value);

  const cardStyle = {
    '--accent-color': color,
  } as CSSProperties;

  return (
    <div className={styles.card} style={cardStyle}>
      <div className={styles.icon}>{icon}</div>
      <div className={styles.content}>
        <div className={styles.value}>{count.toLocaleString()}</div>
        <div className={styles.label}>{label}</div>
      </div>
    </div>
  );
}
