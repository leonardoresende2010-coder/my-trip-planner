# No perrengue - Planejador Inteligente de Viagem

## Overview
A smart travel planning app for Brazilian travelers, focused on "Anti-Tourism Curation" and financial viability. The app helps travelers understand real costs, safety concerns, and get personalized recommendations using AI. Features Replit Auth for secure authentication.

## Features
1. **Landing Page** - Welcome screen with animated airplane video crossing the screen (right to left)

2. **Destination Dashboard** - Search any city/country and get:
   - Indice de Perrengue (hassle index for vendor harassment and safety)
   - Climate and local receptivity information
   - Cost comparison in BRL (Low/Medium/High)
   - Transport recommendations (Uber, rental car, or public transit)
   - Medical assistance rating (0-10 scale with color-coded indicators)
   - AI-powered destination suggestions based on user profile

3. **AI Planner** - Describe your situation and get 3 personalized "lado B" activity suggestions with:
   - Coordinates for each suggestion
   - "Como Chegar" buttons that open Google Maps navigation
   - Profile-aware recommendations

4. **Budget Planner** (New) - Enter your total budget and travel days to get:
   - Automatic traveler profile classification (Low Cost, Medium, Premium, Ultra Premium)
   - 3 hotel recommendations tailored to your budget profile
   - Daily attraction suggestions (one per day of travel)
   - Daily budget calculation per person
   - Integration with destination context for pre-filled destination field

5. **Document Wallet** - Upload and manage travel documents (passport, reservations, tickets)

6. **Explore Page** - POI discovery with:
   - Nearby POIs (GPS-based with location permission)
   - Destination POIs (search by city name)
   - Route optimization for multi-stop itineraries
   - Google Maps integration for all POIs
   - Perrengue metrics (score, climate, receptivity) for each POI
   - Brazilian traveler reviews search
   - YouTube video recommendations with thumbnail previews

7. **Traveler Profile** - Comprehensive personalized preferences including:
   - Demographics: numAdultos, numCriancas, numHomens, numMulheres, idadeMedia
   - Trip duration: duracaoDias
   - Climate preferences: preferenciasClima (quente, ameno, frio, muito_frio)
   - Budget style: estilo (low/medium/high)
   - Travel pace: ritmo (leve/normal/intenso)
   - 10 interest categories: cultura, gastronomia, aventura, praia, montanha, vida_noturna, compras, natureza, historia, arte
   - Sensitivities: cansaco, assedio, risco, multidao
   - Budget evaluation with automatic fit assessment
   - Onboarding wizard for first-time users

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
- `POST /api/destinations/search` - Search and analyze a destination (includes medical assistance)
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
- `POST /api/budget/plan` - Generate budget plan with hotel and attraction suggestions (NEW)
- `POST /api/poi/nearby` - Get nearby POIs (requires lat/lng)
- `POST /api/poi/destination` - Get POIs for a city with perrengue metrics
- `POST /api/routes/optimize` - Optimize route for multiple POIs
- `POST /api/reviews/brazilian` - Search Brazilian traveler reviews
- `POST /api/videos/search` - Search YouTube videos from Brazilian creators (with thumbnail URLs)

## Running the App
The app runs on port 5000 with `npm run dev`.

## Database
Uses PostgreSQL with tables: destinations, aiQueries, documents, travelerProfiles, pointsOfInterest.
Schema can be pushed with `npm run db:push`.
