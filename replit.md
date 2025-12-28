# Perrengue - Planejador Inteligente de Viagem

## Overview
A smart travel planning app for Brazilian travelers, focused on "Anti-Tourism Curation" and financial viability. The app helps travelers understand real costs, safety concerns, and get personalized recommendations using AI.

## Features
1. **Destination Dashboard** - Search any city/country and get:
   - Índice de Perrengue (hassle index for vendor harassment and safety)
   - Climate and local receptivity information
   - Cost comparison in BRL (Low/Medium/High)
   - Transport recommendations (Uber, rental car, or public transit)

2. **AI Planner** - Describe your situation and get 3 personalized "lado B" activity suggestions with:
   - Coordinates for each suggestion
   - "Como Chegar" buttons that open Google Maps navigation
   - Profile-aware recommendations

3. **Document Wallet** - Upload and manage travel documents (passport, reservations, tickets)

4. **Explore Page** - POI discovery with:
   - Nearby POIs (GPS-based with location permission)
   - Destination POIs (search by city name)
   - Route optimization for multi-stop itineraries
   - Google Maps integration for all POIs

5. **Traveler Profile** - Personalized preferences including:
   - Estilo (budget): low/medium/high
   - Ritmo (pace): leve/normal/intenso
   - Interesses: cultura/comida/natureza/urbano
   - Sensibilidades: cansaço/assédio/risco
   - Onboarding modal for first-time users

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS + Shadcn UI
- **Backend**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: Google Gemini via Replit AI Integrations

## Project Structure
```
client/
  src/
    components/     # Reusable UI components (POICard, OnboardingModal, etc.)
    contexts/       # React contexts (ProfileContext, LocationContext)
    pages/          # Page components (Home, Planner, Documents, Profile, Explore)
    hooks/          # Custom React hooks (useGeolocation)
    lib/            # Utilities and query client
server/
  routes.ts         # API endpoints
  storage.ts        # Database operations
  db.ts             # Database connection
shared/
  schema.ts         # Drizzle schema definitions
```

## API Endpoints
- `POST /api/destinations/search` - Search and analyze a destination
- `GET /api/destinations` - Get all cached destinations
- `POST /api/planner` - Get AI-powered activity suggestions (profile-aware)
- `GET /api/ai-queries` - Get query history
- `GET /api/documents` - List all documents
- `POST /api/documents` - Upload a document
- `DELETE /api/documents/:id` - Delete a document
- `GET /api/profile` - Get traveler profile
- `POST /api/profile` - Create traveler profile
- `PATCH /api/profile/:id` - Update traveler profile
- `POST /api/poi/nearby` - Get nearby POIs (requires lat/lng)
- `POST /api/poi/destination` - Get POIs for a city
- `POST /api/routes/optimize` - Optimize route for multiple POIs

## Running the App
The app runs on port 5000 with `npm run dev`.

## Database
Uses PostgreSQL with tables: destinations, aiQueries, documents, travelerProfiles, pointsOfInterest.
Schema can be pushed with `npm run db:push`.
