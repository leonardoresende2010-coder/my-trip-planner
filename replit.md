# Perrengue - Planejador Inteligente de Viagem

## Overview
A smart travel planning app for Brazilian travelers, focused on "Anti-Tourism Curation" and financial viability. The app helps travelers understand real costs, safety concerns, and get personalized recommendations using AI. Features Replit Auth for secure authentication.

## Features
1. **Destination Dashboard** - Search any city/country and get:
   - Indice de Perrengue (hassle index for vendor harassment and safety)
   - Climate and local receptivity information
   - Cost comparison in BRL (Low/Medium/High)
   - Transport recommendations (Uber, rental car, or public transit)
   - AI-powered destination suggestions based on user profile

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
   - Perrengue metrics (score, climate, receptivity) for each POI
   - Brazilian traveler reviews search
   - YouTube video recommendations from Brazilian creators

5. **Traveler Profile** - Comprehensive personalized preferences including:
   - Demographics: numAdultos, numCriancas, numHomens, numMulheres, idadeMedia
   - Trip duration: duracaoDias
   - Climate preferences: preferenciasClima (quente, ameno, frio, muito_frio)
   - Budget style: estilo (low/medium/high)
   - Travel pace: ritmo (leve/normal/intenso)
   - 10 interest categories: cultura, gastronomia, aventura, praia, montanha, vida_noturna, compras, natureza, historia, arte
   - Sensitivities: cansaco, assedio, risco, multidao
   - Budget evaluation with automatic fit assessment
   - Onboarding wizard for first-time users

6. **Budget Evaluation** - Automatic assessment of travel budget:
   - Daily budget calculation per person
   - Thresholds: low=150, medium=400, high=800 BRL/day
   - Fit evaluation against selected travel style
   - Profile recommendations

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS + Shadcn UI
- **Backend**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: Google Gemini via Replit AI Integrations
- **Auth**: Replit Auth (Google, GitHub, email/password)
- **Design**: GoLand-inspired navy blue (#1E3A8A) aesthetic

## Project Structure
```
client/
  src/
    components/     # Reusable UI components (POICard, OnboardingModal, etc.)
    contexts/       # React contexts (ProfileContext, LocationContext)
    pages/          # Page components (Home, Planner, Documents, Profile, Explore)
    hooks/          # Custom React hooks (useGeolocation, useAuth)
    lib/            # Utilities and query client
server/
  routes.ts         # API endpoints
  storage.ts        # Database operations
  db.ts             # Database connection
  replit_integrations/ # Auth setup
shared/
  schema.ts         # Drizzle schema definitions
```

## API Endpoints
- `POST /api/destinations/search` - Search and analyze a destination
- `GET /api/destinations` - Get all cached destinations
- `GET /api/destinations/suggestions` - AI-powered destination suggestions (auth required)
- `POST /api/planner` - Get AI-powered activity suggestions (profile-aware)
- `GET /api/ai-queries` - Get query history
- `GET /api/documents` - List all documents
- `POST /api/documents` - Upload a document
- `DELETE /api/documents/:id` - Delete a document
- `GET /api/profile` - Get traveler profile (auth required)
- `POST /api/profile` - Create traveler profile (auth required)
- `PATCH /api/profile/:id` - Update traveler profile (auth required)
- `POST /api/budget/evaluate` - Evaluate budget fit (auth required)
- `POST /api/poi/nearby` - Get nearby POIs (requires lat/lng)
- `POST /api/poi/destination` - Get POIs for a city with perrengue metrics
- `POST /api/routes/optimize` - Optimize route for multiple POIs
- `POST /api/reviews/brazilian` - Search Brazilian traveler reviews
- `POST /api/videos/search` - Search YouTube videos from Brazilian creators

## Running the App
The app runs on port 5000 with `npm run dev`.

## Database
Uses PostgreSQL with tables: destinations, aiQueries, documents, travelerProfiles, pointsOfInterest.
Schema can be pushed with `npm run db:push`.
