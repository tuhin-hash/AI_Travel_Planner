import React, { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { TripPlannerForm } from "@/components/trip/TripPlannerForm";

function PlannerSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-44 rounded-2xl bg-[#151518] border border-[#29292E] animate-pulse" />
      <div className="h-56 rounded-2xl bg-[#151518] border border-[#29292E] animate-pulse" />
      <div className="h-64 rounded-2xl bg-[#151518] border border-[#29292E] animate-pulse" />
    </div>
  );
}

export default function PlanPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#151518] border border-[#29292E] text-xs font-medium text-[#FF914D]">
          <Sparkles className="w-3.5 h-3.5 text-[#FF7A1A]" />
          AI Trip Generator
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F5] tracking-tight">
          Design your personalized itinerary
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Share your destination, budget, and travel style. VoyageAI builds a
          balanced day-by-day plan with estimated expenses and map locations.
        </p>
      </div>

      <Suspense fallback={<PlannerSkeleton />}>
        <TripPlannerForm />
      </Suspense>
    </div>
  );
}
