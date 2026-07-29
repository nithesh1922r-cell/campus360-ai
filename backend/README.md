# Campus360 AI Backend

First working backend for Campus360 AI.

## Included
- FastAPI REST API
- SQLite database
- Admin venue CRUD
- User booking requests
- Admin approve/reject booking flow
- Overlapping-booking protection
- Venue Intelligence Agent that checks capacity, facilities, status and booking conflicts, then ranks suitable venues

## Run on Windows CMD

```cmd
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Open the API documentation at:
http://127.0.0.1:8000/docs

Your React/Vite frontend can call the backend at:
http://127.0.0.1:8000

Main Venue Agent endpoint:
POST /agents/venue/search

This version intentionally does not contain an LLM API key. Natural-language parsing and the Master Agent can be added after the database/API workflow is connected successfully.
