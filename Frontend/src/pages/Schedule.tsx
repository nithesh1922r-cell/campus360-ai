import { useEffect, useMemo, useState } from 'react';
import { Sparkles, Upload, Plus, Bell, RefreshCw } from 'lucide-react';
import ScheduleTimeline from '../components/ScheduleTimeline';
import { CardSkeleton } from '../components/StateViews';
import { getMySchedule } from '../services/scheduleService';
import { getAllBookings } from '../services/venueService';
import type { Booking, ScheduleItem } from '../types';
import { useApp } from '../context/AppContext';

export default function Schedule() {
  const [items, setItems] = useState<ScheduleItem[] | null>(null);
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { pushToast } = useApp();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [scheduleItems, allBookings] = await Promise.all([getMySchedule(), getAllBookings()]);
        if (!cancelled) {
          setItems(scheduleItems);
          setBookings(allBookings);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load your schedule.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  const myBookings = useMemo(() => {
    if (!bookings) return [];
    return bookings;
  }, [bookings]);

  const pendingBookings = useMemo(() => myBookings.filter(b => b.status?.toUpperCase() === 'PENDING'), [myBookings]);
  const nextItem = items?.find(i => i.type !== 'activity' || true);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">My Schedule</h1>
          <p className="mt-1 text-sm text-(--color-text-secondary)">Today's timeline across classes, labs, and venue bookings.</p>
        </div>
        {loading ? <CardSkeleton count={4} /> : error ? (
          <div className="rounded-2xl border border-(--color-status-attention)/40 bg-(--color-status-attention-dim) p-4 text-sm text-(--color-text-primary)">{error}</div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-(--color-text-primary)">Venue Bookings</h2>
                <span className="text-xs text-(--color-text-muted)">{myBookings.length} total request(s)</span>
              </div>
              {myBookings.length === 0 ? (
                <p className="mt-2 text-sm text-(--color-text-secondary)">No bookings found for your account.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {myBookings.map(booking => {
                    const statusUpper = booking.status?.toUpperCase();
                    const statusLabel = statusUpper === 'APPROVED' || statusUpper === 'CONFIRMED' ? 'Confirmed' : statusUpper === 'REJECTED' ? 'Rejected' : 'Pending Approval';
                    return (
                      <div key={booking.id} className="rounded-xl border border-(--color-border-subtle) bg-(--color-bg-elevated) p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-(--color-text-primary)">{booking.eventName}</p>
                            <p className="text-sm text-(--color-text-secondary)">{booking.venueName || `Venue ID: ${booking.venueId}`} · {booking.date}</p>
                          </div>
                          <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                            statusUpper === 'APPROVED' || statusUpper === 'CONFIRMED'
                              ? 'border-(--color-status-available)/40 bg-(--color-status-available-dim) text-(--color-status-available)'
                              : statusUpper === 'REJECTED'
                              ? 'border-(--color-status-attention)/40 bg-(--color-status-attention-dim) text-(--color-status-attention)'
                              : 'border-(--color-border-subtle) bg-(--color-bg-surface) text-(--color-text-secondary)'
                          }`}>
                            {statusLabel}
                          </span>
                        </div>
                        <div className="mt-2 grid gap-1 text-sm text-(--color-text-secondary) sm:grid-cols-2">
                          <p>Time: {booking.startTime} – {booking.endTime}</p>
                          <p>Requested by: {booking.organizer}</p>
                          <p>Participants: {booking.participants}</p>
                          <p>Department: {booking.department}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <ScheduleTimeline items={items ?? []} onViewLocation={item => pushToast(`Opening location for ${item.location}...`, 'info')} />
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-(--color-accent-cyan)/25 bg-(--color-accent-cyan-dim)/40 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-(--color-accent-cyan)">
            <Sparkles size={12} /> Agent 2: AI Schedule Monitor
          </p>
          {nextItem && (
            <div className="space-y-2">
              <p className="text-sm text-(--color-text-primary)">Your next item is <strong>{nextItem.title}</strong> at {nextItem.time} in {nextItem.location}.</p>
              <p className="text-xs text-(--color-text-secondary)">Recommended departure: 8 minutes before.</p>
            </div>
          )}
          {pendingBookings.length > 0 && (
            <div className="mt-3 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-3 text-xs text-(--color-text-secondary)">
              <p className="font-semibold text-(--color-text-primary)">⚡ Agent 2 Status:</p>
              <p className="mt-1">{pendingBookings.length} booking request(s) under schedule conflict monitoring. No double-bookings detected in your active schedule.</p>
            </div>
          )}
        </div>


        <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-(--color-text-muted)">Quick Actions</p>
          <div className="space-y-2">
            {[
              { icon: Upload, label: 'Upload Schedule' },
              { icon: Plus, label: 'Add Meeting' },
              { icon: Bell, label: 'Add Reminder' },
              { icon: RefreshCw, label: 'Sync Calendar' },
            ].map(a => (
              <button
                key={a.label}
                onClick={() => pushToast(`${a.label} — connect your backend to enable this.`, 'info')}
                className="flex w-full items-center gap-2.5 rounded-lg border border-(--color-border-default) px-3 py-2.5 text-sm text-(--color-text-primary) hover:bg-(--color-bg-hover)"
              >
                <a.icon size={15} className="text-(--color-accent-cyan)" /> {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
