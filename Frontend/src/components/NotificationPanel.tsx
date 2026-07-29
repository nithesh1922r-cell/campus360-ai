import { Check, Trash2, Info, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { Notification } from '../types';

const SEVERITY_ICON = { info: Info, success: CheckCircle2, warning: AlertTriangle };
const SEVERITY_COLOR: Record<string, string> = {
  info: 'var(--color-accent-cyan)',
  success: 'var(--color-status-available)',
  warning: 'var(--color-status-occupied)',
};

export default function NotificationPanel({
  notifications, onMarkRead, onClear,
}: { notifications: Notification[]; onMarkRead: (id: string) => void; onClear: (id: string) => void }) {
  if (notifications.length === 0) {
    return (
      <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-10 text-center">
        <p className="text-sm text-(--color-text-secondary)">No notifications in this view.</p>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {notifications.map(n => {
        const Icon = SEVERITY_ICON[n.severity];
        const color = SEVERITY_COLOR[n.severity];
        return (
          <div
            key={n.id}
            className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
              n.read ? 'border-(--color-border-subtle) bg-(--color-bg-surface)/50' : 'border-(--color-border-default) bg-(--color-bg-surface)'
            }`}
          >
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: `${color}1a`, color }}>
              <Icon size={14} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-(--color-border-subtle) px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-(--color-text-muted)">
                  {n.category}
                </span>
                {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-(--color-accent-cyan)" />}
              </div>
              <p className={`mt-1 text-sm ${n.read ? 'text-(--color-text-secondary)' : 'text-(--color-text-primary)'}`}>{n.message}</p>
              <p className="mt-1 text-[11px] text-(--color-text-muted)">{n.time}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              {!n.read && (
                <button onClick={() => onMarkRead(n.id)} title="Mark as read" className="rounded-lg p-2 text-(--color-text-muted) hover:bg-(--color-bg-hover) hover:text-(--color-text-primary)">
                  <Check size={14} />
                </button>
              )}
              <button onClick={() => onClear(n.id)} title="Clear" className="rounded-lg p-2 text-(--color-text-muted) hover:bg-(--color-bg-hover) hover:text-(--color-status-attention)">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
