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
  Map as MapIcon,
  ListChecks,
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
  const [mobileView, setMobileView] = useState<"itinerary" | "map">(
    "itinerary"
  );

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(itinerary.tripTitle);
  const [savingTitle, setSavingTitle] = useState(false);

  const mapPlaces = useMemo(
    () => extractPlacesFromItinerary(itinerary),
    [itinerary]
  );

  const handleFocusPlace = (placeId: string) => {
    setFocusedPlaceId(placeId);
    setMobileView("map");
    const mapEl = document.getElementById("voyageai-map-section");
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
          forceDemo: itinerary.isDemo,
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
    <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-in">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link
          href={savedTripId ? "/my-trips" : "/plan"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          {savedTripId ? "Back to My Trips" : "Back to Trip Planner"}
        </Link>

        {itinerary.isDemo ? (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-ai-orange text-accent border border-ai-orange-border">
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
            Demo Mode Sample Itinerary
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-ai-teal text-brand border border-ai-teal-border">
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
            {itinerary.provider === "ollama"
              ? `Ollama Local AI (${itinerary.model || "llama3.2:3b"})`
              : `Live AI (${itinerary.model || "OpenAI"})`}
          </span>
        )}
      </div>

      {/* Mobile Tab Switcher (Itinerary vs Map) */}
      <div className="xl:hidden flex items-center gap-2 p-1 rounded-full bg-surface border border-border">
        <button
          type="button"
          onClick={() => setMobileView("itinerary")}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-colors ${
            mobileView === "itinerary"
              ? "bg-brand text-brand-fg"
              : "text-muted"
          }`}
        >
          <ListChecks className="w-4 h-4" strokeWidth={1.75} />
          Itinerary &amp; Budget
        </button>
        <button
          type="button"
          onClick={() => setMobileView("map")}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-colors ${
            mobileView === "map" ? "bg-brand text-brand-fg" : "text-muted"
          }`}
        >
          <MapIcon className="w-4 h-4" strokeWidth={1.75} />
          Interactive Map
        </button>
      </div>

      {/* 3-Column Desktop Travel Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Trip Parameters, Actions, Highlights & Tips */}
        <aside className="xl:col-span-3 xl:sticky xl:top-20 space-y-5">
          <div className="card-surface p-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-brand">
              {itinerary.destination}
              {itinerary.country ? ` · ${itinerary.country}` : ""}
            </p>

            {editingTitle ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="w-full rounded-xl bg-surface-subtle border border-brand px-3 py-2 text-sm font-bold text-foreground focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTitleSave}
                    disabled={savingTitle}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-brand text-brand-fg"
                  >
                    {savingTitle ? "Saving..." : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTitleDraft(itinerary.tripTitle);
                      setEditingTitle(false);
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-medium bg-surface-subtle text-muted border border-border"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-2">
                <h1 className="font-display text-xl font-extrabold text-foreground tracking-tight leading-snug">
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
                    className="p-1.5 rounded-lg text-muted hover:text-brand hover:bg-ai-teal transition-colors shrink-0"
                  >
                    <Pencil className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle border border-border font-medium">
                <Calendar className="w-3.5 h-3.5 text-brand" strokeWidth={1.5} />
                {itinerary.days.length}{" "}
                {itinerary.days.length === 1 ? "Day" : "Days"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle border border-border font-medium">
                <Users className="w-3.5 h-3.5 text-brand" strokeWidth={1.5} />
                {input.travelers}{" "}
                {input.travelers === 1 ? "Traveler" : "Travelers"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle border border-border font-medium">
                <Wallet className="w-3.5 h-3.5 text-brand" strokeWidth={1.5} />
                {formatCurrency(itinerary.totalBudget, itinerary.currency)}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              {onSaveTrip && (
                <button
                  type="button"
                  onClick={onSaveTrip}
                  disabled={isSaving || isSaved}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all ${
                    isSaved
                      ? "bg-ai-teal text-brand border border-ai-teal-border"
                      : "bg-brand hover:bg-brand-hover text-brand-fg shadow-sm"
                  } disabled:opacity-75`}
                >
                  {isSaved ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={1.75} />
                      Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" strokeWidth={1.75} />
                      {isSaving ? "Saving..." : "Save Trip"}
                    </>
                  )}
                </button>
              )}

              {onRegenerateTrip && (
                <button
                  type="button"
                  onClick={onRegenerateTrip}
                  disabled={isRegeneratingTrip}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold bg-ai-orange hover:bg-accent text-accent hover:text-accent-fg border border-ai-orange-border transition-colors disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${
                      isRegeneratingTrip ? "animate-spin" : ""
                    }`}
                    strokeWidth={1.75}
                  />
                  {isRegeneratingTrip ? "Regenerating..." : "Regenerate Trip"}
                </button>
              )}
            </div>

            <div className="rounded-xl bg-surface-subtle border border-border p-3 flex items-start gap-2 text-[11px] text-muted leading-relaxed">
              <Info className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" strokeWidth={1.75} />
              <p>{itinerary.disclaimer}</p>
            </div>
          </div>

          {/* AI Travel Tips */}
          <div className="ai-surface-teal rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-brand font-display">
              <Lightbulb className="w-4 h-4 text-accent" strokeWidth={1.75} />
              <h3>AI Travel Tips</h3>
            </div>
            <ul className="space-y-2 text-xs text-foreground/90 leading-relaxed">
              {itinerary.bestTravelTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-brand font-bold">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* CENTER PANEL: Overview, Budget Breakdown, Day-by-Day Itinerary */}
        <div
          className={`xl:col-span-5 space-y-6 ${
            mobileView === "map" ? "hidden xl:block" : "block"
          }`}
        >
          {/* Overview & Highlights */}
          <section className="card-surface p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Destination Overview
              </h2>
              <p className="text-sm text-muted leading-relaxed mt-1.5">
                {itinerary.overview}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">
                Trip Highlights
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {itinerary.highlights.map((h) => (
                  <span
                    key={h}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-ai-teal border border-ai-teal-border text-brand"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Budget Breakdown */}
          <BudgetBreakdown
            totalBudget={itinerary.totalBudget}
            estimatedTotalCost={itinerary.estimatedTotalCost}
            remainingBudget={itinerary.remainingBudget}
            currency={itinerary.currency}
            breakdown={itinerary.budgetBreakdown}
            summary={itinerary.budgetSummary}
          />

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
          <section className="card-surface p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-foreground font-display">
              <BedDouble className="w-4 h-4 text-brand" strokeWidth={1.75} />
              <h2>Accommodation Suggestions</h2>
            </div>
            <div className="space-y-3">
              {itinerary.accommodationSuggestions.map((stay) => (
                <div
                  key={stay.name}
                  className="rounded-xl bg-surface-subtle border border-border p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand">
                      {stay.tier} · {stay.area}
                    </span>
                    <span className="text-xs font-bold text-foreground">
                      ~{formatCurrency(stay.estimatedPerNight, itinerary.currency)}
                      /night
                    </span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-foreground">
                    {stay.name}
                  </h4>
                  <p className="text-xs text-muted">{stay.description}</p>
                  <a
                    href={buildGoogleMapsSearchUrl(stay.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover pt-1"
                  >
                    View area on Maps
                    <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section className="card-surface p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-foreground font-display">
              <Train className="w-4 h-4 text-brand" strokeWidth={1.75} />
              <h2>Transportation Recommendations</h2>
            </div>
            <div className="space-y-3">
              {itinerary.transportationRecommendations.map((tr) => (
                <div
                  key={tr.mode}
                  className="rounded-xl bg-surface-subtle border border-border p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-bold text-foreground">
                      {tr.mode}
                    </h4>
                    <span className="text-xs text-accent font-semibold">
                      {tr.estimatedCost}
                    </span>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">
                    {tr.details}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT PANEL: Sticky Interactive Map */}
        <aside
          id="voyageai-map-section"
          className={`xl:col-span-4 xl:sticky xl:top-20 ${
            mobileView === "itinerary" ? "hidden xl:block" : "block"
          }`}
        >
          <InteractiveMap
            destination={itinerary.destination}
            places={mapPlaces}
            selectedDay={selectedDay}
            focusedPlaceId={focusedPlaceId}
            onSelectPlace={(id) => setFocusedPlaceId(id)}
          />
        </aside>
      </div>
    </div>
  );
}
