import React, { useState } from 'react';
import styles from './ShadowArmy.module.scss';
import { useApi } from '../hooks/useApi';
import { shadowArmyApi, huntersApi, type ShadowSoldier, type Hunter, type ShadowRank } from '../services/api';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { SystemToast } from '../components/SystemToast';

const RANK_ORDER: ShadowRank[] = ['Grand Marshal', 'Commander', 'Knight', 'Elite', 'Normal'];

const SHADOW_RANK_COLORS: Record<ShadowRank, string> = {
  'Grand Marshal': '#FF6464',
  'Commander': '#FFD700',
  'Knight': '#F44336',
  'Elite': '#9C27B0',
  'Normal': '#9E9E9E',
};

function ShadowRankBadge({ rank }: { rank: ShadowRank }) {
  const color = SHADOW_RANK_COLORS[rank];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        letterSpacing: '0.04em',
        borderRadius: 4,
        border: `1px solid ${color}`,
        color,
        background: `${color}1A`,
        fontSize: '0.7rem',
        padding: '2px 6px',
        textTransform: 'uppercase',
      }}
    >
      {rank}
    </span>
  );
}

const RANK_GLOW: Record<ShadowRank, string> = {
  'Grand Marshal': '0 0 40px rgba(255, 100, 100, 0.9), 0 0 80px rgba(255, 215, 0, 0.5), 0 0 120px rgba(75, 0, 130, 0.3)',
  'Commander': '0 0 28px rgba(255, 215, 0, 0.8), 0 0 60px rgba(255, 215, 0, 0.35)',
  'Knight': '0 0 20px rgba(244, 67, 54, 0.7), 0 0 40px rgba(183, 28, 28, 0.3)',
  'Elite': '0 0 14px rgba(156, 39, 176, 0.6), 0 0 28px rgba(123, 47, 242, 0.3)',
  'Normal': '0 0 4px rgba(158, 158, 158, 0.3)',
};

const ShadowArmy: React.FC = () => {
  const { data: soldiers, loading, refetch } = useApi<ShadowSoldier[]>(shadowArmyApi.getAll);
  const { data: hunters } = useApi<Hunter[]>(huntersApi.getAll);
  const [extractOpen, setExtractOpen] = useState(false);
  const [selectedHunterId, setSelectedHunterId] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [newSoldierId, setNewSoldierId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const soldiersByRank = RANK_ORDER.reduce<Record<ShadowRank, ShadowSoldier[]>>((acc, rank) => {
    acc[rank] = soldiers?.filter(s => s.rank === rank) ?? [];
    return acc;
  }, {} as Record<ShadowRank, ShadowSoldier[]>);

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHunterId) return;
    setExtracting(true);
    try {
      const res = await shadowArmyApi.extract(selectedHunterId);
      const extracted = res.data;
      setNewSoldierId(extracted.id);
      setExtractOpen(false);
      setSelectedHunterId('');
      setToast({ message: `[System] ${extracted.name} has been extracted into your Shadow Army!`, type: 'success' });
      refetch();
      setTimeout(() => setNewSoldierId(null), 2500);
    } catch {
      setToast({ message: '[System] Extraction failed. The shadow resisted.', type: 'error' });
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className={styles.shadowArmy}>
      {toast && (
        <SystemToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="container-fluid py-4">
        {/* Header */}
        <div className={`d-flex justify-content-between align-items-center mb-4 ${styles.header}`}>
          <h1 className={styles.pageTitle}>
            <span className={styles.titleIcon}>👥</span> Shadow Army
          </h1>
          <button className={styles.extractBtn} onClick={() => setExtractOpen(true)}>
            ＋ Extract Shadow
          </button>
        </div>

        {loading ? (
          <div className="row g-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="col-12 col-sm-6 col-md-4 col-lg-3">
                <SkeletonLoader lines={1} height={120} />
              </div>
            ))}
          </div>
        ) : soldiers?.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No shadow soldiers extracted yet.</p>
            <p className={styles.emptySubtext}>Defeat hunters in gates to extract their shadows.</p>
          </div>
        ) : (
          /* Rank Hierarchy */
          RANK_ORDER.map(rank => {
            const tier = soldiersByRank[rank];
            if (tier.length === 0) return null;
            return (
              <section key={rank} className={styles.rankTier}>
                <div className={styles.rankHeader}>
                  <ShadowRankBadge rank={rank} />
                  <span className={styles.rankCount}>{tier.length} soldier{tier.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="row g-3">
                  {tier.map((soldier, idx) => (
                    <div key={soldier.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                      <div
                        className={`${styles.soldierCard} ${newSoldierId === soldier.id ? styles.newCard : ''}`}
                        style={{
                          boxShadow: RANK_GLOW[soldier.rank] ?? RANK_GLOW['Normal'],
                          animationDelay: `${idx * 0.25}s`,
                        }}
                      >
                        <div className={styles.soldierHeader}>
                          <span className={styles.soldierName}>{soldier.name}</span>
                          <span className={styles.soldierLevel}>Lv.{soldier.level}</span>
                        </div>
                        <p className={styles.soldierType}>{soldier.originalMonster}</p>
                        <div className="mt-auto">
                          <ShadowRankBadge rank={soldier.rank} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* Extract Modal */}
      {extractOpen && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => setExtractOpen(false)}
            style={{ zIndex: 1040 }}
          />
          <div
            className="modal fade show d-block"
            tabIndex={-1}
            style={{ zIndex: 1050 }}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-dialog modal-fullscreen-sm-down">
              <div className={`modal-content ${styles.modalContent}`}>
                <div className="modal-header border-0">
                  <h5 className={`modal-title ${styles.modalTitle}`}>
                    ⚡ Extract Shadow Soldier
                  </h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={() => setExtractOpen(false)}
                    aria-label="Close"
                  />
                </div>
                <form onSubmit={handleExtract}>
                  <div className="modal-body">
                    <p className={styles.extractHint}>
                      Select a hunter to extract their shadow essence.
                    </p>
                    <div className="mb-3">
                      <label className={styles.formLabel}>Hunter *</label>
                      <select
                        className={`form-select ${styles.formInput}`}
                        value={selectedHunterId}
                        onChange={e => setSelectedHunterId(e.target.value)}
                        required
                      >
                        <option value="">— Select a hunter —</option>
                        {hunters?.map(h => (
                          <option key={h.id} value={h.id}>
                            [{h.rank}] {h.name} — Lv.{h.level} {h['class']}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="modal-footer border-0">
                    <button
                      type="button"
                      className={styles.cancelBtn}
                      onClick={() => setExtractOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={styles.confirmBtn}
                      disabled={extracting || !selectedHunterId}
                    >
                      {extracting ? 'Extracting…' : '⚡ Extract'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ShadowArmy;
