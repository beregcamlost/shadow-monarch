import { useCallback } from 'react';
import {
  FaUsers,
  FaDungeon,
  FaExclamationTriangle,
  FaShieldAlt,
  FaSkull,
} from 'react-icons/fa';
import { useApi } from '../hooks/useApi';
import { dashboardApi } from '../services/api';
import type { DashboardStats, Hunter, Gate } from '../services/api';
import { StatCard } from '../components/StatCard';
import { RankBadge } from '../components/RankBadge';
import { SkeletonLoader } from '../components/SkeletonLoader';

// ─── Threat Gauge ─────────────────────────────────────────────────────────────

interface ThreatGaugeProps {
  activeGates: number;
  maxGates?: number;
}

function ThreatGauge({ activeGates, maxGates = 20 }: ThreatGaugeProps) {
  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const r = 58;
  const startAngleDeg = -220;
  const totalAngleDeg = 260;

  const percentage = Math.min(activeGates / maxGates, 1);

  const getPoint = (angleDeg: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const buildArc = (start: number, end: number) => {
    const s = getPoint(start);
    const e = getPoint(end);
    const large = end - start > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  };

  const color =
    percentage < 0.4
      ? '#00E676'
      : percentage < 0.7
        ? '#FF9100'
        : '#FF1744';

  const fillEnd = startAngleDeg + totalAngleDeg * percentage;

  return (
    <div className="text-center">
      <h6 className="text-uppercase small mb-2" style={{ color: 'var(--sl-text-secondary)', letterSpacing: '0.1em' }}>
        Threat Level
      </h6>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background arc */}
        <path
          d={buildArc(startAngleDeg, startAngleDeg + totalAngleDeg)}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={10}
          strokeLinecap="round"
        />
        {/* Filled arc */}
        {percentage > 0 && (
          <path
            d={buildArc(startAngleDeg, fillEnd)}
            fill="none"
            stroke={color}
            strokeWidth={10}
            strokeLinecap="round"
          />
        )}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          fill={color}
          fontSize="22"
          fontWeight="700"
          fontFamily="inherit"
        >
          {Math.round(percentage * 100)}%
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fill="var(--sl-text-secondary)"
          fontSize="9"
          fontFamily="inherit"
        >
          {activeGates} GATES ACTIVE
        </text>
      </svg>
    </div>
  );
}

// ─── Mini Podium ──────────────────────────────────────────────────────────────

interface MiniPodiumProps {
  hunters: Hunter[];
}

function MiniPodium({ hunters }: MiniPodiumProps) {
  const top3 = hunters.slice(0, 3);
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div>
      <h6 className="text-uppercase small mb-3" style={{ color: 'var(--sl-text-secondary)', letterSpacing: '0.1em' }}>
        Top Hunters
      </h6>
      <div className="d-flex flex-column gap-2">
        {top3.map((hunter, idx) => (
          <div
            key={hunter.id}
            className="d-flex align-items-center gap-2 p-2 rounded"
            style={{
              background: 'rgba(123, 47, 242, 0.06)',
              border: '1px solid var(--sl-card-border)',
            }}
          >
            <span style={{ fontSize: '1.1rem', width: '24px' }}>{medals[idx]}</span>
            <div className="flex-grow-1 text-truncate">
              <div className="fw-semibold small text-truncate">{hunter.name}</div>
              <div style={{ color: 'var(--sl-text-secondary)', fontSize: '0.75rem' }}>
                Lv.{hunter.level} · {hunter['class']}
              </div>
            </div>
            <RankBadge rank={hunter.rank} size="sm" />
          </div>
        ))}
        {top3.length === 0 && (
          <p className="small text-center" style={{ color: 'var(--sl-text-secondary)' }}>
            No hunters found
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Recent Gates ─────────────────────────────────────────────────────────────

const statusColors: Record<string, string> = {
  Active: '#00E676',
  Cleared: '#8888A0',
  Failed: '#FF1744',
};

interface RecentGatesProps {
  gates: Gate[];
}

function RecentGates({ gates }: RecentGatesProps) {
  const recent = gates.slice(0, 5);

  return (
    <div>
      <h6 className="text-uppercase small mb-3" style={{ color: 'var(--sl-text-secondary)', letterSpacing: '0.1em' }}>
        Recent Gates
      </h6>
      <div className="d-flex flex-column gap-2">
        {recent.map((gate) => (
          <div
            key={gate.id}
            className="d-flex align-items-center gap-2 p-2 rounded"
            style={{
              background: 'rgba(123, 47, 242, 0.06)',
              border: '1px solid var(--sl-card-border)',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: statusColors[gate.status] ?? '#8888A0',
                flexShrink: 0,
              }}
            />
            <div className="flex-grow-1 text-truncate">
              <div className="small text-truncate">{gate.name}</div>
              <div style={{ color: 'var(--sl-text-secondary)', fontSize: '0.75rem' }}>
                {gate.location}
              </div>
            </div>
            <RankBadge rank={gate.rank} size="sm" />
          </div>
        ))}
        {recent.length === 0 && (
          <p className="small text-center" style={{ color: 'var(--sl-text-secondary)' }}>
            No recent gates
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────

const statCards = (stats: DashboardStats) => [
  {
    icon: <FaUsers />,
    label: 'Total Hunters',
    value: stats.totalHunters,
    color: '#7B2FF2',
  },
  {
    icon: <FaDungeon />,
    label: 'Active Gates',
    value: stats.activeGates,
    color: '#00D4FF',
  },
  {
    icon: <FaExclamationTriangle />,
    label: 'Dungeon Breaks',
    value: stats.dungeonBreaks,
    color: '#FF1744',
  },
  {
    icon: <FaShieldAlt />,
    label: 'Total Guilds',
    value: stats.totalGuilds,
    color: '#FFD700',
  },
  {
    icon: <FaSkull />,
    label: 'Shadow Soldiers',
    value: stats.totalShadowSoldiers,
    color: '#9C27B0',
  },
];

export function Dashboard() {
  const fetchStats = useCallback(() => dashboardApi.getStats(), []);
  const { data, loading, error } = useApi<DashboardStats>(fetchStats);

  return (
    <div className="main-content">
      <div className="container-fluid px-4 py-4">
        <h1
          className="fw-bold mb-1"
          style={{ fontSize: '1.6rem', color: 'var(--sl-text-primary)' }}
        >
          ◈ Shadow Monarch System
        </h1>
        <p className="mb-4 small" style={{ color: 'var(--sl-text-secondary)' }}>
          Hunter Management Dashboard
        </p>

        {error && (
          <div
            className="alert mb-4"
            style={{
              background: 'rgba(255,23,68,0.1)',
              border: '1px solid #FF1744',
              color: '#FF1744',
            }}
          >
            Failed to load dashboard data: {error}
          </div>
        )}

        {/* Stat Cards */}
        {loading ? (
          <div className="row g-3 mb-4">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="col-12 col-sm-6 col-xl-4">
                <div
                  className="p-3 rounded"
                  style={{ background: 'var(--sl-card-bg)', border: '1px solid var(--sl-card-border)' }}
                >
                  <SkeletonLoader lines={2} height={24} />
                </div>
              </div>
            ))}
          </div>
        ) : data ? (
          <div className="row g-3 mb-4">
            {statCards(data).map((card) => (
              <div key={card.label} className="col-12 col-sm-6 col-xl-4">
                <StatCard {...card} />
              </div>
            ))}
          </div>
        ) : null}

        {/* Lower panels */}
        <div className="row g-4">
          {/* Threat Gauge */}
          <div className="col-12 col-md-4 col-lg-3">
            <div
              className="p-3 h-100 rounded"
              style={{
                background: 'var(--sl-card-bg)',
                border: '1px solid var(--sl-card-border)',
              }}
            >
              {loading ? (
                <SkeletonLoader lines={4} height={20} />
              ) : (
                <ThreatGauge activeGates={data?.activeGates ?? 0} />
              )}
            </div>
          </div>

          {/* Top Hunters Podium */}
          <div className="col-12 col-md-4 col-lg-5">
            <div
              className="p-3 h-100 rounded"
              style={{
                background: 'var(--sl-card-bg)',
                border: '1px solid var(--sl-card-border)',
              }}
            >
              {loading ? (
                <SkeletonLoader lines={4} height={48} />
              ) : (
                <MiniPodium hunters={data?.topHunters ?? []} />
              )}
            </div>
          </div>

          {/* Recent Gates */}
          <div className="col-12 col-md-4 col-lg-4">
            <div
              className="p-3 h-100 rounded"
              style={{
                background: 'var(--sl-card-bg)',
                border: '1px solid var(--sl-card-border)',
              }}
            >
              {loading ? (
                <SkeletonLoader lines={5} height={40} />
              ) : (
                <RecentGates gates={data?.recentGates ?? []} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
