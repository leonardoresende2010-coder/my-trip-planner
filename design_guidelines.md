# Travel App Design Guidelines

## Design Approach
**Reference-Based Strategy** - Drawing inspiration from Airbnb's card-based exploration, Booking.com's content density, and modern travel platforms' visual storytelling.

**Core Principles:**
- Visual-first experience with stunning destination imagery
- Seamless discovery and booking flow
- Trust-building through social proof and transparency
- Mobile-optimized from the ground up

---

## Typography System

**Font Families:**
- Primary: Inter (headings, UI elements)
- Secondary: System UI (body text, forms)

**Scale:**
- Hero Headlines: text-5xl to text-7xl, font-bold
- Section Titles: text-3xl to text-4xl, font-semibold
- Card Titles: text-xl, font-semibold
- Body: text-base, font-normal
- Captions/Meta: text-sm, text-gray-600

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 4, 6, 8, 12, 16, 24
- Component padding: p-6, p-8
- Section spacing: py-16, py-24
- Card gaps: gap-6, gap-8
- Micro-spacing: space-y-4, space-x-4

**Grid Structure:**
- Desktop: 3-4 column grids for destination cards
- Tablet: 2 columns
- Mobile: Single column stack

**Container Widths:**
- Full sections: max-w-7xl mx-auto px-6
- Content blocks: max-w-6xl
- Search/filters: max-w-4xl

---

## Component Library

**Navigation:**
- Sticky header with logo, search bar, user menu
- Mobile: Hamburger menu with full-screen overlay
- Secondary nav for categories (Stays, Experiences, Flights)

**Hero Section:**
- Full-width background image with search overlay
- Centered search form with blurred background (backdrop-blur-xl bg-white/90)
- Headline + subheadline above search
- Height: min-h-[600px] on desktop

**Destination Cards:**
- Image carousel with rounded corners (rounded-xl)
- Wishlist heart icon (top-right overlay)
- Title, location, rating stars, price
- Hover: Subtle scale transform

**Search & Filters:**
- Prominent search bar with location, dates, guests
- Filter pills for categories, price range, amenities
- Map view toggle
- Sort dropdown (Price, Rating, Distance)

**Booking Components:**
- Sticky booking card on detail pages
- Date picker calendar
- Guest selector dropdown
- Price breakdown with transparency
- Clear CTA buttons

**Trust Elements:**
- Star ratings with review counts
- Host/property badges (Verified, Superhost)
- Recent booking notifications
- Cancellation policy highlights

**Footer:**
- Multi-column layout (Destinations, Support, Company, Legal)
- Newsletter signup with destination inspiration
- Social links and app download buttons
- Language/currency selectors

---

## Images

**Hero Image:**
- Large, inspiring landscape/cityscape of popular destination
- Optimized for emotional impact and wanderlust
- Position: Full-width, 600px height minimum

**Destination Cards:**
- High-quality photos showcasing accommodations/experiences
- 16:10 aspect ratio preferred
- Multiple images per card (carousel)

**Detail Pages:**
- Gallery grid (1 large + 4 smaller images)
- Location maps integrated
- Host/property photos for trust

**Category Sections:**
- Icon illustrations for travel types (Beach, Mountain, City, Adventure)
- Lifestyle imagery showing experiences, not just places

**Placement Strategy:**
- Hero: Single impactful destination image
- Cards: 3-5 images per listing in carousel
- Features: Icons with supporting imagery
- Testimonials: Traveler photos with reviews
- Footer: Small destination thumbnails in newsletter section

---

## Key Interactions

**Search Flow:**
1. Prominent search on homepage
2. Filter refinement on results
3. Card click → detail page
4. Sticky booking → checkout

**Micro-interactions:**
- Wishlist heart animation
- Image carousel smooth transitions
- Search autocomplete with suggestions
- Loading states for search results

**Responsive Behavior:**
- Search bar collapses on mobile scroll
- Grid adjusts: 4→2→1 columns
- Sticky booking card becomes bottom sheet on mobile

---

## Icons
**Library:** Heroicons (via CDN)
- Search, Heart, Star, MapPin, Calendar, Users, Filter icons throughout

This travel app emphasizes visual discovery, seamless booking, and trust-building through a modern, Airbnb-inspired interface with unique touches for differentiation.