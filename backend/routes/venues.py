from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.db import get_db
from database.models import Venue
from schemas.schemas import VenueCreate, VenueUpdate

router = APIRouter(prefix="/venues", tags=["Venues"])

@router.get("")
def list_venues(db: Session = Depends(get_db)):
    return db.query(Venue).all()

@router.post("")
def add_venue(data: VenueCreate, db: Session = Depends(get_db)):
    venue = Venue(**data.model_dump())
    db.add(venue)
    db.commit()
    db.refresh(venue)
    return venue

@router.put("/{venue_id}")
def edit_venue(venue_id: int, data: VenueUpdate, db: Session = Depends(get_db)):
    venue = db.query(Venue).filter(Venue.id == venue_id).first()
    if not venue:
        raise HTTPException(404, "Venue not found")
    for key, value in data.model_dump().items():
        setattr(venue, key, value)
    db.commit()
    db.refresh(venue)
    return venue

@router.delete("/{venue_id}")
def delete_venue(venue_id: int, db: Session = Depends(get_db)):
    venue = db.query(Venue).filter(Venue.id == venue_id).first()
    if not venue:
        raise HTTPException(404, "Venue not found")
    db.delete(venue)
    db.commit()
    return {"message": "Venue deleted"}
