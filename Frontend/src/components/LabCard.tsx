import { FlaskConical, Users, Clock3 } from 'lucide-react';
import type { Laboratory } from '../types';
import StatusBadge from './StatusBadge';

export default function LabCard({ lab, onOpen }: { lab: Laboratory; onOpen: (lab: Laboratory) => void }) {
  const occupancyPct = Math.round((lab.occupancy / lab.capacity) * 100);
  return (
    <button
      onClick={() => onOpen(lab)}
      className="flex flex-col rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5 text-left transition-all hover:border-(--color-border-default) hover:shadow-[0_0_0_1px_rgba(45,212,240,0.15)]"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)">
            <FlaskConical size={16} />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-(--color-text-primary)">{lab.name}</h3>
            <p className="text-xs text-(--color-text-secondary)">{lab.department}</p>
          </div>
        </div>
        <StatusBadge status={lab.status} size="sm" />
      </div>

      {lab.currentClass && (
        <div className="mt-4 space-y-1 text-sm">
          <p className="text-(--color-text-primary)">{lab.currentClass}</p>
          <p className="text-xs text-(--color-text-secondary)">{lab.session} · {lab.faculty}</p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-xs text-(--color-text-secondary)">
        <span className="flex items-center gap-1.5"><Users size={13} /> {lab.occupancy} / {lab.capacity}</span>
        {lab.nextSession && <span className="flex items-center gap-1.5"><Clock3 size={13} /> Next: {lab.nextSession}</span>}
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-(--color-bg-elevated)">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${occupancyPct}%`, background: occupancyPct > 80 ? 'var(--color-status-occupied)' : 'var(--color-accent-cyan)' }}
        />
      </div>

      {lab.reportedIssues.length > 0 && (
        <p className="mt-3 text-[11px] text-(--color-status-occupied)">{lab.reportedIssues[0]}</p>
      )}
    </button>
  );
}
