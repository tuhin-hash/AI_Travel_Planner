import { Currency, DayItinerary, MapPlace, TripItinerary } from "@/types/trip";

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

export function formatCurrency(amount: number, currency: Currency): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? "$";
  const rounded = Math.round(amount);
  if (currency === "INR") {
    return `${symbol}${rounded.toLocaleString("en-IN")}`;
  }
  return `${symbol}${rounded.toLocaleString("en-US")}`;
}

export function buildGoogleMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildGoogleMapsDirectionsUrl(destinationQuery: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destinationQuery)}`;
}

export function buildGoogleMapsMultiStopRouteUrl(queries: string[]): string {
  const clean = queries.map((q) => q.trim()).filter(Boolean);
  if (clean.length === 0) return "https://www.google.com/maps";
  if (clean.length === 1) return buildGoogleMapsDirectionsUrl(clean[0]);
  const origin = encodeURIComponent(clean[0]);
  const destination = encodeURIComponent(clean[clean.length - 1]);
  const waypoints =
    clean.length > 2
      ? `&waypoints=${clean
          .slice(1, -1)
          .map((w) => encodeURIComponent(w))
          .join("|")}`
      : "";
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints}`;
}

export function extractPlacesFromItinerary(itinerary: TripItinerary): MapPlace[] {
  const places: MapPlace[] = [];

  for (const day of itinerary.days) {
    const addActivities = (
      items: DayItinerary["morning"],
      timeSlot: string
    ) => {
      for (const act of items) {
        const category =
          act.category === "restaurant"
            ? "restaurant"
            : act.category === "attraction" || act.category === "culture" || act.category === "nature"
            ? "attraction"
            : "activity";

        places.push({
          id: act.id,
          name: act.name,
          category,
          dayNumber: day.dayNumber,
          timeSlot,
          description: act.description,
          location: act.location,
          mapsQuery: act.mapsQuery || `${act.name}, ${itinerary.destination}`,
          estimatedCost: act.estimatedCost,
        });
      }
    };

    addActivities(day.morning, "Morning");
    addActivities(day.afternoon, "Afternoon");
    addActivities(day.evening, "Evening");

    const meals: Array<[string, DayItinerary["meals"]["breakfast"]]> = [
      ["Breakfast", day.meals.breakfast],
      ["Lunch", day.meals.lunch],
      ["Dinner", day.meals.dinner],
    ];

    for (const [mealLabel, meal] of meals) {
      places.push({
        id: `day-${day.dayNumber}-${mealLabel.toLowerCase()}`,
        name: meal.name,
        category: "restaurant",
        dayNumber: day.dayNumber,
        timeSlot: mealLabel,
        description: `${meal.cuisine} — ${meal.description}`,
        location: meal.location,
        mapsQuery: meal.mapsQuery || `${meal.name}, ${itinerary.destination}`,
        estimatedCost: meal.estimatedCost,
      });
    }
  }

  for (const stay of itinerary.accommodationSuggestions ?? []) {
    places.push({
      id: `hotel-${stay.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name: stay.name,
      category: "hotel",
      dayNumber: 0,
      timeSlot: `${stay.tier} Stay`,
      description: stay.description,
      location: stay.area,
      mapsQuery: stay.mapsQuery || `${stay.name}, ${itinerary.destination}`,
      estimatedCost: stay.estimatedPerNight,
    });
  }

  return places;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
