import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  Wallet,
  Compass,
  Map as MapIcon,
  Bookmark,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { FEATURED_DESTINATIONS } from "@/lib/utils/destinations";
import { DestinationCard } from "@/components/destination/DestinationCard";
import { HeroSearch } from "@/components/destination/HeroSearch";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Choose your destination",
    description:
      "Pick any city, island, or mountain region—or start from our curated inspiration cards.",
  },
  {
    step: "02",
    title: "Set your budget and preferences",
    description:
      "Specify your currency, group size, duration, accommodation tier, and travel style.",
  },
  {
    step: "03",
    title: "Let AI build your itinerary",
    description:
      "Get a geographically coherent day-by-day plan with meals, map markers, and cost estimates.",
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Itinerary Generator",
    description:
      "Realistic morning, afternoon, and evening schedules clustered by neighborhood so you spend less time in transit.",
  },
  {
    icon: Wallet,
    title: "Budget-Aware Planning",
    description:
      "Automatic category breakdowns across stays, dining, transit, and activities with clear estimate indicators.",
  },
  {
    icon: Compass,
    title: "Smart Recommendations",
    description:
      "Tailored restaurant suggestions for breakfast, lunch, and dinner alongside local logistics notes.",
  },
  {
    icon: MapIcon,
    title: "Interactive Maps",
    description:
      "Visualize attractions, restaurants, and activities on Google Maps with instant directions links.",
  },
  {
    icon: Bookmark,
    title: "Saved Trips Dashboard",
    description:
      "Save itineraries to your Supabase account, rename trips, regenerate individual days, and revisit anytime.",
  },
];

export default function HomePage() {
  const landingDestinations = FEATURED_DESTINATIONS.slice(0, 6);

  return (
    <div className="space-y-24 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#29292E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#151518] border border-[#29292E] text-xs font-medium text-[#FF914D]">
                <Sparkles className="w-3.5 h-3.5 text-[#FF7A1A]" />
                AI-Powered Travel Architecture
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F5F5] leading-[1.08]">
                Your next adventure,{" "}
                <span className="text-[#FF7A1A]">planned by AI.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#A1A1AA] max-w-xl leading-relaxed">
                Discover destinations, build personalized itineraries, and
                travel smarter with your AI-powered travel companion.
              </p>

              <HeroSearch />

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/plan"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#1C1C20] hover:bg-[#29292E] text-[#F5F5F5] border border-[#29292E] transition-colors"
                >
                  Open Full Trip Planner
                  <ArrowRight className="w-4 h-4 text-[#FF7A1A]" />
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors"
                >
                  Explore Destinations
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[#A1A1AA]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF7A1A]" />
                  Budget-aware estimates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF7A1A]" />
                  Interactive Google Maps
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF7A1A]" />
                  Instant Demo Mode
                </span>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-5">
              <div className="relative h-[380px] sm:h-[440px] rounded-3xl overflow-hidden border border-[#29292E] shadow-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=80"
                  alt="Scenic mountain lake destination"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 glass-panel rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#FF7A1A] font-semibold">
                      Sample AI Plan
                    </p>
                    <p className="text-sm font-semibold text-[#F5F5F5] mt-0.5">
                      5-Day Tokyo & Kyoto Cultural Route
                    </p>
                    <p className="text-xs text-[#A1A1AA]">
                      Clustered neighborhoods · 15 curated stops
                    </p>
                  </div>
                  <Link
                    href="/plan?destination=Tokyo%2C%20Japan&budget=1600&currency=USD&days=6"
                    className="shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D] transition-colors"
                  >
                    Try It
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Destination Inspiration */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7A1A]">
              Destination Inspiration
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">
              Popular places to start your journey
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FF7A1A] hover:text-[#FF914D] transition-colors"
          >
            View all destinations
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {landingDestinations.map((dest) => (
            <DestinationCard key={dest.slug} destination={dest} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7A1A]">
            How It Works
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">
            From idea to complete itinerary in three steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="card-surface p-6 space-y-3 relative overflow-hidden"
            >
              <span className="text-3xl font-bold text-[#FF7A1A]/25">
                {item.step}
              </span>
              <h3 className="text-lg font-semibold text-[#F5F5F5]">
                {item.title}
              </h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7A1A]">
            Built for Modern Travelers
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">
            Everything you need in one travel workspace
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card-surface p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF7A1A]/15 border border-[#FF7A1A]/30 flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#FF7A1A]" />
              </div>
              <h3 className="text-base font-semibold text-[#F5F5F5]">
                {title}
              </h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
