import { MapPin, Clock3, ShieldCheck, CalendarPlus } from 'lucide-react';
import type { Person, UserRole } from '../types';
import { resolveVisibleLocation } from '../services/presenceService';

const AVAILABILITY_COLOR: Record<Person['availability'], string> = {
  Available: 'var(--color-status-available)',
  'In a Meeting': 'var(--color-status-booked)',
  'In Class': 'var(--color-status-scheduled)',
  Unavailable: 'var(--color-status-offline)',
  'Off Campus': 'var(--color-status-occupied)',
};

export default function PersonCard({
  person, requestingRole, onRequestMeeting,
}: { person: Person; requestingRole: UserRole; onRequestMeeting: (p: Person) => void }) {
  const locationText = resolveVisibleLocation(person, requestingRole);
  const color = AVAILABILITY_COLOR[person.availability];

  return (
    <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
      <div className="flex items-center gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold"
          style={{ background: `${person.avatarColor}22`, color: person.avatarColor }}
        >
          {person.name.split(' ').filter(w => w[0] === w[0].toUpperCase()).slice(0, 2).map(w => w[0]).join('')}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-semibold text-(--color-text-primary)">{person.name}</h3>
          <p className="truncate text-xs text-(--color-text-secondary)">{person.role} · {person.department}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs" style={{ color }}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
        {person.availability}
      </div>

      <div className="mt-2 flex items-center gap-1.5 text-xs text-(--color-text-secondary)">
        <MapPin size={12} /> {locationText}
      </div>

      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-(--color-text-muted)">
        <Clock3 size={11} /> Last updated {person.lastUpdated}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-(--color-text-muted)">
        <ShieldCheck size={11} /> Location visibility is controlled by the user.
      </p>

      <div className="mt-4 flex gap-2">
        <button className="flex-1 rounded-lg border border-(--color-border-default) py-2 text-xs font-medium text-(--color-text-primary) hover:bg-(--color-bg-hover)">
          View Location
        </button>
        <button
          onClick={() => onRequestMeeting(person)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-(--color-accent-cyan) py-2 text-xs font-semibold text-(--color-bg-void) hover:opacity-90"
        >
          <CalendarPlus size={13} /> Request Meeting
        </button>
      </div>
    </div>
  );
}
