import { NextRequest, NextResponse } from "next/server";
import { TripFormInputSchema } from "@/lib/openai/schema";
import { generateItineraryWithAI } from "@/lib/openai/client";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "anonymous";

    if (!checkRateLimit(`generate:${ip}`, 10, 60_000)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute and try again." },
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

    const rawBody = body as Record<string, unknown>;
    const forceDemo = rawBody?.forceDemo === true;
    const parsed = TripFormInputSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid trip parameters.",
          details: parsed.error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const itinerary = await generateItineraryWithAI(parsed.data, { forceDemo });

    return NextResponse.json({
      itinerary,
      input: parsed.data,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate trip itinerary.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
