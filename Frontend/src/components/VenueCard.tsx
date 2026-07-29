import { Users, MapPin, Building2, Snowflake, Projector, Volume2, Wifi, MonitorSmartphone } from 'lucide-react';
import type { Venue } from '../types';
import StatusBadge from './StatusBadge';

const FACILITY_ICON: Record<string, typeof Snowflake> = {
  AC: Snowflake, Projector: Projector, 'Smart Board': MonitorSmartphone, 'Audio System': Volume2, 'Wi-Fi': Wifi,
};

export default function VenueCard({
  venue, onView, onBook,
}: { venue: Venue; onView: (v: Venue) => void; onBook: (v: Venue) => void }) {
  const isAvailable = venue.status === 'available';
  return (
    <div className="group flex flex-col rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5 transition-all hover:border-(--color-border-default) hover:shadow-[0_0_0_1px_rgba(45,212,240,0.15)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-(--color-text-primary)">{venue.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-(--color-text-secondary)">
            <Building2 size={12} /> {venue.block} · {venue.floor}
          </p>
        </div>
        <StatusBadge status={venue.status} size="sm" />
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm text-(--color-text-secondary)">
        <span className="flex items-center gap-1.5"><Users size={14} className="text-(--color-accent-cyan)" /> {venue.capacity} capacity</span>
        <span className="flex items-center gap-1.5"><MapPin size={14} className="text-(--color-accent-cyan)" /> {venue.type}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {venue.facilities.map(f => {
          const Icon = FACILITY_ICON[f];
          return (
            <span key={f} className="flex items-center gap-1 rounded-md border border-(--color-border-subtle) bg-(--color-bg-elevated) px-2 py-1 text-[11px] text-(--color-text-secondary)">
              <Icon size={11} /> {f}
            </span>
          );
        })}
      </div>

      <div className="mt-4 min-h-[38px] rounded-lg bg-(--color-bg-elevated) px-3 py-2 text-xs text-(--color-text-secondary)">
        {venue.status === 'available' && venue.nextBooking && (
          <span>Available now · Next booking {venue.nextBooking.startTime}</span>
        )}
        {venue.status === 'available' && !venue.nextBooking && <span>Available — no upcoming bookings today</span>}
        {venue.currentBooking && venue.status !== 'available' && (
          <span><strong className="text-(--color-text-primary)">{venue.currentBooking.eventName}</strong> · {venue.currentBooking.startTime} – {venue.currentBooking.endTime}</span>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onView(venue)}
          className="flex-1 rounded-lg border border-(--color-border-default) py-2 text-xs font-medium text-(--color-text-primary) transition-colors hover:bg-(--color-bg-hover)"
        >
          {isAvailable ? 'View Details' : 'View Schedule'}
        </button>
        {isAvailable && (
          <button
            onClick={() => onBook(venue)}
            className="flex-1 rounded-lg bg-(--color-accent-cyan) py-2 text-xs font-semibold text-(--color-bg-void) transition-opacity hover:opacity-90"
          >
            Book Venue
          </button>
        )}
      </div>
    </div>
  );
}
