export function isGoogleMapsConfigured(): boolean {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  return Boolean(key && key !== "your_google_maps_api_key_here");
}

let googleMapsPromise: Promise<typeof google> | null = null;

export function loadGoogleMapsScript(): Promise<typeof google> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("Google Maps can only be loaded in the browser.")
    );
  }

  if (!isGoogleMapsConfigured()) {
    return Promise.reject(new Error("Google Maps API key is not configured."));
  }

  if (window.google && window.google.maps) {
    return Promise.resolve(window.google);
  }

  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  googleMapsPromise = new Promise((resolve, reject) => {
    window.gm_authFailure = () => {
      googleMapsPromise = null;
      window.dispatchEvent(new CustomEvent("voyageai:gm_auth_failure"));
      reject(
        new Error(
          "Google Maps rejected the API key. Check key validity, billing, and domain restrictions."
        )
      );
    };

    const existing = document.getElementById("voyageai-google-maps-script");
    if (existing) {
      existing.addEventListener("load", () => {
        if (window.google?.maps) resolve(window.google);
        else reject(new Error("Google Maps failed to initialize."));
      });
      return;
    }

    const script = document.createElement("script");
    script.id = "voyageai-google-maps-script";
    script.async = true;
    script.defer = true;
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places`;

    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google);
      } else {
        reject(new Error("Google Maps SDK loaded without google.maps object."));
      }
    };

    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error("Failed to load Google Maps JavaScript API."));
    };

    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

declare global {
  interface Window {
    google?: typeof google;
    gm_authFailure?: () => void;
  }
}
