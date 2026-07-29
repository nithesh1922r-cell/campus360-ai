import unittest
from types import SimpleNamespace

from agents.scheduling_agent import SchedulingAgent
from services.venue_service import overlaps


class FakeQuery:
    def __init__(self, items):
        self.items = items

    def filter(self, *args, **kwargs):
        return self

    def all(self):
        return self.items

    def first(self):
        return self.items[0] if self.items else None



class FakeDB:
    def __init__(self, venues, bookings):
        self._venues = venues
        self._bookings = bookings

    def query(self, model):
        if model.__name__ == 'Venue':
            return FakeQuery(self._venues)
        if model.__name__ == 'Booking':
            return FakeQuery(self._bookings)
        raise AssertionError(f'Unexpected model: {model.__name__}')


class SchedulingAgentTests(unittest.TestCase):
    def test_overlap_detection(self):
        self.assertTrue(overlaps('14:00', '16:00', '15:00', '17:00'))
        self.assertTrue(overlaps('14:00', '16:00', '13:00', '15:00'))
        self.assertTrue(overlaps('14:00', '16:00', '14:30', '15:30'))
        self.assertTrue(overlaps('14:00', '16:00', '13:00', '17:00'))
        self.assertFalse(overlaps('14:00', '16:00', '16:00', '18:00'))

    def test_conflict_detected_for_overlapping_approved_booking(self):
        venue = SimpleNamespace(id=8, name='Innovation Hall', block='A', capacity=80, status='AVAILABLE', ac=True, projector=True, smart_board=True, wifi=True, audio_system=False)
        existing_booking = SimpleNamespace(id=1, venue_id=8, date='2026-07-28', start_time='14:00', end_time='16:00', event_name='Workshop', requested_by='Admin', department='Engineering', status='APPROVED')
        agent = SchedulingAgent()
        db = FakeDB([venue], [existing_booking])
        request = SimpleNamespace(
            venue_id=8,
            date='2026-07-28',
            start_time='15:00',
            end_time='17:00',
            participants=80,
            ac=True,
            projector=True,
            smart_board=True,
            wifi=True,
            audio_system=False,
        )

        result = agent.check(db, request)
        self.assertTrue(result['conflict'])
        self.assertEqual(result['conflicting_booking']['id'], 1)
        self.assertGreaterEqual(len(result['alternative_time_slots']), 1)


if __name__ == '__main__':
    unittest.main()
