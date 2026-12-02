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
      return JSON.parse(slice);
    }
    throw new AIProviderError(
      "Local AI model returned malformed JSON. Please try generating again.",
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
  userPrompt: string
): Promise<string> {
  const baseUrl = getOllamaBaseUrl();
  const model = getOllamaModel();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);

  try {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        format: "json",
        options: {
          temperature: 0.7,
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
        "Ollama timed out after 90 seconds. First-time model loading on CPU can take a moment—please retry.",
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

  const systemPrompt = `You are VoyageAI, an expert travel planner.
Generate a realistic, geographically coherent ${input.days}-day itinerary for ${input.destination} in valid JSON ONLY.
Respect the total budget of ${input.budget} ${input.currency} for ${input.travelers} traveler(s).
Cluster nearby places each day. Never invent live bookings or guaranteed opening hours.
Sum of budgetBreakdown categories must equal estimatedTotalCost, and remainingBudget = totalBudget - estimatedTotalCost.
Output strictly valid JSON matching this schema:
{
  "tripTitle": "string",
  "destination": "${input.destination}",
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
    { "name": "string", "tier": "Budget" | "Mid-range" | "Luxury", "area": "string", "estimatedPerNight": number, "description": "string", "mapsQuery": "string" }
  ],
  "transportationRecommendations": [
    { "mode": "string", "details": "string", "estimatedCost": "string" }
  ],
  "days": [
    {
      "dayNumber": 1,
      "dayTitle": "string",
      "area": "string",
      "morning": [{ "id": "d1-m1", "name": "string", "description": "string", "category": "attraction"|"activity"|"restaurant"|"culture"|"nature"|"shopping"|"relaxation", "startTime": "09:30 AM", "duration": "2 hrs", "estimatedCost": number, "location": "string", "mapsQuery": "string" }],
      "afternoon": [...],
      "evening": [...],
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
  "disclaimer": "All prices, travel times, and venue suggestions are AI-generated estimates. Verify live pricing and hours before booking."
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

  const rawContent = await callOllamaChat(systemPrompt, userPrompt);
  const parsedJson = extractAndParseJSON(rawContent);

  const validated = TripItinerarySchema.safeParse({
    ...(parsedJson as Record<string, unknown>),
    isDemo: false,
    provider: "ollama",
    model,
  });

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

  const systemPrompt = `You are VoyageAI. Regenerate ONLY Day ${dayNumber} of a ${input.days}-day trip to ${input.destination} for ${input.travelers} traveler(s).
Target daily spend: ~${dailyBudgetTarget} ${input.currency}. Return ONLY valid JSON:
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
}`;

  const userPrompt = `Offer a fresh alternative itinerary for Day ${dayNumber} in ${input.destination}${
    currentArea ? ` (previously ${currentArea})` : ""
  }. Styles: ${input.travelStyles.join(", ") || "Balanced"}. Food: ${
    input.foodPreference || "No preference"
  }. Transport: ${input.transportationPreference || "No preference"}.`;

  const rawContent = await callOllamaChat(systemPrompt, userPrompt);
  const parsedJson = extractAndParseJSON(rawContent);

  const validated = DayItinerarySchema.safeParse(parsedJson);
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
