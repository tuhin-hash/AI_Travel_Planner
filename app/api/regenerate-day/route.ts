import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { TripFormInputSchema } from "@/lib/openai/schema";
import { regenerateDayWithAI } from "@/lib/openai/client";
import { checkRateLimit } from "@/lib/utils/rate-limit";

const RegenerateDayRequestSchema = z.object({
  input: TripFormInputSchema,
  dayNumber: z.number().int().min(1).max(30),
  currentArea: z.string().optional(),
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

    const result = await regenerateDayWithAI(
      parsed.data.input,
      parsed.data.dayNumber,
      parsed.data.currentArea
    );

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to regenerate day.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
