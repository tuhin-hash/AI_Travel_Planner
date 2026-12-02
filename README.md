# VoyageAI — AI-Powered Travel Planner

VoyageAI is a full-stack AI travel planning platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **OpenAI**, **Google Maps & Places**, and **Supabase**.

It features the **Coastal & Daylight** design system with persistent **Light**, **Dark**, and **System** themes, a 3-column desktop planning workspace, mobile map tabs, and automatic Demo Mode fallback when API credentials are not configured.

---

## Features

- **Landing & Explore Pages**: Curated destination inspiration cards (Goa, Bali, Paris, Tokyo, Manali, Dubai, Santorini, Kyoto) with best-time badges, starting budget estimates, and tag filtering.
- **AI Trip Generator**: Destination autocomplete, starting location, budget & currency (`INR`, `USD`, `EUR`, `GBP`), duration (1–30 days), travelers (1–20), dates, travel styles, accommodation tier, food preference, transportation preference, and custom AI instructions.
- **Live AI, Demo & Error Modes**:
  - **Live Mode**: When `OPENAI_API_KEY` is configured, generates structured JSON itineraries validated with Zod using the configured `OPENAI_MODEL` (default `gpt-4o-mini`).
  - **Demo Mode**: When `OPENAI_API_KEY` is absent, generates realistic sample itineraries clearly badged as `Demo Mode Sample Itinerary`.
  - **Error Mode**: Invalid keys, quota limits, or API timeouts surface clear error messages without pretending sample data came from live AI.
- **3-Column Travel Workspace & Budget Breakdown**: Left summary/controls panel, center budget breakdown & day-by-day timeline (with single-day regeneration), and right sticky interactive map.
- **Google Maps, Places & Daily Routes**: Category-colored markers for Attractions, Restaurants, Hotels, and Activities, day synchronization (`Day X` vs `All`), InfoWindows, live `DirectionsService` daily routes with distance/duration, and dark/light map styling.
- **Saved Trips & Supabase Auth**: Email/password signup and login, session persistence, protected `/my-trips` dashboard, search/filter/sort, inline title editing, delete confirmation modal, and PostgreSQL Row Level Security (RLS).
- **Light, Dark & System Themes**: Persistent theme preference in `localStorage` with zero-flash initial hydration and dynamic Google Maps restyling.

---

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (`Plus Jakarta Sans` + `Inter` via `next/font/google`)
- **Validation**: Zod
- **AI**: OpenAI API (`OPENAI_MODEL`, default `gpt-4o-mini`)
- **Maps**: Google Maps JavaScript API, Places API, Directions API
- **Auth & Database**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`) with PostgreSQL + RLS
- **Icons**: Lucide React
- **Deployment**: Vercel-ready

---

## Installation & Local Development

1. Open the project directory:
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
   Open [http://localhost:3000](http://localhost:3000).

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

Create `.env.local` in the project root (never commit `.env` or `.env.local`):

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

### 1. OpenAI API Setup
- Create an API key at [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys).
- Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` (defaults to `gpt-4o-mini`) in `.env.local`.
- `OPENAI_API_KEY` is used strictly server-side inside `app/api/generate-trip/route.ts` and `app/api/regenerate-day/route.ts`.

### 2. Google Cloud / Maps API Setup
- In Google Cloud Console, enable:
  - **Maps JavaScript API**
  - **Places API**
  - **Directions API** (for multi-stop daily route distance & duration)
- Ensure billing is enabled on the Google Cloud project.
- Restrict your API key to your HTTP referrers (`http://localhost:3000/*` and your production Vercel domain).
- Set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.local`.

### 3. Supabase & Database Setup
- Create a project at [https://supabase.com](https://supabase.com).
- Copy your **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`) and **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) into `.env.local`.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.
- Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase **SQL Editor** to create the `public.trips` table, indexes, `updated_at` trigger, and Row Level Security (RLS) policies.

---

## Deployment on Vercel

1. Push your repository to GitHub (`.gitignore` excludes `.env*`, `node_modules`, and `.next`).
2. Import `https://github.com/tuhin-hash/AI_Travel_Planner.git` in [Vercel](https://vercel.com/new).
3. Add `OPENAI_API_KEY`, `OPENAI_MODEL`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
4. Deploy.
