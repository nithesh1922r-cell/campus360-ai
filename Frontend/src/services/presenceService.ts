import { mockPeople } from '../data/mockData';
import type { Person, UserRole } from '../types';
import { mockDelay } from './apiClient';

// GET /api/presence
export async function getPeople(): Promise<Person[]> {
  return mockDelay(mockPeople);
}

// GET /api/presence/search?q=
export async function searchPeople(query: string): Promise<Person[]> {
  const q = query.trim().toLowerCase();
  if (!q) return mockDelay(mockPeople);
  return mockDelay(
    mockPeople.filter(
      p => p.name.toLowerCase().includes(q) || p.department.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
    )
  );
}

// Resolves what location detail the requesting role is allowed to see,
// respecting the target person's own privacy preference.
export function resolveVisibleLocation(person: Person, requestingRole: UserRole): string {
  if (person.locationVisibility === 'hidden') return 'Location not shared';
  if (person.locationVisibility === 'availability') return person.availability;
  if (!person.sharedLocation) return person.availability;

  if (person.locationVisibility === 'building') {
    return person.sharedLocation.building;
  }
  // 'exact' — admins & HOD-level (faculty) roles see full detail, students see building only
  if (requestingRole === 'student') return person.sharedLocation.building;
  const { building, floor, room } = person.sharedLocation;
  return [building, floor, room].filter(Boolean).join(' - ');
}

// POST /api/presence/:id/request-meeting
export async function requestMeeting(_id: string): Promise<{ success: boolean }> {
  return mockDelay({ success: true }, 600);
}
