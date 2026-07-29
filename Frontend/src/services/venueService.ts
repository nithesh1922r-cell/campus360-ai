import type { Venue, Booking, Facility } from '../types';
import { apiRequest } from './apiClient';

export interface VenueSearchParams {
  date?: string;
  startTime?: string;
  endTime?: string;
  capacity?: number;
  venueType?: string;
  block?: string;
  facilities?: Facility[];
}

export interface VenueAgentRecommendation {
  id: number;
  name: string;
  capacity: number;
  block: string;
  score: number;
  reasons: string[];
}

export interface VenueAgentResponse {
  recommended: VenueAgentRecommendation | null;
  alternatives: VenueAgentRecommendation[];
  unavailable: Array<{ venue: string; reason: string }>;
}

export interface VenueAgentRequest {
  date: string;
  start_time: string;
  end_time: string;
  participants: number;
  ac: boolean;
  projector: boolean;
  smart_board: boolean;
  wifi: boolean;
  audio_system: boolean;
}

export interface ScheduleCheckResponse {
  conflict: boolean;
  message: string;
  recommendation?: string;
  venue?: {
    id: number;
    name: string;
    capacity: number;
    block: string;
  };
  conflicting_booking?: {
    id: number;
    event_name: string;
    requested_by: string;
    department?: string;
    date: string;
    start_time: string;
    end_time: string;
    venue_id: number;
  } | null;
  alternative_venues: Array<{
    id: number;
    name: string;
    capacity: number;
    block: string;
    score: number;
    reasons: string[];
  }>;
  alternative_time_slots: Array<{ start_time: string; end_time: string }>;
}

export interface ScheduleCheckRequest {
  venue_id: number;
  date: string;
  start_time: string;
  end_time: string;
  participants: number;
  ac: boolean;
  projector: boolean;
  smart_board: boolean;
  wifi: boolean;
  audio_system: boolean;
}

function mapVenue(raw: any): Venue {
  const facilities: Facility[] = [];
  if (raw.ac) facilities.push('AC');
  if (raw.projector) facilities.push('Projector');
  if (raw.smart_board) facilities.push('Smart Board');
  if (raw.audio_system) facilities.push('Audio System');
  if (raw.wifi) facilities.push('Wi-Fi');

  return {
    id: String(raw.id),
    name: raw.name,
    type: (raw.venue_type || 'Classroom') as Venue['type'],
    block: raw.block,
    floor: raw.floor ?? '',
    capacity: raw.capacity,
    status: (raw.status?.toLowerCase() === 'available' ? 'available' : 'occupied') as Venue['status'],
    facilities,
  };
}

function mapBooking(raw: any): Booking {
  return {
    id: String(raw.id),
    venueId: String(raw.venue_id),
    venueName: raw.venue_name ?? '',
    eventName: raw.event_name,
    organizer: raw.requested_by,
    department: raw.department,
    date: raw.date,
    startTime: raw.start_time,
    endTime: raw.end_time,
    participants: raw.participants,
    facilities: [],
    purpose: raw.purpose,
    status: raw.status ?? 'PENDING',
  };
}


// GET /api/venues
export async function getVenues(): Promise<Venue[]> {
  const data = await apiRequest<any[]>('/venues');
  return data.map(mapVenue);
}

// GET /api/venues/:id
export async function getVenueById(id: string): Promise<Venue | undefined> {
  const venue = await apiRequest<any>(`/venues/${id}`);
  return venue ? mapVenue(venue) : undefined;
}

// POST /api/venues/search
export async function searchVenues(params: VenueSearchParams): Promise<Venue[]> {
  const results = await getVenues();
  return results.filter((venue) => {
    if (params.capacity && venue.capacity < params.capacity) return false;
    if (params.venueType && venue.type !== params.venueType) return false;
    if (params.block && venue.block !== params.block) return false;
    if (params.facilities?.length && !params.facilities.every((facility) => venue.facilities.includes(facility))) {
      return false;
    }
    return true;
  });
}

export async function searchVenueAgent(params: VenueAgentRequest): Promise<VenueAgentResponse> {
  return apiRequest<VenueAgentResponse>('/agents/venue/search', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function checkBookingConflict(params: ScheduleCheckRequest): Promise<ScheduleCheckResponse> {
  return apiRequest<ScheduleCheckResponse>('/agents/schedule/check', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function resolveBookingConflict(params: ScheduleCheckRequest): Promise<ScheduleCheckResponse> {
  return apiRequest<ScheduleCheckResponse>('/agents/schedule/resolve', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}


// GET /api/bookings
export async function getAllBookings(): Promise<Booking[]> {
  const data = await apiRequest<any[]>('/bookings');
  return data.map(mapBooking);
}

// POST /api/bookings
export async function createBooking(booking: Omit<Booking, 'id' | 'status'>): Promise<Booking> {
  const payload = {
    venue_id: Number(booking.venueId),
    requested_by: booking.organizer,
    event_name: booking.eventName,
    department: booking.department,
    date: booking.date,
    start_time: booking.startTime,
    end_time: booking.endTime,
    participants: booking.participants,
    purpose: booking.purpose,
  };

  const createdBooking = await apiRequest<any>('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return mapBooking(createdBooking);
}

export async function decideBooking(id: string, status: 'APPROVED' | 'REJECTED'): Promise<{ success: boolean }> {
  await apiRequest<any>(`/bookings/${id}/decision`, {
    method: 'PATCH',
    body: JSON.stringify({ status, rejection_reason: status === 'REJECTED' ? 'Rejected by admin' : '' }),
  });

  return { success: true };
}

// POST /api/bookings/:id/cancel
export async function cancelBooking(id: string): Promise<{ success: boolean }> {
  await apiRequest<any>(`/bookings/${id}/decision`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'REJECTED', rejection_reason: 'Cancelled from UI' }),
  });

  return { success: true };
}
