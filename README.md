# TravelMate - AI Travel Planner

TravelMate is a full-stack itinerary planning app with AI-based POI ranking, optimized route generation, Google Maps visualization, JWT authentication, and PDF export.

## Features
- AI-powered POI ranking and clustering
- Google Maps route visualization with polyline decoding
- Day-by-day itinerary planning
- Lightweight Three.js hero animation for landing/auth experience
- JWT auth with access + refresh token flow
- Shareable itinerary day cards
- Avatar customization
- Weather preview for destination
- PDF itinerary export

## Stack
- Frontend: React 18 (Vite), pure JavaScript (JSX), Tailwind CSS, React Query, React Context, react-hook-form + zod
- Backend: Node.js (ESM), Express, MongoDB/Mongoose, JWT, bcrypt, Winston, pdfkit

## Setup

### 1. Google Cloud setup
1. Create a project in Google Cloud Console.
2. Enable APIs:
   - Maps JavaScript API
   - Places API
   - Directions API
   - Geocoding API
   - Distance Matrix API
3. Create API keys:
   - Frontend key: restrict to HTTP referrers
   - Backend key: restrict to server IPs

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Troubleshooting

### UI looks plain or buttons look empty
- Hard refresh the browser after restarting Vite (`Ctrl+F5`).
- Verify frontend is running with `npm run dev` inside `frontend`.
- Make sure `frontend/src/index.css` is imported in `frontend/src/main.jsx`.

### Places/map are not showing live data
- Check `frontend/.env`:
  - `VITE_GOOGLE_MAPS_API_KEY=<your real key>`
  - `VITE_API_BASE_URL=http://localhost:5000/api/v1`
- Check `backend/.env`:
  - `GOOGLE_MAPS_API_KEY=<your real key>`
  - `MONGODB_URI=mongodb://localhost:27017/travelmate`
- Start backend on port `5000` and verify `http://localhost:5000/health` returns JSON.
- If keys are missing, app switches to demo fallback mode for place previews/routes.

## Critical notes
- Use pure JavaScript/JSX only.
- Do not hardcode API keys in source code.
- `GOOGLE_MAPS_API_KEY` is validated on backend startup.
- `.env.example` files include required variables for both backend and frontend.
