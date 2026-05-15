import { useState } from 'react';
import { Plus, ChevronDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TEAM_MEMBERS } from '../../data/mockData';
import TaskModal from '../../components/TaskModal/TaskModal';
import './Kanban.css';

const getMember = (id) => TEAM_MEMBERS.find(m => m.id === id) || { name: 'Unknown', avatar: '?', color: '#666' };

// Column definitions with colors, labels, and dot color
const COLUMNS = [
  { key: 'todo',        label: 'To Do',       dotColor: '#8890a8', accentColor: 'var(--text-muted)' },
  { key: 'in-progress', label: 'In Progress',  dotColor: '#f59e0b', accentColor: 'var(--warning)'   },
  { key: 'review',      label: 'Review',       dotColor: '#3b82f6', accentColor: 'var(--info)'      },
  { key: 'done',        label: 'Done',         dotColor: '#10b981', accentColor: 'var(--success)'   },
];

const PRIORITY_COLORS = {
  high:   { color: 'var(--danger)',  bg: 'var(--danger-soft)'  },
  medium: { color: 'var(--warning)', bg: 'var(--warning-soft)' },
  low:    { color: 'var(--success)', bg: 'var(--success-soft)' },
};

// ── KanbanCard ─────────────────────────────────────────────────────────────
function KanbanCard({ task, onEdit, onMove }) {
  const member = getMember(task.assignee);
  const pc     = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium;
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div className="kanban-card" onClick={() => onEdit(task)}>
      {/* Top: Tags */}
      {task.tags.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
          {task.tags.slice(0, 2).map(tag => <span key={tag} className="tag" style={{ fontSize: '0.65rem' }}>{tag}</span>)}
        </div>
      )}

      {/* Title */}
      <div className="kanban-card-title">{task.title}</div>

      {/* Meta */}
      <div className="kanban-card-meta">
        <span className="badge" style={{ background: pc.bg, color: pc.color, fontSize: '0.65rem' }}>
          {task.priority}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {isOverdue && (
            <span title="Overdue" style={{ color: 'var(--danger)', fontSize: '0.7rem', fontWeight: 700 }}>!</span>
          )}
          {task.dueDate && (
            <span style={{ fontSize: '0.7rem', color: isOverdue ? 'var(--danger)' : 'var(--text-muted)' }}>
              {task.dueDate.slice(5)} {/* MM-DD */}
            </span>
          )}
          <div className="avatar" style={{ background: member.color, width: 20, height: 20, fontSize: '0.55rem' }}>
            {member.avatar}
          </div>
        </div>
      </div>

      {/* Move buttons (shown on hover via CSS) */}
      <div className="kanban-card-actions">
        {COLUMNS.filter(c => c.key !== task.status).map(col => (
          <button
            key={col.key}
            className="kanban-move-btn"
            onClick={(e) => { e.stopPropagation(); onMove(task.id, col.key); }}
            title={`Move to ${col.label}`}
          >
            → {col.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Main Kanban Page ───────────────────────────────────────────────────────
export default function Kanban() {
  const { state, dispatch } = useApp();
  const { tasks, filters } = state;
  const [showModal, setShowModal] = useState(false);
  const [editTask,  setEditTask]  = useState(null);

  // Filter tasks by search
  const visibleTasks = tasks.filter(t =>
    !filters.search ||
    t.title.toLowerCase().includes(filters.search.toLowerCase())
  );

  const getColumnTasks = (col) => visibleTasks.filter(t => t.status === col);

  const handleMove = (id, newStatus) =>
    dispatch({ type: 'UPDATE_TASK_STATUS', payload: { id, status: newStatus } });

  const handleEdit = (task) => { setEditTask(task); setShowModal(true); };

  return (
    <div className="fade-in">
      {/* ── Header ── */}
      <div className="section-header">
        <div className="section-title">
          <h2>Sprint Board</h2>
          <span className="count-chip">{tasks.length} tasks</span>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditTask(null); setShowModal(true); }}
        >
          <Plus size={15} /> Add Task
        </button>
      </div>

      {/* ── Kanban Board ── */}
      <div className="kanban-board">
        {COLUMNS.map(col => {
          const colTasks = getColumnTasks(col.key);
          return (
            <div key={col.key} className="kanban-column">
              {/* Column header */}
              <div className="kanban-col-header">
                <div className="kanban-col-title">
                  <div className="kanban-col-dot" style={{ background: col.dotColor }} />
                  {col.label}
                </div>
                <span className="kanban-col-count">{colTasks.length}</span>
              </div>

              {/* Cards */}
              <div className="kanban-col-cards">
                {colTasks.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '16px 8px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    No tasks here
                  </div>
                )}
                {colTasks.map(task => (
                  <KanbanCard
                    key={task.id}
                    task={task}
                    onEdit={handleEdit}
                    onMove={handleMove}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <TaskModal
          mode="task"
          initial={editTask}
          onClose={() => { setShowModal(false); setEditTask(null); }}
        />
      )}
    </div>
  );
}
