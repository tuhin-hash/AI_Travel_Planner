import { SavedTrip, TripFormInput, TripItinerary } from "@/types/trip";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "./client";

const DEMO_TRIPS_STORAGE_KEY = "voyageai_demo_saved_trips_v1";

function readDemoTrips(): SavedTrip[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DEMO_TRIPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeDemoTrips(trips: SavedTrip[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEMO_TRIPS_STORAGE_KEY, JSON.stringify(trips));
}

export async function listSavedTrips(): Promise<{
  trips: SavedTrip[];
  mode: "supabase" | "demo-local";
}> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { trips: [], mode: "supabase" };
      }

      const { data, error } = await supabase
        .from("trips")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      return { trips: (data as SavedTrip[]) ?? [], mode: "supabase" };
    }
  }

  return { trips: readDemoTrips(), mode: "demo-local" };
}

export async function getSavedTripById(id: string): Promise<{
  trip: SavedTrip | null;
  mode: "supabase" | "demo-local";
}> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { trip: null, mode: "supabase" };
      }

      const { data, error } = await supabase
        .from("trips")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        return { trip: null, mode: "supabase" };
      }

      return { trip: data as SavedTrip, mode: "supabase" };
    }
  }

  const found = readDemoTrips().find((t) => t.id === id) ?? null;
  return { trip: found, mode: "demo-local" };
}

export async function saveTrip(
  input: TripFormInput,
  itinerary: TripItinerary
): Promise<{ trip: SavedTrip; mode: "supabase" | "demo-local" }> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please sign in to save trips to your account.");
      }

      const payload = {
        user_id: user.id,
        title: itinerary.tripTitle,
        destination: itinerary.destination,
        budget: input.budget,
        currency: input.currency,
        duration: input.days,
        travelers: input.travelers,
        travel_dates:
          input.startDate || input.endDate
            ? { startDate: input.startDate, endDate: input.endDate }
            : null,
        preferences: {
          startingLocation: input.startingLocation,
          travelStyles: input.travelStyles,
          accommodationPreference: input.accommodationPreference,
          foodPreference: input.foodPreference,
          transportationPreference: input.transportationPreference,
          additionalPreferences: input.additionalPreferences,
        },
        itinerary,
        budget_breakdown: itinerary.budgetBreakdown,
      };

      const { data, error } = await supabase
        .from("trips")
        .insert(payload)
        .select("*")
        .single();

      if (error) {
        throw new Error(error.message);
      }

      return { trip: data as SavedTrip, mode: "supabase" };
    }
  }

  // Demo-only localStorage persistence when Supabase is not configured
  const now = new Date().toISOString();
  const demoTrip: SavedTrip = {
    id: `demo-${crypto.randomUUID()}`,
    user_id: "demo-local-user",
    title: itinerary.tripTitle,
    destination: itinerary.destination,
    budget: input.budget,
    currency: input.currency,
    duration: input.days,
    travelers: input.travelers,
    travel_dates:
      input.startDate || input.endDate
        ? { startDate: input.startDate, endDate: input.endDate }
        : null,
    preferences: {
      startingLocation: input.startingLocation,
      travelStyles: input.travelStyles,
      accommodationPreference: input.accommodationPreference,
      foodPreference: input.foodPreference,
      transportationPreference: input.transportationPreference,
      additionalPreferences: input.additionalPreferences,
    },
    itinerary,
    budget_breakdown: itinerary.budgetBreakdown,
    created_at: now,
    updated_at: now,
  };

  const existing = readDemoTrips();
  writeDemoTrips([demoTrip, ...existing]);
  return { trip: demoTrip, mode: "demo-local" };
}

export async function updateTripTitle(
  id: string,
  title: string,
  currentItinerary?: TripItinerary
): Promise<SavedTrip | null> {
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error("Trip title cannot be empty.");

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in to update saved trips.");

      const updatePayload: { title: string; itinerary?: TripItinerary } = {
        title: cleanTitle,
      };
      if (currentItinerary) {
        updatePayload.itinerary = {
          ...currentItinerary,
          tripTitle: cleanTitle,
        };
      }
      const { data, error } = await supabase
        .from("trips")
        .update(updatePayload)
        .eq("id", id)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (error) throw new Error(error.message);
      return data as SavedTrip;
    }
  }

  const trips = readDemoTrips();
  const idx = trips.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  const updated: SavedTrip = {
    ...trips[idx],
    title: cleanTitle,
    itinerary: { ...trips[idx].itinerary, tripTitle: cleanTitle },
    updated_at: new Date().toISOString(),
  };
  trips[idx] = updated;
  writeDemoTrips(trips);
  return updated;
}

export async function updateTripItinerary(
  id: string,
  itinerary: TripItinerary
): Promise<SavedTrip | null> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in to update saved trips.");

      const { data, error } = await supabase
        .from("trips")
        .update({
          itinerary,
          budget_breakdown: itinerary.budgetBreakdown,
          title: itinerary.tripTitle,
        })
        .eq("id", id)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (error) throw new Error(error.message);
      return data as SavedTrip;
    }
  }

  const trips = readDemoTrips();
  const idx = trips.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  const updated: SavedTrip = {
    ...trips[idx],
    title: itinerary.tripTitle,
    itinerary,
    budget_breakdown: itinerary.budgetBreakdown,
    updated_at: new Date().toISOString(),
  };
  trips[idx] = updated;
  writeDemoTrips(trips);
  return updated;
}

export async function deleteSavedTrip(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in to delete saved trips.");

      const { error } = await supabase
        .from("trips")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);
      if (error) throw new Error(error.message);
      return;
    }
  }

  const trips = readDemoTrips().filter((t) => t.id !== id);
  writeDemoTrips(trips);
}
