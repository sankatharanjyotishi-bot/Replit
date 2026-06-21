import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "sk_location";
const CACHE_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const DELHI = { lat: 28.6139, lon: 77.209, city: "नई दिल्ली" };

interface StoredLocation {
  lat: number;
  lon: number;
  city: string;
  ts: number;
}

function loadStored(): StoredLocation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredLocation;
    if (Date.now() - parsed.ts < CACHE_AGE_MS) return parsed;
    return null;
  } catch {
    return null;
  }
}

function saveStored(loc: StoredLocation) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(loc)); } catch {}
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
    );
    if (!res.ok) return DELHI.city;
    const json = await res.json() as { city?: string; locality?: string; principalSubdivision?: string };
    return json.city || json.locality || json.principalSubdivision || DELHI.city;
  } catch {
    return DELHI.city;
  }
}

export interface UserLocation {
  lat: number;
  lon: number;
  city: string;
  isLocating: boolean;
}

export interface UserLocationHook extends UserLocation {
  setManualLocation: (loc: { lat: number; lon: number; city: string }) => void;
  redetect: () => void;
}

export function useUserLocation(): UserLocationHook {
  const cached = loadStored();

  const [location, setLocation] = useState<UserLocation>({
    lat: cached?.lat ?? DELHI.lat,
    lon: cached?.lon ?? DELHI.lon,
    city: cached?.city ?? DELHI.city,
    isLocating: !cached,
  });

  const [detectTrigger, setDetectTrigger] = useState(0);

  useEffect(() => {
    if (detectTrigger === 0 && loadStored()) return;

    if (!navigator.geolocation) {
      setLocation(l => ({ ...l, isLocating: false }));
      return;
    }

    setLocation(l => ({ ...l, isLocating: true }));

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const city = await reverseGeocode(lat, lon);
        const stored: StoredLocation = { lat, lon, city, ts: Date.now() };
        saveStored(stored);
        setLocation({ lat, lon, city, isLocating: false });
      },
      () => {
        const stored: StoredLocation = { ...DELHI, ts: Date.now() };
        saveStored(stored);
        setLocation({ ...DELHI, isLocating: false });
      },
      { timeout: 8000, maximumAge: 24 * 60 * 60 * 1000 },
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detectTrigger]);

  const setManualLocation = useCallback((loc: { lat: number; lon: number; city: string }) => {
    const stored: StoredLocation = { ...loc, ts: Date.now() };
    saveStored(stored);
    setLocation({ ...loc, isLocating: false });
  }, []);

  const redetect = useCallback(() => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    setDetectTrigger(n => n + 1);
  }, []);

  return { ...location, setManualLocation, redetect };
}
