import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin, Calendar, Sun } from "lucide-react";
import { DestinationInfo } from "@/lib/utils/destinations";
import { formatCurrency } from "@/lib/utils/format";

interface DestinationCardProps {
  destination: DestinationInfo;
}

export function DestinationCard({ destination }: DestinationCardProps) {
  const planHref = `/plan?destination=${encodeURIComponent(
    `${destination.name}, ${destination.country}`
  )}&budget=${destination.startingBudget}&currency=${
    destination.currency
  }&days=${destination.recommendedDays}`;

  return (
    <div className="group card-surface-hover overflow-hidden flex flex-col">
      <div className="relative h-52 w-full overflow-hidden bg-surface-subtle">
        <Image
          src={destination.image}
          alt={`${destination.name}, ${destination.country}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-surface/90 text-foreground backdrop-blur-sm shadow-sm border border-border/60">
            <Calendar className="w-3 h-3 text-brand" strokeWidth={1.75} />
            {destination.recommendedDays} days
          </span>
        </div>
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-1 text-xs text-teal-200 font-medium mb-0.5">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{destination.country}</span>
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              {destination.name}
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-900/70 text-white backdrop-blur-sm">
            <Sun className="w-3 h-3 text-amber-300" strokeWidth={1.75} />
            {destination.bestTime}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm text-muted leading-relaxed">
            {destination.shortDescription}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {destination.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-subtle text-muted border border-border"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted font-medium">
              Est. starting from
            </p>
            <p className="font-display text-base font-bold text-foreground">
              {formatCurrency(destination.startingBudget, destination.currency)}
            </p>
          </div>
          <Link
            href={planHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-ai-teal hover:bg-brand text-brand hover:text-brand-fg border border-ai-teal-border hover:border-brand transition-all"
          >
            Explore
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
