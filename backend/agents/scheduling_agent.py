from database.models import Venue, Booking
from services.venue_service import overlaps, venue_matches_facilities


class SchedulingAgent:
    def _parse_minutes(self, time_str):
        if not time_str:
            return 0
        parts = time_str.split(":")
        return int(parts[0]) * 60 + int(parts[1]) if len(parts) >= 2 else 0

    def _format_minutes(self, total_minutes):
        hours = (total_minutes // 60) % 24
        mins = total_minutes % 60
        return f"{hours:02d}:{mins:02d}"

    def _normalize_time(self, value):
        if not value:
            return None
        return value[:5]

    def _build_time_slots(self, requested_start, requested_end, conflicts):
        if not requested_start or not requested_end:
            return []

        start_mins = self._parse_minutes(requested_start)
        end_mins = self._parse_minutes(requested_end)
        duration = max(30, end_mins - start_mins)

        base_slots = []
        # Check forward and backward shifts (+1h, +2h, +3h, -1h, -2h)
        offsets = [60, 120, 180, -60, -120]
        for offset_mins in offsets:
            candidate_start_mins = start_mins + offset_mins
            candidate_end_mins = candidate_start_mins + duration

            if candidate_start_mins < 8 * 60 or candidate_end_mins > 22 * 60:
                continue

            slot_start = self._format_minutes(candidate_start_mins)
            slot_end = self._format_minutes(candidate_end_mins)

            if not any(overlaps(slot_start, slot_end, b.start_time, b.end_time) for b in conflicts):
                if not any(s["start_time"] == slot_start for s in base_slots):
                    base_slots.append({"start_time": slot_start, "end_time": slot_end})

        return base_slots[:3]

    def _candidate_venue(self, db, venue, request, conflicts):
        if venue.status != "AVAILABLE":
            return None
        if venue.capacity < request.participants:
            return None
        if not venue_matches_facilities(venue, request):
            return None
        if any(overlaps(request.start_time, request.end_time, b.start_time, b.end_time) for b in conflicts):
            return None

        score = 100
        score -= min(20, max(0, venue.capacity - request.participants) // 20)
        return {
            "id": venue.id,
            "name": venue.name,
            "capacity": venue.capacity,
            "block": venue.block,
            "score": score,
            "reasons": [
                "Available at requested time",
                "Capacity requirement satisfied",
                "Required facilities available",
            ],
        }

    def check(self, db, request):
        requested_venue = db.query(Venue).filter(Venue.id == request.venue_id).first()
        if not requested_venue:
            return {
                "conflict": True,
                "message": "Venue not found",
                "conflicting_booking": None,
                "alternative_venues": [],
                "alternative_time_slots": [],
                "recommendation": "Select a valid venue."
            }

        all_date_bookings = (
            db.query(Booking)
            .filter(
                Booking.date == request.date,
                Booking.status.in_(["APPROVED", "PENDING"]),
            )
            .all()
        )

        venue_confirmed = [b for b in all_date_bookings if b.venue_id == request.venue_id]

        conflict_booking = None
        for booking in venue_confirmed:
            if overlaps(request.start_time, request.end_time, booking.start_time, booking.end_time):
                conflict_booking = booking
                break

        if not conflict_booking:
            return {
                "conflict": False,
                "message": "Venue is available for the requested time.",
                "venue": {
                    "id": requested_venue.id,
                    "name": requested_venue.name,
                    "capacity": requested_venue.capacity,
                    "block": requested_venue.block,
                },
                "conflicting_booking": None,
                "alternative_venues": [],
                "alternative_time_slots": [],
                "recommendation": "No conflict detected. Proceed with booking."
            }

        alternative_venues = []
        all_venues = db.query(Venue).all()
        for venue in all_venues:
            if venue.id == request.venue_id:
                continue
            other_venue_conflicts = [b for b in all_date_bookings if b.venue_id == venue.id]
            candidate = self._candidate_venue(db, venue, request, other_venue_conflicts)
            if candidate:
                alternative_venues.append(candidate)

        alternative_venues.sort(key=lambda item: item["score"], reverse=True)
        alternative_time_slots = self._build_time_slots(
            self._normalize_time(request.start_time),
            self._normalize_time(request.end_time),
            venue_confirmed,
        )

        status_text = "approved booking" if conflict_booking.status == "APPROVED" else "pending booking request"
        recommendation = f"Scheduling conflict detected with {status_text}."
        if alternative_time_slots:
            slot = alternative_time_slots[0]
            recommendation = f"Recommend shifting time slot to {slot['start_time']} - {slot['end_time']} at {requested_venue.name}."
        elif alternative_venues:
            v_alt = alternative_venues[0]
            recommendation = f"Recommend switching venue to {v_alt['name']} (Block {v_alt['block']}, Cap {v_alt['capacity']})."

        return {
            "conflict": True,
            "message": f"Time slot {request.start_time}–{request.end_time} conflicts with {status_text} '{conflict_booking.event_name}' by {conflict_booking.requested_by}.",
            "conflicting_booking": {
                "id": conflict_booking.id,
                "event_name": conflict_booking.event_name,
                "requested_by": conflict_booking.requested_by,
                "department": conflict_booking.department,
                "date": conflict_booking.date,
                "start_time": conflict_booking.start_time,
                "end_time": conflict_booking.end_time,
                "venue_id": conflict_booking.venue_id,
                "status": conflict_booking.status,
            },
            "alternative_venues": alternative_venues[:3],
            "alternative_time_slots": alternative_time_slots,
            "recommendation": recommendation,
        }


