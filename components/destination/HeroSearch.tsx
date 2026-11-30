"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/plan");
      return;
    }
    router.push(`/plan?destination=${encodeURIComponent(trimmed)}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2 rounded-2xl glass-panel shadow-2xl max-w-xl"
    >
      <div className="relative flex-1 flex items-center">
        <Search className="w-4 h-4 text-[#A1A1AA] ml-3 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Where to? (e.g., Tokyo, Goa, Paris)"
          aria-label="Search destination"
          className="w-full bg-transparent px-3 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#A1A1AA] focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D] transition-colors shrink-0"
      >
        Start Planning
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}
