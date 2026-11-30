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
      <div className="relative h-52 w-full overflow-hidden bg-slate-100">
        <Image
          src={destination.image}
          alt={`${destination.name}, ${destination.country}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#FFFFFF]/90 text-[#0F172A] backdrop-blur-sm shadow-sm">
            <Calendar className="w-3 h-3 text-[#0F766E]" strokeWidth={1.75} />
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
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-900/60 text-white backdrop-blur-sm">
            <Sun className="w-3 h-3 text-amber-300" strokeWidth={1.75} />
            {destination.bestTime}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm text-[#64748B] leading-relaxed">
            {destination.shortDescription}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {destination.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#64748B] font-medium">
              Est. starting from
            </p>
            <p className="font-display text-base font-bold text-[#0F172A]">
              {formatCurrency(destination.startingBudget, destination.currency)}
            </p>
          </div>
          <Link
            href={planHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-[#F0FDFA] hover:bg-[#0F766E] text-[#0F766E] hover:text-white border border-teal-200 hover:border-[#0F766E] transition-all"
          >
            Explore
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
