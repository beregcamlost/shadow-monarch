import styles from './SkeletonLoader.module.scss';

interface SkeletonLoaderProps {
  lines?: number;
  height?: number;
}

export function SkeletonLoader({ lines = 3, height = 20 }: SkeletonLoaderProps) {
  return (
    <div className={styles.container}>
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className={styles.line}
          style={{
            height: `${height}px`,
            width: i === lines - 1 ? '70%' : '100%',
          }}
        />
      ))}
    </div>
  );
}
