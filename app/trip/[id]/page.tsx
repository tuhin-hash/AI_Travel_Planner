"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { SavedTrip, TripFormInput, TripItinerary } from "@/types/trip";
import {
  getSavedTripById,
  updateTripItinerary,
  updateTripTitle,
} from "@/lib/supabase/trips";
import { TripResultsView } from "@/components/trip/TripResultsView";
import { useToast } from "@/components/ui/ToastProvider";

export default function SavedTripDetailPage() {
  const params = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [trip, setTrip] = useState<SavedTrip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const { trip: found } = await getSavedTripById(params.id);
        if (mounted) {
          setTrip(found);
          if (!found) {
            setError("Trip not found or you do not have access to view it.");
          }
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load saved trip."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [params.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="h-44 rounded-2xl bg-surface border border-border animate-pulse" />
        <div className="h-72 rounded-2xl bg-surface border border-border animate-pulse" />
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-600 dark:text-rose-400 mx-auto" strokeWidth={1.75} />
        <h1 className="font-display text-xl font-bold text-foreground">
          Unable to open trip
        </h1>
        <p className="text-sm text-muted">
          {error ?? "This trip could not be found."}
        </p>
        <Link
          href="/my-trips"
          className="inline-flex px-5 py-2.5 rounded-full text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg"
        >
          Back to My Trips
        </Link>
      </div>
    );
  }

  const reconstructedInput: TripFormInput = {
    destination: trip.destination,
    startingLocation: trip.preferences?.startingLocation,
    budget: Number(trip.budget),
    currency: trip.currency,
    days: trip.duration,
    travelers: trip.travelers,
    startDate: trip.travel_dates?.startDate,
    endDate: trip.travel_dates?.endDate,
    travelStyles: trip.preferences?.travelStyles ?? [],
    accommodationPreference:
      trip.preferences?.accommodationPreference ?? "No preference",
    foodPreference: trip.preferences?.foodPreference,
    transportationPreference: trip.preferences?.transportationPreference,
    additionalPreferences: trip.preferences?.additionalPreferences,
  };

  const handleEditTitle = async (newTitle: string) => {
    try {
      const updated = await updateTripTitle(trip.id, newTitle, trip.itinerary);
      if (updated) setTrip(updated);
      showToast({
        title: "Trip title updated",
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Failed to update title",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      });
    }
  };

  const handleUpdateItinerary = async (updatedItinerary: TripItinerary) => {
    setTrip((prev) =>
      prev ? { ...prev, itinerary: updatedItinerary } : prev
    );
    try {
      await updateTripItinerary(trip.id, updatedItinerary);
    } catch (err) {
      showToast({
        title: "Could not persist day update",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      });
    }
  };

  return (
    <TripResultsView
      itinerary={{ ...trip.itinerary, tripTitle: trip.title }}
      input={reconstructedInput}
      savedTripId={trip.id}
      isSaved={true}
      onEditTitle={handleEditTitle}
      onUpdateItinerary={handleUpdateItinerary}
    />
  );
}
