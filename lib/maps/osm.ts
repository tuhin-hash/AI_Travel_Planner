export interface OSMCoordinate {
  lat: number;
  lon: number;
  displayName: string;
}

export interface OSMPOISearchResult extends OSMCoordinate {
  id: string;
  name: string;
  type: string;
}

export interface OSRMRouteResult {
  coordinates: Array<[number, number]>; // [lat, lon] for Leaflet polyline
  distanceKm: string;
  durationText: string;
}

export const OSM_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

const GEO_CACHE_KEY = "voyageai_osm_geo_cache_v1";
const memoryGeoCache = new Map<string, OSMCoordinate | null>();
const memoryRouteCache = new Map<string, OSRMRouteResult>();

// Rate-limit queue for public Nominatim API (max ~1 request per 1.1s)
let queueTail: Promise<void> = Promise.resolve();
let lastRequestAt = 0;
const NOMINATIM_MIN_INTERVAL_MS = 1100;

function readSessionGeoCache(): Record<string, OSMCoordinate | null> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(GEO_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, OSMCoordinate | null>) : {};
  } catch {
    return {};
  }
}

function writeSessionGeoCache(key: string, value: OSMCoordinate | null): void {
  if (typeof window === "undefined") return;
  try {
    const current = readSessionGeoCache();
    current[key] = value;
    window.sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

function enqueueNominatim<T>(fn: () => Promise<T>): Promise<T> {
  const run = async () => {
    const elapsed = Date.now() - lastRequestAt;
    if (elapsed < NOMINATIM_MIN_INTERVAL_MS) {
      await new Promise((r) =>
        setTimeout(r, NOMINATIM_MIN_INTERVAL_MS - elapsed)
      );
    }
    lastRequestAt = Date.now();
    return fn();
  };

  const resultPromise = queueTail.then(run, run);
  queueTail = resultPromise.then(
    () => undefined,
    () => undefined
  );
  return resultPromise;
}

export async function geocodeOSMPlace(
  query: string,
  signal?: AbortSignal
): Promise<OSMCoordinate | null> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  if (memoryGeoCache.has(normalized)) {
    return memoryGeoCache.get(normalized) ?? null;
  }

  const sessionCache = readSessionGeoCache();
  if (normalized in sessionCache) {
    const cached = sessionCache[normalized];
    memoryGeoCache.set(normalized, cached);
    return cached;
  }

  return enqueueNominatim(async () => {
    if (signal?.aborted) return null;

    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      query.trim()
    )}`;

    try {
      const res = await fetch(url, {
        signal,
        headers: {
          Accept: "application/json",
        },
      });

      if (!res.ok) {
        return null;
      }

      const data = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name: string;
      }>;

      if (!Array.isArray(data) || data.length === 0) {
        memoryGeoCache.set(normalized, null);
        writeSessionGeoCache(normalized, null);
        return null;
      }

      const parsed: OSMCoordinate = {
        lat: Number(data[0].lat),
        lon: Number(data[0].lon),
        displayName: data[0].display_name,
      };

      if (!Number.isFinite(parsed.lat) || !Number.isFinite(parsed.lon)) {
        return null;
      }

      memoryGeoCache.set(normalized, parsed);
      writeSessionGeoCache(normalized, parsed);
      return parsed;
    } catch {
      return null;
    }
  });
}

export async function searchOSMPOIs(
  query: string,
  near?: { lat: number; lon: number },
  signal?: AbortSignal
): Promise<OSMPOISearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  return enqueueNominatim(async () => {
    if (signal?.aborted) return [];

    let viewboxParam = "";
    if (near) {
      const delta = 0.25;
      viewboxParam = `&viewbox=${near.lon - delta},${near.lat + delta},${
        near.lon + delta
      },${near.lat - delta}`;
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1${viewboxParam}&q=${encodeURIComponent(
      trimmed
    )}`;

    const res = await fetch(url, {
      signal,
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      if (res.status === 429) {
        throw new Error(
          "OpenStreetMap search rate limit reached. Please pause a moment."
        );
      }
      throw new Error("OpenStreetMap POI search is temporarily unavailable.");
    }

    const data = (await res.json()) as Array<{
      place_id: number;
      lat: string;
      lon: string;
      display_name: string;
      name?: string;
      type?: string;
    }>;

    return (data ?? [])
      .map((item) => ({
        id: `poi-${item.place_id}`,
        name: item.name || item.display_name.split(",")[0],
        lat: Number(item.lat),
        lon: Number(item.lon),
        displayName: item.display_name,
        type: item.type || "place",
      }))
      .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
  });
}

export async function calculateOSRMRoute(
  points: Array<{ lat: number; lon: number }>,
  signal?: AbortSignal
): Promise<OSRMRouteResult> {
  if (points.length < 2) {
    throw new Error("At least 2 resolved stops are needed for a route.");
  }

  const key = points
    .map((p) => `${p.lon.toFixed(4)},${p.lat.toFixed(4)}`)
    .join(";");

  const cached = memoryRouteCache.get(key);
  if (cached) return cached;

  const url = `https://router.project-osrm.org/route/v1/driving/${key}?overview=full&geometries=geojson`;

  const timeoutController = new AbortController();
  const timer = setTimeout(() => timeoutController.abort(), 10_000);

  const onParentAbort = () => timeoutController.abort();
  signal?.addEventListener("abort", onParentAbort);

  try {
    const res = await fetch(url, {
      signal: timeoutController.signal,
    });

    if (!res.ok) {
      if (res.status === 429) {
        throw new Error(
          "Public OSRM routing server is rate-limited. Try again shortly."
        );
      }
      throw new Error("Public OSRM routing service could not calculate route.");
    }

    const data = (await res.json()) as {
      code?: string;
      routes?: Array<{
        distance?: number;
        duration?: number;
        geometry?: {
          coordinates?: Array<[number, number]>; // [lon, lat]
        };
      }>;
    };

    const route = data.routes?.[0];
    const rawCoords = route?.geometry?.coordinates;
    if (data.code !== "Ok" || !route || !rawCoords?.length) {
      throw new Error("No drivable OSRM route found between these stops.");
    }

    const coordinates: Array<[number, number]> = rawCoords.map(([lon, lat]) => [
      lat,
      lon,
    ]);
    const distanceKm = ((route.distance ?? 0) / 1000).toFixed(1);
    const mins = Math.max(1, Math.round((route.duration ?? 0) / 60));
    const durationText =
      mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`;

    const result: OSRMRouteResult = {
      coordinates,
      distanceKm: `${distanceKm} km`,
      durationText,
    };

    memoryRouteCache.set(key, result);
    return result;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(
        "OSRM routing request timed out. Public routing servers may be busy."
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onParentAbort);
  }
}
