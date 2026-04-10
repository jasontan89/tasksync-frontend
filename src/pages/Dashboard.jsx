/**
 * pages/Dashboard.jsx
 * Main task management page.
 * Polls for updates every 10s to reflect Telegram → web changes.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { fetchTasks } from '../api/tasks';
import AddTaskForm from '../components/AddTaskForm';
import TaskList from '../components/TaskList';
import { useTelegram } from '../hooks/useTelegram';

const POLL_INTERVAL_MS = 10_000; // 10 seconds

export default function Dashboard() {
  const { tgUser, isTgApp, loading: authLoading, error: authError } = useTelegram();

  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [filter, setFilter]   = useState('all'); // 'all' | 'open' | 'done'
  const [lastSync, setLastSync] = useState(null);

  const pollRef = useRef(null);

  // ── Load tasks ────────────────────────────────────────
  const loadTasks = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await fetchTasks(filter === 'all' ? '' : filter);
      setTasks(data);
      setLastSync(new Date());
    } catch (err) {
      if (!silent) {
        setError(err?.response?.data?.error || 'Failed to load tasks');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [filter]);

  // Initial load + when filter changes
  useEffect(() => {
    if (authLoading) return;
    if (!tgUser) return;
    loadTasks();
  }, [loadTasks, authLoading, tgUser]);

  // Polling for Telegram → web sync
  useEffect(() => {
    if (!tgUser) return;
    pollRef.current = setInterval(() => loadTasks(true), POLL_INTERVAL_MS);
    return () => clearInterval(pollRef.current);
  }, [loadTasks, tgUser]);

  // ── Mutations ─────────────────────────────────────────
  const handleTaskCreated = (task) => {
    setTasks((prev) => [task, ...prev]);
  };

  const handleTaskUpdated = (updated) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleTaskDeleted = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // ── Stats ─────────────────────────────────────────────
  const openCount = tasks.filter((t) => t.status === 'open').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  // ── Auth states ───────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-tg-dark">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-tg-blue border-t-transparent
                          rounded-full animate-spin mx-auto mb-3" />
          <p className="text-tg-muted text-sm">Authenticating…</p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-tg-dark p-6">
        <div className="text-center max-w-sm">
          <div className="text-4xl mb-4">🔒</div>
          <p className="text-tg-text font-semibold mb-2">Authentication Failed</p>
          <p className="text-tg-muted text-sm">{authError}</p>
        </div>
      </div>
    );
  }

  if (!tgUser) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-tg-dark p-6">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-5">🤖</div>
          <h1 className="text-tg-text text-xl font-bold mb-2">TaskSync</h1>
          <p className="text-tg-muted text-sm mb-6 leading-relaxed">
            Open this app from the Telegram bot to get started.
            Your tasks will sync automatically between Telegram and the web.
          </p>
          <div className="bg-tg-card rounded-xl p-4 border border-white/5 text-left space-y-2">
            <p className="text-tg-muted text-xs font-semibold uppercase tracking-wider">Dev mode</p>
            <p className="text-tg-muted text-xs">Set a telegram_user_id manually:</p>
            <DevLogin />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-tg-dark flex flex-col max-w-lg mx-auto">
      {/* ── Header ── */}
      <header className="px-4 pt-6 pb-4 border-b border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-bold text-tg-text tracking-tight">
              📋 TaskSync
            </h1>
            <p className="text-xs text-tg-muted mt-0.5">
              {tgUser.name || `User ${tgUser.telegram_user_id}`}
              {isTgApp && <span className="ml-1.5 text-tg-blue">· Telegram</span>}
            </p>
          </div>
          {/* Stats */}
          <div className="flex gap-2">
            <StatBadge label="Open" value={openCount} color="blue" />
            <StatBadge label="Done" value={doneCount} color="green" />
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 bg-tg-card rounded-lg p-1">
          {['all', 'open', 'done'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold capitalize transition-all
                          ${filter === f
                            ? 'bg-tg-blue text-white shadow'
                            : 'text-tg-muted hover:text-tg-text'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {/* Add form */}
        <AddTaskForm onTaskCreated={handleTaskCreated} />

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3
                          text-red-400 text-sm flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
            <button onClick={() => loadTasks()} className="ml-auto text-xs underline hover:no-underline">
              Retry
            </button>
          </div>
        )}

        {/* Task list */}
        <TaskList
          tasks={tasks}
          loading={loading}
          onUpdated={handleTaskUpdated}
          onDeleted={handleTaskDeleted}
        />
      </main>

      {/* ── Footer ── */}
      <footer className="px-4 py-3 border-t border-white/5 flex items-center justify-between">
        <p className="text-[10px] text-tg-muted">
          {lastSync
            ? `Synced ${lastSync.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
            : 'Not synced yet'}
        </p>
        <button
          onClick={() => loadTasks()}
          disabled={loading}
          className="text-[10px] text-tg-blue hover:text-blue-300 disabled:opacity-40
                     transition-colors font-medium"
        >
          ↻ Refresh
        </button>
      </footer>
    </div>
  );
}

// ── Small helpers ──────────────────────────────────────────

function StatBadge({ label, value, color }) {
  const colors = {
    blue:  'bg-tg-blue/15 text-tg-blue',
    green: 'bg-tg-green/15 text-tg-green',
  };
  return (
    <div className={`rounded-lg px-2.5 py-1.5 text-center ${colors[color]}`}>
      <p className="text-base font-bold leading-none">{value}</p>
      <p className="text-[9px] font-semibold uppercase tracking-wide mt-0.5">{label}</p>
    </div>
  );
}

/** Dev-only: manually enter a Telegram user ID to test without the bot */
function DevLogin() {
  const [val, setVal] = useState('');
  return (
    <div className="flex gap-2">
      <input
        type="number"
        placeholder="Telegram user ID"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        className="flex-1 bg-tg-hover border border-white/5 rounded-lg px-2 py-1.5
                   text-xs text-tg-text placeholder-tg-muted focus:outline-none
                   focus:border-tg-blue/60 transition-colors font-mono"
      />
      <button
        onClick={() => {
          if (!val) return;
          localStorage.setItem('tasksync_tg_user_id', val);
          window.location.reload();
        }}
        className="px-3 py-1.5 bg-tg-blue rounded-lg text-white text-xs font-semibold
                   hover:bg-blue-400 transition-colors"
      >
        Go
      </button>
    </div>
  );
}
