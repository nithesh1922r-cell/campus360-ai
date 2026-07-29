import { useEffect, useMemo, useState } from 'react';
import { DoorOpen, School, FlaskConical, CalendarDays, Users, AlertTriangle, Sparkles, ArrowUpRight, CheckCircle2, XCircle } from 'lucide-react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { CardSkeleton } from '../components/StateViews';
import { decideBooking, getAllBookings, getVenues } from '../services/venueService';
import { getClassrooms } from '../services/classroomService';
import { getLabs } from '../services/labService';
import { mockEvents, mockAlerts, currentUser } from '../data/mockData';
import type { Venue, Classroom, Laboratory, Booking } from '../types';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Dashboard() {
  const { role, pushToast } = useApp();
  const [venues, setVenues] = useState<Venue[] | null>(null);
  const [classrooms, setClassrooms] = useState<Classroom[] | null>(null);
  const [labs, setLabs] = useState<Laboratory[] | null>(null);
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);

  useEffect(() => {
    getVenues().then(setVenues);
    getClassrooms().then(setClassrooms);
    getLabs().then(setLabs);
  }, []);

  useEffect(() => {
    if (role !== 'admin') {
      setBookings(null);
      setBookingsError(null);
      return;
    }

    let cancelled = false;
    async function loadBookings() {
      setBookingsLoading(true);
      setBookingsError(null);
      try {
        const data = await getAllBookings();
        if (!cancelled) setBookings(data);
      } catch (error) {
        if (!cancelled) setBookingsError(error instanceof Error ? error.message : 'Unable to load booking requests.');
      } finally {
        if (!cancelled) setBookingsLoading(false);
      }
    }

    loadBookings();
    return () => { cancelled = true; };
  }, [role]);

  const loading = !venues || !classrooms || !labs;
  const venueLookup = useMemo(() => new Map((venues ?? []).map(v => [v.id, v.name])), [venues]);

  async function handleDecision(bookingId: string, status: 'APPROVED' | 'REJECTED') {
    setUpdatingBookingId(bookingId);
    setBookingsError(null);

    try {
      await decideBooking(bookingId, status);
      setBookings(prev => prev ? prev.map(booking => booking.id === bookingId ? { ...booking, status: status === 'APPROVED' ? 'APPROVED' : 'REJECTED' } : booking) : prev);
      pushToast(`Booking ${status.toLowerCase()} successfully.`, 'success');
      const refreshed = await getAllBookings();
      setBookings(refreshed);
    } catch (error) {
      setBookingsError(error instanceof Error ? error.message : 'Unable to update the booking request.');
    } finally {
      setUpdatingBookingId(null);
    }
  }
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">{greeting}, {currentUser.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">Here's what's happening across your campus.</p>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          <StatCard label="Available Venues" value={venues.filter(v => v.status === 'available').length} icon={DoorOpen} tone="emerald" />
          <StatCard label="Occupied Classrooms" value={classrooms.filter(c => c.status === 'scheduled' || c.status === 'attention').length} icon={School} tone="blue" />
          <StatCard label="Active Laboratories" value={labs.filter(l => l.status === 'active' || l.status === 'occupied').length} icon={FlaskConical} tone="cyan" />
          <StatCard label="Events Today" value={mockEvents.length} icon={CalendarDays} tone="violet" />
          <StatCard label="Faculty Available" value={42} icon={Users} tone="emerald" />
          <StatCard label="Alerts" value={mockAlerts.length} icon={AlertTriangle} tone="red" />
        </div>
      )}

      <Link
        to="/assistant"
        className="flex items-center justify-between rounded-2xl border border-(--color-accent-cyan)/25 bg-gradient-to-r from-(--color-accent-cyan-dim) to-(--color-bg-surface) p-5 transition-colors hover:border-(--color-accent-cyan)/50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--color-accent-cyan)/15 text-(--color-accent-cyan)">
            <Sparkles size={18} />
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-(--color-text-primary)">Ask Campus360 AI</p>
            <p className="text-xs text-(--color-text-secondary)">"Find me a venue for 100 students with a projector tomorrow at 2 PM."</p>
          </div>
        </div>
        <ArrowUpRight size={18} className="text-(--color-accent-cyan)" />
      </Link>

      <section>
        <h2 className="mb-3 font-display text-base font-semibold text-(--color-text-primary)">Campus Activity</h2>
        {loading ? <CardSkeleton count={4} /> : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {venues.slice(0, 2).map(v => (
              <ActivityCard key={v.id} title={v.name} status={v.status} lines={[
                `Capacity: ${v.capacity}`,
                v.status === 'available' ? (v.nextBooking ? `Next booking: ${v.nextBooking.startTime}` : 'No upcoming bookings') : v.currentBooking ? `${v.currentBooking.eventName} · Until ${v.currentBooking.endTime}` : '',
              ]} />
            ))}
            {labs.slice(0, 1).map(l => (
              <ActivityCard key={l.id} title={l.name} status={l.status} lines={[l.currentClass ?? '—', l.session ?? '']} />
            ))}
            {classrooms.filter(c => c.status === 'attention').slice(0, 1).map(c => (
              <ActivityCard key={c.id} title={c.room} status={c.status} lines={['Scheduled class detected', 'Faculty presence not confirmed']} />
            ))}
          </div>
        )}
      </section>

      {role === 'admin' && (
        <section className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-(--color-text-primary)">Booking Requests</h2>
              <p className="mt-1 text-sm text-(--color-text-secondary)">Review and approve or reject real venue bookings from the backend.</p>
            </div>
          </div>

          {bookingsLoading ? (
            <div className="mt-4"><CardSkeleton count={3} /></div>
          ) : bookingsError ? (
            <div className="mt-4 rounded-xl border border-(--color-status-attention)/40 bg-(--color-status-attention-dim) px-3 py-3 text-sm text-(--color-text-primary)">{bookingsError}</div>
          ) : !bookings || bookings.length === 0 ? (
            <div className="mt-4 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-elevated) px-3 py-3 text-sm text-(--color-text-secondary)">No booking requests found.</div>
          ) : (
            <div className="mt-4 space-y-3">
              {bookings.map(booking => {
                const normalizedStatus = (booking.status || '').toUpperCase();
                const venueName = booking.venueName || venueLookup.get(booking.venueId) || `Venue ${booking.venueId}`;
                const isPending = normalizedStatus === 'PENDING';

                const approvedConflict = bookings.find(b =>
                  b.id !== booking.id &&
                  b.venueId === booking.venueId &&
                  b.date === booking.date &&
                  (b.status?.toUpperCase() === 'APPROVED' || b.status?.toUpperCase() === 'CONFIRMED') &&
                  booking.startTime < b.endTime && b.startTime < booking.endTime
                );

                return (
                  <div key={booking.id} className={`rounded-xl border p-3.5 ${approvedConflict ? 'border-(--color-status-attention)/50 bg-(--color-status-attention-dim)/20' : 'border-(--color-border-subtle) bg-(--color-bg-elevated)'}`}>
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-(--color-text-primary)">{booking.eventName}</p>
                          {approvedConflict && (
                            <span className="rounded-full bg-(--color-status-attention-dim) px-2 py-0.5 text-[10px] font-semibold text-(--color-status-attention)">
                              ⚠️ Agent 2: Conflict Detected
                            </span>
                          )}
                        </div>
                        <p className="text-(--color-text-secondary)">Booking ID: {booking.id}</p>
                        <p className="text-(--color-text-secondary)">Venue: {venueName}</p>
                        <p className="text-(--color-text-secondary)">Date: {booking.date} · {booking.startTime} – {booking.endTime}</p>
                        <p className="text-(--color-text-secondary)">Requested by: {booking.organizer} · {booking.department}</p>
                        <p className="text-(--color-text-secondary)">Participants: {booking.participants}</p>

                        {approvedConflict && (
                          <div className="mt-2 rounded-lg border border-(--color-status-attention)/30 bg-(--color-bg-surface) p-2 text-xs text-(--color-status-attention)">
                            🤖 <strong>Agent 2 Conflict Analysis:</strong> Conflicts with approved booking "{approvedConflict.eventName}" by {approvedConflict.organizer} ({approvedConflict.startTime} – {approvedConflict.endTime}). Approving will fail due to schedule conflict protection.
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 md:items-end">
                        <span className="rounded-full border border-(--color-border-subtle) px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-(--color-text-secondary)">{normalizedStatus}</span>
                        {isPending && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleDecision(booking.id, 'APPROVED')}
                              disabled={updatingBookingId === booking.id || Boolean(approvedConflict)}
                              title={approvedConflict ? 'Cannot approve due to schedule conflict' : 'Approve booking'}
                              className="flex items-center gap-1.5 rounded-lg bg-(--color-status-available-dim) px-3 py-1.5 text-xs font-semibold text-(--color-status-available) disabled:opacity-40"
                            >
                              <CheckCircle2 size={13} /> Approve
                            </button>
                            <button
                              onClick={() => handleDecision(booking.id, 'REJECTED')}
                              disabled={updatingBookingId === booking.id}
                              className="flex items-center gap-1.5 rounded-lg bg-(--color-status-attention-dim) px-3 py-1.5 text-xs font-semibold text-(--color-status-attention) disabled:opacity-60"
                            >
                              <XCircle size={13} /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

            </div>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2">
          <h2 className="mb-3 font-display text-base font-semibold text-(--color-text-primary)">Today's Events</h2>
          <div className="overflow-hidden rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface)">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-(--color-border-subtle) text-[11px] uppercase tracking-wide text-(--color-text-muted)">
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Venue</th>
                  <th className="px-4 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 font-medium">Department</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {mockEvents.map(e => (
                  <tr key={e.id} className="border-b border-(--color-border-subtle) last:border-0">
                    <td className="px-4 py-3 text-(--color-text-primary)">{e.event}</td>
                    <td className="px-4 py-3 text-(--color-text-secondary)">{e.venue}</td>
                    <td className="px-4 py-3 font-mono text-xs text-(--color-text-secondary)">{e.time}</td>
                    <td className="px-4 py-3 text-(--color-text-secondary)">{e.department}</td>
                    <td className="px-4 py-3"><StatusBadge status={e.status} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-display text-base font-semibold text-(--color-text-primary)">Recent Alerts</h2>
          <div className="space-y-2.5">
            {mockAlerts.map(a => (
              <div key={a.id} className="flex items-start gap-2.5 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-3.5">
                <AlertTriangle size={15} className="mt-0.5 shrink-0 text-(--color-status-occupied)" />
                <div>
                  <p className="text-xs text-(--color-text-primary)">{a.message}</p>
                  <p className="mt-1 text-[10px] text-(--color-text-muted)">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ActivityCard({ title, status, lines }: { title: string; status: any; lines: string[] }) {
  return (
    <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="font-display text-sm font-semibold text-(--color-text-primary)">{title}</p>
      </div>
      <div className="mt-2"><StatusBadge status={status} size="sm" /></div>
      <div className="mt-3 space-y-0.5">
        {lines.filter(Boolean).map((l, i) => <p key={i} className="text-xs text-(--color-text-secondary)">{l}</p>)}
      </div>
    </div>
  );
}
