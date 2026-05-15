import { useState, useEffect } from 'react';
import { X, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TEAM_MEMBERS } from '../../data/mockData';

// ── TaskModal ────────────────────────────────────────────────────────────────
// Reusable create/edit modal for both Tasks and Bugs
// Props:
//   mode    – 'task' | 'bug'
//   initial – existing item data (for edit) or null (for create)
//   onClose – callback to close the modal
export default function TaskModal({ mode = 'task', initial = null, onClose }) {
  const { dispatch } = useApp();

  const isBug  = mode === 'bug';
  const isEdit = !!initial;

  const emptyForm = {
    title:       '',
    description: '',
    priority:    'medium',
    status:      isBug ? 'open' : 'todo',
    dueDate:     '',
    assignee:    'u1',
    tags:        [],
    severity:    'medium', // bugs only
    steps:       '',       // bugs only
  };

  const [form, setForm]     = useState(initial ? { ...emptyForm, ...initial } : emptyForm);
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState({});

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  // Tag management
  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, '-');
    if (t && !form.tags.includes(t)) {
      set('tags', [...form.tags, t]);
    }
    setTagInput('');
  };

  const removeTag = (tag) => set('tags', form.tags.filter(t => t !== tag));

  const validate = () => {
    const errs = {};
    if (!form.title.trim())   errs.title   = 'Title is required';
    if (!form.dueDate)        errs.dueDate  = 'Due date is required';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    if (isBug) {
      dispatch({ type: isEdit ? 'UPDATE_BUG' : 'ADD_BUG', payload: form });
    } else {
      dispatch({ type: isEdit ? 'UPDATE_TASK' : 'ADD_TASK', payload: form });
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal slide-up" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title" id="modal-title">
            {isEdit ? 'Edit ' : 'New '}
            {isBug ? '🐛 Bug Report' : '✓ Task'}
          </h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Title */}
            <div className="form-group">
              <label className="form-label" htmlFor="item-title">
                Title <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                id="item-title"
                className="form-input"
                type="text"
                placeholder={isBug ? 'Describe the bug briefly…' : 'What needs to be done?'}
                value={form.title}
                onChange={e => set('title', e.target.value)}
                autoFocus
              />
              {errors.title && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{errors.title}</span>}
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label" htmlFor="item-desc">Description</label>
              <textarea
                id="item-desc"
                className="form-textarea"
                placeholder={isBug ? 'Steps to reproduce, expected vs actual behavior…' : 'Add more details about this task…'}
                value={form.description}
                onChange={e => set('description', e.target.value)}
              />
            </div>

            {/* Bug: Steps to Reproduce */}
            {isBug && (
              <div className="form-group">
                <label className="form-label" htmlFor="item-steps">Steps to Reproduce</label>
                <textarea
                  id="item-steps"
                  className="form-textarea"
                  placeholder="1. Open browser&#10;2. Navigate to…&#10;3. Click…"
                  value={form.steps || ''}
                  onChange={e => set('steps', e.target.value)}
                  style={{ minHeight: 70 }}
                />
              </div>
            )}

            {/* Row: Priority / Severity + Status */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="item-priority">
                  {isBug ? 'Severity' : 'Priority'}
                </label>
                <select
                  id="item-priority"
                  className="form-select"
                  value={isBug ? form.severity : form.priority}
                  onChange={e => set(isBug ? 'severity' : 'priority', e.target.value)}
                >
                  <option value="high">{isBug ? '🔴 High' : '🔴 High'}</option>
                  <option value="medium">{isBug ? '🟡 Medium' : '🟡 Medium'}</option>
                  <option value="low">{isBug ? '🟢 Low' : '🟢 Low'}</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="item-status">Status</label>
                <select
                  id="item-status"
                  className="form-select"
                  value={form.status}
                  onChange={e => set('status', e.target.value)}
                >
                  {isBug ? (
                    <>
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </>
                  ) : (
                    <>
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="done">Done</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Row: Assignee + Due Date */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="item-assignee">Assignee</label>
                <select
                  id="item-assignee"
                  className="form-select"
                  value={form.assignee}
                  onChange={e => set('assignee', e.target.value)}
                >
                  {TEAM_MEMBERS.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="item-due">
                  Due Date <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  id="item-due"
                  className="form-input"
                  type="date"
                  value={form.dueDate}
                  onChange={e => set('dueDate', e.target.value)}
                />
                {errors.dueDate && <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{errors.dueDate}</span>}
              </div>
            </div>

            {/* Tags */}
            <div className="form-group">
              <label className="form-label"><Tag size={11} style={{ display: 'inline', marginRight: 4 }} />Tags</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  className="form-input"
                  type="text"
                  placeholder="Add tag and press Enter…"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                />
                <button type="button" className="btn btn-ghost btn-sm" onClick={addTag}>Add</button>
              </div>
              {form.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {form.tags.map(tag => (
                    <span key={tag} className="tag" style={{ cursor: 'pointer' }} onClick={() => removeTag(tag)}>
                      {tag} <X size={10} style={{ marginLeft: 3 }} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? 'Save Changes' : isBug ? 'Report Bug' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
