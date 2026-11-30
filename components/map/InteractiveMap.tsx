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
  attraction: "#FF7A1A",
  restaurant: "#10B981",
  activity: "#38BDF8",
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
          styles: [
            { elementType: "geometry", stylers: [{ color: "#151518" }] },
            {
              elementType: "labels.text.stroke",
              stylers: [{ color: "#0B0B0D" }],
            },
            {
              elementType: "labels.text.fill",
              stylers: [{ color: "#A1A1AA" }],
            },
            {
              featureType: "water",
              elementType: "geometry",
              stylers: [{ color: "#0B0B0D" }],
            },
            {
              featureType: "road",
              elementType: "geometry",
              stylers: [{ color: "#29292E" }],
            },
          ],
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        mapInstanceRef.current = map;
        infoWindowRef.current = new g.maps.InfoWindow();
        setMapStatus("ready");

        const placesService = new g.maps.places.PlacesService(map);

        // Center on destination using real Places API lookup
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

        // Resolve real coordinates for up to 15 places via Places API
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
                  strokeColor: "#0B0B0D",
                  strokeWeight: 2,
                },
              });

              marker.addListener("click", () => {
                setSelectedPlace(place);
                onSelectPlace?.(place.id);
                if (infoWindowRef.current) {
                  infoWindowRef.current.setContent(
                    `<div style="color:#111;padding:4px;max-width:220px;">
                      <strong style="font-size:13px;">${escapeHtml(place.name)}</strong>
                      <div style="font-size:11px;color:#555;margin-top:2px;">Day ${place.dayNumber} · ${escapeHtml(place.timeSlot)}</div>
                      <div style="font-size:11px;margin-top:4px;">${escapeHtml(place.location)}</div>
                    </div>`
                  );
                  infoWindowRef.current.open({ anchor: marker, map });
                }
              });

              markersRef.current.set(place.id, marker);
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
          `<div style="color:#111;padding:4px;max-width:220px;">
            <strong style="font-size:13px;">${escapeHtml(match.name)}</strong>
            <div style="font-size:11px;color:#555;margin-top:2px;">Day ${match.dayNumber} · ${escapeHtml(match.timeSlot)}</div>
          </div>`
        );
        infoWindowRef.current.open({ anchor: marker, map });
      }
    }
  }, [focusedPlaceId, places]);

  return (
    <section className="card-surface p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F5F5]">
            Interactive Map & Places
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Explore attractions, restaurants, and activities in {destination}.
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
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  categoryFilter === cat
                    ? "bg-[#FF7A1A] text-[#0B0B0D] border-[#FF7A1A]"
                    : "bg-[#1C1C20] text-[#A1A1AA] border-[#29292E] hover:text-[#F5F5F5]"
                }`}
              >
                {cat === "all" ? "All" : CATEGORY_LABELS[cat]}
              </button>
            )
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF7A1A]" />
          Attractions
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Restaurants
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
          Activities
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Map Canvas or Graceful Fallback */}
        <div className="lg:col-span-3 rounded-xl overflow-hidden border border-[#29292E] bg-[#1C1C20] min-h-[340px] relative">
          {mapStatus === "ready" || mapStatus === "checking" ? (
            <div ref={mapContainerRef} className="w-full h-[360px]" />
          ) : (
            <div className="h-[360px] p-6 flex flex-col items-center justify-center text-center space-y-4 bg-gradient-to-br from-[#151518] to-[#1C1C20]">
              <div className="w-12 h-12 rounded-2xl bg-[#FF7A1A]/15 border border-[#FF7A1A]/30 flex items-center justify-center">
                {mapStatus === "error" ? (
                  <AlertCircle className="w-6 h-6 text-rose-400" />
                ) : (
                  <MapPin className="w-6 h-6 text-[#FF7A1A]" />
                )}
              </div>
              <div className="max-w-md space-y-1.5">
                <h3 className="text-sm font-semibold text-[#F5F5F5]">
                  {mapStatus === "error"
                    ? "Google Maps Could Not Load"
                    : "Interactive Map Fallback Mode"}
                </h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  {mapStatus === "error"
                    ? errorMessage
                    : "Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local (with Maps JavaScript API & Places API enabled) to render live interactive markers here."}
                </p>
              </div>
              <a
                href={buildGoogleMapsSearchUrl(destination)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D] transition-colors"
              >
                Open {destination} in Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Location List */}
        <div className="lg:col-span-2 flex flex-col max-h-[360px] overflow-y-auto pr-1 space-y-2">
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
                    ? "bg-[#1C1C20] border-[#FF7A1A]"
                    : "bg-[#151518] border-[#29292E] hover:border-[#3F3F46]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium">
                      {place.category === "restaurant" ? (
                        <Utensils className="w-3 h-3 text-emerald-400" />
                      ) : place.category === "attraction" ? (
                        <Compass className="w-3 h-3 text-[#FF7A1A]" />
                      ) : (
                        <Sparkles className="w-3 h-3 text-sky-400" />
                      )}
                      <span className="text-[#A1A1AA]">
                        Day {place.dayNumber} · {place.timeSlot}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#F5F5F5] truncate mt-0.5">
                      {place.name}
                    </p>
                    <p className="text-xs text-[#A1A1AA] truncate">
                      {place.location}
                    </p>
                  </div>
                  <a
                    href={buildGoogleMapsDirectionsUrl(place.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Get directions to ${place.name}`}
                    className="shrink-0 p-1.5 rounded-lg bg-[#1C1C20] hover:bg-[#29292E] text-[#A1A1AA] hover:text-[#FF7A1A] border border-[#29292E] transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Place Detail Bar */}
      {selectedPlace && (
        <div className="rounded-xl bg-[#1C1C20] border border-[#29292E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-[#FF7A1A]">
              Selected · Day {selectedPlace.dayNumber} ({selectedPlace.timeSlot})
            </p>
            <h4 className="text-sm font-semibold text-[#F5F5F5]">
              {selectedPlace.name}
            </h4>
            <p className="text-xs text-[#A1A1AA]">
              {selectedPlace.description}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={buildGoogleMapsSearchUrl(selectedPlace.mapsQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#151518] hover:bg-[#29292E] text-[#F5F5F5] border border-[#29292E]"
            >
              View Place
            </a>
            <a
              href={buildGoogleMapsDirectionsUrl(selectedPlace.mapsQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D]"
            >
              <Navigation className="w-3.5 h-3.5" />
              Directions
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
