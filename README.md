# VoyageAI — AI-Powered Travel Planner

VoyageAI is a production-ready, full-stack AI travel planning platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **OpenAI**, **Google Maps & Places**, and **Supabase**.

Users can enter any destination, total budget, currency, trip duration, traveler count, and travel preferences to generate a structured, geographically coherent day-by-day itinerary with estimated cost breakdowns, interactive map markers, and cloud-persisted saved trips.

---

## Features

- **Landing & Explore Pages**: Dark charcoal & warm orange travel SaaS UI with destination inspiration cards (Goa, Bali, Paris, Tokyo, Manali, Dubai, Santorini, Kyoto) and tag-based filtering.
- **AI Trip Generator**: 10-input planning form with destination autocomplete, budget & currency (`INR`, `USD`, `EUR`, `GBP`), duration (1–30 days), travelers (1–20), dates, multi-select travel styles, and accommodation tier.
- **OpenAI Integration (Server-Side)**: Generates structured JSON itineraries validated with Zod, clustering nearby neighborhoods per day, respecting budgets, and clearly distinguishing estimates from live booking prices.
- **Budget Breakdown**: Visual category breakdown across Accommodation, Food, Transportation, Activities, Shopping, and Miscellaneous with progress bars and remaining buffer calculation.
- **Day-by-Day Timeline & Single-Day Regeneration**: Interactive day tabs with Morning, Afternoon, and Evening activity cards, Breakfast/Lunch/Dinner restaurant suggestions, and one-click single-day regeneration.
- **Interactive Google Maps & Places**: Category-colored markers (attractions, restaurants, activities), clickable place details, itinerary-to-map focus synchronization, and direct Google Maps Directions links.
- **Saved Trips & My Trips Dashboard**: Supabase PostgreSQL persistence with Row Level Security (RLS), search, destination filter, sort, inline trip title editing, and delete confirmation modal.
- **Full Demo Mode**: Works end-to-end without API keys—generates realistic sample itineraries locally, renders a fallback map panel with Google Maps search/directions links, and saves trips to `localStorage` for demo testing.

---

## Screenshots

> Add your deployment or local screenshots here:
> - Landing Page (`/`)
> - AI Trip Planner (`/plan`)
> - Trip Results, Budget Breakdown & Interactive Map (`/trip`)
> - My Trips Dashboard (`/my-trips`)

---

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **AI**: OpenAI API (`gpt-4o-mini` with JSON mode)
- **Maps & Places**: Google Maps JavaScript API & Places API
- **Auth & Database**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`) with PostgreSQL + RLS
- **Icons**: Lucide React
- **Deployment**: Vercel-ready

---

## Installation

1. Clone or open the project directory:
   ```bash
   cd "D:\IG Projects\AI travel planner"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment template:
   ```bash
   cp .env.example .env.local
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Development Commands

```bash
npm run dev        # Start Next.js development server
npm run build      # Create production build
npm run start      # Start production server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript type checker (tsc --noEmit)
```

---

## Environment Variable Setup

Create `.env.local` in the project root (never commit `.env.local` or `.env`):

```env
OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 1. OpenAI API Setup
- Create an API key at [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys).
- Set `OPENAI_API_KEY` in `.env.local`.
- **Security**: `OPENAI_API_KEY` is only read inside server-side API routes (`app/api/generate-trip/route.ts` and `app/api/regenerate-day/route.ts`) and is never exposed to the browser.

### 2. Google Maps API Setup
- In Google Cloud Console, enable **Maps JavaScript API** and **Places API**.
- Create an API key restricted to your domain (e.g., `localhost:3000/*` and your Vercel domain).
- Set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.local`.

### 3. Supabase & Database Setup
- Create a project at [https://supabase.com](https://supabase.com).
- Copy your **Project URL** and **anon public key** into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Open the Supabase **SQL Editor** and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
  - This creates the `public.trips` table, `updated_at` trigger, indexes, and strict **Row Level Security (RLS)** policies so users can only access their own saved trips.

---

## Demo Mode

VoyageAI works immediately even if you haven't added any API keys:
- **Missing `OPENAI_API_KEY`**: Automatically generates structured sample itineraries in Demo Mode and displays a clear **Demo Mode Sample Itinerary** badge.
- **Missing `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`**: Displays a graceful fallback map panel with setup instructions plus direct Google Maps search and directions links for every activity and restaurant.
- **Missing Supabase credentials**: Displays a clear Demo Mode notice and persists saved trips in browser `localStorage` for local testing (not treated as production persistence).

---

## Deployment on Vercel

1. Push your repository to GitHub (`.gitignore` excludes `.env*` and `node_modules`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Add `OPENAI_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
4. Deploy.

---

## Troubleshooting

- **Maps showing fallback mode**: Verify `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is set in `.env.local`, both **Maps JavaScript API** and **Places API** are enabled, and billing is active on the Google Cloud project.
- **Cannot save trips in Supabase**: Ensure you ran `supabase/schema.sql` and are signed in at `/login`.
- **OpenAI errors**: Check that `OPENAI_API_KEY` is valid and has available quota.
