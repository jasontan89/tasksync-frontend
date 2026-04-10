/**
 * components/TaskList.jsx
 * Renders a list of tasks, grouped by status or flat.
 */

import TaskCard from './TaskCard';

export default function TaskList({ tasks, onUpdated, onDeleted, loading }) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-xl bg-tg-card border border-white/5 animate-pulse"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <div className="text-5xl mb-4">📭</div>
        <p className="text-tg-muted text-sm">No tasks here yet.</p>
        <p className="text-tg-muted/60 text-xs mt-1">Add one above or use the Telegram bot.</p>
      </div>
    );
  }

  const open = tasks.filter((t) => t.status === 'open');
  const done = tasks.filter((t) => t.status === 'done');

  return (
    <div className="space-y-5">
      {/* Open tasks */}
      {open.length > 0 && (
        <section>
          <h3 className="text-[11px] font-semibold text-tg-muted uppercase tracking-widest mb-2 px-1">
            Open · {open.length}
          </h3>
          <div className="space-y-2">
            {open.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onUpdated={onUpdated}
                onDeleted={onDeleted}
              />
            ))}
          </div>
        </section>
      )}

      {/* Done tasks */}
      {done.length > 0 && (
        <section>
          <h3 className="text-[11px] font-semibold text-tg-muted uppercase tracking-widest mb-2 px-1">
            Done · {done.length}
          </h3>
          <div className="space-y-2">
            {done.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onUpdated={onUpdated}
                onDeleted={onDeleted}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
