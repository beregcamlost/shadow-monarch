import React, { useState, useCallback } from 'react';
import styles from './GuildHall.module.scss';
import { useApi } from '../hooks/useApi';
import { guildsApi, type Guild, type Hunter } from '../services/api';
import { SkeletonLoader } from '../components/SkeletonLoader';

const GuildHall: React.FC = () => {
  const { data: guilds, loading } = useApi<Guild[]>(guildsApi.getAll);
  const { data: leaderboard } = useApi<Guild[]>(guildsApi.getLeaderboard);
  const [selectedGuild, setSelectedGuild] = useState<Guild | null>(null);
  const [members, setMembers] = useState<Hunter[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);

  const maxGatesCleared = leaderboard
    ? Math.max(...leaderboard.map(g => g.totalGatesCleared), 1)
    : 1;

  const openModal = useCallback(async (guild: Guild) => {
    setSelectedGuild(guild);
    setMembersLoading(true);
    try {
      const res = await guildsApi.getMembers(guild.id);
      setMembers(res.data);
    } finally {
      setMembersLoading(false);
    }
  }, []);

  const closeModal = useCallback(() => {
    setSelectedGuild(null);
    setMembers([]);
  }, []);

  return (
    <div className={`${styles.guildHall} page-fade-in`}>
      <div className="container-fluid py-4">
        <h1 className={styles.pageTitle}>
          <span className={styles.titleIcon}>⚔</span> Guild Hall
        </h1>

        {/* Guild Cards Grid */}
        <div className="row g-3 mb-5">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="col-12 col-sm-6 col-md-4 col-lg-3">
                  <SkeletonLoader lines={1} height={120} />
                </div>
              ))
            : guilds?.map(guild => (
                <div key={guild.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                  <div
                    className={styles.guildCard}
                    onClick={() => openModal(guild)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && openModal(guild)}
                  >
                    <h5 className={styles.guildName}>{guild.name}</h5>
                    <p className={styles.masterName}>Master ID: {guild.masterId}</p>
                    <div className={styles.statsRow}>
                      <span className={styles.statBadge}>
                        <span className={styles.statBadgeLabel}>Gates Cleared</span>
                        <span className={styles.statBadgeVal}>{guild.totalGatesCleared}</span>
                      </span>
                      <span className={styles.statBadge}>
                        <span className={styles.statBadgeLabel}>Reputation</span>
                        <span className={styles.statBadgeVal}>{guild.reputation}</span>
                      </span>
                    </div>
                    <div className={styles.viewDetails}>View Roster →</div>
                  </div>
                </div>
              ))}
        </div>

        {/* Leaderboard Bar Chart */}
        {leaderboard && leaderboard.length > 0 && (
          <section className={styles.leaderboard}>
            <h2 className={styles.sectionTitle}>Guild Leaderboard — Gates Cleared</h2>
            <div className={styles.barChart}>
              {leaderboard.slice(0, 10).map((guild, index) => {
                const pct = (guild.totalGatesCleared / maxGatesCleared) * 100;
                const hue = 270 - index * 8;
                const opacity = 1 - index * 0.06;
                return (
                  <div key={guild.id} className={styles.barRow}>
                    <span className={styles.barRank}>#{index + 1}</span>
                    <span className={styles.barLabel}>{guild.name}</span>
                    <div className={styles.barTrack}>
                      <div
                        className={styles.barFill}
                        style={{
                          width: `${pct}%`,
                          background: `hsla(${hue}, 80%, 60%, ${opacity})`,
                        }}
                      />
                    </div>
                    <span className={styles.barValue}>{guild.totalGatesCleared}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Guild Detail Modal */}
      {selectedGuild && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={closeModal}
            style={{ zIndex: 1040 }}
          />
          <div
            className="modal fade show d-block"
            tabIndex={-1}
            style={{ zIndex: 1050 }}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-dialog modal-lg modal-fullscreen-sm-down">
              <div className={`modal-content ${styles.modalContent}`}>
                <div className="modal-header border-0">
                  <h5 className={`modal-title ${styles.modalTitle}`}>
                    ⚔ {selectedGuild.name}
                  </h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={closeModal}
                    aria-label="Close"
                  />
                </div>
                <div className="modal-body">
                  <div className="row g-3 mb-4">
                    <div className="col-4">
                      <div className={styles.modalStat}>
                        <span className={styles.modalStatLabel}>Gates Cleared</span>
                        <span className={styles.modalStatValue}>{selectedGuild.totalGatesCleared}</span>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className={styles.modalStat}>
                        <span className={styles.modalStatLabel}>Reputation</span>
                        <span className={styles.modalStatValue}>{selectedGuild.reputation}</span>
                      </div>
                    </div>
                    <div className="col-4">
                      <div className={styles.modalStat}>
                        <span className={styles.modalStatLabel}>Master ID</span>
                        <span className={styles.modalStatValue} style={{ fontSize: '0.7rem', wordBreak: 'break-all' }}>{selectedGuild.masterId}</span>
                      </div>
                    </div>
                  </div>

                  <h6 className={styles.rosterTitle}>Member Roster</h6>
                  {membersLoading ? (
                    <SkeletonLoader lines={4} height={32} />
                  ) : (
                    <div className="table-responsive">
                      <table className={`table ${styles.rosterTable}`}>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Rank</th>
                            <th>Class</th>
                            <th>Level</th>
                          </tr>
                        </thead>
                        <tbody>
                          {members.map(member => {
                            const isMaster = member.id === selectedGuild.masterId;
                            return (
                              <tr
                                key={member.id}
                                className={isMaster ? styles.masterRow : ''}
                              >
                                <td>
                                  {member.name}
                                  {isMaster && (
                                    <span className={styles.masterBadge}> ★ Master</span>
                                  )}
                                </td>
                                <td>
                                  <span className="badge" style={{ background: 'rgba(123,47,242,0.15)', color: 'var(--sl-text-primary)', border: '1px solid var(--sl-card-border)' }}>
                                    {member.rank}
                                  </span>
                                </td>
                                <td>{member['class']}</td>
                                <td>{member.level}</td>
                              </tr>
                            );
                          })}
                          {members.length === 0 && (
                            <tr>
                              <td colSpan={4} className="text-center py-3" style={{ color: 'var(--text-muted)' }}>
                                No members found
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default GuildHall;
