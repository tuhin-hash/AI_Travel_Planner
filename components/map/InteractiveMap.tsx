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
  BedDouble,
  Route,
} from "lucide-react";
import { MapPlace, MapPlaceCategory } from "@/types/trip";
import {
  isGoogleMapsConfigured,
  loadGoogleMapsScript,
} from "@/lib/google-maps/loader";
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsMultiStopRouteUrl,
  buildGoogleMapsSearchUrl,
} from "@/lib/utils/format";
import { useTheme } from "@/components/ui/ThemeProvider";

interface InteractiveMapProps {
  destination: string;
  places: MapPlace[];
  selectedDay?: number;
  focusedPlaceId?: string | null;
  onSelectPlace?: (placeId: string) => void;
}

const LIGHT_CATEGORY_COLORS: Record<MapPlaceCategory, string> = {
  attraction: "#0F766E",
  restaurant: "#F97316",
  hotel: "#7C3AED",
  activity: "#0284C7",
};

const DARK_CATEGORY_COLORS: Record<MapPlaceCategory, string> = {
  attraction: "#2DD4BF",
  restaurant: "#FB923C",
  hotel: "#A78BFA",
  activity: "#38BDF8",
};

const CATEGORY_LABELS: Record<MapPlaceCategory, string> = {
  attraction: "Attractions",
  restaurant: "Restaurants",
  hotel: "Hotels",
  activity: "Activities",
};

const DARK_MAP_STYLES: Array<Record<string, unknown>> = [
  { elementType: "geometry", stylers: [{ color: "#0B1220" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0B1220" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#94A3B8" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#F8FAFC" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#94A3B8" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#123B3A" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#1E293B" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#334155" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#334155" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#060B14" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#64748B" }],
  },
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDistanceAndDuration(
  legs: google.maps.DirectionsLeg[]
): { distanceText: string; durationText: string } | null {
  if (!legs.length) return null;
  let totalMeters = 0;
  let totalSeconds = 0;
  for (const leg of legs) {
    totalMeters += leg.distance?.value ?? 0;
    totalSeconds += leg.duration?.value ?? 0;
  }
  if (totalMeters === 0 && totalSeconds === 0) return null;
  const km = (totalMeters / 1000).toFixed(1);
  const mins = Math.max(1, Math.round(totalSeconds / 60));
  const durationText =
    mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`;
  return { distanceText: `${km} km`, durationText };
}

export function InteractiveMap({
  destination,
  places,
  selectedDay,
  focusedPlaceId,
  onSelectPlace,
}: InteractiveMapProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<
    Map<
      string,
      {
        marker: google.maps.Marker;
        category: MapPlaceCategory;
        dayNumber: number;
        location: google.maps.LatLng;
      }
    >
  >(new Map());
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(
    null
  );
  const themeRef = useRef(resolvedTheme);
  themeRef.current = resolvedTheme;

  const [categoryFilter, setCategoryFilter] = useState<
    "all" | MapPlaceCategory
  >("all");
  const [dayScope, setDayScope] = useState<"selected" | "all">(
    selectedDay ? "selected" : "all"
  );
  const [mapStatus, setMapStatus] = useState<
    "checking" | "ready" | "fallback" | "error"
  >("checking");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [selectedPlace, setSelectedPlace] = useState<MapPlace | null>(null);
  const [routeSummary, setRouteSummary] = useState<{
    distanceText: string;
    durationText: string;
  } | null>(null);

  const dayPlaces = useMemo(() => {
    if (dayScope === "all" || !selectedDay) return places;
    return places.filter(
      (p) => p.dayNumber === selectedDay || p.dayNumber === 0
    );
  }, [places, dayScope, selectedDay]);

  const filteredPlaces = useMemo(() => {
    if (categoryFilter === "all") return dayPlaces;
    return dayPlaces.filter((p) => p.category === categoryFilter);
  }, [dayPlaces, categoryFilter]);

  const selectedDayRouteQueries = useMemo(() => {
    if (!selectedDay) return [];
    return places
      .filter((p) => p.dayNumber === selectedDay)
      .slice(0, 8)
      .map((p) => p.mapsQuery);
  }, [places, selectedDay]);

  const buildInfoWindowHtml = (
    name: string,
    dayNumber: number,
    timeSlot: string,
    location?: string
  ) => {
    const dark = themeRef.current === "dark";
    const bg = dark ? "#172033" : "#FFFFFF";
    const fg = dark ? "#F8FAFC" : "#0F172A";
    const muted = dark ? "#94A3B8" : "#64748B";
    const dayLabel = dayNumber === 0 ? "Stay" : `Day ${dayNumber}`;
    return `<div style="background:${bg};color:${fg};padding:6px 8px;max-width:220px;border-radius:8px;">
      <strong style="font-size:13px;">${escapeHtml(name)}</strong>
      <div style="font-size:11px;color:${muted};margin-top:2px;">${dayLabel} · ${escapeHtml(timeSlot)}</div>
      ${location ? `<div style="font-size:11px;margin-top:4px;color:${fg};">${escapeHtml(location)}</div>` : ""}
    </div>`;
  };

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

        const darkNow = themeRef.current === "dark";
        const map = new g.maps.Map(mapContainerRef.current, {
          zoom: 12,
          center: { lat: 20, lng: 0 },
          styles: darkNow ? DARK_MAP_STYLES : [],
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        mapInstanceRef.current = map;
        infoWindowRef.current = new g.maps.InfoWindow();
        directionsRendererRef.current = new g.maps.DirectionsRenderer({
          map,
          suppressMarkers: true,
          polylineOptions: {
            strokeColor: darkNow ? "#2DD4BF" : "#0F766E",
            strokeWeight: 4,
            strokeOpacity: 0.85,
          },
        });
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

        places.slice(0, 18).forEach((place) => {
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
              const palette =
                themeRef.current === "dark"
                  ? DARK_CATEGORY_COLORS
                  : LIGHT_CATEGORY_COLORS;

              const marker = new g.maps.Marker({
                map,
                position: loc,
                title: place.name,
                icon: {
                  path: g.maps.SymbolPath.CIRCLE,
                  scale: 8,
                  fillColor: palette[place.category],
                  fillOpacity: 0.95,
                  strokeColor:
                    themeRef.current === "dark" ? "#0B1220" : "#FFFFFF",
                  strokeWeight: 2,
                },
              });

              marker.addListener("click", () => {
                setSelectedPlace(place);
                onSelectPlace?.(place.id);
                if (infoWindowRef.current) {
                  infoWindowRef.current.setContent(
                    buildInfoWindowHtml(
                      place.name,
                      place.dayNumber,
                      place.timeSlot,
                      place.location
                    )
                  );
                  infoWindowRef.current.open({ anchor: marker, map });
                }
              });

              markersMap.set(place.id, {
                marker,
                category: place.category,
                dayNumber: place.dayNumber,
                location: loc,
              });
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
      directionsRendererRef.current?.setMap(null);
      markersMap.forEach(({ marker }) => marker.setMap(null));
      markersMap.clear();
    };
  }, [destination, places, onSelectPlace]);

  // Update Google Map style & marker colors dynamically on theme change without reloading
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || typeof window === "undefined" || !window.google?.maps) return;

    map.setOptions({
      styles: isDark ? DARK_MAP_STYLES : [],
    });

    const palette = isDark ? DARK_CATEGORY_COLORS : LIGHT_CATEGORY_COLORS;
    const strokeColor = isDark ? "#0B1220" : "#FFFFFF";

    markersRef.current.forEach(({ marker, category }) => {
      marker.setIcon({
        path: window.google!.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: palette[category],
        fillOpacity: 0.95,
        strokeColor,
        strokeWeight: 2,
      });
    });
  }, [isDark]);

  // Sync markers & daily route when selectedDay or dayScope changes (only when Maps is ready)
  const handleCalculateDayRoute = () => {
    if (
      mapStatus !== "ready" ||
      !window.google?.maps ||
      !mapInstanceRef.current ||
      !selectedDay
    ) {
      return;
    }

    const dayStops = places
      .filter((p) => p.dayNumber === selectedDay)
      .map((p) => markersRef.current.get(p.id)?.location)
      .filter((loc): loc is google.maps.LatLng => Boolean(loc));

    if (dayStops.length < 2) {
      setRouteSummary(null);
      return;
    }

    const service = new window.google.maps.DirectionsService();
    service.route(
      {
        origin: dayStops[0],
        destination: dayStops[dayStops.length - 1],
        waypoints: dayStops.slice(1, -1).map((loc) => ({
          location: loc,
          stopover: true,
        })),
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (
          status === window.google!.maps.DirectionsStatus.OK &&
          result?.routes?.[0]
        ) {
          directionsRendererRef.current?.setDirections(result);
          const summary = formatDistanceAndDuration(
            result.routes[0].legs ?? []
          );
          setRouteSummary(summary);
        }
      }
    );
  };

  // Focus marker when focusedPlaceId changes
  useEffect(() => {
    if (!focusedPlaceId) return;
    const match = places.find((p) => p.id === focusedPlaceId);
    if (match) {
      setSelectedPlace(match);
    }

    const entry = markersRef.current.get(focusedPlaceId);
    const map = mapInstanceRef.current;
    if (entry && map) {
      const pos = entry.marker.getPosition();
      if (pos) {
        map.panTo(pos);
        map.setZoom(14);
      }
      if (infoWindowRef.current && match) {
        infoWindowRef.current.setContent(
          buildInfoWindowHtml(match.name, match.dayNumber, match.timeSlot)
        );
        infoWindowRef.current.open({ anchor: entry.marker, map });
      }
    }
  }, [focusedPlaceId, places]);

  return (
    <section className="card-surface p-5 space-y-4">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-foreground">
              Interactive Map &amp; Places
            </h2>
            <p className="text-xs text-muted">
              Explore stops in {destination}.
            </p>
          </div>

          {selectedDay && (
            <div className="inline-flex items-center p-0.5 rounded-full bg-surface-subtle border border-border text-[11px] font-semibold shrink-0">
              <button
                type="button"
                onClick={() => setDayScope("selected")}
                className={`px-2.5 py-1 rounded-full transition-colors ${
                  dayScope === "selected"
                    ? "bg-brand text-brand-fg"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Day {selectedDay}
              </button>
              <button
                type="button"
                onClick={() => setDayScope("all")}
                className={`px-2.5 py-1 rounded-full transition-colors ${
                  dayScope === "all"
                    ? "bg-brand text-brand-fg"
                    : "text-muted hover:text-foreground"
                }`}
              >
                All
              </button>
            </div>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            ["all", "attraction", "restaurant", "hotel", "activity"] as const
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                categoryFilter === cat
                  ? "bg-brand text-brand-fg border-brand"
                  : "bg-surface-subtle text-muted border-border hover:text-foreground"
              }`}
            >
              {cat === "all" ? "All" : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-brand" />
          Attractions
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-accent" />
          Restaurants
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
          Hotels
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
          Activities
        </span>
      </div>

      {/* Map Canvas or Graceful Fallback */}
      <div className="rounded-xl overflow-hidden border border-border bg-surface-subtle min-h-[260px] relative">
        {mapStatus === "ready" || mapStatus === "checking" ? (
          <div ref={mapContainerRef} className="w-full h-[280px]" />
        ) : (
          <div className="h-[260px] p-5 flex flex-col items-center justify-center text-center space-y-3 bg-gradient-to-br from-ai-teal to-surface-subtle">
            <div className="w-11 h-11 rounded-2xl bg-surface border border-border shadow-sm flex items-center justify-center">
              {mapStatus === "error" ? (
                <AlertCircle
                  className="w-5 h-5 text-rose-600 dark:text-rose-400"
                  strokeWidth={1.75}
                />
              ) : (
                <MapPin className="w-5 h-5 text-brand" strokeWidth={1.75} />
              )}
            </div>
            <div className="max-w-xs space-y-1">
              <h3 className="font-display text-sm font-bold text-foreground">
                {mapStatus === "error"
                  ? "Google Maps Could Not Load"
                  : "Interactive Map Fallback Mode"}
              </h3>
              <p className="text-xs text-muted leading-relaxed">
                {mapStatus === "error"
                  ? errorMessage
                  : "Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local to render live interactive markers and routes here."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href={buildGoogleMapsSearchUrl(destination)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-brand hover:bg-brand-hover text-brand-fg transition-colors"
              >
                Open {destination}
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
              </a>
              {selectedDay && selectedDayRouteQueries.length >= 2 && (
                <a
                  href={buildGoogleMapsMultiStopRouteUrl(
                    selectedDayRouteQueries
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-surface hover:bg-surface-subtle text-foreground border border-border transition-colors"
                >
                  <Route className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  Day {selectedDay} Route
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Live Route Controls when Maps is Ready */}
      {mapStatus === "ready" && selectedDay && (
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleCalculateDayRoute}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-ai-teal text-brand border border-ai-teal-border hover:bg-brand hover:text-brand-fg transition-colors"
          >
            <Route className="w-3.5 h-3.5" strokeWidth={1.75} />
            Show Day {selectedDay} Route
          </button>
          {routeSummary && (
            <span className="text-xs font-medium text-muted">
              {routeSummary.distanceText} · ~{routeSummary.durationText}
            </span>
          )}
        </div>
      )}

      {/* Selected Place Detail Bar */}
      {selectedPlace && (
        <div className="ai-surface-teal rounded-xl p-3.5 space-y-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold text-brand">
              Selected ·{" "}
              {selectedPlace.dayNumber === 0
                ? "Stay"
                : `Day ${selectedPlace.dayNumber}`}{" "}
              ({selectedPlace.timeSlot})
            </p>
            <h4 className="font-display text-sm font-bold text-foreground">
              {selectedPlace.name}
            </h4>
            <p className="text-xs text-muted line-clamp-2">
              {selectedPlace.description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={buildGoogleMapsSearchUrl(selectedPlace.mapsQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-surface hover:bg-surface-subtle text-foreground border border-border"
            >
              View Place
            </a>
            <a
              href={buildGoogleMapsDirectionsUrl(selectedPlace.mapsQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand hover:bg-brand-hover text-brand-fg"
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
                  ? "bg-ai-teal border-brand"
                  : "bg-surface-subtle border-border hover:border-muted"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium">
                    {place.category === "restaurant" ? (
                      <Utensils className="w-3 h-3 text-accent" strokeWidth={1.75} />
                    ) : place.category === "hotel" ? (
                      <BedDouble className="w-3 h-3 text-violet-500" strokeWidth={1.75} />
                    ) : place.category === "attraction" ? (
                      <Compass className="w-3 h-3 text-brand" strokeWidth={1.75} />
                    ) : (
                      <Sparkles className="w-3 h-3 text-sky-500" strokeWidth={1.75} />
                    )}
                    <span className="text-muted">
                      {place.dayNumber === 0
                        ? "Stay"
                        : `Day ${place.dayNumber}`}{" "}
                      · {place.timeSlot}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-foreground truncate mt-0.5">
                    {place.name}
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    {place.location}
                  </p>
                </div>
                <a
                  href={buildGoogleMapsDirectionsUrl(place.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Get directions to ${place.name}`}
                  className="shrink-0 p-1.5 rounded-lg bg-surface hover:bg-ai-teal text-muted hover:text-brand border border-border transition-colors"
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
