// ===== Shared enums =====

export type EntityStatus =
  | 'available'
  | 'occupied'
  | 'booked'
  | 'scheduled'
  | 'attention'
  | 'offline'
  | 'restricted'
  | 'active'
  | 'maintenance'
  | 'free';

export type UserRole = 'admin' | 'faculty' | 'student';

export type LocationVisibility = 'exact' | 'building' | 'availability' | 'hidden';

export type Facility = 'AC' | 'Projector' | 'Smart Board' | 'Audio System' | 'Wi-Fi';

export type VenueType = 'Auditorium' | 'Seminar Hall' | 'Conference Hall' | 'Classroom';

// ===== Domain models =====

export interface Venue {
  id: string;
  name: string;
  type: VenueType;
  block: string;
  floor: string;
  capacity: number;
  status: EntityStatus;
  facilities: Facility[];
  currentBooking?: Booking;
  nextBooking?: Booking;
  isClassroomAsVenue?: boolean;
}

export interface Booking {
  id: string;
  venueId: string;
  venueName: string;
  eventName: string;
  organizer: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  participants: number;
  facilities: Facility[];
  purpose: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'APPROVED' | 'REJECTED' | 'PENDING' | 'approved' | 'rejected';
}

export interface Classroom {
  id: string;
  room: string;
  department: string;
  className: string;
  scheduledSubject?: string;
  scheduledFaculty?: string;
  startTime?: string;
  endTime?: string;
  status: EntityStatus;
  floor: string;
  note?: string;
}

export interface Laboratory {
  id: string;
  name: string;
  department: string;
  status: EntityStatus;
  currentClass?: string;
  session?: string;
  faculty?: string;
  occupancy: number;
  capacity: number;
  nextSession?: string;
  equipment: string[];
  reportedIssues: string[];
  block: string;
}

export interface SensorData {
  occupancy: number;
  temperature: number;
  humidity: number;
  airQuality: 'Good' | 'Moderate' | 'Poor';
  noise: 'Low' | 'Moderate' | 'High';
  lighting: 'ON' | 'OFF';
  currentActivity?: string;
  nextActivity?: string;
  liveFeedAvailable: boolean;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  department: string;
  userRole: UserRole;
  availability: 'Available' | 'In a Meeting' | 'In Class' | 'Unavailable' | 'Off Campus';
  locationVisibility: LocationVisibility;
  sharedLocation?: { building: string; floor?: string; room?: string };
  lastUpdated: string;
  avatarColor: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  location: string;
  type: 'class' | 'meeting' | 'activity' | 'lab';
  department?: string;
}

export interface Notification {
  id: string;
  category: 'Schedule' | 'Venue' | 'Classroom' | 'Laboratory' | 'Presence' | 'System';
  message: string;
  time: string;
  read: boolean;
  severity: 'info' | 'warning' | 'success';
}

export interface EventItem {
  id: string;
  event: string;
  venue: string;
  time: string;
  department: string;
  status: EntityStatus;
}

export interface AlertItem {
  id: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  time: string;
}

export interface AgentStep {
  agent: string;
  status: 'checked' | 'not-required' | 'checking';
}

export interface VenueRecommendation {
  venue: Venue;
  suitabilityScore: number;
  reason?: string;
}

export interface AssistantResponse {
  query: string;
  agentSteps: AgentStep[];
  bestMatch?: VenueRecommendation;
  alternatives?: VenueRecommendation[];
  unavailable?: { name: string; reason: string }[];
  summary: string;
}
