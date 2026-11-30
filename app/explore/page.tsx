"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { FEATURED_DESTINATIONS } from "@/lib/utils/destinations";
import { DestinationCard } from "@/components/destination/DestinationCard";
import { TravelStyle } from "@/types/trip";

const FILTER_TAGS: Array<"All" | TravelStyle> = [
  "All",
  "Beaches",
  "Culture",
  "Adventure",
  "Nature",
  "Food",
  "Luxury",
  "Relaxation",
];

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<"All" | TravelStyle>("All");

  const filtered = useMemo(() => {
    return FEATURED_DESTINATIONS.filter((dest) => {
      const matchesQuery =
        !query.trim() ||
        dest.name.toLowerCase().includes(query.toLowerCase()) ||
        dest.country.toLowerCase().includes(query.toLowerCase()) ||
        dest.shortDescription.toLowerCase().includes(query.toLowerCase());

      const matchesTag =
        selectedTag === "All" || dest.tags.includes(selectedTag);

      return matchesQuery && matchesTag;
    });
  }, [query, selectedTag]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            Explore Destinations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Curated places to inspire your next trip
          </h1>
          <p className="text-sm text-[#64748B] max-w-2xl">
            Browse top destinations with starting budget estimates, or jump
            straight into the AI planner for any city in the world.
          </p>
        </div>
        <Link
          href="/plan"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#F97316] hover:bg-[#EA580C] text-white transition-colors shrink-0 self-start md:self-auto shadow-sm"
        >
          <Sparkles className="w-4 h-4" strokeWidth={1.75} />
          Plan Custom Destination
        </Link>
      </div>

      {/* Search & Filter Chips */}
      <div className="card-surface p-4 space-y-4">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-4 top-3.5"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by city, country, or vibe..."
            className="w-full rounded-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedTag === tag
                  ? "bg-[#0F766E] text-white border-[#0F766E] font-semibold"
                  : "bg-[#FFFFFF] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A] hover:border-slate-300"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dest) => (
            <DestinationCard key={dest.slug} destination={dest} />
          ))}
        </div>
      ) : (
        <div className="card-surface p-12 text-center space-y-4">
          <p className="font-display text-base font-bold text-[#0F172A]">
            No curated destinations matched &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-[#64748B]">
            You can still generate a custom AI itinerary for any destination in
            the world.
          </p>
          <Link
            href={`/plan?destination=${encodeURIComponent(query)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#F97316] hover:bg-[#EA580C] text-white"
          >
            <Sparkles className="w-4 h-4" strokeWidth={1.75} />
            Plan {query || "Custom Trip"} with AI
          </Link>
        </div>
      )}
    </div>
  );
}
