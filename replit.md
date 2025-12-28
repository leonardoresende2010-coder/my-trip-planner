# Perrengue - Planejador Inteligente de Viagem

## Overview
A smart travel planning app for Brazilian travelers, focused on "Anti-Tourism Curation" and financial viability. The app helps travelers understand real costs, safety concerns, and get personalized recommendations using AI.

## Features
1. **Destination Dashboard** - Search any city/country and get:
   - Índice de Perrengue (hassle index for vendor harassment and safety)
   - Climate and local receptivity information
   - Cost comparison in BRL (Low/Medium/High)
   - Transport recommendations (Uber, rental car, or public transit)

2. **AI Planner** - Describe your situation (e.g., "I'm in Paris, it's raining and I'm tired") and get 3 personalized "lado B" (off-the-beaten-path) activity suggestions

3. **Document Wallet** - Upload and manage travel documents (passport, reservations, tickets)

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS + Shadcn UI
- **Backend**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: Google Gemini via Replit AI Integrations

## Project Structure
```
client/
  src/
    components/     # Reusable UI components
    pages/          # Page components (Home, Planner, Documents)
    lib/            # Utilities and query client
    hooks/          # Custom React hooks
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
- `POST /api/planner` - Get AI-powered activity suggestions
- `GET /api/ai-queries` - Get query history
- `GET /api/documents` - List all documents
- `POST /api/documents` - Upload a document
- `DELETE /api/documents/:id` - Delete a document

## Running the App
The app runs on port 5000 with `npm run dev`.

## Database
Uses PostgreSQL. Schema can be pushed with `npm run db:push`.
