import { z } from "zod";

export const CurrencyEnum = z.enum(["INR", "USD", "EUR", "GBP"]);

export const TravelStyleEnum = z.enum([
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
]);

export const AccommodationPreferenceEnum = z.enum([
  "Budget",
  "Mid-range",
  "Luxury",
  "No preference",
]);

const OptionalDateString = z
  .string()
  .optional()
  .refine(
    (val) => !val || (/^\d{4}-\d{2}-\d{2}$/.test(val) && !Number.isNaN(Date.parse(val))),
    "Invalid date format. Expected YYYY-MM-DD."
  );

export const TripFormInputSchema = z
  .object({
    destination: z.string().trim().min(2, "Destination is required").max(120),
    startingLocation: z.string().trim().max(120).optional().default(""),
    budget: z.number().positive("Budget must be greater than 0").max(100000000),
    currency: CurrencyEnum,
    days: z.number().int().min(1).max(30),
    travelers: z.number().int().min(1).max(20),
    startDate: OptionalDateString,
    endDate: OptionalDateString,
    travelStyles: z.array(TravelStyleEnum).max(10).default([]),
    accommodationPreference: AccommodationPreferenceEnum.default("No preference"),
    foodPreference: z.string().trim().max(80).optional().default(""),
    transportationPreference: z.string().trim().max(80).optional().default(""),
    additionalPreferences: z
      .string()
      .trim()
      .max(500, "Additional preferences must be 500 characters or fewer")
      .optional()
      .default(""),
  })
  .refine(
    (data) => !(data.startDate && data.endDate && data.endDate < data.startDate),
    {
      message: "End date cannot be earlier than start date.",
      path: ["endDate"],
    }
  );

export const ActivitySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum([
    "attraction",
    "activity",
    "restaurant",
    "culture",
    "nature",
    "shopping",
    "relaxation",
  ]),
  startTime: z.string(),
  duration: z.string(),
  estimatedCost: z.number().min(0),
  location: z.string(),
  mapsQuery: z.string(),
});

export const MealSuggestionSchema = z.object({
  name: z.string(),
  cuisine: z.string(),
  description: z.string(),
  estimatedCost: z.number().min(0),
  location: z.string(),
  mapsQuery: z.string(),
});

export const DayItinerarySchema = z.object({
  dayNumber: z.number().int().min(1),
  dayTitle: z.string(),
  area: z.string(),
  morning: z.array(ActivitySchema),
  afternoon: z.array(ActivitySchema),
  evening: z.array(ActivitySchema),
  meals: z.object({
    breakfast: MealSuggestionSchema,
    lunch: MealSuggestionSchema,
    dinner: MealSuggestionSchema,
  }),
  estimatedDailyExpense: z.number().min(0),
  travelNotes: z.string(),
});

export const BudgetBreakdownSchema = z.object({
  accommodation: z.number().min(0),
  food: z.number().min(0),
  transportation: z.number().min(0),
  activities: z.number().min(0),
  shopping: z.number().min(0),
  miscellaneous: z.number().min(0),
});

export const AccommodationSuggestionSchema = z.object({
  name: z.string(),
  tier: z.enum(["Budget", "Mid-range", "Luxury"]),
  area: z.string(),
  estimatedPerNight: z.number().min(0),
  description: z.string(),
  mapsQuery: z.string(),
});

export const TransportationRecommendationSchema = z.object({
  mode: z.string(),
  details: z.string(),
  estimatedCost: z.string(),
});

export const TripItinerarySchema = z.object({
  tripTitle: z.string(),
  destination: z.string(),
  country: z.string(),
  overview: z.string(),
  highlights: z.array(z.string()).min(1),
  bestTravelTips: z.array(z.string()).min(1),
  currency: CurrencyEnum,
  totalBudget: z.number().positive(),
  estimatedTotalCost: z.number().min(0),
  remainingBudget: z.number(),
  budgetSummary: z.string(),
  budgetBreakdown: BudgetBreakdownSchema,
  accommodationSuggestions: z.array(AccommodationSuggestionSchema).min(1),
  transportationRecommendations: z
    .array(TransportationRecommendationSchema)
    .min(1),
  days: z.array(DayItinerarySchema).min(1),
  isDemo: z.boolean().default(false),
  provider: z.enum(["ollama", "openai", "demo"]).optional(),
  model: z.string().optional(),
  disclaimer: z.string(),
});
