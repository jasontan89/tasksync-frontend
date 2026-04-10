/**
 * components/AddTaskForm.jsx
 * Form for creating a new task.
 */

import { useState } from 'react';
import { createTask } from '../api/tasks';

export default function AddTaskForm({ onTaskCreated }) {
  const [open, setOpen]             = useState(false);
  const [title, setTitle]           = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate]       = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const reset = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    setError('');
    try {
      const task = await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        due_date: dueDate || undefined,
      });
      onTaskCreated(task);
      reset();
      setOpen(false);
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl
                   bg-tg-card border border-white/5 hover:bg-tg-hover
                   text-tg-muted hover:text-tg-text transition-all duration-150
                   group animate-fade-in"
      >
        <span className="w-6 h-6 rounded-full bg-tg-blue/20 text-tg-blue
                         flex items-center justify-center text-lg leading-none
                         group-hover:bg-tg-blue/30 transition-colors">+</span>
        <span className="text-sm font-medium">Add a task…</span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-tg-card border border-tg-blue/30 rounded-xl p-4
                 space-y-3 animate-slide-in"
    >
      {/* Title */}
      <input
        autoFocus
        type="text"
        placeholder="Task title *"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={500}
        className="w-full bg-tg-hover border border-white/5 rounded-lg px-3 py-2.5
                   text-sm text-tg-text placeholder-tg-muted
                   focus:outline-none focus:border-tg-blue/60 transition-colors"
      />

      {/* Description */}
      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        className="w-full bg-tg-hover border border-white/5 rounded-lg px-3 py-2.5
                   text-sm text-tg-text placeholder-tg-muted resize-none
                   focus:outline-none focus:border-tg-blue/60 transition-colors"
      />

      {/* Due date */}
      <div className="flex items-center gap-2">
        <span className="text-tg-muted text-xs whitespace-nowrap">Due date</span>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="flex-1 bg-tg-hover border border-white/5 rounded-lg px-3 py-2
                     text-sm text-tg-text focus:outline-none focus:border-tg-blue/60
                     transition-colors [color-scheme:dark]"
        />
      </div>

      {error && (
        <p className="text-xs text-red-400 font-medium">{error}</p>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-2.5 rounded-lg bg-tg-blue text-white text-sm font-semibold
                     hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors"
        >
          {loading ? 'Creating…' : 'Create Task'}
        </button>
        <button
          type="button"
          onClick={() => { reset(); setOpen(false); }}
          className="px-4 py-2.5 rounded-lg bg-tg-hover text-tg-muted text-sm font-medium
                     hover:text-tg-text transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
