import type { Booking, ScheduleItem } from '../types';
import { getAllBookings } from './venueService';

function formatBookingToScheduleItem(booking: Booking): ScheduleItem {
  return {
    id: booking.id,
    time: `${booking.startTime} - ${booking.endTime}`,
    title: booking.eventName,
    location: booking.venueName,
    type: 'meeting',
    department: booking.department,
  };
}

// GET /api/schedule/me
export async function getMySchedule(): Promise<ScheduleItem[]> {
  const bookings = await getAllBookings();
  return bookings.map(formatBookingToScheduleItem);
}

// POST /api/schedule
export async function addScheduleItem(item: Omit<ScheduleItem, 'id'>): Promise<ScheduleItem> {
  return { ...item, id: `schedule_${Date.now()}` };
}
