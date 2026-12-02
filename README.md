# VoyageAI — AI-Powered Travel Planner

VoyageAI is a full-stack AI travel planning platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **OpenAI**, **Leaflet + OpenStreetMap + OSRM**, and **Supabase**.

It features the **Coastal & Daylight** design system with persistent **Light**, **Dark**, and **System** themes, a 3-column desktop planning workspace, mobile map tabs, and automatic Demo Mode fallback when OpenAI/Supabase credentials are not configured.

---

## Features

- **Landing & Explore Pages**: Curated destination inspiration cards (Goa, Bali, Paris, Tokyo, Manali, Dubai, Santorini, Kyoto) with best-time badges, starting budget estimates, and tag filtering.
- **AI Trip Generator**: Destination autocomplete, starting location, budget & currency (`INR`, `USD`, `EUR`, `GBP`), duration (1–30 days), travelers (1–20), dates, travel styles, accommodation tier, food preference, transportation preference, and custom AI instructions.
- **Live AI, Demo & Error Modes**:
  - **Live Mode**: When `OPENAI_API_KEY` is configured, generates structured JSON itineraries validated with Zod using the configured `OPENAI_MODEL` (default `gpt-4o-mini`).
  - **Demo Mode**: When `OPENAI_API_KEY` is absent, generates realistic sample itineraries clearly badged as `Demo Mode Sample Itinerary`.
  - **Error Mode**: Invalid keys, quota limits, or API timeouts surface clear error messages without pretending sample data came from live AI.
- **3-Column Travel Workspace & Budget Breakdown**: Left summary/controls panel, center budget breakdown & day-by-day timeline (with single-day regeneration), and right sticky interactive OpenStreetMap.
- **100% Free OpenStreetMap Stack (Zero Map Billing)**:
  - **Leaflet + OpenStreetMap Tiles**: Interactive map with `© OpenStreetMap contributors` attribution and CSS-filtered Dark Mode support.
  - **Nominatim POI Search & Geocoding**: Rate-limited (~1.1s queue) and `sessionStorage`-cached geocoding + debounced POI search.
  - **OSRM Daily Routing**: Multi-stop driving route calculation with real distance & estimated duration via the public OSRM router (with graceful handling if the public demo server is busy or rate-limited).
  - *Note*: Public community OSM/Nominatim/OSRM endpoints are subject to fair-use limits and do not guarantee unlimited usage or uptime.
- **Saved Trips & Supabase Auth**: Email/password signup and login, session persistence, protected `/my-trips` dashboard, search/filter/sort, inline title editing, delete confirmation modal, and PostgreSQL Row Level Security (RLS).
- **Light, Dark & System Themes**: Persistent theme preference in `localStorage` with zero-flash initial hydration.

---

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (`Plus Jakarta Sans` + `Inter` via `next/font/google`)
- **Validation**: Zod
- **AI**: OpenAI API (`OPENAI_MODEL`, default `gpt-4o-mini`)
- **Maps & Routing**: Leaflet, OpenStreetMap tiles, Nominatim POI search, OSRM routing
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
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

*(No API key is required for OpenStreetMap, Leaflet, Nominatim, or OSRM.)*

### 1. OpenAI API Setup
- Create an API key at [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys).
- Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` (defaults to `gpt-4o-mini`) in `.env.local`.

### 2. Supabase & Database Setup
- Create a project at [https://supabase.com](https://supabase.com).
- Copy your **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`) and **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) into `.env.local`.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.
- Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase **SQL Editor** to create the `public.trips` table, indexes, `updated_at` trigger, and Row Level Security (RLS) policies.

---

## Deployment on Vercel

1. Push your repository to GitHub (`.gitignore` excludes `.env*`, `node_modules`, and `.next`).
2. Import `https://github.com/tuhin-hash/AI_Travel_Planner.git` in [Vercel](https://vercel.com/new).
3. Add `OPENAI_API_KEY`, `OPENAI_MODEL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
4. Deploy.
