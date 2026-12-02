import { NextResponse } from "next/server";
import { getOpenAIModel, isOpenAIConfigured } from "@/lib/openai/client";
import {
  checkOllamaHealth,
  getAIProvider,
  getOllamaModel,
} from "@/lib/ai/provider";

export type AIServiceStatus = "live" | "demo" | "error";
export type IntegrationStatus = "connected" | "demo" | "error";

export async function GET() {
  const aiProvider = getAIProvider();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  let aiStatus: AIServiceStatus = "demo";
  let aiModel = getOllamaModel();
  let aiLabel = "Demo Mode";
  let aiHint: string | undefined;

  if (aiProvider === "ollama") {
    const ollama = await checkOllamaHealth();
    aiModel = ollama.model;
    if (ollama.reachable && ollama.modelInstalled) {
      aiStatus = "live";
      aiLabel = "Ollama Connected";
    } else if (ollama.reachable && !ollama.modelInstalled) {
      aiStatus = "error";
      aiLabel = "Model Missing";
      aiHint = `Run: ollama pull ${ollama.model}`;
    } else {
      aiStatus = "error";
      aiLabel = "Ollama Offline";
      aiHint = `Start Ollama (${ollama.baseUrl}) or use Demo Mode.`;
    }
  } else if (aiProvider === "openai") {
    aiModel = getOpenAIModel();
    if (isOpenAIConfigured()) {
      aiStatus = "live";
      aiLabel = "OpenAI Connected";
    } else if (openaiKey) {
      aiStatus = "error";
      aiLabel = "Invalid Key";
      aiHint = "Check OPENAI_API_KEY in .env.local.";
    } else {
      aiStatus = "error";
      aiLabel = "Key Missing";
      aiHint = "Add OPENAI_API_KEY or switch AI_PROVIDER=ollama.";
    }
  } else {
    aiStatus = "demo";
    aiModel = "local-demo-template";
    aiLabel = "Demo Mode";
  }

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

  const mapsStatus: IntegrationStatus = "connected";
  const allLive = aiStatus === "live" && authStatus === "connected";

  return NextResponse.json({
    mode: aiStatus === "live" ? "live" : aiStatus === "demo" ? "demo" : "error",
    aiProvider,
    allLive,
    openaiConfigured: aiProvider === "openai" && isOpenAIConfigured(),
    supabaseConfigured,
    mapProvider: "OpenStreetMap · Leaflet · OSRM",
    services: {
      ai: {
        status: aiStatus,
        provider: aiProvider,
        model: aiModel,
        label: aiLabel,
        hint: aiHint,
      },
      auth: {
        status: authStatus,
      },
      maps: {
        status: mapsStatus,
        provider: "OpenStreetMap (Free)",
      },
    },
  });
}
