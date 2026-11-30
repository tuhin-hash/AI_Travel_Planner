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
      <div className="h-44 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] animate-pulse" />
      <div className="h-56 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] animate-pulse" />
      <div className="h-64 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] animate-pulse" />
    </div>
  );
}

export default function PlanPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-xs font-semibold text-[#EA580C]">
          <Sparkles className="w-3.5 h-3.5 text-[#F97316]" strokeWidth={1.75} />
          AI Trip Planning Workspace
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
          Design your personalized itinerary
        </h1>
        <p className="text-sm text-[#64748B] max-w-2xl">
          Share your destination, budget, and travel style. VoyageAI builds a
          balanced day-by-day plan with estimated expenses and interactive map
          locations.
        </p>
      </div>

      {/* 3-Column Desktop Workspace / Single-Column Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Form Column */}
        <div className="lg:col-span-8">
          <Suspense fallback={<PlannerSkeleton />}>
            <TripPlannerForm />
          </Suspense>
        </div>

        {/* Right Sticky Guidance & Map Preview Column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-5">
          <div className="ai-surface-teal rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F766E] font-display">
              <Sparkles className="w-4 h-4 text-[#F97316]" strokeWidth={1.75} />
              <span>How VoyageAI Plans</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#0F172A]/85 leading-relaxed">
              <li className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Clusters activities by neighborhood each day to minimize
                  transit fatigue.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Wallet className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Allocates your budget across stays, dining, transit, and
                  activities as transparent estimates.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Compass className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Includes breakfast, lunch, and dinner picks—never inventing
                  fake live bookings.
                </span>
              </li>
            </ul>
          </div>

          <div className="card-surface p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] font-display">
              <MapPin className="w-4 h-4 text-[#0F766E]" strokeWidth={1.75} />
              <span>Interactive Map Ready</span>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Once your itinerary is generated, you&apos;ll enter the 3-column
              trip workspace with a sticky interactive Google Map, category
              markers, and one-click directions.
            </p>
            <a
              href="https://www.google.com/maps"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:text-[#115E59]"
            >
              Explore Google Maps
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
