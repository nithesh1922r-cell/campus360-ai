import type { AssistantResponse, Venue, VenueRecommendation } from '../types';
import { apiRequest, mockDelay } from './apiClient';

function extractCapacity(query: string): number | null {
  const match = query.match(/(\d+)\s*(students|people|participants)?/i);
  return match ? parseInt(match[1], 10) : null;
}

function scoreVenue(v: Venue, capacity: number | null, needsProjector: boolean, needsAC: boolean): number {
  let score = 60;
  if (capacity) {
    const slack = v.capacity - capacity;
    if (slack < 0) return 0;
    score += Math.max(0, 25 - slack / 10);
  }
  if (needsProjector && v.facilities.includes('Projector')) score += 10;
  if (needsAC && v.facilities.includes('AC')) score += 10;
  if (v.status !== 'available') score -= 40;
  return Math.max(0, Math.min(99, Math.round(score)));
}

function mapVenue(raw: any): Venue {
  const facilities: Venue['facilities'] = [];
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

// POST /api/assistant/query  -> routed through the Master Agent to specialist agents
export async function askAssistant(query: string): Promise<AssistantResponse> {
  const lower = query.toLowerCase();
  const capacity = extractCapacity(query);
  const needsProjector = lower.includes('projector');
  const needsAC = lower.includes('ac') || lower.includes('air condition');

  const isVenueQuery =
    lower.includes('venue') || lower.includes('hall') || lower.includes('room for') || capacity !== null;

  if (isVenueQuery) {
    try {
      const data = await apiRequest<any[]>('/venues');
      const venues = data.map(mapVenue);
      const scored: VenueRecommendation[] = venues
        .map((v) => ({ venue: v, suitabilityScore: scoreVenue(v, capacity, needsProjector, needsAC) }))
        .sort((a, b) => b.suitabilityScore - a.suitabilityScore);

      const available = scored.filter((s) => s.venue.status === 'available' && s.suitabilityScore > 0);

      return {
        query,
        agentSteps: [
          { agent: 'Venue Agent', status: 'checked' },
          { agent: 'Schedule Agent', status: 'checked' },
          { agent: 'Presence Agent', status: 'not-required' },
        ],
        bestMatch: available[0],
        alternatives: available.slice(1, 3),
        unavailable: scored
          .filter((s) => s.venue.status !== 'available' && (capacity ? s.venue.capacity >= capacity : true))
          .slice(0, 2)
          .map((s) => ({ name: s.venue.name, reason: 'Currently unavailable.' })),
        summary: available[0]
          ? `${available[0].venue.name} is the best match with a ${available[0].suitabilityScore}% suitability score.`
          : 'No fully available venue matches every requirement right now.',
      };
    } catch {
      // Fall back to the existing mock experience if the backend is not reachable.
    }

    return mockDelay({
      query,
      agentSteps: [
        { agent: 'Venue Agent', status: 'checked' },
        { agent: 'Schedule Agent', status: 'checked' },
        { agent: 'Presence Agent', status: 'not-required' },
      ],
      summary: 'The backend is not reachable right now, so the assistant is using the built-in fallback data.',
    }, 1100);
  }

  if (lower.includes('lab')) {
    return mockDelay({
      query,
      agentSteps: [
        { agent: 'Laboratory Agent', status: 'checked' },
        { agent: 'Schedule Agent', status: 'not-required' },
        { agent: 'Presence Agent', status: 'not-required' },
      ],
      summary: 'CAD Lab and IoT Lab are currently active. CNC Lab is occupied. Thermal Engineering Lab and Computer Lab are free or under maintenance — check the Laboratories page for full detail.',
    }, 900);
  }

  if (lower.includes('faculty') || lower.includes('where is') || lower.includes('hod')) {
    return mockDelay({
      query,
      agentSteps: [
        { agent: 'Presence Agent', status: 'checked' },
        { agent: 'Schedule Agent', status: 'checked' },
        { agent: 'Venue Agent', status: 'not-required' },
      ],
      summary: 'Open the Campus Presence page to see live availability — location detail shown depends on that person\'s privacy settings and your role.',
    }, 900);
  }

  if (lower.includes('schedule') || lower.includes('next class') || lower.includes('my day')) {
    return mockDelay({
      query,
      agentSteps: [
        { agent: 'Schedule Agent', status: 'checked' },
        { agent: 'Venue Agent', status: 'not-required' },
        { agent: 'Presence Agent', status: 'not-required' },
      ],
      summary: 'Your next scheduled item is Strength of Materials at 9:00 AM in ME302. Full timeline is on the My Schedule page.',
    }, 800);
  }

  if (lower.includes('event')) {
    return mockDelay({
      query,
      agentSteps: [
        { agent: 'Venue Agent', status: 'checked' },
        { agent: 'Schedule Agent', status: 'checked' },
        { agent: 'Presence Agent', status: 'not-required' },
      ],
      summary: '5 events are scheduled across campus today, including the Placement Drive and an IEEE Guest Lecture. See the Dashboard for the full list.',
    }, 800);
  }

  return mockDelay({
    query,
    agentSteps: [{ agent: 'Master Agent', status: 'checked' }],
    summary: "I can help with venues, classrooms, labs, faculty presence, and your schedule. Try something like \"Find me a venue for 100 students with a projector.\"",
  }, 700);
}
