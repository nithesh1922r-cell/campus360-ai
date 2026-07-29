from database.models import Venue, Booking
from services.venue_service import overlaps, venue_matches_facilities

class VenueAgent:
    def recommend(self, db, request):
        venues = db.query(Venue).all()
        results, rejected = [], []

        for venue in venues:
            reasons = []

            if venue.status != "AVAILABLE":
                rejected.append({"venue": venue.name, "reason": f"Venue status: {venue.status}"})
                continue
            if venue.capacity < request.participants:
                rejected.append({
                    "venue": venue.name,
                    "reason": f"Capacity {venue.capacity}; requested {request.participants}"
                })
                continue
            if not venue_matches_facilities(venue, request):
                rejected.append({"venue": venue.name, "reason": "Required facilities unavailable"})
                continue

            approved = db.query(Booking).filter(
                Booking.venue_id == venue.id,
                Booking.date == request.date,
                Booking.status == "APPROVED"
            ).all()

            conflict = any(
                overlaps(request.start_time, request.end_time, b.start_time, b.end_time)
                for b in approved
            )
            if conflict:
                rejected.append({"venue": venue.name, "reason": "Existing approved booking overlaps"})
                continue

            score = 100
            # Prefer a closer capacity fit rather than unnecessarily large rooms.
            score -= min(20, max(0, venue.capacity - request.participants) // 20)
            reasons.extend([
                "No booking conflict",
                "Capacity requirement satisfied",
                "Required facilities available"
            ])
            results.append({
                "id": venue.id,
                "name": venue.name,
                "capacity": venue.capacity,
                "block": venue.block,
                "score": score,
                "reasons": reasons
            })

        results.sort(key=lambda x: x["score"], reverse=True)
        return {
            "recommended": results[0] if results else None,
            "alternatives": results[1:],
            "unavailable": rejected
        }
