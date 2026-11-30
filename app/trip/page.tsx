"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass } from "lucide-react";
import { TripFormInput, TripItinerary } from "@/types/trip";
import { TripResultsView } from "@/components/trip/TripResultsView";
import { saveTrip } from "@/lib/supabase/trips";
import { useAuth } from "@/components/ui/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";

interface StoredTripPayload {
  itinerary: TripItinerary;
  input: TripFormInput;
}

export default function TripResultsPage() {
  const router = useRouter();
  const { user, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [payload, setPayload] = useState<StoredTripPayload | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("voyageai_current_trip");
      if (raw) {
        setPayload(JSON.parse(raw));
      }
    } catch {
      setPayload(null);
    } finally {
      setLoaded(true);
    }
  }, []);

  const handleSaveTrip = async () => {
    if (!payload) return;

    if (isConfigured && !user) {
      showToast({
        title: "Sign in required",
        description: "Please sign in to save trips to your account.",
        type: "info",
      });
      router.push("/login?next=/trip");
      return;
    }

    setIsSaving(true);
    try {
      const { trip, mode } = await saveTrip(payload.input, payload.itinerary);
      setIsSaved(true);
      showToast({
        title: "Trip saved!",
        description:
          mode === "demo-local"
            ? "Saved to local demo storage. Configure Supabase for cloud persistence."
            : "Saved securely to your VoyageAI account.",
        type: "success",
      });
      router.push(`/trip/${trip.id}`);
    } catch (err) {
      showToast({
        title: "Could not save trip",
        description:
          err instanceof Error ? err.message : "Failed to save trip.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerateTrip = async () => {
    if (!payload) return;
    setIsRegenerating(true);
    try {
      const response = await fetch("/api/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload.input),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to regenerate trip.");
      }
      const nextPayload = { itinerary: data.itinerary, input: data.input };
      setPayload(nextPayload);
      setIsSaved(false);
      sessionStorage.setItem(
        "voyageai_current_trip",
        JSON.stringify(nextPayload)
      );
      showToast({
        title: "Trip regenerated",
        description: "Fresh itinerary created with your preferences.",
        type: "success",
      });
    } catch (err) {
      showToast({
        title: "Regeneration failed",
        description:
          err instanceof Error ? err.message : "Please try again.",
        type: "error",
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleUpdateItinerary = (updated: TripItinerary) => {
    if (!payload) return;
    const nextPayload = { ...payload, itinerary: updated };
    setPayload(nextPayload);
    sessionStorage.setItem(
      "voyageai_current_trip",
      JSON.stringify(nextPayload)
    );
  };

  if (!loaded) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="h-44 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] animate-pulse" />
        <div className="h-64 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] animate-pulse" />
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F0FDFA] border border-teal-200 flex items-center justify-center">
          <Compass className="w-7 h-7 text-[#0F766E]" strokeWidth={1.75} />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#0F172A]">
          No active itinerary yet
        </h1>
        <p className="text-sm text-[#64748B]">
          Start by choosing a destination, budget, and travel preferences in our
          AI Trip Planner.
        </p>
        <Link
          href="/plan"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white transition-colors"
        >
          Plan a New Trip
        </Link>
      </div>
    );
  }

  return (
    <TripResultsView
      itinerary={payload.itinerary}
      input={payload.input}
      onSaveTrip={handleSaveTrip}
      isSaving={isSaving}
      isSaved={isSaved}
      onRegenerateTrip={handleRegenerateTrip}
      isRegeneratingTrip={isRegenerating}
      onUpdateItinerary={handleUpdateItinerary}
    />
  );
}
