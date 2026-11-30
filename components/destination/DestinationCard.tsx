import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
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
      <div className="relative h-52 w-full overflow-hidden bg-[#1C1C20]">
        <Image
          src={destination.image}
          alt={`${destination.name}, ${destination.country}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/20 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-1 text-xs text-[#FF914D] font-medium mb-0.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{destination.country}</span>
            </div>
            <h3 className="text-xl font-bold text-[#F5F5F5]">
              {destination.name}
            </h3>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#0B0B0D]/75 border border-[#29292E] text-[#F5F5F5] backdrop-blur-sm">
            {destination.recommendedDays} days
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            {destination.shortDescription}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {destination.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1C1C20] text-[#A1A1AA] border border-[#29292E]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#29292E] flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">
              Est. starting from
            </p>
            <p className="text-base font-semibold text-[#F5F5F5]">
              {formatCurrency(destination.startingBudget, destination.currency)}
            </p>
          </div>
          <Link
            href={planHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-[#1C1C20] hover:bg-[#FF7A1A] text-[#F5F5F5] hover:text-[#0B0B0D] border border-[#29292E] hover:border-[#FF7A1A] transition-all"
          >
            Explore
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
