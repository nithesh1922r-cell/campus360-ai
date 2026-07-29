from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.db import get_db
from database.models import Booking, Venue
from schemas.schemas import BookingCreate, BookingDecision, ScheduleCheckRequest
from services.venue_service import overlaps
from agents.scheduling_agent import SchedulingAgent

router = APIRouter(prefix="/bookings", tags=["Bookings"])
scheduling_agent = SchedulingAgent()

@router.get("")
def list_bookings(db: Session = Depends(get_db)):
    return db.query(Booking).all()

@router.post("")
def create_booking(data: BookingCreate, db: Session = Depends(get_db)):
    request = ScheduleCheckRequest(
        venue_id=data.venue_id,
        date=data.date,
        start_time=data.start_time,
        end_time=data.end_time,
        participants=data.participants,
        ac=False,
        projector=False,
        smart_board=False,
        wifi=False,
        audio_system=False,
    )
    result = scheduling_agent.check(db, request)
    if result.get("conflict"):
        raise HTTPException(status_code=409, detail=result)

    booking = Booking(**data.model_dump(), status="PENDING")
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking

@router.patch("/{booking_id}/decision")
def decide_booking(booking_id: int, decision: BookingDecision, db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(404, "Booking not found")

    new_status = decision.status.upper()
    if new_status not in {"APPROVED", "REJECTED"}:
        raise HTTPException(400, "Status must be APPROVED or REJECTED")

    if new_status == "APPROVED":
        conflicts = db.query(Booking).filter(
            Booking.venue_id == booking.venue_id,
            Booking.date == booking.date,
            Booking.status == "APPROVED",
            Booking.id != booking.id
        ).all()
        if any(overlaps(booking.start_time, booking.end_time, b.start_time, b.end_time) for b in conflicts):
            raise HTTPException(409, "Venue has an overlapping approved booking")

    booking.status = new_status
    booking.rejection_reason = decision.rejection_reason or ""
    db.commit()
    db.refresh(booking)
    return booking
