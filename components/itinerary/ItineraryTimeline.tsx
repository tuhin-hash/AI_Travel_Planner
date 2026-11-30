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
      className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#0F766E]/60 p-4 transition-all space-y-2.5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA]">
              <Sparkles className="w-3 h-3" strokeWidth={1.75} />
              {activity.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#64748B] font-medium">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
              {activity.startTime} · {activity.duration}
            </span>
          </div>
          <h4 className="font-display text-base font-bold text-[#0F172A]">
            {activity.name}
          </h4>
        </div>

        <span className="text-xs font-bold text-[#0F766E] bg-[#F0FDFA] px-2.5 py-1 rounded-full border border-teal-200">
          Est. {formatCurrency(activity.estimatedCost, currency)}
        </span>
      </div>

      <p className="text-sm text-[#64748B] leading-relaxed">
        {activity.description}
      </p>

      <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0]">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
          <MapPin className="w-3.5 h-3.5 text-[#0F766E]" strokeWidth={1.5} />
          {activity.location}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onFocusPlace(activity.id, activity.mapsQuery)}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFFFFF] hover:bg-[#F0FDFA] text-[#0F766E] border border-[#E2E8F0] hover:border-teal-200 transition-colors"
          >
            <MapPin className="w-3 h-3" strokeWidth={1.75} />
            Show on Map
          </button>
          <a
            href={buildGoogleMapsDirectionsUrl(activity.mapsQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-[#FFFFFF] hover:bg-slate-100 text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0] transition-colors"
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
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Day-by-Day Itinerary
          </h2>
          <p className="text-xs text-[#64748B]">
            AI-suggested schedule · not a confirmed booking
          </p>
        </div>
        {onRegenerateDay && (
          <button
            type="button"
            disabled={regeneratingDay === activeDay.dayNumber}
            onClick={() => onRegenerateDay(activeDay.dayNumber)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#FFF7ED] hover:bg-[#F97316] text-[#EA580C] hover:text-white border border-[#FED7AA] transition-colors disabled:opacity-50"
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
                  ? "bg-[#0F766E] text-white border-[#0F766E] shadow-sm"
                  : "bg-[#FFFFFF] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]"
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
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            {activeDay.area}
          </p>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] mt-0.5">
            {activeDay.dayTitle}
          </h3>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <p className="text-[11px] font-medium text-[#64748B]">Est. Day Spend</p>
          <p className="font-display text-base font-extrabold text-[#0F766E]">
            ~{formatCurrency(activeDay.estimatedDailyExpense, currency)}
          </p>
        </div>
      </div>

      {/* Morning / Afternoon / Evening */}
      <div className="space-y-6">
        {timeBlocks.map(({ label, icon: Icon, items }) => (
          <div key={label} className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] font-display">
              <Icon className="w-4 h-4 text-[#F97316]" strokeWidth={1.75} />
              <span>{label}</span>
            </div>
            {items.length > 0 ? (
              <div className="space-y-3">{items.map(renderActivityCard)}</div>
            ) : (
              <p className="text-xs text-[#64748B] italic pl-6">
                Flexible free time or rest.
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Dining Recommendations */}
      <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#F97316]" strokeWidth={1.75} />
          <h4 className="font-display text-sm font-bold text-[#0F172A]">
            AI Dining Recommendations
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {meals.map(({ label, icon: Icon, meal }) => {
            const placeId = `day-${activeDay.dayNumber}-${label.toLowerCase()}`;
            return (
              <div
                key={label}
                className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                      {label}
                    </span>
                    <span className="text-[#0F172A]">
                      ~{formatCurrency(meal.estimatedCost, currency)}
                    </span>
                  </div>
                  <p className="font-display text-sm font-bold text-[#0F172A]">
                    {meal.name}
                  </p>
                  <p className="text-[11px] font-medium text-[#64748B]">
                    {meal.cuisine}
                  </p>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    {meal.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onFocusPlace(placeId, meal.mapsQuery)}
                    className="text-xs font-semibold text-[#0F766E] hover:text-[#115E59] transition-colors"
                  >
                    Show on Map
                  </button>
                  <a
                    href={buildGoogleMapsDirectionsUrl(meal.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#0F172A]"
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
        <div className="rounded-xl bg-[#FFF7ED] border border-[#FED7AA] p-3.5 text-xs text-[#0F172A] leading-relaxed">
          <strong className="text-[#EA580C]">Logistics Note:</strong>{" "}
          {activeDay.travelNotes}
        </div>
      )}
    </section>
  );
}
