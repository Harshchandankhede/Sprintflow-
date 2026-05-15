import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Bug, AlertCircle, Filter } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TEAM_MEMBERS } from '../../data/mockData';
import TaskModal from '../../components/TaskModal/TaskModal';
import './BugTracker.css';

const getMember = (id) => TEAM_MEMBERS.find(m => m.id === id) || { name: 'Unknown', avatar: '?', color: '#666' };

const SEVERITY_CONFIG = {
  high:   { color: 'var(--danger)',  bg: 'var(--danger-soft)',  label: '🔴 High'   },
  medium: { color: 'var(--warning)', bg: 'var(--warning-soft)', label: '🟡 Medium' },
  low:    { color: 'var(--success)', bg: 'var(--success-soft)', label: '🟢 Low'    },
};

// ── Bug Card ──────────────────────────────────────────────────────────────
function BugCard({ bug, onEdit, onDelete }) {
  const member  = getMember(bug.assignee);
  const sev     = SEVERITY_CONFIG[bug.severity] || SEVERITY_CONFIG.medium;
  const isResolved = bug.status === 'resolved' || bug.status === 'closed';
  const isOverdue  = bug.dueDate && new Date(bug.dueDate) < new Date() && !isResolved;

  return (
    <div className={`bug-card ${isResolved ? 'resolved' : ''}`}>
      {/* Severity stripe */}
      <div className="bug-severity-stripe" style={{ background: sev.color }} />

      <div className="bug-card-body">
        {/* Header row */}
        <div className="bug-card-header">
          <div className="bug-id">#{bug.id}</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <span className={`badge badge-${bug.status}`}>{bug.status.replace('-', ' ')}</span>
            <span className="badge" style={{ background: sev.bg, color: sev.color }}>
              {sev.label}
            </span>
          </div>
        </div>

        {/* Title */}
        <h4 className={`bug-title ${isResolved ? 'resolved-text' : ''}`}>{bug.title}</h4>

        {/* Description */}
        {bug.description && (
          <p className="bug-desc">{bug.description}</p>
        )}

        {/* Tags */}
        {bug.tags?.length > 0 && (
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
            {bug.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
          </div>
        )}

        {/* Footer */}
        <div className="bug-card-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div className="avatar" style={{ background: member.color, width: 22, height: 22, fontSize: '0.6rem' }}>
              {member.avatar}
            </div>
            <span className="text-xs text-secondary">{member.name.split(' ')[0]}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {bug.dueDate && (
              <span style={{ fontSize: '0.72rem', color: isOverdue ? 'var(--danger)' : 'var(--text-muted)', fontWeight: isOverdue ? 600 : 400 }}>
                {isOverdue ? '⚠ ' : ''}{bug.dueDate}
              </span>
            )}
            <button className="btn-icon" onClick={() => onEdit(bug)} aria-label="Edit bug" title="Edit">
              <Edit2 size={12} />
            </button>
            <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => onDelete(bug)} aria-label="Delete bug" title="Delete">
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Severity Summary Cards ─────────────────────────────────────────────────
function SeverityCard({ severity, count, bugs }) {
  const cfg = SEVERITY_CONFIG[severity];
  return (
    <div className="severity-stat-card" style={{ borderColor: cfg.color + '44' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: cfg.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {severity}
        </span>
        <AlertCircle size={14} color={cfg.color} />
      </div>
      <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.04em' }}>{count}</div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
        {bugs.filter(b => b.severity === severity && b.status === 'open').length} open
      </div>
    </div>
  );
}

// ── Main BugTracker Page ───────────────────────────────────────────────────
export default function BugTracker() {
  const { state, dispatch } = useApp();
  const { bugs, filters } = state;

  const [showModal, setShowModal]   = useState(false);
  const [editBug,   setEditBug]     = useState(null);
  const [deleteBug, setDeleteBug]   = useState(null);

  const filtered = useMemo(() => {
    return bugs.filter(b => {
      const matchSev    = filters.severity === 'all' || b.severity === filters.severity;
      const matchStatus = filters.status   === 'all' || b.status   === filters.status;
      const matchSearch = !filters.search  ||
        b.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        b.description?.toLowerCase().includes(filters.search.toLowerCase());
      return matchSev && matchStatus && matchSearch;
    });
  }, [bugs, filters]);

  const handleEdit   = (bug) => { setEditBug(bug); setShowModal(true); };
  const handleDelete = (bug) => setDeleteBug(bug);

  const confirmDelete = () => {
    dispatch({ type: 'DELETE_BUG', payload: deleteBug.id });
    setDeleteBug(null);
  };

  const setFilter = (k, v) => dispatch({ type: 'SET_FILTER', payload: { [k]: v } });

  return (
    <div className="fade-in">
      {/* ── Header ── */}
      <div className="section-header">
        <div className="section-title">
          <h2>Bug Tracker</h2>
          <span className="count-chip">{bugs.filter(b => b.status === 'open').length} open</span>
        </div>
        <button
          id="report-bug-btn"
          className="btn btn-primary"
          style={{ background: 'var(--danger)', boxShadow: '0 4px 14px rgba(239,68,68,0.3)' }}
          onClick={() => { setEditBug(null); setShowModal(true); }}
        >
          <Bug size={15} /> Report Bug
        </button>
      </div>

      {/* ── Severity Summary ── */}
      <div className="severity-stats">
        {['high', 'medium', 'low'].map(sev => (
          <SeverityCard key={sev} severity={sev} count={bugs.filter(b => b.severity === sev).length} bugs={bugs} />
        ))}
        <div className="severity-stat-card" style={{ borderColor: 'var(--success)44' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
            Resolved
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.04em' }}>
            {bugs.filter(b => b.status === 'resolved' || b.status === 'closed').length}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>all time</div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="filters-row">
        <Filter size={14} style={{ color: 'var(--text-muted)' }} />
        <select className="filter-select" value={filters.severity} onChange={e => setFilter('severity', e.target.value)}>
          <option value="all">All Severities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select className="filter-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        {(filters.severity !== 'all' || filters.status !== 'all' || filters.search) && (
          <button className="btn btn-ghost btn-sm" onClick={() => dispatch({ type: 'RESET_FILTERS' })}>Clear</button>
        )}
        <span className="text-sm text-muted" style={{ marginLeft: 'auto' }}>{filtered.length} bugs</span>
      </div>

      {/* ── Bug Cards Grid ── */}
      {filtered.length === 0 ? (
        <div className="empty-state card">
          <Bug size={40} />
          <h3>No bugs found</h3>
          <p>Try adjusting filters or enjoy a bug-free sprint! 🎉</p>
        </div>
      ) : (
        <div className="bug-cards-grid">
          {filtered.map(bug => (
            <BugCard key={bug.id} bug={bug} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* ── Modals ── */}
      {showModal && (
        <TaskModal
          mode="bug"
          initial={editBug}
          onClose={() => { setShowModal(false); setEditBug(null); }}
        />
      )}

      {deleteBug && (
        <div className="modal-overlay">
          <div className="modal slide-up" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2 className="modal-title">Delete Bug?</h2>
            </div>
            <div className="modal-body">
              <p>Delete <strong>"{deleteBug.title}"</strong>? This is permanent.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteBug(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
