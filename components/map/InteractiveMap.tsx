"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  MapPin,
  Utensils,
  Compass,
  Navigation,
  ExternalLink,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { MapPlace, MapPlaceCategory } from "@/types/trip";
import {
  isGoogleMapsConfigured,
  loadGoogleMapsScript,
} from "@/lib/google-maps/loader";
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
} from "@/lib/utils/format";

interface InteractiveMapProps {
  destination: string;
  places: MapPlace[];
  focusedPlaceId?: string | null;
  onSelectPlace?: (placeId: string) => void;
}

const CATEGORY_COLORS: Record<MapPlaceCategory, string> = {
  attraction: "#0F766E",
  restaurant: "#F97316",
  activity: "#0284C7",
};

const CATEGORY_LABELS: Record<MapPlaceCategory, string> = {
  attraction: "Attractions",
  restaurant: "Restaurants",
  activity: "Activities",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function InteractiveMap({
  destination,
  places,
  focusedPlaceId,
  onSelectPlace,
}: InteractiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map());
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<
    "all" | MapPlaceCategory
  >("all");
  const [mapStatus, setMapStatus] = useState<
    "checking" | "ready" | "fallback" | "error"
  >("checking");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [selectedPlace, setSelectedPlace] = useState<MapPlace | null>(null);

  const filteredPlaces = useMemo(() => {
    if (categoryFilter === "all") return places;
    return places.filter((p) => p.category === categoryFilter);
  }, [places, categoryFilter]);

  // Initialize Google Maps & Places resolution when API key is configured
  useEffect(() => {
    if (!isGoogleMapsConfigured()) {
      setMapStatus("fallback");
      return;
    }

    let cancelled = false;
    const markersMap = markersRef.current;

    async function initMap() {
      try {
        const g = await loadGoogleMapsScript();
        if (cancelled || !mapContainerRef.current) return;

        const map = new g.maps.Map(mapContainerRef.current, {
          zoom: 12,
          center: { lat: 20, lng: 0 },
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        mapInstanceRef.current = map;
        infoWindowRef.current = new g.maps.InfoWindow();
        setMapStatus("ready");

        const placesService = new g.maps.places.PlacesService(map);

        placesService.textSearch({ query: destination }, (results, status) => {
          if (
            cancelled ||
            status !== g.maps.places.PlacesServiceStatus.OK ||
            !results?.[0]?.geometry?.location
          ) {
            return;
          }
          map.setCenter(results[0].geometry.location);
        });

        const bounds = new g.maps.LatLngBounds();
        let resolvedCount = 0;

        places.slice(0, 15).forEach((place) => {
          placesService.textSearch(
            { query: place.mapsQuery },
            (results, status) => {
              if (
                cancelled ||
                status !== g.maps.places.PlacesServiceStatus.OK ||
                !results?.[0]?.geometry?.location
              ) {
                return;
              }

              const loc = results[0].geometry.location;
              const marker = new g.maps.Marker({
                map,
                position: loc,
                title: place.name,
                icon: {
                  path: g.maps.SymbolPath.CIRCLE,
                  scale: 8,
                  fillColor: CATEGORY_COLORS[place.category],
                  fillOpacity: 0.95,
                  strokeColor: "#FFFFFF",
                  strokeWeight: 2,
                },
              });

              marker.addListener("click", () => {
                setSelectedPlace(place);
                onSelectPlace?.(place.id);
                if (infoWindowRef.current) {
                  infoWindowRef.current.setContent(
                    `<div style="color:#0F172A;padding:4px;max-width:220px;">
                      <strong style="font-size:13px;">${escapeHtml(place.name)}</strong>
                      <div style="font-size:11px;color:#64748B;margin-top:2px;">Day ${place.dayNumber} · ${escapeHtml(place.timeSlot)}</div>
                      <div style="font-size:11px;margin-top:4px;">${escapeHtml(place.location)}</div>
                    </div>`
                  );
                  infoWindowRef.current.open({ anchor: marker, map });
                }
              });

              markersMap.set(place.id, marker);
              bounds.extend(loc);
              resolvedCount += 1;
              if (resolvedCount > 1) {
                map.fitBounds(bounds);
              }
            }
          );
        });
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : "Could not initialize Google Maps."
          );
          setMapStatus("error");
        }
      }
    }

    const handleAuthFailure = () => {
      if (!cancelled) {
        setErrorMessage(
          "Google Maps API key authentication failed. Falling back to direct Maps links."
        );
        setMapStatus("error");
      }
    };
    window.addEventListener("voyageai:gm_auth_failure", handleAuthFailure);

    initMap();

    return () => {
      cancelled = true;
      window.removeEventListener("voyageai:gm_auth_failure", handleAuthFailure);
      markersMap.forEach((m) => m.setMap(null));
      markersMap.clear();
    };
  }, [destination, places, onSelectPlace]);

  // Focus marker when focusedPlaceId changes
  useEffect(() => {
    if (!focusedPlaceId) return;
    const match = places.find((p) => p.id === focusedPlaceId);
    if (match) {
      setSelectedPlace(match);
    }

    const marker = markersRef.current.get(focusedPlaceId);
    const map = mapInstanceRef.current;
    if (marker && map) {
      const pos = marker.getPosition();
      if (pos) {
        map.panTo(pos);
        map.setZoom(14);
      }
      if (infoWindowRef.current && match) {
        infoWindowRef.current.setContent(
          `<div style="color:#0F172A;padding:4px;max-width:220px;">
            <strong style="font-size:13px;">${escapeHtml(match.name)}</strong>
            <div style="font-size:11px;color:#64748B;margin-top:2px;">Day ${match.dayNumber} · ${escapeHtml(match.timeSlot)}</div>
          </div>`
        );
        infoWindowRef.current.open({ anchor: marker, map });
      }
    }
  }, [focusedPlaceId, places]);

  return (
    <section className="card-surface p-5 space-y-4">
      <div className="space-y-2.5">
        <div>
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Interactive Map &amp; Places
          </h2>
          <p className="text-xs text-[#64748B]">
            Explore stops in {destination}.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(["all", "attraction", "restaurant", "activity"] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  categoryFilter === cat
                    ? "bg-[#0F766E] text-white border-[#0F766E]"
                    : "bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]"
                }`}
              >
                {cat === "all" ? "All" : CATEGORY_LABELS[cat]}
              </button>
            )
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3.5 text-[11px] font-medium text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" />
          Attractions
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
          Restaurants
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
          Activities
        </span>
      </div>

      {/* Map Canvas or Graceful Fallback */}
      <div className="rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] min-h-[260px] relative">
        {mapStatus === "ready" || mapStatus === "checking" ? (
          <div ref={mapContainerRef} className="w-full h-[280px]" />
        ) : (
          <div className="h-[260px] p-5 flex flex-col items-center justify-center text-center space-y-3 bg-gradient-to-br from-[#F0FDFA] to-[#F8FAFC]">
            <div className="w-11 h-11 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-sm flex items-center justify-center">
              {mapStatus === "error" ? (
                <AlertCircle className="w-5 h-5 text-rose-600" strokeWidth={1.75} />
              ) : (
                <MapPin className="w-5 h-5 text-[#0F766E]" strokeWidth={1.75} />
              )}
            </div>
            <div className="max-w-xs space-y-1">
              <h3 className="font-display text-sm font-bold text-[#0F172A]">
                {mapStatus === "error"
                  ? "Google Maps Could Not Load"
                  : "Interactive Map Fallback Mode"}
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {mapStatus === "error"
                  ? errorMessage
                  : "Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local to render live interactive markers here."}
              </p>
            </div>
            <a
              href={buildGoogleMapsSearchUrl(destination)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white transition-colors"
            >
              Open {destination} in Maps
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
            </a>
          </div>
        )}
      </div>

      {/* Selected Place Detail Bar */}
      {selectedPlace && (
        <div className="ai-surface-teal rounded-xl p-3.5 space-y-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold text-[#0F766E]">
              Selected · Day {selectedPlace.dayNumber} ({selectedPlace.timeSlot})
            </p>
            <h4 className="font-display text-sm font-bold text-[#0F172A]">
              {selectedPlace.name}
            </h4>
            <p className="text-xs text-[#64748B] line-clamp-2">
              {selectedPlace.description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={buildGoogleMapsSearchUrl(selectedPlace.mapsQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#FFFFFF] hover:bg-slate-50 text-[#0F172A] border border-[#E2E8F0]"
            >
              View Place
            </a>
            <a
              href={buildGoogleMapsDirectionsUrl(selectedPlace.mapsQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white"
            >
              <Navigation className="w-3.5 h-3.5" strokeWidth={1.75} />
              Directions
            </a>
          </div>
        </div>
      )}

      {/* Location List */}
      <div className="flex flex-col max-h-[260px] overflow-y-auto pr-1 space-y-2">
        {filteredPlaces.map((place) => {
          const isSelected = selectedPlace?.id === place.id;
          return (
            <div
              key={place.id}
              onClick={() => {
                setSelectedPlace(place);
                onSelectPlace?.(place.id);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedPlace(place);
                  onSelectPlace?.(place.id);
                }
              }}
              className={`p-3 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? "bg-[#F0FDFA] border-[#0F766E]"
                  : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium">
                    {place.category === "restaurant" ? (
                      <Utensils className="w-3 h-3 text-[#F97316]" strokeWidth={1.75} />
                    ) : place.category === "attraction" ? (
                      <Compass className="w-3 h-3 text-[#0F766E]" strokeWidth={1.75} />
                    ) : (
                      <Sparkles className="w-3 h-3 text-sky-600" strokeWidth={1.75} />
                    )}
                    <span className="text-[#64748B]">
                      Day {place.dayNumber} · {place.timeSlot}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#0F172A] truncate mt-0.5">
                    {place.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {place.location}
                  </p>
                </div>
                <a
                  href={buildGoogleMapsDirectionsUrl(place.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Get directions to ${place.name}`}
                  className="shrink-0 p-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F0FDFA] text-[#64748B] hover:text-[#0F766E] border border-[#E2E8F0] transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
