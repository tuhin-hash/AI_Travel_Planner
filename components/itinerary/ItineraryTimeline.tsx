"use client";

import React from "react";
import {
  Clock,
  MapPin,
  RefreshCw,
  Sunrise,
  Sun,
  Moon,
  Coffee,
  UtensilsCrossed,
  Wine,
  ExternalLink,
  Navigation,
  Sparkles,
} from "lucide-react";
import { Currency, DayItinerary, ItineraryActivity } from "@/types/trip";
import {
  buildGoogleMapsDirectionsUrl,
  formatCurrency,
} from "@/lib/utils/format";

interface ItineraryTimelineProps {
  days: DayItinerary[];
  currency: Currency;
  selectedDay: number;
  onSelectDay: (dayNumber: number) => void;
  onFocusPlace: (placeId: string, mapsQuery: string) => void;
  onRegenerateDay?: (dayNumber: number) => void;
  regeneratingDay?: number | null;
}

export function ItineraryTimeline({
  days,
  currency,
  selectedDay,
  onSelectDay,
  onFocusPlace,
  onRegenerateDay,
  regeneratingDay,
}: ItineraryTimelineProps) {
  const activeDay =
    days.find((d) => d.dayNumber === selectedDay) ?? days[0];

  if (!activeDay) return null;

  const renderActivityCard = (activity: ItineraryActivity) => (
    <div
      key={activity.id}
      className="rounded-xl bg-surface-subtle border border-border hover:border-brand/60 p-4 transition-all space-y-2.5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-ai-orange text-accent border border-ai-orange-border">
              <Sparkles className="w-3 h-3" strokeWidth={1.75} />
              {activity.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-muted font-medium">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
              {activity.startTime} · {activity.duration}
            </span>
          </div>
          <h4 className="font-display text-base font-bold text-foreground">
            {activity.name}
          </h4>
        </div>

        <span className="text-xs font-bold text-brand bg-ai-teal px-2.5 py-1 rounded-full border border-ai-teal-border">
          Est. {formatCurrency(activity.estimatedCost, currency)}
        </span>
      </div>

      <p className="text-sm text-muted leading-relaxed">
        {activity.description}
      </p>

      <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <MapPin className="w-3.5 h-3.5 text-brand" strokeWidth={1.5} />
          {activity.location}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onFocusPlace(activity.id, activity.mapsQuery)}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-surface hover:bg-ai-teal text-brand border border-border hover:border-ai-teal-border transition-colors"
          >
            <MapPin className="w-3 h-3" strokeWidth={1.75} />
            Show on Map
          </button>
          <a
            href={buildGoogleMapsDirectionsUrl(activity.mapsQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-surface hover:bg-surface-subtle text-muted hover:text-foreground border border-border transition-colors"
          >
            <Navigation className="w-3 h-3" strokeWidth={1.5} />
            Directions
            <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </div>
  );

  const timeBlocks: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    items: ItineraryActivity[];
  }> = [
    { label: "Morning", icon: Sunrise, items: activeDay.morning },
    { label: "Afternoon", icon: Sun, items: activeDay.afternoon },
    { label: "Evening", icon: Moon, items: activeDay.evening },
  ];

  const meals = [
    { label: "Breakfast", icon: Coffee, meal: activeDay.meals.breakfast },
    { label: "Lunch", icon: UtensilsCrossed, meal: activeDay.meals.lunch },
    { label: "Dinner", icon: Wine, meal: activeDay.meals.dinner },
  ];

  return (
    <section className="card-surface p-5 sm:p-6 space-y-6">
      {/* Header & Regenerate Day */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Day-by-Day Itinerary
          </h2>
          <p className="text-xs text-muted">
            AI-suggested schedule · not a confirmed booking
          </p>
        </div>
        {onRegenerateDay && (
          <button
            type="button"
            disabled={regeneratingDay === activeDay.dayNumber}
            onClick={() => onRegenerateDay(activeDay.dayNumber)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-ai-orange hover:bg-accent text-accent hover:text-accent-fg border border-ai-orange-border transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                regeneratingDay === activeDay.dayNumber ? "animate-spin" : ""
              }`}
              strokeWidth={1.75}
            />
            {regeneratingDay === activeDay.dayNumber
              ? `Regenerating Day ${activeDay.dayNumber}...`
              : `Regenerate Day ${activeDay.dayNumber}`}
          </button>
        )}
      </div>

      {/* Day Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {days.map((day) => {
          const isSelected = day.dayNumber === activeDay.dayNumber;
          return (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => onSelectDay(day.dayNumber)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                isSelected
                  ? "bg-brand text-brand-fg border-brand shadow-sm"
                  : "bg-surface text-muted border-border hover:text-foreground"
              }`}
            >
              Day {day.dayNumber}
            </button>
          );
        })}
      </div>

      {/* Active Day Header */}
      <div className="ai-surface-teal rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            {activeDay.area}
          </p>
          <h3 className="font-display text-lg sm:text-xl font-bold text-foreground mt-0.5">
            {activeDay.dayTitle}
          </h3>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <p className="text-[11px] font-medium text-muted">Est. Day Spend</p>
          <p className="font-display text-base font-extrabold text-brand">
            ~{formatCurrency(activeDay.estimatedDailyExpense, currency)}
          </p>
        </div>
      </div>

      {/* Morning / Afternoon / Evening */}
      <div className="space-y-6">
        {timeBlocks.map(({ label, icon: Icon, items }) => (
          <div key={label} className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground font-display">
              <Icon className="w-4 h-4 text-accent" strokeWidth={1.75} />
              <span>{label}</span>
            </div>
            {items.length > 0 ? (
              <div className="space-y-3">{items.map(renderActivityCard)}</div>
            ) : (
              <p className="text-xs text-muted italic pl-6">
                Flexible free time or rest.
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Dining Recommendations */}
      <div className="pt-4 border-t border-border space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h4 className="font-display text-sm font-bold text-foreground">
            AI Dining Recommendations
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {meals.map(({ label, icon: Icon, meal }) => {
            const placeId = `day-${activeDay.dayNumber}-${label.toLowerCase()}`;
            return (
              <div
                key={label}
                className="rounded-xl bg-surface-subtle border border-border p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-brand">
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                      {label}
                    </span>
                    <span className="text-foreground">
                      ~{formatCurrency(meal.estimatedCost, currency)}
                    </span>
                  </div>
                  <p className="font-display text-sm font-bold text-foreground">
                    {meal.name}
                  </p>
                  <p className="text-[11px] font-medium text-muted">
                    {meal.cuisine}
                  </p>
                  <p className="text-xs text-muted leading-relaxed">
                    {meal.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onFocusPlace(placeId, meal.mapsQuery)}
                    className="text-xs font-semibold text-brand hover:text-brand-hover transition-colors"
                  >
                    Show on Map
                  </button>
                  <a
                    href={buildGoogleMapsDirectionsUrl(meal.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-muted hover:text-foreground"
                  >
                    Directions
                    <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Travel Notes */}
      {activeDay.travelNotes && (
        <div className="ai-surface-orange rounded-xl p-3.5 text-xs text-foreground leading-relaxed">
          <strong className="text-accent">Logistics Note:</strong>{" "}
          {activeDay.travelNotes}
        </div>
      )}
    </section>
  );
}
