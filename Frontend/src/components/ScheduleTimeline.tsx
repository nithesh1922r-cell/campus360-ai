import { GraduationCap, Users2, Coffee, Flag, MapPin } from 'lucide-react';
import type { ScheduleItem } from '../types';

const TYPE_ICON = { class: GraduationCap, meeting: Users2, activity: Flag, lab: Users2 };
const TYPE_COLOR: Record<string, string> = {
  class: 'var(--color-status-scheduled)',
  meeting: 'var(--color-status-booked)',
  activity: 'var(--color-accent-cyan)',
  lab: 'var(--color-status-available)',
};

export default function ScheduleTimeline({ items, onViewLocation }: { items: ScheduleItem[]; onViewLocation?: (item: ScheduleItem) => void }) {
  return (
    <div className="relative pl-6">
      <div className="absolute top-1 bottom-1 left-[7px] w-px bg-(--color-border-default)" />
      <div className="space-y-5">
        {items.map(item => {
          const Icon = item.title.toLowerCase().includes('lunch') || item.title.toLowerCase().includes('break') ? Coffee : TYPE_ICON[item.type];
          const color = TYPE_COLOR[item.type];
          return (
            <div key={item.id} className="relative">
              <span
                className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full border-2"
                style={{ borderColor: color, background: 'var(--color-bg-base)' }}
              />
              <div className="flex items-start justify-between rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${color}1a`, color }}>
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="font-mono text-xs text-(--color-text-muted)">{item.time}</p>
                    <p className="font-display text-sm font-semibold text-(--color-text-primary)">{item.title}</p>
                    <p className="flex items-center gap-1 text-xs text-(--color-text-secondary)"><MapPin size={11} /> {item.location}</p>
                  </div>
                </div>
                {onViewLocation && (
                  <button
                    onClick={() => onViewLocation(item)}
                    className="shrink-0 rounded-lg border border-(--color-border-default) px-3 py-1.5 text-[11px] font-medium text-(--color-text-primary) hover:bg-(--color-bg-hover)"
                  >
                    View Location
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
