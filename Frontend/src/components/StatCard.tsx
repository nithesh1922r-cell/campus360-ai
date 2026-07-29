import type { LucideIcon } from 'lucide-react';

export default function StatCard({
  label, value, icon: Icon, tone = 'cyan', trend,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: 'cyan' | 'emerald' | 'amber' | 'violet' | 'red' | 'blue';
  trend?: string;
}) {
  const toneMap: Record<string, string> = {
    cyan: 'var(--color-accent-cyan)',
    emerald: 'var(--color-status-available)',
    amber: 'var(--color-status-occupied)',
    violet: 'var(--color-status-booked)',
    red: 'var(--color-status-attention)',
    blue: 'var(--color-status-scheduled)',
  };
  const color = toneMap[tone];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5 transition-colors hover:border-(--color-border-default)">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-(--color-text-secondary)">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-(--color-text-primary)">{value}</p>
          {trend && <p className="mt-1 text-[11px] font-mono text-(--color-text-muted)">{trend}</p>}
        </div>
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ background: `${color}1a`, color }}
        >
          <Icon size={18} />
        </div>
      </div>
      <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full opacity-[0.08]" style={{ background: color }} />
    </div>
  );
}
