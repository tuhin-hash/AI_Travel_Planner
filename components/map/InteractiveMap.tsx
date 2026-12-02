"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPin,
  Utensils,
  Compass,
  Navigation,
  ExternalLink,
  Sparkles,
  BedDouble,
  Route,
  Search,
  Loader2,
} from "lucide-react";
import { MapPlace, MapPlaceCategory } from "@/types/trip";
import {
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  OSMCoordinate,
  OSMPOISearchResult,
  calculateOSRMRoute,
  geocodeOSMPlace,
  searchOSMPOIs,
} from "@/lib/maps/osm";
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  buildOSMMarkerUrl,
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
  selectedDay,
  focusedPlaceId,
  onSelectPlace,
}: InteractiveMapProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<typeof L | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const coordsByIdRef = useRef<Map<string, OSMCoordinate>>(new Map());

  const [categoryFilter, setCategoryFilter] = useState<
    "all" | MapPlaceCategory
  >("all");
  const [dayScope, setDayScope] = useState<"selected" | "all">(
    selectedDay ? "selected" : "all"
  );
  const [mapReady, setMapReady] = useState(false);
  const [resolvingPlaces, setResolvingPlaces] = useState(false);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [destinationCoord, setDestinationCoord] =
    useState<OSMCoordinate | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<MapPlace | null>(null);

  // OSRM route state
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeSummary, setRouteSummary] = useState<{
    distanceKm: string;
    durationText: string;
  } | null>(null);

  // Debounced OSM POI search state
  const [poiQuery, setPoiQuery] = useState("");
  const [poiResults, setPoiResults] = useState<OSMPOISearchResult[]>([]);
  const [poiLoading, setPoiLoading] = useState(false);
  const [poiError, setPoiError] = useState<string | null>(null);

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

  const createCategoryIcon = (
    leaflet: typeof L,
    category: MapPlaceCategory,
    dark: boolean
  ) => {
    const color = dark
      ? DARK_CATEGORY_COLORS[category]
      : LIGHT_CATEGORY_COLORS[category];
    const border = dark ? "#0B1220" : "#FFFFFF";
    const shortLabel =
      category === "restaurant"
        ? "R"
        : category === "hotel"
        ? "H"
        : category === "attraction"
        ? "A"
        : "•";

    return leaflet.divIcon({
      className: "voyageai-osm-marker",
      html: `<div style="width:24px;height:24px;border-radius:9999px;background:${color};border:2.5px solid ${border};color:${
        dark ? "#0B1220" : "#FFFFFF"
      };display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;box-shadow:0 2px 6px rgba(15,23,42,0.35);">${shortLabel}</div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12],
    });
  };

  // Initialize Leaflet map once on client
  useEffect(() => {
    if (!mapContainerRef.current) return;
    let cancelled = false;

    async function initLeaflet() {
      const leafletModule = await import("leaflet");
      const leaflet = leafletModule.default ?? leafletModule;
      if (cancelled || !mapContainerRef.current) return;

      leafletRef.current = leaflet;

      const map = leaflet.map(mapContainerRef.current, {
        center: [20, 0],
        zoom: 2,
        zoomControl: true,
      });

      leaflet
        .tileLayer(OSM_TILE_URL, {
          attribution: OSM_ATTRIBUTION,
          maxZoom: 19,
        })
        .addTo(map);

      markersLayerRef.current = leaflet.layerGroup().addTo(map);
      routeLayerRef.current = leaflet.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      setMapReady(true);

      // Ensure Leaflet recalculates tile grid when container becomes visible (e.g. mobile/tab switch)
      setTimeout(() => {
        map.invalidateSize();
      }, 150);
    }

    initLeaflet();

    const containerEl = mapContainerRef.current;
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && containerEl
        ? new ResizeObserver(() => {
            if (
              mapInstanceRef.current &&
              containerEl.clientWidth > 0 &&
              containerEl.clientHeight > 0
            ) {
              mapInstanceRef.current.invalidateSize();
            }
          })
        : null;

    if (resizeObserver && containerEl) {
      resizeObserver.observe(containerEl);
    }

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
    };
  }, []);

  // Geocode destination and itinerary places via rate-limited, cached Nominatim
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current) return;
    const controller = new AbortController();
    let cancelled = false;

    async function resolveLocations() {
      setResolvingPlaces(true);
      const destCoord = await geocodeOSMPlace(destination, controller.signal);
      if (cancelled) return;

      if (destCoord && mapInstanceRef.current) {
        setDestinationCoord(destCoord);
        mapInstanceRef.current.setView([destCoord.lat, destCoord.lon], 12);
      }

      // Prioritize places for the active day/filter first (max 10 to be respectful of public Nominatim)
      const priorityPlaces = places.slice(0, 10);
      let count = 0;

      for (const place of priorityPlaces) {
        if (cancelled) break;
        const coord = await geocodeOSMPlace(place.mapsQuery, controller.signal);
        if (cancelled) break;
        if (coord) {
          coordsByIdRef.current.set(place.id, coord);
          count += 1;
          setResolvedCount(count);
        }
      }

      if (!cancelled) {
        setResolvingPlaces(false);
      }
    }

    resolveLocations();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [mapReady, destination, places]);

  // Render markers whenever filteredPlaces, resolvedCount, or theme changes
  useEffect(() => {
    const leaflet = leafletRef.current;
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!mapReady || !leaflet || !map || !layer) return;

    layer.clearLayers();
    markerByIdRef.current.clear();

    const bounds: Array<[number, number]> = [];

    for (const place of filteredPlaces) {
      const coord = coordsByIdRef.current.get(place.id);
      if (!coord) continue;

      const dayLabel = place.dayNumber === 0 ? "Stay" : `Day ${place.dayNumber}`;
      const popupHtml = `
        <div style="min-width:170px;max-width:220px;line-height:1.4;">
          <div style="font-size:11px;font-weight:700;opacity:0.75;">${dayLabel} · ${escapeHtml(
        place.timeSlot
      )}</div>
          <div style="font-size:13px;font-weight:700;margin:2px 0;">${escapeHtml(
            place.name
          )}</div>
          <div style="font-size:11px;opacity:0.85;">${escapeHtml(
            place.location
          )}</div>
          <div style="margin-top:6px;">
            <a href="${buildOSMMarkerUrl(
              coord.lat,
              coord.lon
            )}" target="_blank" rel="noopener noreferrer" style="font-size:11px;font-weight:600;color:${
        isDark ? "#2DD4BF" : "#0F766E"
      };text-decoration:underline;">View on OpenStreetMap</a>
          </div>
        </div>
      `;

      const marker = leaflet
        .marker([coord.lat, coord.lon], {
          icon: createCategoryIcon(leaflet, place.category, isDark),
          title: place.name,
        })
        .bindPopup(popupHtml)
        .addTo(layer);

      marker.on("click", () => {
        setSelectedPlace(place);
        onSelectPlace?.(place.id);
      });

      markerByIdRef.current.set(place.id, marker);
      bounds.push([coord.lat, coord.lon]);
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    }
  }, [mapReady, filteredPlaces, resolvedCount, isDark, onSelectPlace]);

  // Clear route polyline when selectedDay changes
  useEffect(() => {
    routeLayerRef.current?.clearLayers();
    setRouteSummary(null);
    setRouteError(null);
  }, [selectedDay]);

  // Focus marker when focusedPlaceId changes
  useEffect(() => {
    if (!focusedPlaceId || !mapReady || !mapInstanceRef.current) return;
    const match = places.find((p) => p.id === focusedPlaceId);
    if (match) {
      setSelectedPlace(match);
    }

    const marker = markerByIdRef.current.get(focusedPlaceId);
    const coord = coordsByIdRef.current.get(focusedPlaceId);
    if (marker && coord) {
      mapInstanceRef.current.setView([coord.lat, coord.lon], 15, {
        animate: true,
      });
      marker.openPopup();
    }
  }, [focusedPlaceId, mapReady, places]);

  // Debounced Nominatim POI search (500ms)
  useEffect(() => {
    const trimmed = poiQuery.trim();
    if (trimmed.length < 2) {
      setPoiResults([]);
      setPoiError(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setPoiLoading(true);
      setPoiError(null);
      try {
        const searchTerm = destination
          ? `${trimmed}, ${destination}`
          : trimmed;
        const results = await searchOSMPOIs(
          searchTerm,
          destinationCoord
            ? { lat: destinationCoord.lat, lon: destinationCoord.lon }
            : undefined,
          controller.signal
        );
        if (!controller.signal.aborted) {
          setPoiResults(results);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setPoiError(
            err instanceof Error ? err.message : "POI search unavailable."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setPoiLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [poiQuery, destination, destinationCoord]);

  const handleCalculateOSRMRoute = async () => {
    if (!selectedDay || !leafletRef.current || !mapInstanceRef.current) return;
    setRouteError(null);
    setRouteSummary(null);

    const dayStops = places
      .filter((p) => p.dayNumber === selectedDay)
      .map((p) => coordsByIdRef.current.get(p.id))
      .filter((c): c is OSMCoordinate => Boolean(c));

    if (dayStops.length < 2) {
      setRouteError(
        "At least 2 resolved stops on this day are needed to calculate an OSRM route."
      );
      return;
    }

    setRouteLoading(true);
    try {
      const route = await calculateOSRMRoute(dayStops);
      routeLayerRef.current?.clearLayers();
      if (routeLayerRef.current && leafletRef.current) {
        const line = leafletRef.current
          .polyline(route.coordinates, {
            color: isDark ? "#2DD4BF" : "#0F766E",
            weight: 4,
            opacity: 0.88,
          })
          .addTo(routeLayerRef.current);
        mapInstanceRef.current.fitBounds(line.getBounds(), {
          padding: [28, 28],
        });
      }
      setRouteSummary({
        distanceKm: route.distanceKm,
        durationText: route.durationText,
      });
    } catch (err) {
      setRouteError(
        err instanceof Error
          ? err.message
          : "Public OSRM routing is temporarily unavailable."
      );
    } finally {
      setRouteLoading(false);
    }
  };

  const handleFocusPOISearchResult = (poi: OSMPOISearchResult) => {
    const leaflet = leafletRef.current;
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!leaflet || !map || !layer) return;

    const popupHtml = `
      <div style="min-width:170px;max-width:220px;">
        <div style="font-size:11px;font-weight:700;opacity:0.75;">OSM POI Search</div>
        <div style="font-size:13px;font-weight:700;margin:2px 0;">${escapeHtml(
          poi.name
        )}</div>
        <div style="font-size:11px;opacity:0.85;">${escapeHtml(
          poi.displayName
        )}</div>
      </div>
    `;

    const marker = leaflet
      .marker([poi.lat, poi.lon], {
        icon: createCategoryIcon(leaflet, "attraction", isDark),
      })
      .bindPopup(popupHtml)
      .addTo(layer);

    map.setView([poi.lat, poi.lon], 15, { animate: true });
    marker.openPopup();
    setPoiResults([]);
    setPoiQuery("");
  };

  return (
    <section className="card-surface p-5 space-y-4">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-foreground">
              Interactive Map &amp; Places
            </h2>
            <p className="text-xs text-muted">
              OpenStreetMap · Leaflet · OSRM ({destination})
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

        {/* Debounced OSM POI Search */}
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-muted absolute left-3 top-2.5"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={poiQuery}
            onChange={(e) => setPoiQuery(e.target.value)}
            placeholder={`Search POIs near ${destination}...`}
            aria-label="Search OpenStreetMap points of interest"
            className="w-full rounded-full bg-surface-subtle border border-border focus:border-brand focus:bg-surface focus:outline-none pl-8 pr-8 py-1.5 text-xs text-foreground placeholder:text-muted"
          />
          {poiLoading && (
            <Loader2 className="w-3.5 h-3.5 text-brand animate-spin absolute right-3 top-2.5" />
          )}

          {poiResults.length > 0 && (
            <div className="absolute z-30 mt-1 w-full rounded-xl bg-surface border border-border shadow-xl overflow-hidden max-h-48 overflow-y-auto">
              {poiResults.map((poi) => (
                <button
                  key={poi.id}
                  type="button"
                  onClick={() => handleFocusPOISearchResult(poi)}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-ai-teal border-b border-border last:border-b-0 transition-colors"
                >
                  <p className="font-semibold text-foreground truncate">
                    {poi.name}
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    {poi.displayName}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
        {poiError && (
          <p className="text-[11px] text-rose-600 dark:text-rose-400">
            {poiError}
          </p>
        )}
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
        {resolvingPlaces && (
          <span className="inline-flex items-center gap-1 text-brand ml-auto">
            <Loader2 className="w-3 h-3 animate-spin" />
            Locating stops...
          </span>
        )}
      </div>

      {/* Leaflet Map Container */}
      <div className="rounded-xl overflow-hidden border border-border bg-surface-subtle h-[280px] relative">
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>

      {/* OSRM Route Controls */}
      {selectedDay && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleCalculateOSRMRoute}
              disabled={routeLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-ai-teal text-brand border border-ai-teal-border hover:bg-brand hover:text-brand-fg transition-colors disabled:opacity-60"
            >
              {routeLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Route className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
              {routeLoading
                ? "Calculating OSRM Route..."
                : `Show Day ${selectedDay} Route`}
            </button>

            {routeSummary ? (
              <span className="text-xs font-semibold text-foreground">
                {routeSummary.distanceKm} · ~{routeSummary.durationText}
              </span>
            ) : (
              <a
                href={buildGoogleMapsSearchUrl(destination)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-brand"
              >
                Open in OSM
                <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
              </a>
            )}
          </div>
          {routeError && (
            <p className="text-[11px] text-amber-700 dark:text-amber-400">
              {routeError}
            </p>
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
              View on OSM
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
          const isLocated = coordsByIdRef.current.has(place.id);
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
                    {isLocated && (
                      <MapPin
                        className="w-3 h-3 text-brand shrink-0"
                        strokeWidth={1.75}
                      />
                    )}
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
