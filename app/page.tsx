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
  Plane,
} from "lucide-react";
import { FEATURED_DESTINATIONS } from "@/lib/utils/destinations";
import { DestinationCard } from "@/components/destination/DestinationCard";
import { HeroSearch } from "@/components/destination/HeroSearch";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Choose your destination",
    description:
      "Pick any city, island, or mountain region—or start from our curated coastal and cultural inspiration cards.",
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
      "Get a geographically coherent day-by-day plan with meals, map markers, and transparent cost estimates.",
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
  {
    icon: Plane,
    title: "Logistics & Transit Notes",
    description:
      "Clear local transportation guidance and neighborhood clustering without fabricated live bookings.",
  },
];

export default function HomePage() {
  const landingDestinations = FEATURED_DESTINATIONS.slice(0, 6);

  return (
    <div className="space-y-24 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-b from-[#F0FDFA]/70 via-[#F8FAFC] to-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-xs font-semibold text-[#EA580C]">
                <Sparkles className="w-3.5 h-3.5 text-[#F97316]" strokeWidth={1.75} />
                AI-Powered Travel Architecture
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0F172A] leading-[1.08]">
                Your next adventure,{" "}
                <span className="text-[#0F766E]">planned by AI.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] max-w-xl leading-relaxed">
                Discover destinations, build personalized itineraries, and
                travel smarter with your AI-powered travel companion.
              </p>

              <HeroSearch />

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/plan"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white transition-colors shadow-sm"
                >
                  Open Full Trip Planner
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-[#FFFFFF] hover:bg-slate-50 text-[#0F172A] border border-[#E2E8F0] transition-colors"
                >
                  Explore Destinations
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#0F766E]"
                    strokeWidth={1.75}
                  />
                  Budget-aware estimates
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#0F766E]"
                    strokeWidth={1.75}
                  />
                  Interactive Google Maps
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#F97316]"
                    strokeWidth={1.75}
                  />
                  Instant Demo Mode
                </span>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-5">
              <div className="relative h-[380px] sm:h-[440px] rounded-3xl overflow-hidden border border-[#E2E8F0] shadow-xl shadow-slate-900/10">
                <Image
                  src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=80"
                  alt="Scenic mountain lake destination"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 glass-panel rounded-2xl p-4 flex items-center justify-between gap-4 shadow-lg">
                  <div>
                    <p className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#EA580C] font-bold">
                      <Sparkles className="w-3 h-3" strokeWidth={1.75} />
                      AI Sample Plan
                    </p>
                    <p className="font-display text-sm font-bold text-[#0F172A] mt-0.5">
                      6-Day Tokyo Cultural &amp; Food Route
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Clustered neighborhoods · 15 curated stops
                    </p>
                  </div>
                  <Link
                    href="/plan?destination=Tokyo%2C%20Japan&budget=1600&currency=USD&days=6"
                    className="shrink-0 px-4 py-2 rounded-full text-xs font-semibold bg-[#F97316] hover:bg-[#EA580C] text-white transition-colors"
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
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Destination Inspiration
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1">
              Popular places to start your journey
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:text-[#115E59] transition-colors"
          >
            View all destinations
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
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
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            How It Works
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1">
            From idea to complete itinerary in three steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="card-surface p-6 space-y-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F0FDFA] border border-teal-200 font-display text-sm font-extrabold text-[#0F766E]">
                {item.step}
              </span>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                {item.title}
              </h3>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            Built for Modern Travelers
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1">
            Everything you need in one travel workspace
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card-surface p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] border border-teal-200 flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#0F766E]" strokeWidth={1.5} />
              </div>
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                {title}
              </h3>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
