from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from database.db import Base

class Venue(Base):
    __tablename__ = "venues"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    venue_type = Column(String, default="Hall")
    block = Column(String, nullable=False)
    floor = Column(String, default="")
    location = Column(String, default="")
    capacity = Column(Integer, nullable=False)
    ac = Column(Boolean, default=False)
    projector = Column(Boolean, default=False)
    smart_board = Column(Boolean, default=False)
    wifi = Column(Boolean, default=False)
    audio_system = Column(Boolean, default=False)
    status = Column(String, default="AVAILABLE")

class Booking(Base):
    __tablename__ = "bookings"
    id = Column(Integer, primary_key=True, index=True)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=False)
    requested_by = Column(String, nullable=False)
    event_name = Column(String, nullable=False)
    department = Column(String, default="")
    date = Column(String, nullable=False)
    start_time = Column(String, nullable=False)
    end_time = Column(String, nullable=False)
    participants = Column(Integer, nullable=False)
    purpose = Column(String, default="")
    status = Column(String, default="PENDING")
    rejection_reason = Column(String, default="")
