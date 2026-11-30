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
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7A1A]">
            Explore Destinations
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F5F5] tracking-tight">
            Curated places to inspire your next trip
          </h1>
          <p className="text-sm text-[#A1A1AA] max-w-2xl">
            Browse top destinations with starting budget estimates, or jump
            straight into the AI planner for any city in the world.
          </p>
        </div>
        <Link
          href="/plan"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D] transition-colors shrink-0 self-start md:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          Plan Custom Destination
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="card-surface p-4 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by city, country, or vibe..."
            className="w-full rounded-xl bg-[#1C1C20] border border-[#29292E] focus:border-[#FF7A1A] focus:outline-none pl-10 pr-4 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#A1A1AA]/60"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedTag === tag
                  ? "bg-[#FF7A1A] text-[#0B0B0D] border-[#FF7A1A] font-semibold"
                  : "bg-[#1C1C20] text-[#A1A1AA] border-[#29292E] hover:text-[#F5F5F5]"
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
          <p className="text-base font-semibold text-[#F5F5F5]">
            No curated destinations matched &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-[#A1A1AA]">
            You can still generate a custom AI itinerary for any destination in
            the world.
          </p>
          <Link
            href={`/plan?destination=${encodeURIComponent(query)}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D]"
          >
            Plan {query || "Custom Trip"} with AI
          </Link>
        </div>
      )}
    </div>
  );
}
