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
      className="rounded-xl bg-[#1C1C20] border border-[#29292E] hover:border-[#FF7A1A]/40 p-4 transition-all space-y-2.5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#FF7A1A]/15 text-[#FF7A1A]">
              {activity.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#A1A1AA]">
              <Clock className="w-3.5 h-3.5" />
              {activity.startTime} · {activity.duration}
            </span>
          </div>
          <h4 className="text-base font-semibold text-[#F5F5F5]">
            {activity.name}
          </h4>
        </div>

        <span className="text-sm font-semibold text-[#F5F5F5] bg-[#151518] px-2.5 py-1 rounded-lg border border-[#29292E]">
          ~{formatCurrency(activity.estimatedCost, currency)}
        </span>
      </div>

      <p className="text-sm text-[#A1A1AA] leading-relaxed">
        {activity.description}
      </p>

      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#29292E]/80">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
          <MapPin className="w-3.5 h-3.5 text-[#FF7A1A]" />
          {activity.location}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onFocusPlace(activity.id, activity.mapsQuery)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#151518] hover:bg-[#29292E] text-[#F5F5F5] border border-[#29292E] transition-colors"
          >
            <MapPin className="w-3 h-3 text-[#FF7A1A]" />
            Show on Map
          </button>
          <a
            href={buildGoogleMapsDirectionsUrl(activity.mapsQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#151518] hover:bg-[#29292E] text-[#A1A1AA] hover:text-[#F5F5F5] border border-[#29292E] transition-colors"
          >
            <Navigation className="w-3 h-3" />
            Directions
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );

  const timeBlocks: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string }>;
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
    <section className="card-surface p-6 space-y-6">
      {/* Day Selector Tabs */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-lg font-semibold text-[#F5F5F5]">
          Day-by-Day Itinerary
        </h2>
        {onRegenerateDay && (
          <button
            type="button"
            disabled={regeneratingDay === activeDay.dayNumber}
            onClick={() => onRegenerateDay(activeDay.dayNumber)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#1C1C20] hover:bg-[#29292E] text-[#F5F5F5] border border-[#29292E] transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#FF7A1A] ${
                regeneratingDay === activeDay.dayNumber ? "animate-spin" : ""
              }`}
            />
            {regeneratingDay === activeDay.dayNumber
              ? `Regenerating Day ${activeDay.dayNumber}...`
              : `Regenerate Day ${activeDay.dayNumber}`}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {days.map((day) => {
          const isSelected = day.dayNumber === activeDay.dayNumber;
          return (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => onSelectDay(day.dayNumber)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                isSelected
                  ? "bg-[#FF7A1A] text-[#0B0B0D] border-[#FF7A1A] font-semibold"
                  : "bg-[#1C1C20] text-[#A1A1AA] border-[#29292E] hover:text-[#F5F5F5]"
              }`}
            >
              Day {day.dayNumber}
            </button>
          );
        })}
      </div>

      {/* Active Day Header */}
      <div className="rounded-xl bg-[#1C1C20]/70 border border-[#29292E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#FF7A1A]">
            {activeDay.area}
          </p>
          <h3 className="text-xl font-bold text-[#F5F5F5] mt-0.5">
            {activeDay.dayTitle}
          </h3>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-[#A1A1AA]">Est. Day Spend</p>
          <p className="text-base font-semibold text-[#F5F5F5]">
            ~{formatCurrency(activeDay.estimatedDailyExpense, currency)}
          </p>
        </div>
      </div>

      {/* Morning / Afternoon / Evening */}
      <div className="space-y-6">
        {timeBlocks.map(({ label, icon: Icon, items }) => (
          <div key={label} className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
              <Icon className="w-4 h-4 text-[#FF7A1A]" />
              <span>{label}</span>
            </div>
            {items.length > 0 ? (
              <div className="space-y-3">{items.map(renderActivityCard)}</div>
            ) : (
              <p className="text-xs text-[#A1A1AA] italic pl-6">
                Flexible free time or rest.
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Restaurant Recommendations */}
      <div className="pt-4 border-t border-[#29292E] space-y-3">
        <h4 className="text-sm font-semibold text-[#F5F5F5]">
          Dining Recommendations
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {meals.map(({ label, icon: Icon, meal }) => {
            const placeId = `day-${activeDay.dayNumber}-${label.toLowerCase()}`;
            return (
              <div
                key={label}
                className="rounded-xl bg-[#1C1C20] border border-[#29292E] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#FF7A1A] font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </span>
                    <span className="text-[#F5F5F5]">
                      ~{formatCurrency(meal.estimatedCost, currency)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#F5F5F5]">
                    {meal.name}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">{meal.cuisine}</p>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    {meal.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#29292E] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onFocusPlace(placeId, meal.mapsQuery)}
                    className="text-xs font-medium text-[#FF7A1A] hover:text-[#FF914D] transition-colors"
                  >
                    Map
                  </button>
                  <a
                    href={buildGoogleMapsDirectionsUrl(meal.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#A1A1AA] hover:text-[#F5F5F5]"
                  >
                    Directions
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Travel Notes */}
      {activeDay.travelNotes && (
        <div className="rounded-xl bg-[#1C1C20]/50 border border-[#29292E] p-3.5 text-xs text-[#A1A1AA] leading-relaxed">
          <strong className="text-[#F5F5F5]">Logistics Note:</strong>{" "}
          {activeDay.travelNotes}
        </div>
      )}
    </section>
  );
}
