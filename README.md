# AgriMind Frontend

React + Vite frontend starter for the AgriMind smart farming platform.

## Features included
- Responsive dashboard and navigation
- Crop recommendation input form
- Soil analysis form
- Weather forecast UI
- Irrigation guidance UI
- Fertilizer planning UI
- Plant disease image upload preview
- Hindi/English assistant chat UI with browser speech input
- Farm management, analytics, activity history and profile
- API client configured for a Node.js/Express backend

## Setup
```bash
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173

## Backend connection
Set `VITE_API_URL` in `.env` to your Node.js API base URL, e.g.
`VITE_API_URL=http://localhost:5000/api`

The forms currently include demo interactions and placeholder sample data. Connect the corresponding API routes before treating predictions, weather, soil scores, disease results, or fertilizer guidance as real.

Expected integration endpoints used by the service files:
- `POST /crops/recommend`
- `POST /disease/predict` (multipart field: `image`)
- `GET /weather/forecast`
- `POST /chatbot/message`

## Notes
- Login and registration are frontend demo flows only. Implement JWT authentication in the Node.js backend before deployment.
- The disease upload currently previews the selected image; the real CNN inference endpoint must be connected.
- Weather and dashboard metrics are sample placeholders.
- Fertilizer and irrigation pages deliberately avoid issuing unsupported precise application quantities.
