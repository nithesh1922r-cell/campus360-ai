from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.db import Base, engine
from database import models
from routes import venues, bookings, agent

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Campus360 AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(venues.router)
app.include_router(bookings.router)
app.include_router(agent.router)

@app.get("/")
def root():
    return {"status": "online", "system": "Campus360 AI"}

@app.get("/health")
def health():
    return {"status": "healthy"}
