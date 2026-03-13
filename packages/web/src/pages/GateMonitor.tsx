import { useState, useCallback } from 'react';
import { FaTimes, FaCheckCircle, FaUserPlus } from 'react-icons/fa';
import { useApi } from '../hooks/useApi';
import { gatesApi, huntersApi } from '../services/api';
import type { Gate, Hunter } from '../services/api';
import { RankBadge } from '../components/RankBadge';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { SystemToast } from '../components/SystemToast';

// ─── Gate Card ────────────────────────────────────────────────────────────────

const STATUS_LABELS: Record<string, string> = {
  Active: 'Active',
  Cleared: 'Cleared',
  Failed: 'Failed!',
};

const STATUS_COLORS: Record<string, string> = {
  Active: '#00E676',
  Cleared: '#8888A0',
  Failed: '#FF1744',
};

interface GateCardProps {
  gate: Gate;
  selected: boolean;
  onClick: () => void;
}

function GateCard({ gate, selected, onClick }: GateCardProps) {
  const isBreak = gate.type === 'Dungeon Break';
  const isRed = gate.type === 'Red';
  const isActive = gate.status === 'Active';

  let borderColor = 'var(--sl-card-border)';
  if (isBreak) borderColor = '#FF1744';
  else if (isRed) borderColor = 'rgba(255,23,68,0.4)';
  else if (selected) borderColor = 'var(--sl-shadow-purple)';

  return (
    <div
      className={`rounded p-3 h-100 ${isBreak ? 'animate-klaxon' : ''} ${isRed && !isBreak ? 'animate-glow' : ''}`}
      style={{
        background: 'var(--sl-card-bg)',
        border: `1px solid ${borderColor}`,
        cursor: 'pointer',
        boxShadow: selected ? '0 0 0 2px var(--sl-shadow-purple)' : undefined,
        transition: 'box-shadow 0.2s, border-color 0.2s',
        position: 'relative',
        overflow: 'hidden',
      }}
      onClick={onClick}
    >
      {/* Active pulse indicator */}
      {isActive && (
        <span
          className="animate-pulse"
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: STATUS_COLORS['Active'],
            display: 'block',
          }}
        />
      )}

      {/* Break warning overlay */}
      {isBreak && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: 'linear-gradient(90deg, #FF1744, #FF6B6B)',
          }}
        />
      )}

      <div className="d-flex align-items-start gap-2 mb-2">
        <RankBadge rank={gate.rank} size="sm" />
        <span
          className="badge"
          style={{
            background: `${STATUS_COLORS[gate.status] ?? '#8888A0'}22`,
            color: STATUS_COLORS[gate.status] ?? '#8888A0',
            border: `1px solid ${STATUS_COLORS[gate.status] ?? '#8888A0'}`,
            fontSize: '0.65rem',
          }}
        >
          {STATUS_LABELS[gate.status] ?? gate.status}
        </span>
        {isBreak && (
          <span
            className="badge ms-auto"
            style={{ background: 'rgba(255,23,68,0.15)', color: '#FF1744', border: '1px solid #FF1744', fontSize: '0.65rem' }}
          >
            ⚠ BREAK
          </span>
        )}
      </div>

      <h6
        className="mb-1 text-truncate"
        style={{ color: 'var(--sl-text-primary)', fontSize: '0.95rem' }}
      >
        {gate.name}
      </h6>
      <div
        className="small text-truncate mb-2"
        style={{ color: 'var(--sl-text-secondary)' }}
      >
        {gate.location}
      </div>
      <div className="d-flex justify-content-between small" style={{ color: 'var(--sl-text-secondary)' }}>
        <span>{gate.type}</span>
        <span>👾 {gate.estimatedMonsters}</span>
      </div>
      {gate.assignedHunterIds.length > 0 && (
        <div className="mt-2 small" style={{ color: 'var(--sl-text-secondary)' }}>
          👥 {gate.assignedHunterIds.length} hunter{gate.assignedHunterIds.length !== 1 ? 's' : ''} assigned
        </div>
      )}
    </div>
  );
}

// ─── Assign Hunters Modal ─────────────────────────────────────────────────────

interface AssignModalProps {
  gate: Gate;
  allHunters: Hunter[];
  onClose: () => void;
  onAssigned: () => void;
}

function AssignModal({ gate, allHunters, onClose, onAssigned }: AssignModalProps) {
  const assignedIds = new Set(gate.assignedHunterIds);
  const [selected, setSelected] = useState<Set<string>>(new Set(assignedIds));
  const [submitting, setSubmitting] = useState(false);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAssign = () => {
    setSubmitting(true);
    gatesApi
      .assign(gate.id, Array.from(selected))
      .then(() => {
        onAssigned();
        onClose();
      })
      .catch(() => setSubmitting(false));
  };

  return (
    <div
      className="modal show d-block"
      style={{ background: 'rgba(0,0,0,0.85)' }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header border-0">
            <h5 className="modal-title" style={{ color: 'var(--sl-text-primary)' }}>
              Assign Hunters to {gate.name}
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
              aria-label="Close"
            />
          </div>
          <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            <div className="d-flex flex-column gap-2">
              {allHunters.map((hunter) => (
                <label
                  key={hunter.id}
                  className="d-flex align-items-center gap-2 p-2 rounded"
                  style={{
                    background: selected.has(hunter.id)
                      ? 'rgba(123,47,242,0.12)'
                      : 'rgba(123,47,242,0.04)',
                    border: `1px solid ${selected.has(hunter.id) ? 'var(--sl-shadow-purple)' : 'var(--sl-card-border)'}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selected.has(hunter.id)}
                    onChange={() => toggle(hunter.id)}
                    className="form-check-input m-0"
                  />
                  <RankBadge rank={hunter.rank} size="sm" />
                  <div className="flex-grow-1">
                    <div className="small fw-semibold">{hunter.name}</div>
                    <div style={{ color: 'var(--sl-text-secondary)', fontSize: '0.75rem' }}>
                      Lv.{hunter.level} · {hunter['class']}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="modal-footer border-0">
            <button className="btn btn-outline-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn"
              onClick={handleAssign}
              disabled={submitting}
              style={{
                background: 'linear-gradient(135deg, #7B2FF2, #4A0E8F)',
                color: '#fff',
                border: 'none',
              }}
            >
              {submitting ? 'Assigning...' : `Assign ${selected.size} Hunter${selected.size !== 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Gate Detail Panel ────────────────────────────────────────────────────────

interface GateDetailProps {
  gate: Gate;
  allHunters: Hunter[];
  onClose: () => void;
  onRefetch: () => void;
}

function GateDetail({ gate, allHunters, onClose, onRefetch }: GateDetailProps) {
  const [clearing, setClearing] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [showAssign, setShowAssign] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const handleClear = () => {
    setClearing(true);
    gatesApi
      .clear(gate.id)
      .then(() => {
        setCleared(true);
        setToast({ msg: `Gate "${gate.name}" cleared!`, type: 'success' });
        onRefetch();
      })
      .catch(() => {
        setToast({ msg: 'Failed to clear gate.', type: 'error' });
      })
      .finally(() => setClearing(false));
  };

  return (
    <>
      <div
        className="rounded p-4"
        style={{
          background: 'var(--sl-card-bg)',
          border: '1px solid var(--sl-card-border)',
          position: 'relative',
        }}
      >
        {/* Close button */}
        <button
          className="btn btn-sm position-absolute"
          style={{ top: 12, right: 12, color: 'var(--sl-text-secondary)', background: 'none', border: 'none' }}
          onClick={onClose}
          aria-label="Close panel"
        >
          <FaTimes />
        </button>

        <div className="d-flex align-items-center gap-2 mb-3">
          <RankBadge rank={gate.rank} size="lg" />
          <div>
            <h5 className="mb-0" style={{ color: 'var(--sl-text-primary)' }}>
              {gate.name}
            </h5>
            <div className="small" style={{ color: 'var(--sl-text-secondary)' }}>
              {gate.location}
            </div>
          </div>
        </div>

        <div className="d-flex flex-column gap-2 mb-4">
          {[
            { label: 'Type', value: gate.type },
            { label: 'Status', value: gate.status },
            { label: 'Monsters', value: gate.estimatedMonsters.toString() },
            { label: 'Hunters Assigned', value: gate.assignedHunterIds.length.toString() },
          ].map((item) => (
            <div key={item.label} className="d-flex justify-content-between small">
              <span style={{ color: 'var(--sl-text-secondary)' }}>{item.label}</span>
              <span>{item.value}</span>
            </div>
          ))}
        </div>

        {/* Assigned Hunters */}
        {gate.assignedHunterIds.length > 0 && (
          <div className="mb-4">
            <h6
              className="text-uppercase small mb-2"
              style={{ color: 'var(--sl-text-secondary)', letterSpacing: '0.08em' }}
            >
              Assigned Hunters
            </h6>
            <div className="d-flex flex-column gap-1">
              {gate.assignedHunterIds.map((hunterId) => (
                <div
                  key={hunterId}
                  className="d-flex align-items-center gap-2 small"
                >
                  <span style={{ color: 'var(--sl-text-secondary)' }}>{hunterId}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="d-flex flex-column gap-2">
          {!cleared && gate.status === 'Active' && (
            <button
              className={`btn w-100 ${cleared ? 'gate-clear-burst' : ''}`}
              onClick={handleClear}
              disabled={clearing}
              style={{
                background: 'linear-gradient(135deg, #00E676, #00B248)',
                color: '#000',
                fontWeight: 600,
                border: 'none',
              }}
            >
              <FaCheckCircle className="me-2" />
              {clearing ? 'Clearing...' : 'Clear Gate'}
            </button>
          )}
          <button
            className="btn btn-outline-secondary w-100"
            onClick={() => setShowAssign(true)}
          >
            <FaUserPlus className="me-2" />
            Assign Hunters
          </button>
        </div>
      </div>

      {showAssign && (
        <AssignModal
          gate={gate}
          allHunters={allHunters}
          onClose={() => setShowAssign(false)}
          onAssigned={onRefetch}
        />
      )}

      {toast && (
        <SystemToast
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}

// ─── GateMonitor Page ─────────────────────────────────────────────────────────

export function GateMonitor() {
  const [selectedGate, setSelectedGate] = useState<Gate | null>(null);

  const fetchGates = useCallback(() => gatesApi.getAll(), []);
  const fetchHunters = useCallback(() => huntersApi.getAll(), []);

  const {
    data: gates,
    loading,
    error,
    refetch,
  } = useApi<Gate[]>(fetchGates);

  const { data: hunters } = useApi<Hunter[]>(fetchHunters);

  const gateList = gates ?? [];
  const hunterList = hunters ?? [];

  const handleRefetch = () => {
    refetch();
    setSelectedGate(null);
  };

  return (
    <div className="main-content">
      <div className="container-fluid px-4 py-4">
        <h1
          className="fw-bold mb-1"
          style={{ fontSize: '1.6rem', color: 'var(--sl-text-primary)' }}
        >
          Gate Monitor
        </h1>
        <p className="mb-4 small" style={{ color: 'var(--sl-text-secondary)' }}>
          {gateList.filter((g) => g.status === 'Active').length} active ·{' '}
          {gateList.filter((g) => g.type === 'Dungeon Break').length} breaks
        </p>

        {error && (
          <div
            className="alert"
            style={{ background: 'rgba(255,23,68,0.1)', border: '1px solid #FF1744', color: '#FF1744' }}
          >
            Failed to load gates: {error}
          </div>
        )}

        <div className="row g-4">
          {/* Gate Grid */}
          <div className={selectedGate ? 'col-12 col-lg-8' : 'col-12'}>
            {loading ? (
              <div className="row g-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="col-12 col-sm-6 col-xl-4">
                    <div
                      className="p-3 rounded"
                      style={{ background: 'var(--sl-card-bg)', border: '1px solid var(--sl-card-border)', height: 140 }}
                    >
                      <SkeletonLoader lines={4} height={18} />
                    </div>
                  </div>
                ))}
              </div>
            ) : gateList.length === 0 ? (
              <div
                className="text-center py-5"
                style={{ color: 'var(--sl-text-secondary)' }}
              >
                No gates found
              </div>
            ) : (
              <div className="row g-3">
                {gateList.map((gate) => (
                  <div
                    key={gate.id}
                    className="col-12 col-sm-6 col-xl-4"
                  >
                    <GateCard
                      gate={gate}
                      selected={selectedGate?.id === gate.id}
                      onClick={() =>
                        setSelectedGate((prev) =>
                          prev?.id === gate.id ? null : gate,
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Detail Panel */}
          {selectedGate && (
            <div className="col-12 col-lg-4">
              <GateDetail
                gate={selectedGate}
                allHunters={hunterList}
                onClose={() => setSelectedGate(null)}
                onRefetch={handleRefetch}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
