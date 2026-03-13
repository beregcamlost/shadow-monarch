import React from 'react';
import { Link } from 'react-router-dom';
import styles from './NotFound.module.scss';

const NotFound: React.FC = () => {
  return (
    <div className={styles.notFound}>
      <div className={styles.fogLayer} aria-hidden="true" />
      <div className={styles.fogLayer2} aria-hidden="true" />

      <div className={styles.content}>
        <div className={styles.gateRank} aria-hidden="true">?</div>

        <h1 className={styles.heading}>
          {'Unknown Gate Detected'.split('').map((char, i) => (
            <span
              key={i}
              className={char === ' ' ? styles.space : styles.glitchChar}
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              {char}
            </span>
          ))}
        </h1>

        <p className={styles.subtext}>
          The gate you're looking for doesn't exist in this dimension
        </p>

        <Link to="/" className={styles.returnBtn}>
          ← Return to Base
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
