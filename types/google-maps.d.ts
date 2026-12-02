/* Minimal TypeScript declarations for Google Maps JS API & Places API */
declare namespace google {
  namespace maps {
    class Map {
      constructor(mapDiv: HTMLElement, opts?: Record<string, unknown>);
      setCenter(latLng: LatLngLiteral | LatLng): void;
      setZoom(zoom: number): void;
      panTo(latLng: LatLngLiteral | LatLng): void;
      fitBounds(bounds: LatLngBounds): void;
      setOptions(opts: Record<string, unknown>): void;
    }

    class Marker {
      constructor(opts?: Record<string, unknown>);
      setMap(map: Map | null): void;
      getPosition(): LatLng | null | undefined;
      addListener(eventName: string, handler: () => void): void;
      setIcon(icon: unknown): void;
    }

    class InfoWindow {
      constructor(opts?: Record<string, unknown>);
      setContent(content: string): void;
      open(opts: { anchor?: Marker; map?: Map }): void;
    }

    class LatLngBounds {
      extend(point: LatLngLiteral | LatLng): void;
    }

    class LatLng {
      lat(): number;
      lng(): number;
    }

    interface LatLngLiteral {
      lat: number;
      lng: number;
    }

    enum SymbolPath {
      CIRCLE = 0,
    }

    enum TravelMode {
      DRIVING = "DRIVING",
      WALKING = "WALKING",
    }

    enum DirectionsStatus {
      OK = "OK",
    }

    interface DirectionsLeg {
      distance?: { text?: string; value?: number };
      duration?: { text?: string; value?: number };
    }

    interface DirectionsRoute {
      legs?: DirectionsLeg[];
    }

    interface DirectionsResult {
      routes: DirectionsRoute[];
    }

    class DirectionsService {
      route(
        request: {
          origin: LatLng | LatLngLiteral | string;
          destination: LatLng | LatLngLiteral | string;
          waypoints?: Array<{ location: LatLng | LatLngLiteral | string; stopover: boolean }>;
          travelMode: TravelMode;
        },
        callback: (
          result: DirectionsResult | null,
          status: DirectionsStatus
        ) => void
      ): void;
    }

    class DirectionsRenderer {
      constructor(opts?: Record<string, unknown>);
      setMap(map: Map | null): void;
      setDirections(directions: DirectionsResult): void;
    }

    namespace places {
      interface PlaceResult {
        name?: string;
        formatted_address?: string;
        rating?: number;
        user_ratings_total?: number;
        place_id?: string;
        geometry?: {
          location?: LatLng;
        };
      }

      enum PlacesServiceStatus {
        OK = "OK",
        ZERO_RESULTS = "ZERO_RESULTS",
      }

      class PlacesService {
        constructor(attrContainer: Map | HTMLDivElement);
        textSearch(
          request: { query: string },
          callback: (
            results: PlaceResult[] | null,
            status: PlacesServiceStatus
          ) => void
        ): void;
      }
    }
  }
}
