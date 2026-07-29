import type {
  Venue, Classroom, Laboratory, Person, ScheduleItem, Notification,
  EventItem, AlertItem, SensorData, Booking,
} from '../types';

export const departments = [
  'Mechanical Engineering',
  'Computer Science',
  'Electronics and Communication',
  'Electrical Engineering',
  'Civil Engineering',
];

export const mockVenues: Venue[] = [
  {
    id: 'v1', name: 'Main Auditorium', type: 'Auditorium', block: 'Admin Block', floor: 'Ground',
    capacity: 500, status: 'booked', facilities: ['AC', 'Projector', 'Audio System', 'Wi-Fi'],
    currentBooking: { id: 'b1', venueId: 'v1', venueName: 'Main Auditorium', eventName: 'Placement Drive', organizer: 'Placement Cell', department: 'Placement Cell', date: '2026-07-27', startTime: '13:00', endTime: '17:00', participants: 320, facilities: ['AC', 'Projector', 'Audio System'], purpose: 'Campus recruitment', status: 'confirmed' },
  },
  {
    id: 'v2', name: 'Seminar Hall A', type: 'Seminar Hall', block: 'Admin Block', floor: 'Floor 1',
    capacity: 150, status: 'available', facilities: ['AC', 'Projector', 'Audio System', 'Wi-Fi'],
    nextBooking: { id: 'b2', venueId: 'v2', venueName: 'Seminar Hall A', eventName: 'IEEE Guest Lecture', organizer: 'Dr. Meena Krishnan', department: 'Electronics and Communication', date: '2026-07-27', startTime: '15:00', endTime: '16:30', participants: 110, facilities: ['AC', 'Projector'], purpose: 'Guest lecture', status: 'confirmed' },
  },
  {
    id: 'v3', name: 'Seminar Hall B', type: 'Seminar Hall', block: 'Admin Block', floor: 'Floor 1',
    capacity: 120, status: 'available', facilities: ['AC', 'Smart Board', 'Wi-Fi'],
  },
  {
    id: 'v4', name: 'Conference Hall', type: 'Conference Hall', block: 'Admin Block', floor: 'Floor 2',
    capacity: 60, status: 'available', facilities: ['AC', 'Projector', 'Smart Board', 'Wi-Fi'],
  },
  {
    id: 'v5', name: 'Placement Hall', type: 'Seminar Hall', block: 'Placement Block', floor: 'Ground',
    capacity: 200, status: 'occupied', facilities: ['AC', 'Projector', 'Audio System', 'Wi-Fi'],
    currentBooking: { id: 'b3', venueId: 'v5', venueName: 'Placement Hall', eventName: 'Aptitude Training', organizer: 'Training & Placement', department: 'Placement Cell', date: '2026-07-27', startTime: '09:00', endTime: '13:00', participants: 180, facilities: ['AC', 'Projector'], purpose: 'Pre-placement training', status: 'confirmed' },
  },
  {
    id: 'v6', name: 'Classroom AB301', type: 'Classroom', block: 'Block A', floor: 'Floor 3',
    capacity: 70, status: 'available', facilities: ['Projector', 'Wi-Fi'], isClassroomAsVenue: true,
  },
  {
    id: 'v7', name: 'Classroom AB204', type: 'Classroom', block: 'Block A', floor: 'Floor 2',
    capacity: 65, status: 'booked', facilities: ['Projector', 'Smart Board'], isClassroomAsVenue: true,
    currentBooking: { id: 'b4', venueId: 'v7', venueName: 'Classroom AB204', eventName: 'NSS Orientation', organizer: 'NSS Unit', department: 'Civil Engineering', date: '2026-07-27', startTime: '11:00', endTime: '12:00', participants: 55, facilities: ['Projector'], purpose: 'Orientation session', status: 'confirmed' },
  },
];

export const mockClassrooms: Classroom[] = [
  { id: 'c1', room: 'ME301', department: 'Mechanical Engineering', className: 'III Year - A', scheduledSubject: 'Thermal Engineering', scheduledFaculty: 'Dr. Anand Kumar', startTime: '10:00', endTime: '11:00', status: 'scheduled', floor: 'Floor 3' },
  { id: 'c2', room: 'ME302', department: 'Mechanical Engineering', className: 'III Year - A', scheduledSubject: 'Strength of Materials', scheduledFaculty: 'Dr. Ravi Shankar', startTime: '10:00', endTime: '11:00', status: 'attention', floor: 'Floor 3', note: 'Scheduled session active, faculty presence not confirmed.' },
  { id: 'c3', room: 'ME303', department: 'Mechanical Engineering', className: 'II Year - B', status: 'free', floor: 'Floor 3' },
  { id: 'c4', room: 'CS201', department: 'Computer Science', className: 'II Year - A', scheduledSubject: 'Data Structures', scheduledFaculty: 'Prof. Lakshmi Iyer', startTime: '10:00', endTime: '11:00', status: 'scheduled', floor: 'Floor 2' },
  { id: 'c5', room: 'ECE204', department: 'Electronics and Communication', className: 'III Year - A', scheduledSubject: 'Digital Signal Processing', scheduledFaculty: 'Dr. Meena Krishnan', startTime: '11:00', endTime: '12:00', status: 'scheduled', floor: 'Floor 2', note: 'Next class soon' },
  { id: 'c6', room: 'EEE101', department: 'Electrical Engineering', className: 'I Year - A', status: 'maintenance', floor: 'Floor 1', note: 'Projector under repair' },
  { id: 'c7', room: 'CIV205', department: 'Civil Engineering', className: 'IV Year - A', scheduledSubject: 'Structural Analysis', scheduledFaculty: 'Dr. Suresh Babu', startTime: '09:00', endTime: '10:00', status: 'scheduled', floor: 'Floor 2' },
];

export const mockLabs: Laboratory[] = [
  {
    id: 'l1', name: 'CAD Lab', department: 'Mechanical Engineering', status: 'active',
    currentClass: 'III Year Mechanical A', session: 'NX CAD Session', faculty: 'Dr. Karthik Raman',
    occupancy: 42, capacity: 60, nextSession: '14:00',
    equipment: ['NX CAD Workstations', 'Plotters', 'Design Review Screens'],
    reportedIssues: [], block: 'Mechanical Block',
  },
  {
    id: 'l2', name: 'CNC Lab', department: 'Mechanical Engineering', status: 'occupied',
    currentClass: 'IV Year Mechanical B', session: 'CNC Turning Practical', faculty: 'Dr. Ravi Shankar',
    occupancy: 28, capacity: 30, nextSession: '15:30',
    equipment: ['CNC Lathes', 'CNC Milling Machines', 'Safety Enclosures'],
    reportedIssues: ['Machine 4 coolant pump flagged for service'], block: 'Mechanical Block',
  },
  {
    id: 'l3', name: 'Thermal Engineering Lab', department: 'Mechanical Engineering', status: 'available',
    occupancy: 0, capacity: 40,
    equipment: ['IC Engine Test Rig', 'Heat Exchanger Setup', 'Refrigeration Trainer'],
    reportedIssues: [], block: 'Mechanical Block',
  },
  {
    id: 'l4', name: 'IoT Lab', department: 'Electronics and Communication', status: 'active',
    currentClass: 'III Year ECE A', session: 'Sensor Networks Practical', faculty: 'Prof. Divya Menon',
    occupancy: 33, capacity: 40, nextSession: '16:00',
    equipment: ['ESP32 Kits', 'Sensor Modules', 'Edge Gateways'],
    reportedIssues: [], block: 'ECE Block',
  },
  {
    id: 'l5', name: 'Computer Lab', department: 'Computer Science', status: 'restricted',
    occupancy: 0, capacity: 60,
    equipment: ['Workstations', 'GPU Server Rack'],
    reportedIssues: ['Scheduled network maintenance until 3 PM'], block: 'CS Block',
  },
];

export const mockSensorData: Record<string, SensorData> = {
  'Placement Cell': { occupancy: 18, temperature: 24, humidity: 52, airQuality: 'Good', noise: 'Low', lighting: 'ON', currentActivity: 'Placement Training', nextActivity: 'Interview Session - 3 PM', liveFeedAvailable: false },
  'CAD Lab': { occupancy: 42, temperature: 23, humidity: 48, airQuality: 'Good', noise: 'Moderate', lighting: 'ON', currentActivity: 'NX CAD Session', nextActivity: 'Free from 2:00 PM', liveFeedAvailable: false },
  'Seminar Hall A': { occupancy: 0, temperature: 22, humidity: 45, airQuality: 'Good', noise: 'Low', lighting: 'OFF', currentActivity: 'Unoccupied', nextActivity: 'IEEE Guest Lecture - 3 PM', liveFeedAvailable: false },
};

export const mockPeople: Person[] = [
  { id: 'p1', name: 'Dr. Ravi Shankar', role: 'Associate Professor', department: 'Mechanical Engineering', userRole: 'faculty', availability: 'In Class', locationVisibility: 'building', sharedLocation: { building: 'Mechanical Block' }, lastUpdated: '2 minutes ago', avatarColor: '#4f8ff7' },
  { id: 'p2', name: 'Dr. Meena Krishnan', role: 'Professor & HOD', department: 'Electronics and Communication', userRole: 'faculty', availability: 'Available', locationVisibility: 'exact', sharedLocation: { building: 'ECE Block', floor: 'Floor 2', room: 'Staff Room 3' }, lastUpdated: '5 minutes ago', avatarColor: '#a78bfa' },
  { id: 'p3', name: 'Dr. Karthik Raman', role: 'Assistant Professor', department: 'Mechanical Engineering', userRole: 'faculty', availability: 'In Class', locationVisibility: 'building', sharedLocation: { building: 'Mechanical Block' }, lastUpdated: '1 minute ago', avatarColor: '#34d399' },
  { id: 'p4', name: 'Prof. Lakshmi Iyer', role: 'Assistant Professor', department: 'Computer Science', userRole: 'faculty', availability: 'Available', locationVisibility: 'exact', sharedLocation: { building: 'CS Block', floor: 'Floor 2', room: 'CS201' }, lastUpdated: '3 minutes ago', avatarColor: '#fb923c' },
  { id: 'p5', name: 'Dr. Suresh Babu', role: 'Professor & HOD', department: 'Civil Engineering', userRole: 'faculty', availability: 'Unavailable', locationVisibility: 'availability', lastUpdated: '20 minutes ago', avatarColor: '#f87171' },
  { id: 'p6', name: 'Prof. Divya Menon', role: 'Assistant Professor', department: 'Electronics and Communication', userRole: 'faculty', availability: 'In Class', locationVisibility: 'hidden', lastUpdated: '10 minutes ago', avatarColor: '#60a5fa' },
  { id: 'p7', name: 'Dr. Anand Kumar', role: 'Associate Professor', department: 'Mechanical Engineering', userRole: 'faculty', availability: 'Off Campus', locationVisibility: 'availability', lastUpdated: '1 hour ago', avatarColor: '#2dd4f0' },
];

export const mockSchedule: ScheduleItem[] = [
  { id: 's1', time: '09:00', title: 'Strength of Materials', location: 'ME302', type: 'class', department: 'Mechanical Engineering' },
  { id: 's2', time: '11:00', title: 'Project Review', location: 'CAD Lab', type: 'lab' },
  { id: 's3', time: '13:00', title: 'Lunch Break', location: 'Cafeteria', type: 'activity' },
  { id: 's4', time: '14:00', title: 'Placement Meeting', location: 'Placement Cell', type: 'meeting' },
  { id: 's5', time: '16:00', title: 'NCC Activity', location: 'Ground', type: 'activity' },
];

export const mockEvents: EventItem[] = [
  { id: 'e1', event: 'Placement Drive', venue: 'Main Auditorium', time: '1:00 PM - 5:00 PM', department: 'Placement Cell', status: 'occupied' },
  { id: 'e2', event: 'IEEE Guest Lecture', venue: 'Seminar Hall A', time: '3:00 PM - 4:30 PM', department: 'Electronics and Communication', status: 'scheduled' },
  { id: 'e3', event: 'NSS Orientation', venue: 'Classroom AB204', time: '11:00 AM - 12:00 PM', department: 'Civil Engineering', status: 'booked' },
  { id: 'e4', event: 'Aptitude Training', venue: 'Placement Hall', time: '9:00 AM - 1:00 PM', department: 'Placement Cell', status: 'occupied' },
  { id: 'e5', event: 'Robotics Club Meet', venue: 'Conference Hall', time: '5:00 PM - 6:00 PM', department: 'Electrical Engineering', status: 'available' },
];

export const mockAlerts: AlertItem[] = [
  { id: 'a1', message: 'ME302 scheduled session requires attention.', severity: 'warning', time: '4 min ago' },
  { id: 'a2', message: 'CAD Lab will become available at 2:30 PM.', severity: 'info', time: '12 min ago' },
  { id: 'a3', message: 'Seminar Hall A is available until 3 PM.', severity: 'info', time: '18 min ago' },
];

export const mockNotifications: Notification[] = [
  { id: 'n1', category: 'Schedule', message: 'Your meeting begins in 15 minutes.', time: '2 min ago', read: false, severity: 'info' },
  { id: 'n2', category: 'Venue', message: 'Seminar Hall A booking approved.', time: '10 min ago', read: false, severity: 'success' },
  { id: 'n3', category: 'Classroom', message: 'Scheduled session in ME302 requires attention.', time: '4 min ago', read: false, severity: 'warning' },
  { id: 'n4', category: 'Laboratory', message: 'CAD Lab is now available.', time: '25 min ago', read: true, severity: 'success' },
  { id: 'n5', category: 'Presence', message: 'Dr. Meena Krishnan updated her availability.', time: '30 min ago', read: true, severity: 'info' },
  { id: 'n6', category: 'System', message: 'Weekly analytics report is ready.', time: '1 hr ago', read: true, severity: 'info' },
];

export const analyticsData = {
  venueUtilization: [
    { name: 'Main Auditorium', utilization: 78 },
    { name: 'Seminar Hall A', utilization: 62 },
    { name: 'Seminar Hall B', utilization: 41 },
    { name: 'Conference Hall', utilization: 55 },
    { name: 'Placement Hall', utilization: 83 },
  ],
  dailyBookings: [
    { day: 'Mon', bookings: 14 },
    { day: 'Tue', bookings: 18 },
    { day: 'Wed', bookings: 11 },
    { day: 'Thu', bookings: 22 },
    { day: 'Fri', bookings: 17 },
    { day: 'Sat', bookings: 6 },
  ],
  peakHours: [
    { hour: '8AM', activity: 20 }, { hour: '9AM', activity: 55 }, { hour: '10AM', activity: 82 },
    { hour: '11AM', activity: 90 }, { hour: '12PM', activity: 60 }, { hour: '1PM', activity: 40 },
    { hour: '2PM', activity: 78 }, { hour: '3PM', activity: 85 }, { hour: '4PM', activity: 65 }, { hour: '5PM', activity: 30 },
  ],
  spaceAllocation: [
    { name: 'Classrooms', value: 45 },
    { name: 'Laboratories', value: 25 },
    { name: 'Venues', value: 20 },
    { name: 'Unallocated', value: 10 },
  ],
  alertsByCategory: [
    { name: 'Classroom', value: 8 },
    { name: 'Venue', value: 3 },
    { name: 'Laboratory', value: 5 },
    { name: 'Presence', value: 2 },
  ],
};

export const currentUser = {
  name: 'Dhipaa Saindhavi',
  role: 'Campus Manager',
  department: 'Administration',
};

export function getBookings(): Booking[] {
  return mockVenues
    .flatMap(v => [v.currentBooking, v.nextBooking])
    .filter((b): b is Booking => !!b);
}
