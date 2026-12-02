import { NextResponse } from "next/server";
import { getOpenAIModel, isOpenAIConfigured } from "@/lib/openai/client";

export type AIServiceStatus = "live" | "demo" | "error";
export type IntegrationStatus = "connected" | "demo" | "error";

export async function GET() {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  const openaiConfigured = isOpenAIConfigured();
  const aiStatus: AIServiceStatus = openaiConfigured
    ? "live"
    : openaiKey
    ? "error"
    : "demo";

  const supabaseConfigured = Boolean(
    supabaseUrl &&
      supabaseAnon &&
      supabaseUrl.startsWith("https://") &&
      supabaseUrl !== "https://your-project-id.supabase.co" &&
      supabaseAnon !== "your_supabase_anon_key_here"
  );
  const authStatus: IntegrationStatus = supabaseConfigured
    ? "connected"
    : supabaseUrl && !supabaseUrl.startsWith("https://")
    ? "error"
    : "demo";

  const googleMapsConfigured = Boolean(
    mapsKey && mapsKey !== "your_google_maps_api_key_here"
  );
  const mapsStatus: IntegrationStatus = googleMapsConfigured
    ? "connected"
    : "demo";

  const allLive =
    aiStatus === "live" &&
    authStatus === "connected" &&
    mapsStatus === "connected";

  return NextResponse.json({
    mode: openaiConfigured ? "live" : "demo",
    allLive,
    openaiConfigured,
    openaiModel: getOpenAIModel(),
    googleMapsConfigured,
    supabaseConfigured,
    services: {
      ai: {
        status: aiStatus,
        model: getOpenAIModel(),
      },
      auth: {
        status: authStatus,
      },
      maps: {
        status: mapsStatus,
      },
    },
  });
}
