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

  return places;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
