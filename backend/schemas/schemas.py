from pydantic import BaseModel
from typing import Optional

class VenueCreate(BaseModel):
    name: str
    venue_type: str = "Hall"
    block: str
    floor: str = ""
    location: str = ""
    capacity: int
    ac: bool = False
    projector: bool = False
    smart_board: bool = False
    wifi: bool = False
    audio_system: bool = False
    status: str = "AVAILABLE"

class VenueUpdate(VenueCreate):
    pass

class BookingCreate(BaseModel):
    venue_id: int
    requested_by: str
    event_name: str
    department: str = ""
    date: str
    start_time: str
    end_time: str
    participants: int
    purpose: str = ""

class BookingDecision(BaseModel):
    status: str
    rejection_reason: Optional[str] = ""

class VenueSearch(BaseModel):
    date: str
    start_time: str
    end_time: str
    participants: int
    ac: bool = False
    projector: bool = False
    smart_board: bool = False
    wifi: bool = False
    audio_system: bool = False

class ScheduleCheckRequest(BaseModel):
    venue_id: int
    date: str
    start_time: str
    end_time: str
    participants: int
    ac: bool = False
    projector: bool = False
    smart_board: bool = False
    wifi: bool = False
    audio_system: bool = False
