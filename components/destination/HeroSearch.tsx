"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles, ArrowRight } from "lucide-react";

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
      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl sm:rounded-full bg-surface border border-border shadow-lg shadow-slate-900/5 dark:shadow-black/30 max-w-xl focus-within:border-brand transition-colors"
    >
      <div className="relative flex-1 flex items-center">
        <Search
          className="w-4 h-4 text-muted ml-3.5 shrink-0"
          strokeWidth={1.75}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Where to? (e.g., Tokyo, Goa, Paris)"
          aria-label="Search destination"
          className="w-full bg-transparent px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:outline-none"
        />
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl sm:rounded-full text-sm font-semibold bg-accent hover:bg-accent-hover text-accent-fg transition-colors shrink-0 shadow-sm"
      >
        <Sparkles className="w-4 h-4" strokeWidth={1.75} />
        Start Planning
        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
      </button>
    </form>
  );
}
