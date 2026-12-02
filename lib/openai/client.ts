import OpenAI from "openai";
import { DayItinerary, TripFormInput, TripItinerary } from "@/types/trip";
import { DayItinerarySchema, TripItinerarySchema } from "./schema";
import { generateDemoDay, generateDemoItinerary } from "./demo-data";

export function isOpenAIConfigured(): boolean {
  const key = process.env.OPENAI_API_KEY?.trim();
  return Boolean(key && key !== "your_openai_api_key_here");
}

export function getOpenAIModel(): string {
  return process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
}

function createOpenAIClient(): OpenAI {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    timeout: 45_000,
    maxRetries: 1,
  });
}

function normalizeBudgetConsistency(itinerary: TripItinerary, totalBudget: number): TripItinerary {
  const b = itinerary.budgetBreakdown;
  const sum =
    b.accommodation +
    b.food +
    b.transportation +
    b.activities +
    b.shopping +
    b.miscellaneous;

  return {
    ...itinerary,
    totalBudget,
    estimatedTotalCost: Math.round(sum),
    remainingBudget: Math.round(totalBudget - sum),
  };
}

function formatOpenAIError(err: unknown): Error {
  if (err && typeof err === "object") {
    const status = (err as { status?: number }).status;
    const code = (err as { code?: string }).code;
    const name = (err as { name?: string }).name;
    if (status === 401) {
      return new Error(
        "OpenAI authentication failed (invalid OPENAI_API_KEY). Check your server environment configuration."
      );
    }
    if (status === 429 || code === "insufficient_quota") {
      return new Error(
        "OpenAI quota or rate limit exceeded. Please check your OpenAI billing/usage or try again shortly."
      );
    }
    if (name === "APIConnectionTimeoutError" || code === "ETIMEDOUT") {
      return new Error(
        "OpenAI request timed out while building your itinerary. Please try again."
      );
    }
  }
  return err instanceof Error
    ? err
    : new Error("Failed to communicate with OpenAI API.");
}

export async function generateItineraryWithAI(
  input: TripFormInput,
  options?: { forceDemo?: boolean }
): Promise<TripItinerary> {
  if (options?.forceDemo || !isOpenAIConfigured()) {
    return generateDemoItinerary(input);
  }

  const systemPrompt = `You are VoyageAI, an expert travel planner and logistics architect.
Create a realistic, well-paced, geographically coherent day-by-day travel itinerary in valid JSON.

STRICT RULES:
1. Respect the user's total budget (${input.budget} ${input.currency}) for ${input.travelers} traveler(s) over ${input.days} day(s).
2. Cluster activities in the same neighborhood or area on each day. Never schedule geographically distant places on the same day.
3. Avoid overly packed schedules. Give realistic start times, durations, and meal breaks.
4. Clearly treat all costs as estimates. NEVER invent confirmed bookings, exact live ticket prices, guaranteed availability, or fabricated opening hours.
5. Every activity and meal MUST include a clean "mapsQuery" string suitable for Google Maps search (e.g., "Louvre Museum, Paris").
6. The sum of budgetBreakdown (accommodation + food + transportation + activities + shopping + miscellaneous) must equal estimatedTotalCost, and remainingBudget must equal totalBudget - estimatedTotalCost.
7. Output ONLY valid JSON matching the exact schema below.

JSON SCHEMA:
{
  "tripTitle": "string",
  "destination": "string",
  "country": "string",
  "overview": "string",
  "highlights": ["string"],
  "bestTravelTips": ["string"],
  "currency": "${input.currency}",
  "totalBudget": ${input.budget},
  "estimatedTotalCost": number,
  "remainingBudget": number,
  "budgetSummary": "string",
  "budgetBreakdown": {
    "accommodation": number,
    "food": number,
    "transportation": number,
    "activities": number,
    "shopping": number,
    "miscellaneous": number
  },
  "accommodationSuggestions": [
    {
      "name": "string",
      "tier": "Budget" | "Mid-range" | "Luxury",
      "area": "string",
      "estimatedPerNight": number,
      "description": "string",
      "mapsQuery": "string"
    }
  ],
  "transportationRecommendations": [
    {
      "mode": "string",
      "details": "string",
      "estimatedCost": "string"
    }
  ],
  "days": [
    {
      "dayNumber": number,
      "dayTitle": "string",
      "area": "string",
      "morning": [
        {
          "id": "string",
          "name": "string",
          "description": "string",
          "category": "attraction" | "activity" | "restaurant" | "culture" | "nature" | "shopping" | "relaxation",
          "startTime": "string",
          "duration": "string",
          "estimatedCost": number,
          "location": "string",
          "mapsQuery": "string"
        }
      ],
      "afternoon": [/* same activity shape */],
      "evening": [/* same activity shape */],
      "meals": {
        "breakfast": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": number, "location": "string", "mapsQuery": "string" },
        "lunch": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": number, "location": "string", "mapsQuery": "string" },
        "dinner": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": number, "location": "string", "mapsQuery": "string" }
      },
      "estimatedDailyExpense": number,
      "travelNotes": "string"
    }
  ],
  "isDemo": false,
  "disclaimer": "All prices, travel times, and venue suggestions are AI-generated estimates. Please verify live pricing, availability, and opening hours before booking."
}`;

  const userPrompt = `Plan a trip with these details:
- Destination: ${input.destination}
- Starting Location: ${input.startingLocation || "Not specified"}
- Total Budget: ${input.budget} ${input.currency}
- Duration: ${input.days} days
- Travelers: ${input.travelers}
- Travel Dates: ${input.startDate ? `${input.startDate} to ${input.endDate || "flexible"}` : "Flexible"}
- Travel Styles: ${input.travelStyles.length ? input.travelStyles.join(", ") : "Balanced"}
- Accommodation Preference: ${input.accommodationPreference}
- Food Preference: ${input.foodPreference || "No preference"}
- Transportation Preference: ${input.transportationPreference || "No preference"}
- Additional Preferences: ${input.additionalPreferences || "None"}

Generate all ${input.days} days completely.`;

  const openai = createOpenAIClient();

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: getOpenAIModel(),
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });
  } catch (err) {
    throw formatOpenAIError(err);
  }

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("OpenAI returned an empty response.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    throw new Error("OpenAI returned invalid JSON. Please try again.");
  }

  const validated = TripItinerarySchema.safeParse({
    ...(parsedJson as Record<string, unknown>),
    isDemo: false,
  });

  if (!validated.success) {
    throw new Error(
      `Generated itinerary failed validation: ${validated.error.issues[0]?.message ?? "Invalid structure"}`
    );
  }

  return normalizeBudgetConsistency(validated.data, input.budget);
}

export async function regenerateDayWithAI(
  input: TripFormInput,
  dayNumber: number,
  currentArea?: string
): Promise<{ day: DayItinerary; isDemo: boolean }> {
  if (!isOpenAIConfigured()) {
    return {
      day: generateDemoDay(input, dayNumber, currentArea),
      isDemo: true,
    };
  }

  const openai = createOpenAIClient();

  const dailyBudgetTarget = Math.round((input.budget * 0.88) / input.days);

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model: getOpenAIModel(),
      temperature: 0.85,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are VoyageAI. Regenerate ONLY Day ${dayNumber} of a ${input.days}-day trip to ${input.destination} for ${input.travelers} traveler(s).
Keep all activities geographically clustered, realistic, and within ~${dailyBudgetTarget} ${input.currency} estimated daily expense.
Return ONLY valid JSON matching DayItinerarySchema:
{
  "dayNumber": ${dayNumber},
  "dayTitle": "string",
  "area": "string",
  "morning": [{ "id": "string", "name": "string", "description": "string", "category": "attraction"|"activity"|"restaurant"|"culture"|"nature"|"shopping"|"relaxation", "startTime": "string", "duration": "string", "estimatedCost": number, "location": "string", "mapsQuery": "string" }],
  "afternoon": [...],
  "evening": [...],
  "meals": {
    "breakfast": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": number, "location": "string", "mapsQuery": "string" },
    "lunch": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": number, "location": "string", "mapsQuery": "string" },
    "dinner": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": number, "location": "string", "mapsQuery": "string" }
  },
  "estimatedDailyExpense": number,
  "travelNotes": "string"
}`,
        },
        {
          role: "user",
          content: `Offer a fresh alternative itinerary for Day ${dayNumber} in ${input.destination}${
            currentArea ? ` (previously ${currentArea})` : ""
          }. Styles: ${input.travelStyles.join(", ") || "Balanced"}. Food: ${
            input.foodPreference || "No preference"
          }. Transport: ${input.transportationPreference || "No preference"}.`,
        },
      ],
    });
  } catch (err) {
    throw formatOpenAIError(err);
  }

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("OpenAI returned an empty response for day regeneration.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("OpenAI returned invalid JSON for day regeneration.");
  }
  const validated = DayItinerarySchema.safeParse(parsed);
  if (!validated.success) {
    throw new Error("Regenerated day failed schema validation.");
  }

  return { day: validated.data, isDemo: false };
}
