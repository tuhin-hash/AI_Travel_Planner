import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { TripFormInputSchema } from "@/lib/openai/schema";
import { AIProviderError, regenerateDay } from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/utils/rate-limit";

const RegenerateDayRequestSchema = z.object({
  input: TripFormInputSchema,
  dayNumber: z.number().int().min(1).max(30),
  currentArea: z.string().optional(),
  forceDemo: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "anonymous";

    if (!checkRateLimit(`regen:${ip}`, 20, 60_000)) {
      return NextResponse.json(
        { error: "Too many day regeneration requests. Please wait a minute." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsed = RegenerateDayRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid day regeneration request." },
        { status: 400 }
      );
    }

    const result = await regenerateDay(
      parsed.data.input,
      parsed.data.dayNumber,
      parsed.data.currentArea,
      { forceDemo: parsed.data.forceDemo }
    );

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof AIProviderError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to regenerate day.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
