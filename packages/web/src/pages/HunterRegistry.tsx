import { useState, useCallback, useMemo } from 'react';
import { FaSearch, FaTimes, FaBolt } from 'react-icons/fa';
import { useApi } from '../hooks/useApi';
import { huntersApi } from '../services/api';
import type { Hunter, Rank } from '../services/api';
import { RankBadge } from '../components/RankBadge';
import { SkeletonLoader } from '../components/SkeletonLoader';

// ─── Radar Chart ──────────────────────────────────────────────────────────────

interface RadarChartProps {
  stats: {
    attack: number;
    defense: number;
    agility: number;
    intelligence: number;
    sense: number;
  };
  maxValue?: number;
}

function RadarChart({ stats, maxValue = 1000 }: RadarChartProps) {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const r = 72;
  const levels = 5;

  const axes = [
    { label: 'ATK', value: stats.attack },
    { label: 'DEF', value: stats.defense },
    { label: 'AGI', value: stats.agility },
    { label: 'INT', value: stats.intelligence },
    { label: 'SNS', value: stats.sense },
  ];

  const toPoint = (index: number, ratio: number) => {
    const angle = (index * 2 * Math.PI) / 5 - Math.PI / 2;
    return {
      x: cx + ratio * r * Math.cos(angle),
      y: cy + ratio * r * Math.sin(angle),
    };
  };

  const gridPath = (level: number) => {
    const pts = Array.from({ length: 5 }, (_, i) =>
      toPoint(i, level / levels),
    );
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';
  };

  const dataPoints = axes.map((a, i) =>
    toPoint(i, Math.min(a.value / maxValue, 1)),
  );
  const dataPath =
    dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Grid rings */}
      {Array.from({ length: levels }, (_, i) => (
        <path
          key={i}
          d={gridPath(i + 1)}
          fill="none"
          stroke="rgba(123,47,242,0.2)"
          strokeWidth={1}
        />
      ))}
      {/* Axis spokes */}
      {Array.from({ length: 5 }, (_, i) => {
        const outer = toPoint(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke="rgba(123,47,242,0.2)"
            strokeWidth={1}
          />
        );
      })}
      {/* Data polygon */}
      <path
        d={dataPath}
        fill="rgba(123,47,242,0.25)"
        stroke="#7B2FF2"
        strokeWidth={2}
      />
      {/* Labels */}
      {axes.map((axis, i) => {
        const lp = toPoint(i, 1.3);
        return (
          <text
            key={axis.label}
            x={lp.x}
            y={lp.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--sl-text-secondary)"
            fontSize={10}
            fontFamily="inherit"
          >
            {axis.label}
          </text>
        );
      })}
    </svg>
  );
}

// ─── Hunter Detail Modal ──────────────────────────────────────────────────────

interface HunterDetailProps {
  hunter: Hunter;
  onClose: () => void;
}

function HunterDetail({ hunter, onClose }: HunterDetailProps) {
  const [awakened, setAwakened] = useState(hunter.isAwakened);
  const [animating, setAnimating] = useState(false);

  const handleAwaken = () => {
    setAnimating(true);
    setAwakened(true);
    setTimeout(() => setAnimating(false), 1000);
  };

  const manaPercent = hunter.mp > 0 ? 100 : 0;

  return (
    <div
      className="modal show d-block"
      style={{ background: 'rgba(0,0,0,0.85)' }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header border-0 pb-0">
            <div className="d-flex align-items-center gap-3">
              <div>
                <h5
                  className={`modal-title mb-0 ${animating ? 'rank-up-flash' : ''}`}
                  style={{ color: 'var(--sl-text-primary)' }}
                >
                  {hunter.name}
                </h5>
                <div className="d-flex align-items-center gap-2 mt-1">
                  <RankBadge rank={hunter.rank} size="md" />
                  <span style={{ color: 'var(--sl-text-secondary)', fontSize: '0.85rem' }}>
                    Lv.{hunter.level} · {hunter['class']}
                  </span>
                  {awakened && (
                    <span
                      className="badge"
                      style={{ background: 'rgba(255,215,0,0.15)', color: '#FFD700', border: '1px solid #FFD700' }}
                    >
                      ✦ Awakened
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white ms-auto"
              onClick={onClose}
              aria-label="Close"
            />
          </div>

          <div className="modal-body">
            <div className="row g-4">
              {/* Radar Chart */}
              <div className="col-12 col-md-6 d-flex flex-column align-items-center">
                <h6
                  className="text-uppercase small mb-2"
                  style={{ color: 'var(--sl-text-secondary)', letterSpacing: '0.08em' }}
                >
                  Combat Stats
                </h6>
                <RadarChart
                  stats={{
                    attack: hunter.attack,
                    defense: hunter.defense,
                    agility: hunter.agility,
                    intelligence: hunter.intelligence,
                    sense: hunter.sense,
                  }}
                />
              </div>

              {/* Stats & Mana */}
              <div className="col-12 col-md-6">
                <h6
                  className="text-uppercase small mb-3"
                  style={{ color: 'var(--sl-text-secondary)', letterSpacing: '0.08em' }}
                >
                  Details
                </h6>

                <div className="d-flex flex-column gap-2 mb-4">
                  {[
                    { label: 'Attack', value: hunter.attack },
                    { label: 'Defense', value: hunter.defense },
                    { label: 'Agility', value: hunter.agility },
                    { label: 'Intelligence', value: hunter.intelligence },
                    { label: 'Sense', value: hunter.sense },
                  ].map((stat) => (
                    <div key={stat.label} className="d-flex justify-content-between small">
                      <span style={{ color: 'var(--sl-text-secondary)' }}>{stat.label}</span>
                      <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {stat.value.toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {hunter.guildId && (
                    <div className="d-flex justify-content-between small">
                      <span style={{ color: 'var(--sl-text-secondary)' }}>Guild ID</span>
                      <span>{hunter.guildId}</span>
                    </div>
                  )}
                </div>

                {/* Mana Bar */}
                <div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span style={{ color: 'var(--sl-text-secondary)' }}>Mana</span>
                    <span style={{ color: 'var(--sl-neon-blue)' }}>
                      {hunter.mp.toLocaleString()}
                    </span>
                  </div>
                  <div
                    className="rounded"
                    style={{
                      height: 8,
                      background: 'rgba(0,212,255,0.1)',
                      border: '1px solid rgba(0,212,255,0.2)',
                    }}
                  >
                    <div
                      className="rounded"
                      style={{
                        height: '100%',
                        width: `${manaPercent}%`,
                        background: 'linear-gradient(90deg, #00D4FF, #7B2FF2)',
                        transition: 'width 0.6s ease',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer border-0 pt-0">
            {!awakened && (
              <button
                className="btn"
                onClick={handleAwaken}
                style={{
                  background: 'linear-gradient(135deg, #7B2FF2, #00D4FF)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                }}
              >
                <FaBolt className="me-1" />
                Awaken
              </button>
            )}
            <button className="btn btn-outline-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sort helpers ─────────────────────────────────────────────────────────────

type SortKey = 'name' | 'rank' | 'level';
type SortDir = 'asc' | 'desc';

const RANK_ORDER: Record<Rank, number> = {
  E: 0, D: 1, C: 2, B: 3, A: 4, S: 5, National: 6,
};

const RANKS: Rank[] = ['E', 'D', 'C', 'B', 'A', 'S', 'National'];

// ─── HunterRegistry Page ──────────────────────────────────────────────────────

export function HunterRegistry() {
  const [search, setSearch] = useState('');
  const [rankFilter, setRankFilter] = useState<Rank | 'All'>('All');
  const [classFilter, setClassFilter] = useState('All');
  const [sortKey, setSortKey] = useState<SortKey>('level');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selected, setSelected] = useState<Hunter | null>(null);

  const fetchHunters = useCallback(() => huntersApi.getAll(), []);
  const { data, loading, error } = useApi<Hunter[]>(fetchHunters);

  const hunters = data ?? [];

  const classes = useMemo(() => {
    const set = new Set(hunters.map((h) => h['class']));
    return ['All', ...Array.from(set).sort()];
  }, [hunters]);

  const filtered = useMemo(() => {
    let result = hunters.filter((h) => {
      const matchSearch = h.name.toLowerCase().includes(search.toLowerCase());
      const matchRank = rankFilter === 'All' || h.rank === rankFilter;
      const matchClass = classFilter === 'All' || h['class'] === classFilter;
      return matchSearch && matchRank && matchClass;
    });

    result = [...result].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortKey === 'rank') cmp = RANK_ORDER[a.rank] - RANK_ORDER[b.rank];
      else if (sortKey === 'level') cmp = a.level - b.level;
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [hunters, search, rankFilter, classFilter, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const sortIcon = (key: SortKey) => {
    if (sortKey !== key) return '↕';
    return sortDir === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="main-content">
      <div className="container-fluid px-4 py-4">
        <h1
          className="fw-bold mb-1"
          style={{ fontSize: '1.6rem', color: 'var(--sl-text-primary)' }}
        >
          Hunter Registry
        </h1>
        <p className="mb-4 small" style={{ color: 'var(--sl-text-secondary)' }}>
          {filtered.length} hunter{filtered.length !== 1 ? 's' : ''} found
        </p>

        {/* Filters */}
        <div className="row g-2 mb-4">
          <div className="col-12 col-md-5">
            <div className="position-relative">
              <FaSearch
                className="position-absolute"
                style={{
                  top: '50%',
                  left: '12px',
                  transform: 'translateY(-50%)',
                  color: 'var(--sl-text-secondary)',
                  fontSize: '0.85rem',
                }}
              />
              <input
                type="text"
                className="form-control ps-4"
                placeholder="Search hunters..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  className="btn btn-sm position-absolute"
                  style={{ top: '50%', right: '8px', transform: 'translateY(-50%)', color: 'var(--sl-text-secondary)', background: 'none', border: 'none' }}
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={rankFilter}
              onChange={(e) => setRankFilter(e.target.value as Rank | 'All')}
            >
              <option value="All">All Ranks</option>
              {RANKS.map((r) => (
                <option key={r} value={r}>
                  Rank {r}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Classes' : c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div
            className="alert"
            style={{ background: 'rgba(255,23,68,0.1)', border: '1px solid #FF1744', color: '#FF1744' }}
          >
            Failed to load hunters: {error}
          </div>
        )}

        {/* Table */}
        <div
          className="rounded"
          style={{ border: '1px solid var(--sl-card-border)', overflow: 'hidden' }}
        >
          {loading ? (
            <div className="p-4">
              <SkeletonLoader lines={8} height={40} />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr style={{ background: 'var(--sl-darker-bg)' }}>
                    <th
                      className="cursor-pointer user-select-none"
                      style={{ cursor: 'pointer', color: 'var(--sl-text-secondary)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
                      onClick={() => toggleSort('name')}
                    >
                      Name {sortIcon('name')}
                    </th>
                    <th
                      style={{ cursor: 'pointer', color: 'var(--sl-text-secondary)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
                      onClick={() => toggleSort('rank')}
                    >
                      Rank {sortIcon('rank')}
                    </th>
                    <th style={{ color: 'var(--sl-text-secondary)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      Class
                    </th>
                    <th
                      style={{ cursor: 'pointer', color: 'var(--sl-text-secondary)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
                      onClick={() => toggleSort('level')}
                    >
                      Level {sortIcon('level')}
                    </th>
                    <th style={{ color: 'var(--sl-text-secondary)', fontWeight: 600, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      Guild
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-5"
                        style={{ color: 'var(--sl-text-secondary)' }}
                      >
                        No hunters match your filters
                      </td>
                    </tr>
                  ) : (
                    filtered.map((hunter) => (
                      <tr
                        key={hunter.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelected(hunter)}
                      >
                        <td style={{ fontWeight: 500 }}>
                          {hunter.name}
                          {hunter.isAwakened && (
                            <span
                              className="ms-2 badge"
                              style={{ background: 'rgba(255,215,0,0.15)', color: '#FFD700', border: '1px solid #FFD700', fontSize: '0.65rem' }}
                            >
                              ✦
                            </span>
                          )}
                        </td>
                        <td>
                          <RankBadge rank={hunter.rank} size="sm" />
                        </td>
                        <td style={{ color: 'var(--sl-text-secondary)' }}>
                          {hunter['class']}
                        </td>
                        <td style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {hunter.level}
                        </td>
                        <td style={{ color: 'var(--sl-text-secondary)' }}>
                          {hunter.guildId ?? '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <HunterDetail
          hunter={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
