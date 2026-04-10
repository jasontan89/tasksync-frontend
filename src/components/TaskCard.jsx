/**
 * components/TaskCard.jsx
 * Displays a single task with status toggle, edit, and delete actions.
 */

import { useState } from 'react';
import { markDone, reopenTask, updateTask, deleteTask } from '../api/tasks';

// ─────────────────────────────────────────────────────────
// Tiny inline edit form
// ─────────────────────────────────────────────────────────
function EditForm({ task, onSaved, onCancel }) {
  const [title, setTitle]           = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [dueDate, setDueDate]       = useState(
    task.due_date ? task.due_date.split('T')[0] : ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSave = async () => {
    if (!title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    setError('');
    try {
      const updated = await updateTask(task.id, {
        title: title.trim(),
        description: description.trim() || null,
        due_date: dueDate || null,
      });
      onSaved(updated);
    } catch (err) {
      setError(err?.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2 mt-3 animate-slide-in">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full bg-tg-dark border border-tg-blue/40 rounded-lg px-3 py-2
                   text-sm text-tg-text focus:outline-none focus:border-tg-blue
                   transition-colors"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description"
        rows={2}
        className="w-full bg-tg-dark border border-white/5 rounded-lg px-3 py-2
                   text-sm text-tg-text placeholder-tg-muted resize-none
                   focus:outline-none focus:border-tg-blue/60 transition-colors"
      />
      <div className="flex items-center gap-2">
        <span className="text-tg-muted text-xs">Due</span>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="flex-1 bg-tg-dark border border-white/5 rounded-lg px-3 py-1.5
                     text-xs text-tg-text focus:outline-none focus:border-tg-blue/60
                     transition-colors [color-scheme:dark]"
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex-1 py-2 rounded-lg bg-tg-blue/90 text-white text-xs font-semibold
                     hover:bg-tg-blue disabled:opacity-50 transition-colors"
        >
          {loading ? 'Saving…' : 'Save'}
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-2 rounded-lg bg-tg-hover text-tg-muted text-xs hover:text-tg-text transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// StatusToggle
// ─────────────────────────────────────────────────────────
function StatusToggle({ task, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const isDone = task.status === 'done';

  const toggle = async () => {
    setLoading(true);
    try {
      const updated = isDone ? await reopenTask(task.id) : await markDone(task.id);
      onUpdated(updated);
    } catch (err) {
      console.error('[StatusToggle] error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      title={isDone ? 'Reopen task' : 'Mark as done'}
      className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5
                  flex items-center justify-center transition-all duration-200
                  ${isDone
                    ? 'bg-tg-green border-tg-green'
                    : 'border-tg-muted hover:border-tg-blue'
                  }
                  disabled:opacity-50`}
    >
      {isDone && (
        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
    </button>
  );
}

// ─────────────────────────────────────────────────────────
// TaskCard
// ─────────────────────────────────────────────────────────
export default function TaskCard({ task, onUpdated, onDeleted }) {
  const [editing, setEditing]     = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isDone = task.status === 'done';

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTask(task.id);
      onDeleted(task.id);
    } catch (err) {
      console.error('[TaskCard] delete error:', err.message);
      setDeleting(false);
      setShowConfirm(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const isOverdue = task.due_date && !isDone && new Date(task.due_date) < new Date();

  return (
    <div
      className={`group bg-tg-card border rounded-xl px-4 py-3.5 transition-all duration-200
                  hover:bg-tg-hover animate-fade-in
                  ${isDone ? 'border-white/5 opacity-70' : 'border-white/5 hover:border-white/10'}`}
    >
      <div className="flex items-start gap-3">
        {/* Status toggle */}
        <StatusToggle task={task} onUpdated={onUpdated} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          {editing ? (
            <EditForm
              task={task}
              onSaved={(updated) => { onUpdated(updated); setEditing(false); }}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <>
              {/* Title */}
              <p className={`text-sm font-medium leading-snug break-words
                             ${isDone ? 'line-through text-tg-muted' : 'text-tg-text'}`}>
                {task.title}
              </p>

              {/* Description */}
              {task.description && (
                <p className="text-xs text-tg-muted mt-1 leading-relaxed line-clamp-2">
                  {task.description}
                </p>
              )}

              {/* Meta row */}
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {/* Status badge */}
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full
                                  ${isDone
                                    ? 'bg-tg-green/15 text-tg-green'
                                    : 'bg-tg-blue/15 text-tg-blue'}`}>
                  {isDone ? '✓ DONE' : '● OPEN'}
                </span>

                {/* Due date */}
                {task.due_date && (
                  <span className={`text-[10px] font-medium
                                    ${isOverdue ? 'text-red-400' : 'text-tg-muted'}`}>
                    📅 {formatDate(task.due_date)}
                    {isOverdue && ' · Overdue'}
                  </span>
                )}

                {/* Created at */}
                <span className="text-[10px] text-tg-muted ml-auto">
                  {new Date(task.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Action buttons (visible on hover) */}
        {!editing && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <button
              onClick={() => setEditing(true)}
              title="Edit"
              className="w-7 h-7 rounded-lg flex items-center justify-center
                         text-tg-muted hover:text-tg-blue hover:bg-tg-blue/10
                         transition-colors text-sm"
            >
              ✏️
            </button>
            <button
              onClick={() => setShowConfirm(true)}
              title="Delete"
              className="w-7 h-7 rounded-lg flex items-center justify-center
                         text-tg-muted hover:text-red-400 hover:bg-red-400/10
                         transition-colors text-sm"
            >
              🗑️
            </button>
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      {showConfirm && (
        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between
                        gap-3 animate-slide-in">
          <p className="text-xs text-tg-muted">Delete this task?</p>
          <div className="flex gap-2">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs
                         font-semibold hover:bg-red-500/30 disabled:opacity-50 transition-colors"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
            <button
              onClick={() => setShowConfirm(false)}
              className="px-3 py-1.5 rounded-lg bg-tg-hover text-tg-muted text-xs
                         hover:text-tg-text transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
