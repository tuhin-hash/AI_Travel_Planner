import { DayItinerary, TripFormInput, TripItinerary } from "@/types/trip";
import { DayItinerarySchema, TripItinerarySchema } from "@/lib/openai/schema";
import { generateDemoDay, generateDemoItinerary } from "@/lib/openai/demo-data";
import {
  generateItineraryWithAI as generateWithOpenAI,
  isOpenAIConfigured,
  regenerateDayWithAI as regenerateDayWithOpenAI,
} from "@/lib/openai/client";

export type AIProviderType = "ollama" | "openai" | "demo";

export interface OllamaHealthResult {
  reachable: boolean;
  modelInstalled: boolean;
  availableModels: string[];
  baseUrl: string;
  model: string;
  error?: string;
}

export class AIProviderError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "AIProviderError";
    this.statusCode = statusCode;
  }
}

export function getAIProvider(): AIProviderType {
  const raw = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (raw === "openai") return "openai";
  if (raw === "demo") return "demo";
  return "ollama";
}

export function getOllamaBaseUrl(): string {
  return (
    process.env.OLLAMA_BASE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:11434"
  );
}

export function getOllamaModel(): string {
  return process.env.OLLAMA_MODEL?.trim() || "llama3.2:3b";
}

export async function checkOllamaHealth(): Promise<OllamaHealthResult> {
  const baseUrl = getOllamaBaseUrl();
  const model = getOllamaModel();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch(`${baseUrl}/api/tags`, {
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        reachable: false,
        modelInstalled: false,
        availableModels: [],
        baseUrl,
        model,
        error: `Ollama returned HTTP ${res.status}.`,
      };
    }

    const data = (await res.json()) as {
      models?: Array<{ name?: string }>;
    };

    const availableModels = (data.models ?? [])
      .map((m) => m.name)
      .filter((n): n is string => Boolean(n));

    const modelInstalled = availableModels.some(
      (name) => name === model || name.startsWith(`${model}:`)
    );

    return {
      reachable: true,
      modelInstalled,
      availableModels,
      baseUrl,
      model,
      error: modelInstalled
        ? undefined
        : `Model "${model}" is not installed. Run: ollama pull ${model}`,
    };
  } catch {
    return {
      reachable: false,
      modelInstalled: false,
      availableModels: [],
      baseUrl,
      model,
      error: `Ollama is not running at ${baseUrl}. Start Ollama to enable local AI.`,
    };
  } finally {
    clearTimeout(timer);
  }
}

export function extractAndParseJSON(rawText: string): unknown {
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(unfenced);
  } catch {
    const firstBrace = unfenced.indexOf("{");
    const lastBrace = unfenced.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const slice = unfenced.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(slice);
      } catch {
        // Fall through to AIProviderError(502)
      }
    }
    throw new AIProviderError(
      "Local AI model returned malformed or incomplete JSON. Please try generating again.",
      502
    );
  }
}

function normalizeBudgetConsistency(
  itinerary: TripItinerary,
  totalBudget: number
): TripItinerary {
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

async function callOllamaChat(
  systemPrompt: string,
  userPrompt: string,
  numCtx = 2560
): Promise<string> {
  const baseUrl = getOllamaBaseUrl();
  const model = getOllamaModel();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 300_000);

  try {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        format: "json",
        keep_alive: "10m",
        options: {
          temperature: 0.6,
          num_ctx: numCtx,
          num_predict: 2800,
        },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      if (res.status === 404 || errText.toLowerCase().includes("not found")) {
        throw new AIProviderError(
          `Ollama model "${model}" is not installed. Run "ollama pull ${model}" in your terminal and retry.`,
          503
        );
      }
      throw new AIProviderError(
        `Ollama returned an error (HTTP ${res.status}). ${errText}`.trim(),
        502
      );
    }

    const data = (await res.json()) as {
      message?: { content?: string };
    };

    const content = data.message?.content;
    if (!content) {
      throw new AIProviderError(
        "Ollama returned an empty response. Please try again.",
        502
      );
    }

    return content;
  } catch (err) {
    if (err instanceof AIProviderError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new AIProviderError(
        "Ollama timed out after 180 seconds. Local CPU generation for long trips can take a couple minutes—try fewer days or retry.",
        504
      );
    }
    throw new AIProviderError(
      `Cannot connect to Ollama at ${baseUrl}. Make sure Ollama is installed and running on your computer.`,
      503
    );
  } finally {
    clearTimeout(timer);
  }
}

function toFiniteNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.round(value));
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/[^0-9.-]/g, "");
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return Math.max(0, Math.round(parsed));
  }
  return fallback;
}

function toStringValue(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value.trim() || fallback;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return fallback;
}

function toStringArray(value: unknown, fallback: string[]): string[] {
  if (Array.isArray(value)) {
    const items = value
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          const obj = item as Record<string, unknown>;
          return toStringValue(obj.name ?? obj.title ?? obj.tip ?? "");
        }
        return "";
      })
      .filter(Boolean);
    return items.length > 0 ? items : fallback;
  }
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return fallback;
}

const VALID_CATEGORIES = new Set([
  "attraction",
  "activity",
  "restaurant",
  "culture",
  "nature",
  "shopping",
  "relaxation",
]);

function normalizeCategory(
  value: unknown
):
  | "attraction"
  | "activity"
  | "restaurant"
  | "culture"
  | "nature"
  | "shopping"
  | "relaxation" {
  const s = toStringValue(value).toLowerCase();
  if (VALID_CATEGORIES.has(s)) {
    return s as
      | "attraction"
      | "activity"
      | "restaurant"
      | "culture"
      | "nature"
      | "shopping"
      | "relaxation";
  }
  if (s.includes("food") || s.includes("din") || s.includes("cafe") || s.includes("eat")) {
    return "restaurant";
  }
  if (s.includes("museum") || s.includes("histor") || s.includes("art")) {
    return "culture";
  }
  if (s.includes("park") || s.includes("garden") || s.includes("beach")) {
    return "nature";
  }
  if (s.includes("shop") || s.includes("market")) return "shopping";
  if (s.includes("relax") || s.includes("spa") || s.includes("stroll")) {
    return "relaxation";
  }
  if (s.includes("sight") || s.includes("landmark") || s.includes("tour")) {
    return "attraction";
  }
  return "activity";
}

function normalizeTier(value: unknown): "Budget" | "Mid-range" | "Luxury" {
  const s = toStringValue(value).toLowerCase();
  if (s.includes("lux")) return "Luxury";
  if (s.includes("mid")) return "Mid-range";
  return "Budget";
}

function coerceActivity(
  raw: unknown,
  destination: string,
  dayNumber: number,
  slot: string,
  index: number
) {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const name = toStringValue(obj.name, `${destination} Stop ${index + 1}`);
  return {
    id: toStringValue(obj.id, `ollama-d${dayNumber}-${slot}-${index + 1}`),
    name,
    description: toStringValue(
      obj.description,
      `Explore ${name} in ${destination}.`
    ),
    category: normalizeCategory(obj.category),
    startTime: toStringValue(
      obj.startTime,
      slot === "m" ? "09:30 AM" : slot === "a" ? "02:00 PM" : "06:30 PM"
    ),
    duration: toStringValue(obj.duration, "2 hrs"),
    estimatedCost: toFiniteNumber(obj.estimatedCost, 0),
    location: toStringValue(obj.location, destination),
    mapsQuery: toStringValue(obj.mapsQuery, `${name}, ${destination}`),
  };
}

function coerceMeal(raw: unknown, destination: string, mealType: string) {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const name = toStringValue(obj.name, `Local ${mealType} Spot`);
  return {
    name,
    cuisine: toStringValue(obj.cuisine, "Local Cuisine"),
    description: toStringValue(
      obj.description,
      `Recommended ${mealType.toLowerCase()} option in ${destination}.`
    ),
    estimatedCost: toFiniteNumber(obj.estimatedCost, 0),
    location: toStringValue(obj.location, destination),
    mapsQuery: toStringValue(obj.mapsQuery, `${name}, ${destination}`),
  };
}

function coerceDay(
  raw: unknown,
  destination: string,
  fallbackDayNumber: number
) {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const dayNumber = Math.max(
    1,
    toFiniteNumber(obj.dayNumber, fallbackDayNumber) || fallbackDayNumber
  );
  const mealsObj = (
    obj.meals && typeof obj.meals === "object" ? obj.meals : {}
  ) as Record<string, unknown>;

  const morning = Array.isArray(obj.morning)
    ? obj.morning.map((a, i) => coerceActivity(a, destination, dayNumber, "m", i))
    : [];
  const afternoon = Array.isArray(obj.afternoon)
    ? obj.afternoon.map((a, i) =>
        coerceActivity(a, destination, dayNumber, "a", i)
      )
    : [];
  const evening = Array.isArray(obj.evening)
    ? obj.evening.map((a, i) => coerceActivity(a, destination, dayNumber, "e", i))
    : [];

  return {
    dayNumber,
    dayTitle: toStringValue(obj.dayTitle, `Day ${dayNumber} in ${destination}`),
    area: toStringValue(obj.area, destination),
    morning,
    afternoon,
    evening,
    meals: {
      breakfast: coerceMeal(mealsObj.breakfast, destination, "Breakfast"),
      lunch: coerceMeal(mealsObj.lunch, destination, "Lunch"),
      dinner: coerceMeal(mealsObj.dinner, destination, "Dinner"),
    },
    estimatedDailyExpense: toFiniteNumber(obj.estimatedDailyExpense, 0),
    travelNotes: toStringValue(
      obj.travelNotes,
      "Allow buffer time between stops and verify venue hours locally."
    ),
  };
}

function coerceItinerary(
  raw: unknown,
  input: TripFormInput,
  model: string
): Record<string, unknown> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const bb = (
    obj.budgetBreakdown && typeof obj.budgetBreakdown === "object"
      ? obj.budgetBreakdown
      : {}
  ) as Record<string, unknown>;

  const rawDays = Array.isArray(obj.days) ? obj.days : [];
  const days = rawDays.map((d, idx) => coerceDay(d, input.destination, idx + 1));

  const rawStays = Array.isArray(obj.accommodationSuggestions)
    ? obj.accommodationSuggestions
    : [];
  const accommodationSuggestions =
    rawStays.length > 0
      ? rawStays.map((s) => {
          const st = (s && typeof s === "object" ? s : {}) as Record<
            string,
            unknown
          >;
          const name = toStringValue(
            st.name,
            `${input.destination} Central Stay`
          );
          return {
            name,
            tier: normalizeTier(st.tier),
            area: toStringValue(st.area, input.destination),
            estimatedPerNight: toFiniteNumber(st.estimatedPerNight, 0),
            description: toStringValue(
              st.description,
              `Suggested ${input.accommodationPreference} accommodation in ${input.destination}.`
            ),
            mapsQuery: toStringValue(st.mapsQuery, `${name}, ${input.destination}`),
          };
        })
      : [
          {
            name: `${input.destination} Central Stay`,
            tier: normalizeTier(input.accommodationPreference),
            area: input.destination,
            estimatedPerNight: Math.round((input.budget * 0.35) / input.days),
            description: `Recommended ${input.accommodationPreference} area stay in ${input.destination}.`,
            mapsQuery: `${input.destination}`,
          },
        ];

  const rawTransport = Array.isArray(obj.transportationRecommendations)
    ? obj.transportationRecommendations
    : [];
  const transportationRecommendations =
    rawTransport.length > 0
      ? rawTransport.map((t) => {
          const tr = (t && typeof t === "object" ? t : {}) as Record<
            string,
            unknown
          >;
          return {
            mode: toStringValue(tr.mode, "Local Public Transit & Walking"),
            details: toStringValue(
              tr.details,
              `Convenient local transit options around ${input.destination}.`
            ),
            estimatedCost: toStringValue(tr.estimatedCost, "Moderate estimate"),
          };
        })
      : [
          {
            mode: "Public Transit & Walking",
            details: `Use local transit and walking to move between ${input.destination} neighborhoods.`,
            estimatedCost: "Low daily estimate",
          },
        ];

  return {
    tripTitle: toStringValue(
      obj.tripTitle,
      `${input.days}-Day ${input.destination} Itinerary`
    ),
    destination: toStringValue(obj.destination, input.destination),
    country: toStringValue(obj.country, ""),
    overview: toStringValue(
      obj.overview,
      `A ${input.days}-day itinerary for ${input.travelers} traveler(s) in ${input.destination}.`
    ),
    highlights: toStringArray(obj.highlights, [
      `Exploring ${input.destination}`,
    ]),
    bestTravelTips: toStringArray(obj.bestTravelTips, [
      "Verify venue opening hours and local transit schedules ahead of time.",
    ]),
    currency: input.currency,
    totalBudget: input.budget,
    estimatedTotalCost: toFiniteNumber(obj.estimatedTotalCost, 0),
    remainingBudget: input.budget - toFiniteNumber(obj.estimatedTotalCost, 0),
    budgetSummary: toStringValue(
      obj.budgetSummary,
      `Estimated allocation for ${input.days} days in ${input.destination}. All figures are estimates.`
    ),
    budgetBreakdown: {
      accommodation: toFiniteNumber(bb.accommodation, 0),
      food: toFiniteNumber(bb.food, 0),
      transportation: toFiniteNumber(bb.transportation, 0),
      activities: toFiniteNumber(bb.activities, 0),
      shopping: toFiniteNumber(bb.shopping, 0),
      miscellaneous: toFiniteNumber(bb.miscellaneous, 0),
    },
    accommodationSuggestions,
    transportationRecommendations,
    days,
    isDemo: false,
    provider: "ollama",
    model,
    disclaimer: toStringValue(
      obj.disclaimer,
      "All prices, travel times, and venue suggestions are AI-generated estimates. Verify live pricing and hours before booking."
    ),
  };
}

export async function generateItinerary(
  input: TripFormInput,
  options?: { forceDemo?: boolean }
): Promise<TripItinerary> {
  if (options?.forceDemo) {
    return generateDemoItinerary(input);
  }

  const provider = getAIProvider();

  if (provider === "demo") {
    return generateDemoItinerary(input);
  }

  if (provider === "openai") {
    if (!isOpenAIConfigured()) {
      throw new AIProviderError(
        "AI_PROVIDER is set to openai, but OPENAI_API_KEY is missing.",
        503
      );
    }
    const result = await generateWithOpenAI(input);
    return {
      ...result,
      provider: "openai",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
    };
  }

  // Default: Ollama local AI (never triggers OpenAI API calls)
  const model = getOllamaModel();

  const systemPrompt = `You are VoyageAI. Generate a ${input.days}-day itinerary for ${input.destination} in compact JSON ONLY.
Rules: max 10 words per description; 1 activity each for morning/afternoon/evening; 2 highlights; 2 bestTravelTips; 2 accommodationSuggestions; 2 transportationRecommendations.
Budget: ${input.budget} ${input.currency} for ${input.travelers} traveler(s).
JSON keys required:
{
  "tripTitle": "string",
  "country": "string",
  "overview": "string",
  "highlights": ["string"],
  "bestTravelTips": ["string"],
  "budgetSummary": "string",
  "budgetBreakdown": { "accommodation": 0, "food": 0, "transportation": 0, "activities": 0, "shopping": 0, "miscellaneous": 0 },
  "accommodationSuggestions": [{ "name": "string", "tier": "Budget"|"Mid-range"|"Luxury", "area": "string", "estimatedPerNight": 0, "description": "string" }],
  "transportationRecommendations": [{ "mode": "string", "details": "string", "estimatedCost": "string" }],
  "days": [{
    "dayNumber": 1,
    "dayTitle": "string",
    "area": "string",
    "morning": [{ "name": "string", "description": "string", "category": "attraction"|"culture"|"nature"|"shopping"|"relaxation"|"activity", "startTime": "09:30 AM", "duration": "2 hrs", "estimatedCost": 0, "location": "string" }],
    "afternoon": [{ "name": "string", "description": "string", "category": "attraction", "startTime": "02:00 PM", "duration": "2 hrs", "estimatedCost": 0, "location": "string" }],
    "evening": [{ "name": "string", "description": "string", "category": "relaxation", "startTime": "06:30 PM", "duration": "1.5 hrs", "estimatedCost": 0, "location": "string" }],
    "meals": {
      "breakfast": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": 0, "location": "string" },
      "lunch": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": 0, "location": "string" },
      "dinner": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": 0, "location": "string" }
    },
    "estimatedDailyExpense": 0,
    "travelNotes": "string"
  }]
}`;

  const userPrompt = `Destination: ${input.destination}
Starting Location: ${input.startingLocation || "Not specified"}
Budget: ${input.budget} ${input.currency}
Days: ${input.days}
Travelers: ${input.travelers}
Dates: ${input.startDate ? `${input.startDate} to ${input.endDate || "flexible"}` : "Flexible"}
Styles: ${input.travelStyles.join(", ") || "Balanced"}
Accommodation: ${input.accommodationPreference}
Food: ${input.foodPreference || "No preference"}
Transport: ${input.transportationPreference || "No preference"}
Notes: ${input.additionalPreferences || "None"}`;

  const rawContent = await callOllamaChat(
    systemPrompt,
    userPrompt,
    input.days > 5 ? 4096 : 2560
  );
  const parsedJson = extractAndParseJSON(rawContent);
  const coerced = coerceItinerary(parsedJson, input, model);

  const validated = TripItinerarySchema.safeParse(coerced);

  if (!validated.success) {
    throw new AIProviderError(
      `Local AI output failed validation: ${
        validated.error.issues[0]?.message ?? "Invalid itinerary structure"
      }. Please retry.`,
      502
    );
  }

  return normalizeBudgetConsistency(validated.data, input.budget);
}

export async function regenerateDay(
  input: TripFormInput,
  dayNumber: number,
  currentArea?: string,
  options?: { forceDemo?: boolean }
): Promise<{
  day: DayItinerary;
  isDemo: boolean;
  provider: AIProviderType;
  model: string;
}> {
  if (options?.forceDemo) {
    return {
      day: generateDemoDay(input, dayNumber, currentArea),
      isDemo: true,
      provider: "demo",
      model: "local-demo-template",
    };
  }

  const provider = getAIProvider();

  if (provider === "demo") {
    return {
      day: generateDemoDay(input, dayNumber, currentArea),
      isDemo: true,
      provider: "demo",
      model: "local-demo-template",
    };
  }

  if (provider === "openai") {
    if (!isOpenAIConfigured()) {
      throw new AIProviderError(
        "AI_PROVIDER is set to openai, but OPENAI_API_KEY is missing.",
        503
      );
    }
    const res = await regenerateDayWithOpenAI(input, dayNumber, currentArea);
    return {
      ...res,
      provider: "openai",
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
    };
  }

  // Default: Ollama local AI
  const model = getOllamaModel();
  const dailyBudgetTarget = Math.round((input.budget * 0.88) / input.days);

  const systemPrompt = `You are VoyageAI. Regenerate Day ${dayNumber} for ${input.destination} (${input.travelers} travelers, ~${dailyBudgetTarget} ${input.currency} daily spend) in compact JSON ONLY. Max 10 words per description; 1 activity per slot.
{
  "dayNumber": ${dayNumber},
  "dayTitle": "string",
  "area": "string",
  "morning": [{ "name": "string", "description": "string", "category": "attraction"|"culture"|"nature"|"shopping"|"relaxation"|"activity", "startTime": "09:30 AM", "duration": "2 hrs", "estimatedCost": 0, "location": "string" }],
  "afternoon": [{ "name": "string", "description": "string", "category": "attraction", "startTime": "02:00 PM", "duration": "2 hrs", "estimatedCost": 0, "location": "string" }],
  "evening": [{ "name": "string", "description": "string", "category": "relaxation", "startTime": "06:30 PM", "duration": "1.5 hrs", "estimatedCost": 0, "location": "string" }],
  "meals": {
    "breakfast": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": 0, "location": "string" },
    "lunch": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": 0, "location": "string" },
    "dinner": { "name": "string", "cuisine": "string", "description": "string", "estimatedCost": 0, "location": "string" }
  },
  "estimatedDailyExpense": 0,
  "travelNotes": "string"
}`;

  const userPrompt = `Offer a fresh alternative itinerary for Day ${dayNumber} in ${input.destination}${
    currentArea ? ` (previously ${currentArea})` : ""
  }. Styles: ${input.travelStyles.join(", ") || "Balanced"}. Food: ${
    input.foodPreference || "No preference"
  }. Transport: ${input.transportationPreference || "No preference"}.`;

  const rawContent = await callOllamaChat(
    systemPrompt,
    userPrompt,
    input.days > 5 ? 4096 : 2560
  );
  const parsedJson = extractAndParseJSON(rawContent);
  const coercedDay = coerceDay(parsedJson, input.destination, dayNumber);

  const validated = DayItinerarySchema.safeParse(coercedDay);
  if (!validated.success) {
    throw new AIProviderError(
      "Regenerated day from Ollama failed schema validation. Please retry.",
      502
    );
  }

  return {
    day: validated.data,
    isDemo: false,
    provider: "ollama",
    model,
  };
}
