"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  RefreshCw,
  Calendar,
  Users,
  Wallet,
  Sparkles,
  Lightbulb,
  BedDouble,
  Train,
  Pencil,
  ArrowLeft,
  Info,
  ExternalLink,
} from "lucide-react";
import { TripFormInput, TripItinerary } from "@/types/trip";
import {
  buildGoogleMapsSearchUrl,
  extractPlacesFromItinerary,
  formatCurrency,
} from "@/lib/utils/format";
import { BudgetBreakdown } from "@/components/budget/BudgetBreakdown";
import { ItineraryTimeline } from "@/components/itinerary/ItineraryTimeline";
import { InteractiveMap } from "@/components/map/InteractiveMap";
import { useToast } from "@/components/ui/ToastProvider";

interface TripResultsViewProps {
  itinerary: TripItinerary;
  input: TripFormInput;
  savedTripId?: string;
  onSaveTrip?: () => Promise<void>;
  isSaving?: boolean;
  isSaved?: boolean;
  onRegenerateTrip?: () => Promise<void>;
  isRegeneratingTrip?: boolean;
  onUpdateItinerary?: (updated: TripItinerary) => void;
  onEditTitle?: (newTitle: string) => Promise<void>;
}

export function TripResultsView({
  itinerary,
  input,
  savedTripId,
  onSaveTrip,
  isSaving = false,
  isSaved = false,
  onRegenerateTrip,
  isRegeneratingTrip = false,
  onUpdateItinerary,
  onEditTitle,
}: TripResultsViewProps) {
  const { showToast } = useToast();
  const [selectedDay, setSelectedDay] = useState<number>(
    itinerary.days[0]?.dayNumber ?? 1
  );
  const [focusedPlaceId, setFocusedPlaceId] = useState<string | null>(null);
  const [regeneratingDay, setRegeneratingDay] = useState<number | null>(null);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(itinerary.tripTitle);
  const [savingTitle, setSavingTitle] = useState(false);

  const mapPlaces = useMemo(
    () => extractPlacesFromItinerary(itinerary),
    [itinerary]
  );

  const handleFocusPlace = (placeId: string) => {
    setFocusedPlaceId(placeId);
    const mapEl = document.getElementById("voyageai-map-section");
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleRegenerateDay = async (dayNumber: number) => {
    const currentDay = itinerary.days.find((d) => d.dayNumber === dayNumber);
    setRegeneratingDay(dayNumber);

    try {
      const response = await fetch("/api/regenerate-day", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input,
          dayNumber,
          currentArea: currentDay?.area,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to regenerate day.");
      }

      const updatedDays = itinerary.days.map((d) =>
        d.dayNumber === dayNumber ? data.day : d
      );

      const updatedItinerary: TripItinerary = {
        ...itinerary,
        days: updatedDays,
      };

      onUpdateItinerary?.(updatedItinerary);
      showToast({
        title: `Day ${dayNumber} refreshed`,
        description: `Updated activities for ${data.day.area}.`,
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Day regeneration failed",
        description:
          err instanceof Error ? err.message : "Could not regenerate day.",
        type: "error",
      });
    } finally {
      setRegeneratingDay(null);
    }
  };

  const handleTitleSave = async () => {
    if (!onEditTitle || !titleDraft.trim()) {
      setEditingTitle(false);
      return;
    }
    setSavingTitle(true);
    try {
      await onEditTitle(titleDraft.trim());
      setEditingTitle(false);
    } finally {
      setSavingTitle(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link
          href={savedTripId ? "/my-trips" : "/plan"}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {savedTripId ? "Back to My Trips" : "Back to Trip Planner"}
        </Link>

        {itinerary.isDemo && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FF7A1A]/15 text-[#FF7A1A] border border-[#FF7A1A]/30">
            <Sparkles className="w-3.5 h-3.5" />
            Demo Mode Sample Itinerary
          </span>
        )}
      </div>

      {/* Trip Header */}
      <header className="card-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2.5 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7A1A]">
              {itinerary.destination}
              {itinerary.country ? ` · ${itinerary.country}` : ""}
            </p>

            {editingTitle ? (
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="flex-1 min-w-[240px] rounded-xl bg-[#1C1C20] border border-[#FF7A1A] px-3.5 py-2 text-lg font-bold text-[#F5F5F5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleTitleSave}
                  disabled={savingTitle}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#FF7A1A] text-[#0B0B0D]"
                >
                  {savingTitle ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(itinerary.tripTitle);
                    setEditingTitle(false);
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-medium bg-[#1C1C20] text-[#A1A1AA]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] tracking-tight">
                  {itinerary.tripTitle}
                </h1>
                {onEditTitle && (
                  <button
                    type="button"
                    onClick={() => {
                      setTitleDraft(itinerary.tripTitle);
                      setEditingTitle(true);
                    }}
                    aria-label="Edit trip title"
                    className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#1C1C20] transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#A1A1AA]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1C20] border border-[#29292E]">
                <Calendar className="w-3.5 h-3.5 text-[#FF7A1A]" />
                {itinerary.days.length}{" "}
                {itinerary.days.length === 1 ? "Day" : "Days"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1C20] border border-[#29292E]">
                <Users className="w-3.5 h-3.5 text-[#FF7A1A]" />
                {input.travelers}{" "}
                {input.travelers === 1 ? "Traveler" : "Travelers"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1C20] border border-[#29292E]">
                <Wallet className="w-3.5 h-3.5 text-[#FF7A1A]" />
                Budget: {formatCurrency(itinerary.totalBudget, itinerary.currency)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {onRegenerateTrip && (
              <button
                type="button"
                onClick={onRegenerateTrip}
                disabled={isRegeneratingTrip}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#1C1C20] hover:bg-[#29292E] text-[#F5F5F5] border border-[#29292E] transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 text-[#FF7A1A] ${
                    isRegeneratingTrip ? "animate-spin" : ""
                  }`}
                />
                {isRegeneratingTrip ? "Regenerating..." : "Regenerate Trip"}
              </button>
            )}

            {onSaveTrip && (
              <button
                type="button"
                onClick={onSaveTrip}
                disabled={isSaving || isSaved}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isSaved
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D] shadow-lg shadow-[#FF7A1A]/20"
                } disabled:opacity-75`}
              >
                {isSaved ? (
                  <>
                    <Check className="w-4 h-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    {isSaving ? "Saving..." : "Save Trip"}
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="rounded-xl bg-[#1C1C20]/70 border border-[#29292E] p-3.5 flex items-start gap-2.5 text-xs text-[#A1A1AA]">
          <Info className="w-4 h-4 text-[#FF7A1A] shrink-0 mt-0.5" />
          <p>{itinerary.disclaimer}</p>
        </div>
      </header>

      {/* Overview + Highlights + Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-surface p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[#F5F5F5]">
              Destination Overview
            </h2>
            <p className="text-sm text-[#A1A1AA] leading-relaxed mt-2">
              {itinerary.overview}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#F5F5F5] mb-2.5">
              Trip Highlights
            </h3>
            <div className="flex flex-wrap gap-2">
              {itinerary.highlights.map((h) => (
                <span
                  key={h}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#1C1C20] border border-[#29292E] text-[#F5F5F5]"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="card-surface p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
            <Lightbulb className="w-4 h-4 text-[#FF7A1A]" />
            <h3>Best Travel Tips</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-[#A1A1AA] leading-relaxed">
            {itinerary.bestTravelTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[#FF7A1A] font-bold">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Budget Breakdown */}
      <BudgetBreakdown
        totalBudget={itinerary.totalBudget}
        estimatedTotalCost={itinerary.estimatedTotalCost}
        remainingBudget={itinerary.remainingBudget}
        currency={itinerary.currency}
        breakdown={itinerary.budgetBreakdown}
        summary={itinerary.budgetSummary}
      />

      {/* Interactive Map */}
      <div id="voyageai-map-section">
        <InteractiveMap
          destination={itinerary.destination}
          places={mapPlaces}
          focusedPlaceId={focusedPlaceId}
          onSelectPlace={(id) => setFocusedPlaceId(id)}
        />
      </div>

      {/* Day-by-Day Itinerary */}
      <ItineraryTimeline
        days={itinerary.days}
        currency={itinerary.currency}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        onFocusPlace={(placeId) => handleFocusPlace(placeId)}
        onRegenerateDay={handleRegenerateDay}
        regeneratingDay={regeneratingDay}
      />

      {/* Accommodation & Transport */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
            <BedDouble className="w-4 h-4 text-[#FF7A1A]" />
            <h2>Accommodation Suggestions</h2>
          </div>
          <div className="space-y-3">
            {itinerary.accommodationSuggestions.map((stay) => (
              <div
                key={stay.name}
                className="rounded-xl bg-[#1C1C20] border border-[#29292E] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF7A1A]">
                    {stay.tier} · {stay.area}
                  </span>
                  <span className="text-xs font-semibold text-[#F5F5F5]">
                    ~{formatCurrency(stay.estimatedPerNight, itinerary.currency)}
                    /night
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-[#F5F5F5]">
                  {stay.name}
                </h4>
                <p className="text-xs text-[#A1A1AA]">{stay.description}</p>
                <a
                  href={buildGoogleMapsSearchUrl(stay.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#FF7A1A] hover:text-[#FF914D] pt-1"
                >
                  View area on Maps
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="card-surface p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
            <Train className="w-4 h-4 text-[#FF7A1A]" />
            <h2>Transportation Recommendations</h2>
          </div>
          <div className="space-y-3">
            {itinerary.transportationRecommendations.map((tr) => (
              <div
                key={tr.mode}
                className="rounded-xl bg-[#1C1C20] border border-[#29292E] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[#F5F5F5]">
                    {tr.mode}
                  </h4>
                  <span className="text-xs text-[#FF7A1A] font-medium">
                    {tr.estimatedCost}
                  </span>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  {tr.details}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
