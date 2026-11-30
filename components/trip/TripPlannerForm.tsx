"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  MapPin,
  Calendar,
  Users,
  Wallet,
  Compass,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  AccommodationPreference,
  Currency,
  TravelStyle,
  TripFormInput,
} from "@/types/trip";
import { DESTINATION_SUGGESTIONS } from "@/lib/utils/destinations";
import { useToast } from "@/components/ui/ToastProvider";

const TRAVEL_STYLES: TravelStyle[] = [
  "Adventure",
  "Relaxation",
  "Nature",
  "Beaches",
  "Culture",
  "History",
  "Shopping",
  "Food",
  "Luxury",
  "Budget travel",
];

const ACCOMMODATION_OPTIONS: AccommodationPreference[] = [
  "Budget",
  "Mid-range",
  "Luxury",
  "No preference",
];

const CURRENCIES: Currency[] = ["INR", "USD", "EUR", "GBP"];

export function TripPlannerForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [destination, setDestination] = useState(
    searchParams.get("destination") || ""
  );
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [startingLocation, setStartingLocation] = useState("");
  const [budget, setBudget] = useState(searchParams.get("budget") || "1500");
  const [currency, setCurrency] = useState<Currency>(
    (searchParams.get("currency") as Currency) || "USD"
  );
  const [days, setDays] = useState(Number(searchParams.get("days")) || 5);
  const [travelers, setTravelers] = useState(2);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelStyles, setTravelStyles] = useState<TravelStyle[]>([
    "Culture",
    "Food",
  ]);
  const [accommodationPreference, setAccommodationPreference] =
    useState<AccommodationPreference>("Mid-range");
  const [additionalPreferences, setAdditionalPreferences] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const destParam = searchParams.get("destination");
    if (destParam) setDestination(destParam);
  }, [searchParams]);

  const filteredSuggestions = useMemo(() => {
    const q = destination.trim().toLowerCase();
    if (!q) return DESTINATION_SUGGESTIONS.slice(0, 6);
    return DESTINATION_SUGGESTIONS.filter((d) =>
      d.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [destination]);

  const toggleStyle = (style: TravelStyle) => {
    setTravelStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedDest = destination.trim();
    const numericBudget = Number(budget);

    if (trimmedDest.length < 2) {
      setError("Please enter a valid travel destination.");
      return;
    }
    if (!Number.isFinite(numericBudget) || numericBudget <= 0) {
      setError("Please enter a valid positive budget.");
      return;
    }
    if (!Number.isInteger(days) || days < 1 || days > 30) {
      setError("Trip duration must be a whole number between 1 and 30 days.");
      return;
    }
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      setError("Number of travelers must be a whole number between 1 and 20.");
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }
    if (additionalPreferences.trim().length > 500) {
      setError("Additional preferences must be 500 characters or fewer.");
      return;
    }

    const payload: TripFormInput = {
      destination: trimmedDest,
      startingLocation: startingLocation.trim() || undefined,
      budget: numericBudget,
      currency,
      days,
      travelers,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      travelStyles,
      accommodationPreference,
      additionalPreferences: additionalPreferences.trim() || undefined,
    };

    setIsGenerating(true);

    try {
      const response = await fetch("/api/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate itinerary.");
      }

      sessionStorage.setItem(
        "voyageai_current_trip",
        JSON.stringify({
          itinerary: data.itinerary,
          input: data.input,
        })
      );

      showToast({
        title: data.itinerary.isDemo
          ? "Sample itinerary ready (Demo Mode)"
          : "Itinerary generated!",
        description: `Your ${days}-day plan for ${trimmedDest} is ready.`,
        type: "success",
      });

      router.push("/trip");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while generating your trip.";
      setError(msg);
      showToast({
        title: "Generation failed",
        description: msg,
        type: "error",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-700"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" strokeWidth={1.75} />
          <div className="flex-1">
            <p className="font-semibold">Unable to generate trip</p>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Destination & Starting Location */}
      <div className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] font-display">
          <MapPin className="w-4 h-4 text-[#0F766E]" strokeWidth={1.75} />
          <span>1. Destination &amp; Route</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <label
              htmlFor="destination"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Destination <span className="text-[#F97316]">*</span>
            </label>
            <input
              id="destination"
              type="text"
              required
              value={destination}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => {
                setDestination(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="e.g., Tokyo, Japan or Goa, India"
              className="w-full rounded-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B]/70"
            />
            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute z-20 mt-1.5 w-full rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xl overflow-hidden">
                {filteredSuggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onMouseDown={() => {
                      setDestination(item);
                      setShowSuggestions(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-[#0F172A] hover:bg-[#F0FDFA] flex items-center gap-2 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#0F766E]" strokeWidth={1.75} />
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="startingLocation"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Starting Location (optional)
            </label>
            <input
              id="startingLocation"
              type="text"
              value={startingLocation}
              onChange={(e) => setStartingLocation(e.target.value)}
              placeholder="e.g., Mumbai, London, New York"
              className="w-full rounded-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B]/70"
            />
          </div>
        </div>
      </div>

      {/* Budget, Duration, Travelers, Dates */}
      <div className="card-surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] font-display">
          <Wallet className="w-4 h-4 text-[#0F766E]" strokeWidth={1.75} />
          <span>2. Budget, Duration &amp; Group</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label
              htmlFor="budget"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Total Budget <span className="text-[#F97316]">*</span>
            </label>
            <input
              id="budget"
              type="number"
              min={1}
              required
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-3.5 py-2.5 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label
              htmlFor="currency"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Currency
            </label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-3.5 py-2.5 text-sm text-[#0F172A]"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="days"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Duration (1–30 days)
            </label>
            <div className="relative">
              <Calendar
                className="w-4 h-4 text-[#64748B] absolute left-3 top-3 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                id="days"
                type="number"
                min={1}
                max={30}
                required
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none pl-9 pr-3 py-2.5 text-sm text-[#0F172A]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="travelers"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Travelers (1–20)
            </label>
            <div className="relative">
              <Users
                className="w-4 h-4 text-[#64748B] absolute left-3 top-3 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                id="travelers"
                type="number"
                min={1}
                max={20}
                required
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
                className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none pl-9 pr-3 py-2.5 text-sm text-[#0F172A]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="startDate"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Start Date (optional)
            </label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-3.5 py-2.5 text-sm text-[#0F172A]"
            />
          </div>
          <div>
            <label
              htmlFor="endDate"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              End Date (optional)
            </label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-3.5 py-2.5 text-sm text-[#0F172A]"
            />
          </div>
        </div>
      </div>

      {/* Travel Styles & Accommodation */}
      <div className="card-surface p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A] font-display">
          <Compass className="w-4 h-4 text-[#0F766E]" strokeWidth={1.75} />
          <span>3. Style &amp; Preferences</span>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#64748B] mb-2.5">
            Travel Style (select any)
          </p>
          <div className="flex flex-wrap gap-2">
            {TRAVEL_STYLES.map((style) => {
              const active = travelStyles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggleStyle(style)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    active
                      ? "bg-[#0F766E] text-white border-[#0F766E] font-semibold shadow-sm"
                      : "bg-[#FFFFFF] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A] hover:border-slate-300"
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#64748B] mb-2.5">
            Accommodation Preference
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ACCOMMODATION_OPTIONS.map((option) => {
              const active = accommodationPreference === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setAccommodationPreference(option)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                    active
                      ? "bg-[#F0FDFA] text-[#0F766E] border-[#0F766E] font-semibold"
                      : "bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="additionalPreferences"
              className="block text-xs font-semibold text-[#64748B]"
            >
              Additional AI Prompt / Preferences (optional)
            </label>
            <span className="text-[11px] text-[#64748B]">
              {additionalPreferences.length}/500
            </span>
          </div>
          <textarea
            id="additionalPreferences"
            rows={3}
            maxLength={500}
            value={additionalPreferences}
            onChange={(e) => setAdditionalPreferences(e.target.value)}
            placeholder="e.g., Vegetarian-friendly restaurants, slower morning pace, sunset viewpoints, kid-friendly stops..."
            className="w-full rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#64748B]/70"
          />
        </div>
      </div>

      {/* Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
        <p className="text-xs text-[#64748B]">
          Uses OpenAI when configured, or falls back to VoyageAI Demo Mode.
        </p>
        <button
          type="submit"
          disabled={isGenerating}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold bg-[#F97316] hover:bg-[#EA580C] text-white transition-all shadow-md shadow-orange-500/20 disabled:opacity-60"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Building Your Itinerary...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" strokeWidth={1.75} />
              Generate My Trip
            </>
          )}
        </button>
      </div>
    </form>
  );
}
