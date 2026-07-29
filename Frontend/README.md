# Campus360 AI — Frontend

An Intelligent Multi-Agent Campus Management System dashboard. Frontend-only build with realistic mock data, structured so a Python/FastAPI backend can be wired in without redesigning anything.

## Stack
React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router + Recharts + Lucide icons.

## Getting started
```bash
npm install
npm run dev       # local dev server
npm run build     # production build -> dist/
npm run preview   # preview the production build
```

## Project structure
```
src/
  components/   Sidebar, TopNavbar, StatCard, StatusBadge, VenueCard, RoomCard,
                LabCard, PersonCard, ScheduleTimeline, NotificationPanel,
                BookingModal, AgentActivityIndicator, ToastHost, StateViews
  pages/        Login, Dashboard, AIAssistant, Venues, Classrooms, Labs,
                LabDetail, Presence, Schedule, Notifications, Analytics, Settings
  layouts/      DashboardLayout (sidebar + top nav + routed content)
  services/     venueService, classroomService, labService, presenceService,
                scheduleService, notificationService, assistantService, apiClient
  data/         mockData.ts — every hardcoded fixture lives here, nowhere else
  types/        shared TypeScript interfaces (Venue, Booking, Classroom, Laboratory,
                Person, ScheduleItem, Notification, SensorData, ...)
  context/      AppContext — role switcher, demo mode, notifications, sidebar state
```

## Connecting your FastAPI backend
Every function in `src/services/*.ts` is already shaped like a REST call (see the
`// GET /api/...` / `// POST /api/...` comments above each function). To go live:

1. Set `VITE_API_BASE_URL` in a `.env` file (defaults to `/api`).
2. Replace the body of each service function — swap `mockDelay(data)` for a real
   `fetch(`${API_BASE_URL}/...`)` call — the function signatures and return types
   are already what the rest of the app expects, so no component code needs to change.
3. Wire `askAssistant()` in `assistantService.ts` to your Master Agent endpoint; the
   `AssistantResponse` shape (agent steps, best match, alternatives, unavailable list)
   is what `AIAssistant.tsx` already renders.

## Notable behavior
- **Demo Mode** (toggle in the top bar or Settings) simulates live campus updates
  every ~14s via toast + notification feed, for presenting without a live backend.
- **Role switcher** (top bar / Settings) swaps between Admin, Faculty, and Student
  views — currently affects how much location detail Presence cards reveal.
- **Campus Presence** never shows more location detail than a person's own privacy
  setting (`exact` / `building` / `availability` / `hidden`) and the viewer's role
  allow — see `resolveVisibleLocation()` in `presenceService.ts`.
- **Laboratory "Live Room View"** (the "Ghost View" concept) intentionally has no
  facial recognition — it shows ambience sensor data only, and falls back to
  "Live feed unavailable — demo mode" when no feed is connected.
- Booking a venue runs through a real mock flow: form → simulated conflict check →
  confirmation → toast, via `createBooking()` in `venueService.ts`.

## What's mock vs. real
Everything is real, working frontend logic (filtering, search, routing, forms,
role-based rendering) operating on **mock data**. Nothing here fakes network calls
badly — swapping mock functions for real `fetch` calls is the only step left.
