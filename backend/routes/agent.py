from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.db import get_db
from schemas.schemas import VenueSearch, ScheduleCheckRequest
from agents.venue_agent import VenueAgent
from agents.scheduling_agent import SchedulingAgent

router = APIRouter(prefix="/agents", tags=["Agents"])
venue_agent = VenueAgent()
scheduling_agent = SchedulingAgent()

@router.post("/venue/search")
def venue_search(request: VenueSearch, db: Session = Depends(get_db)):
    return venue_agent.recommend(db, request)

@router.post("/schedule/check")
def schedule_check(request: ScheduleCheckRequest, db: Session = Depends(get_db)):
    return scheduling_agent.check(db, request)

@router.post("/schedule/resolve")
def schedule_resolve(request: ScheduleCheckRequest, db: Session = Depends(get_db)):
    return scheduling_agent.check(db, request)

