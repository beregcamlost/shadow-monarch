import type { Rank } from '../services/api';
import styles from './RankBadge.module.scss';

const rankClassMap: Record<Rank, string> = {
  E: styles.rankE,
  D: styles.rankD,
  C: styles.rankC,
  B: styles.rankB,
  A: styles.rankA,
  S: styles.rankS,
  National: styles.rankNational,
};

interface RankBadgeProps {
  rank: Rank;
  size?: 'sm' | 'md' | 'lg';
}

export function RankBadge({ rank, size = 'md' }: RankBadgeProps) {
  return (
    <span
      className={`${styles.badge} ${rankClassMap[rank]} ${styles[size]}`}
    >
      {rank === 'National' ? 'NAT' : rank}
    </span>
  );
}
