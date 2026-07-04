// ─── fetchContent.ts ─────────────────────────────────────────────────────────
// Given a contentType, fetches data from the matching endpoint (or builds it
// internally) and returns a normalised object ready for the poster generator.
//
// Rules:
//  - If an external fetch fails or times out, log the error and return null.
//  - Never throw — callers treat null as "skip this slot".
//  - Internal builders (panchang, lucky) are always used; they never fail.
//  - External fetches have a 10-second timeout to avoid hanging the schedule.

import { buildDailyContent } from "./contentBuilder.js";
import { SLOTS, type ContentType } from "./scheduleConfig.js";
import { logger } from "../lib/logger.js";

const FETCH_TIMEOUT_MS = 10_000;

// ── Normalised content shapes ─────────────────────────────────────────────────
// Each content type returns a different shape; the poster generator reads these.

export interface PanchangData {
  type: "panchang";
  dateHindi: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  vara: string;
  masa: string;
  sunrise: string;
  sunset: string;
  rashifalHeadline: string;
  affirmation: string;
}

export interface RashifalData {
  type: "rashifal";
  rashis: Array<{ name: string; prediction: string }>;
  headline: string;    // used in the poster body
}

export interface LuckyData {
  type: "lucky";
  number: number;
  color: string;
  affirmation: string;
}

export interface KundliData {
  type: "kundli";
  name: string;        // e.g. "Amitabh Bachchan"
  birthDate: string;
  rashi: string;
  nakshatra: string;
  personality: string; // 1–2 line summary
}

export interface PredictionData {
  type: "prediction";
  year: number;        // 2026
  headline: string;
  body: string;        // 2–3 lines of prediction text
}

export type ContentData =
  | PanchangData
  | RashifalData
  | LuckyData
  | KundliData
  | PredictionData;

// ── Internal builders (always available, no network call) ─────────────────────

function buildPanchang(): PanchangData {
  const c = buildDailyContent();
  return {
    type: "panchang",
    dateHindi:      c.dateHindi,
    tithi:          `${c.paksha} ${c.tithi}`,
    nakshatra:      c.nakshatra,
    yoga:           c.yoga,
    vara:           c.vara,
    masa:           c.masa,
    sunrise:        c.sunrise,
    sunset:         c.sunset,
    rashifalHeadline: c.rashifalHeadline,
    affirmation:    c.affirmation,
  };
}

function buildLucky(): LuckyData {
  const c = buildDailyContent();
  return {
    type: "lucky",
    number:      c.luckyNumber,
    color:       c.luckyColor,
    affirmation: c.affirmation,
  };
}

// ── External fetch helper ─────────────────────────────────────────────────────

async function fetchJSON<T>(url: string, contentType: ContentType): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      logger.error({ contentType, url, status: res.status }, "Content endpoint returned error");
      return null;
    }

    return await res.json() as T;
  } catch (err) {
    logger.error({ contentType, url, err, timestamp: new Date().toISOString() },
      "Content fetch failed — slot will be skipped");
    return null;
  }
}

// ── Normalise raw API responses → typed ContentData ───────────────────────────
// These functions map whatever shape your API returns into a clean shape.
// Update each one to match your actual API response structure.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normaliseRashifal(raw: any): RashifalData | null {
  if (!raw) return null;
  // Expected shape: { rashis: [{ name, prediction }], headline? }
  // Adjust the field names below to match your actual API response.
  const rashis = Array.isArray(raw.rashis) ? raw.rashis : [];
  return {
    type: "rashifal",
    rashis,
    headline: raw.headline ?? rashis[0]?.prediction ?? "आज का राशिफल",
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normaliseKundli(raw: any): KundliData | null {
  if (!raw) return null;
  return {
    type: "kundli",
    name:        raw.name        ?? "—",
    birthDate:   raw.birthDate   ?? raw.birth_date ?? "—",
    rashi:       raw.rashi       ?? "—",
    nakshatra:   raw.nakshatra   ?? "—",
    personality: raw.personality ?? raw.description ?? "—",
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalisePrediction(raw: any): PredictionData | null {
  if (!raw) return null;
  return {
    type: "prediction",
    year:     raw.year     ?? 2026,
    headline: raw.headline ?? "2026 भविष्यवाणी",
    body:     raw.body     ?? raw.text ?? raw.prediction ?? "—",
  };
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function fetchContent(contentType: ContentType): Promise<ContentData | null> {
  // Find the endpoint URL from the config
  const slot = SLOTS.find(s => s.contentType === contentType);
  if (!slot) {
    logger.error({ contentType }, "No slot config found for contentType");
    return null;
  }

  switch (contentType) {
    // ── Internal — never need a network call ─────────────────────────────────
    case "panchang":
      return buildPanchang();

    case "lucky":
      return buildLucky();

    // ── External — call the sankatharan.in endpoint ──────────────────────────
    case "rashifal": {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = await fetchJSON<any>(slot.endpoint, contentType);
      return normaliseRashifal(raw);
    }

    case "kundli": {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = await fetchJSON<any>(slot.endpoint, contentType);
      return normaliseKundli(raw);
    }

    case "prediction": {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = await fetchJSON<any>(slot.endpoint, contentType);
      return normalisePrediction(raw);
    }
  }
}
