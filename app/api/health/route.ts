import { NextResponse } from "next/server";
import { getOpenAIModel, isOpenAIConfigured } from "@/lib/openai/client";

export async function GET() {
  const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const openaiConfigured = isOpenAIConfigured();

  return NextResponse.json({
    mode: openaiConfigured ? "live" : "demo",
    openaiConfigured,
    openaiModel: getOpenAIModel(),
    googleMapsConfigured: Boolean(
      mapsKey && mapsKey !== "your_google_maps_api_key_here"
    ),
    supabaseConfigured: Boolean(
      supabaseUrl &&
        supabaseAnon &&
        supabaseUrl !== "https://your-project-id.supabase.co" &&
        supabaseAnon !== "your_supabase_anon_key_here"
    ),
  });
}
