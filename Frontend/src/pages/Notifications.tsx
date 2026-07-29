import { useEffect, useMemo, useState } from 'react';
import NotificationPanel from '../components/NotificationPanel';
import { useApp } from '../context/AppContext';
import { getAllBookings } from '../services/venueService';
import type { Booking, Notification } from '../types';

const CATEGORIES = ['All', 'Schedule', 'Venue', 'Classroom', 'Laboratory', 'Presence', 'System'] as const;

export default function Notifications() {
  const { notifications, setNotifications } = useApp();
  const [category, setCategory] = useState<typeof CATEGORIES[number]>('All');
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadBookings() {
      try {
        const data = await getAllBookings();
        if (!cancelled) setBookings(data);
      } catch {
        if (!cancelled) setBookings([]);
      }
    }

    loadBookings();
    return () => { cancelled = true; };
  }, []);

  const bookingNotifications = useMemo(() => {
    if (!bookings) return [] as Notification[];
    return bookings
      .filter(booking => booking.organizer.toLowerCase() === 'current user')
      .map(booking => ({
        id: `booking_${booking.id}`,
        category: 'Venue' as const,
        message: `${booking.eventName} status updated to ${booking.status?.toUpperCase() || 'PENDING'}.`,
        time: booking.date,
        read: false,
        severity: booking.status?.toUpperCase() === 'REJECTED' ? 'warning' as const : 'success' as const,
      }));
  }, [bookings]);

  const combinedNotifications = useMemo(() => [...bookingNotifications, ...notifications], [bookingNotifications, notifications]);

  const filtered = useMemo(
    () => (category === 'All' ? combinedNotifications : combinedNotifications.filter(n => n.category === category)),
    [combinedNotifications, category]
  );

  function markRead(id: string) {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  }
  function clear(id: string) {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }
  function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">Notifications</h1>
          <p className="mt-1 text-sm text-(--color-text-secondary)">Everything Campus360 wants you to know, in one place.</p>
        </div>
        <button onClick={markAllRead} className="rounded-lg border border-(--color-border-default) px-3.5 py-2 text-xs font-medium text-(--color-text-primary) hover:bg-(--color-bg-hover)">
          Mark all as read
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-lg px-3 py-1.5 text-xs transition-colors ${
              category === c ? 'bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)' : 'text-(--color-text-secondary) hover:bg-(--color-bg-hover)'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <NotificationPanel notifications={filtered} onMarkRead={markRead} onClear={clear} />
    </div>
  );
}
