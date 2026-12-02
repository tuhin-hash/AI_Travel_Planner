# VoyageAI — AI-Powered Travel Planner (Free Local AI + OpenStreetMap)

VoyageAI is a full-stack AI travel planning platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Ollama (Local AI)**, **Leaflet + OpenStreetMap + OSRM**, and **Supabase**.

It runs **100% free** with local Ollama AI (`llama3.2:3b`) and OpenStreetMap/Nominatim/OSRM—requiring zero paid AI or mapping API keys.

---

## Features

- **Zero-Cost Local AI via Ollama**: Uses `AI_PROVIDER=ollama` by default (`http://localhost:11434/api/chat` with `format: "json"`), validated strictly with Zod. OpenAI remains strictly optional (`AI_PROVIDER=openai`) and is never called when Ollama is selected.
- **Explicit Demo Mode Fallback**: Users can deliberately generate sample itineraries in Demo Mode without pretending sample data came from a live AI model.
- **100% Free OpenStreetMap Stack**:
  - **Leaflet + OpenStreetMap Tiles**: Interactive map with `© OpenStreetMap contributors` attribution and Dark Mode styling.
  - **Nominatim POI Search & Geocoding**: Rate-limited (~1.1s queue) and `sessionStorage`-cached geocoding + debounced POI search.
  - **OSRM Daily Routing**: Multi-stop driving route calculation with distance & estimated duration via the public OSRM router.
  - *Fair-Use Note*: Ollama runs on your local CPU/RAM, and public OSM/Nominatim/OSRM services are subject to community fair-use limits without guaranteed uptime or unlimited usage.
- **3-Column Travel Workspace**: Left summary/controls panel, center budget breakdown & day-by-day timeline (with single-day regeneration), and right sticky interactive map.
- **Saved Trips & Supabase Auth**: Email/password signup and login, session persistence, protected `/my-trips` dashboard, search/filter/sort, inline title editing, delete confirmation modal, and PostgreSQL Row Level Security (RLS).
- **Light, Dark & System Themes**: Coastal & Daylight design system with persistent theme preference in `localStorage`.

---

## Ollama Local AI Setup (Windows)

1. Download and install Ollama from the official Windows installer:
   [https://ollama.com/download/windows](https://ollama.com/download/windows)
2. *(Recommended if your `C:` drive is low on space)* Set `OLLAMA_MODELS=D:\OllamaModels` in Windows Environment Variables before pulling models.
3. Pull the recommended lightweight model (~2.0 GB):
   ```powershell
   ollama pull llama3.2:3b
   ```
4. Verify Ollama is running at `http://localhost:11434`:
   ```powershell
   ollama list
   ```

---

## Installation & Local Development

1. Open the project directory:
   ```powershell
   cd "D:\IG Projects\AI travel planner"
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Copy the environment template:
   ```powershell
   copy .env.example .env.local
   ```
4. Start the development server:
   ```powershell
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

## Environment Variables (`.env.local`)

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b

# Optional OpenAI (never called when AI_PROVIDER=ollama)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

# Supabase Authentication & Database
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

### Supabase & Database Setup
- Create a project at [https://supabase.com](https://supabase.com).
- Copy your **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`) and **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) into `.env.local`.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.
- Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase **SQL Editor** to create the `public.trips` table, indexes, `updated_at` trigger, and Row Level Security (RLS) policies.

---

## Deployment on Vercel

> **Note**: Ollama runs locally on your computer (`localhost:11434`), so a cloud-hosted Vercel deployment cannot reach your local `localhost:11434` unless you expose a remote Ollama endpoint via `OLLAMA_BASE_URL` or set `AI_PROVIDER=demo` / `AI_PROVIDER=openai`.

1. Push your repository to GitHub (`.gitignore` excludes `.env*`, `node_modules`, and `.next`).
2. Import `https://github.com/tuhin-hash/AI_Travel_Planner.git` in [Vercel](https://vercel.com/new).
3. Configure your environment variables in **Project Settings → Environment Variables**.
4. Deploy.
