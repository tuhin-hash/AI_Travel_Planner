import React, { Suspense } from "react";
import {
  Sparkles,
  MapPin,
  Wallet,
  Calendar,
  Compass,
  ExternalLink,
} from "lucide-react";
import { TripPlannerForm } from "@/components/trip/TripPlannerForm";

function PlannerSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-44 rounded-2xl bg-surface border border-border animate-pulse" />
      <div className="h-56 rounded-2xl bg-surface border border-border animate-pulse" />
      <div className="h-64 rounded-2xl bg-surface border border-border animate-pulse" />
    </div>
  );
}

export default function PlanPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-ai-orange border border-ai-orange-border text-xs font-semibold text-accent">
          <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
          AI Trip Planning Workspace
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          Design your personalized itinerary
        </h1>
        <p className="text-sm text-muted max-w-2xl">
          Share your destination, budget, and travel style. VoyageAI builds a
          balanced day-by-day plan with estimated expenses and interactive map
          locations.
        </p>
      </div>

      {/* Desktop Workspace / Single-Column Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <Suspense fallback={<PlannerSkeleton />}>
            <TripPlannerForm />
          </Suspense>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-5">
          <div className="ai-surface-teal rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-brand font-display">
              <Sparkles className="w-4 h-4 text-accent" strokeWidth={1.75} />
              <span>How VoyageAI Plans</span>
            </div>
            <ul className="space-y-2.5 text-xs text-foreground/90 leading-relaxed">
              <li className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-brand shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Clusters activities by neighborhood each day to minimize
                  transit fatigue.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Wallet className="w-4 h-4 text-brand shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Allocates your budget across stays, dining, transit, and
                  activities as transparent estimates.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Compass className="w-4 h-4 text-brand shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Includes breakfast, lunch, and dinner picks—never inventing
                  fake live bookings.
                </span>
              </li>
            </ul>
          </div>

          <div className="card-surface p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground font-display">
              <MapPin className="w-4 h-4 text-brand" strokeWidth={1.75} />
              <span>Interactive Map Ready</span>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Once your itinerary is generated, you&apos;ll enter the 3-column
              trip workspace with a sticky interactive OpenStreetMap, category
              markers, POI search, and OSRM daily routes.
            </p>
            <a
              href="https://www.openstreetmap.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
            >
              Explore OpenStreetMap
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
