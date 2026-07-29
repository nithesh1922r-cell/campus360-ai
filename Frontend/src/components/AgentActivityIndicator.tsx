import { CheckCircle2, CircleDashed, Loader2 } from 'lucide-react';
import type { AgentStep } from '../types';

export default function AgentActivityIndicator({ steps, thinking }: { steps: AgentStep[]; thinking?: boolean }) {
  return (
    <div className="rounded-xl border border-(--color-border-subtle) bg-(--color-bg-elevated)/60 p-3.5">
      <p className="mb-2.5 flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-(--color-text-muted)">
        {thinking ? <Loader2 size={12} className="animate-spin text-(--color-accent-cyan)" /> : <CheckCircle2 size={12} className="text-(--color-status-available)" />}
        {thinking ? 'Campus360 is analyzing your request...' : 'Decision generated'}
      </p>
      <div className="flex flex-wrap gap-2">
        {steps.map(s => (
          <div
            key={s.agent}
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs"
            style={{
              borderColor: s.status === 'checked' ? 'var(--color-status-available)33' : 'var(--color-border-default)',
              color: s.status === 'checked' ? 'var(--color-status-available)' : 'var(--color-text-muted)',
              background: s.status === 'checked' ? 'var(--color-status-available-dim)' : 'transparent',
            }}
          >
            {s.status === 'checked' ? <CheckCircle2 size={12} /> : <CircleDashed size={12} />}
            {s.agent} — {s.status === 'checked' ? 'Checked' : s.status === 'checking' ? 'Checking' : 'Not required'}
          </div>
        ))}
      </div>
    </div>
  );
}
