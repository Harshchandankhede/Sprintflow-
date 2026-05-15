import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, Calendar, Filter } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TEAM_MEMBERS } from '../../data/mockData';
import TaskModal from '../../components/TaskModal/TaskModal';
import './Tasks.css';

const getMember = (id) => TEAM_MEMBERS.find(m => m.id === id) || { name: 'Unknown', avatar: '?', color: '#666' };

// ── Delete Confirm ─────────────────────────────────────────────────────────
function DeleteConfirm({ title, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay">
      <div className="modal slide-up" style={{ maxWidth: 400 }}>
        <div className="modal-header">
          <h2 className="modal-title">Delete Task?</h2>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>"{title}"</strong>?
            This action cannot be undone.
          </p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Delete Task</button>
        </div>
      </div>
    </div>
  );
}

// ── Task Row ───────────────────────────────────────────────────────────────
function TaskRow({ task, onEdit, onDelete, onStatusChange }) {
  const member = getMember(task.assignee);
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <tr className="task-row">
      <td>
        <div className="task-title-cell">
          {/* Priority indicator bar */}
          <div style={{
            width: 3, height: 28, borderRadius: 2, flexShrink: 0,
            background: task.priority === 'high' ? 'var(--danger)' : task.priority === 'medium' ? 'var(--warning)' : 'var(--success)',
          }} />
          <div style={{ minWidth: 0 }}>
            <div className="truncate" style={{ fontWeight: 600, fontSize: '0.85rem' }}>{task.title}</div>
            {task.tags.length > 0 && (
              <div style={{ display: 'flex', gap: 4, marginTop: 3, flexWrap: 'wrap' }}>
                {task.tags.slice(0, 3).map(tag => <span key={tag} className="tag">{tag}</span>)}
              </div>
            )}
          </div>
        </div>
      </td>
      <td>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
      </td>
      <td>
        <select
          className="status-quick-select"
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value)}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
      </td>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="avatar" style={{ background: member.color, width: 24, height: 24, fontSize: '0.62rem' }}>
            {member.avatar}
          </div>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{member.name.split(' ')[0]}</span>
        </div>
      </td>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Calendar size={12} style={{ color: isOverdue ? 'var(--danger)' : 'var(--text-muted)' }} />
          <span style={{ fontSize: '0.8rem', color: isOverdue ? 'var(--danger)' : 'var(--text-secondary)', fontWeight: isOverdue ? 600 : 400 }}>
            {task.dueDate || '—'}
          </span>
        </div>
      </td>
      <td>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn-icon" onClick={() => onEdit(task)} aria-label="Edit task" title="Edit">
            <Edit2 size={13} />
          </button>
          <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => onDelete(task)} aria-label="Delete task" title="Delete">
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ── Main Tasks Page ────────────────────────────────────────────────────────
export default function Tasks() {
  const { state, dispatch } = useApp();
  const { tasks, filters } = state;

  const [showModal, setShowModal]   = useState(false);
  const [editTask,  setEditTask]    = useState(null);
  const [deleteTask, setDeleteTask] = useState(null);

  // Apply filters + search
  const filtered = useMemo(() => {
    return tasks.filter(t => {
      const matchPriority = filters.priority === 'all' || t.priority === filters.priority;
      const matchStatus   = filters.status   === 'all' || t.status   === filters.status;
      const matchSearch   = !filters.search  ||
        t.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        t.description.toLowerCase().includes(filters.search.toLowerCase()) ||
        t.tags.some(tag => tag.includes(filters.search.toLowerCase()));
      return matchPriority && matchStatus && matchSearch;
    });
  }, [tasks, filters]);

  const handleEdit   = (task) => { setEditTask(task); setShowModal(true); };
  const handleDelete = (task) => setDeleteTask(task);

  const confirmDelete = () => {
    dispatch({ type: 'DELETE_TASK', payload: deleteTask.id });
    setDeleteTask(null);
  };

  const handleStatusChange = (id, status) =>
    dispatch({ type: 'UPDATE_TASK_STATUS', payload: { id, status } });

  const setFilter = (key, val) => dispatch({ type: 'SET_FILTER', payload: { [key]: val } });

  return (
    <div className="fade-in">
      {/* ── Header ── */}
      <div className="section-header">
        <div className="section-title">
          <h2>Task Manager</h2>
          <span className="count-chip">{filtered.length}</span>
        </div>
        <button
          id="create-task-btn"
          className="btn btn-primary"
          onClick={() => { setEditTask(null); setShowModal(true); }}
        >
          <Plus size={15} /> New Task
        </button>
      </div>

      {/* ── Filters ── */}
      <div className="filters-row">
        <Filter size={14} style={{ color: 'var(--text-muted)' }} />
        <select className="filter-select" value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select className="filter-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
        {(filters.priority !== 'all' || filters.status !== 'all' || filters.search) && (
          <button className="btn btn-ghost btn-sm" onClick={() => dispatch({ type: 'RESET_FILTERS' })}>
            Clear filters
          </button>
        )}
        <div style={{ marginLeft: 'auto' }}>
          <span className="text-sm text-muted">{filtered.length} of {tasks.length} tasks</span>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="tasks-table-card fade-in">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <Search size={40} />
            <h3>No tasks found</h3>
            <p>Try adjusting your filters or create a new task</p>
            <button className="btn btn-primary btn-sm" onClick={() => { setEditTask(null); setShowModal(true); }}>
              <Plus size={13} /> Create Task
            </button>
          </div>
        ) : (
          <table className="tasks-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Modals ── */}
      {showModal && (
        <TaskModal
          mode="task"
          initial={editTask}
          onClose={() => { setShowModal(false); setEditTask(null); }}
        />
      )}
      {deleteTask && (
        <DeleteConfirm
          title={deleteTask.title}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTask(null)}
        />
      )}
    </div>
  );
}
