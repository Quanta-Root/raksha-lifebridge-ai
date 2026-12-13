# RAKSHA — LIFEBridge AI

**Turning Real-World Crises into Action**

RAKSHA is an AI-assisted emergency incident analysis platform developed for the LIFEBridge AI challenge.

## Features

- Emergency incident reporting through text.
- Optional image upload.
- AI-assisted incident analysis using Google Gemini.
- Severity and incident-category classification.
- Immediate safety recommendations.
- Potential risk identification.
- Missing-information detection.
- English and Hindi language options.
- Downloadable incident reports.

## Technology

- React, TypeScript and Vite
- Node.js and Express
- Google Gemini API
- Tailwind CSS

## Local Setup

### Backend
Run: `cd server && npm install && npm start`

### Frontend
Run: `cd client && npm install && npm run dev`

## Testing

Run automated API integration tests:

`cd server && npm test`

The tests verify API health, empty-report rejection, and frontend CORS access.
