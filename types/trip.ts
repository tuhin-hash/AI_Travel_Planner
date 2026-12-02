export type Currency = "INR" | "USD" | "EUR" | "GBP";

export type TravelStyle =
  | "Adventure"
  | "Relaxation"
  | "Nature"
  | "Beaches"
  | "Culture"
  | "History"
  | "Shopping"
  | "Food"
  | "Luxury"
  | "Budget travel";

export type AccommodationPreference =
  | "Budget"
  | "Mid-range"
  | "Luxury"
  | "No preference";

export interface TripFormInput {
  destination: string;
  startingLocation?: string;
  budget: number;
  currency: Currency;
  days: number;
  travelers: number;
  startDate?: string;
  endDate?: string;
  travelStyles: TravelStyle[];
  accommodationPreference: AccommodationPreference;
  foodPreference?: string;
  transportationPreference?: string;
  additionalPreferences?: string;
}

export type ActivityCategory =
  | "attraction"
  | "activity"
  | "restaurant"
  | "culture"
  | "nature"
  | "shopping"
  | "relaxation";

export interface ItineraryActivity {
  id: string;
  name: string;
  description: string;
  category: ActivityCategory;
  startTime: string;
  duration: string;
  estimatedCost: number;
  location: string;
  mapsQuery: string;
}

export interface MealSuggestion {
  name: string;
  cuisine: string;
  description: string;
  estimatedCost: number;
  location: string;
  mapsQuery: string;
}

export interface DayItinerary {
  dayNumber: number;
  dayTitle: string;
  area: string;
  morning: ItineraryActivity[];
  afternoon: ItineraryActivity[];
  evening: ItineraryActivity[];
  meals: {
    breakfast: MealSuggestion;
    lunch: MealSuggestion;
    dinner: MealSuggestion;
  };
  estimatedDailyExpense: number;
  travelNotes: string;
}

export interface BudgetCategoryBreakdown {
  accommodation: number;
  food: number;
  transportation: number;
  activities: number;
  shopping: number;
  miscellaneous: number;
}

export interface AccommodationSuggestion {
  name: string;
  tier: "Budget" | "Mid-range" | "Luxury";
  area: string;
  estimatedPerNight: number;
  description: string;
  mapsQuery: string;
}

export interface TransportationRecommendation {
  mode: string;
  details: string;
  estimatedCost: string;
}

export interface TripItinerary {
  tripTitle: string;
  destination: string;
  country: string;
  overview: string;
  highlights: string[];
  bestTravelTips: string[];
  currency: Currency;
  totalBudget: number;
  estimatedTotalCost: number;
  remainingBudget: number;
  budgetSummary: string;
  budgetBreakdown: BudgetCategoryBreakdown;
  accommodationSuggestions: AccommodationSuggestion[];
  transportationRecommendations: TransportationRecommendation[];
  days: DayItinerary[];
  isDemo: boolean;
  provider?: "ollama" | "openai" | "demo";
  model?: string;
  disclaimer: string;
}

export interface SavedTrip {
  id: string;
  user_id: string;
  title: string;
  destination: string;
  budget: number;
  currency: Currency;
  duration: number;
  travelers: number;
  travel_dates: {
    startDate?: string;
    endDate?: string;
  } | null;
  preferences: {
    startingLocation?: string;
    travelStyles: TravelStyle[];
    accommodationPreference: AccommodationPreference;
    foodPreference?: string;
    transportationPreference?: string;
    additionalPreferences?: string;
  };
  itinerary: TripItinerary;
  budget_breakdown: BudgetCategoryBreakdown;
  created_at: string;
  updated_at: string;
}

export type MapPlaceCategory = "attraction" | "restaurant" | "hotel" | "activity";

export interface MapPlace {
  id: string;
  name: string;
  category: MapPlaceCategory;
  dayNumber: number;
  timeSlot: string;
  description: string;
  location: string;
  mapsQuery: string;
  estimatedCost: number;
}
