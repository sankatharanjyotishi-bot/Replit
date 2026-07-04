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

// ── Static fallback data (used when external API not yet configured) ──────────
// These give realistic, rotate-by-day sample content so the posters look
// good during testing before real API endpoints are wired up.

const ALL_12_RASHIS: Array<{ name: string; prediction: string }> = [
  { name: "मेष ♈",    prediction: "आज व्यापार में लाभ, स्वास्थ्य का ध्यान रखें।" },
  { name: "वृषभ ♉",   prediction: "परिवार के साथ सुखद समय, खर्चों पर नियंत्रण रखें।" },
  { name: "मिथुन ♊",  prediction: "नई योजनाएँ बनाने का उत्तम समय, मेहनत रंग लाएगी।" },
  { name: "कर्क ♋",   prediction: "भावनात्मक संतुलन जरूरी, प्रियजनों का सहयोग मिलेगा।" },
  { name: "सिंह ♌",   prediction: "आत्मविश्वास बढ़ेगा, कार्यक्षेत्र में सफलता के संकेत।" },
  { name: "कन्या ♍",  prediction: "विवेक से निर्णय लें, वाद-विवाद से बचें।" },
  { name: "तुला ♎",   prediction: "संबंधों में मधुरता, धन लाभ के अवसर मिलेंगे।" },
  { name: "वृश्चिक ♏", prediction: "अंतर्ज्ञान पर भरोसा रखें, रहस्य उजागर होंगे।" },
  { name: "धनु ♐",    prediction: "यात्रा का योग, शिक्षा व धर्म में रुचि बढ़ेगी।" },
  { name: "मकर ♑",   prediction: "कठिन परिश्रम फल देगा, धैर्य बनाए रखें।" },
  { name: "कुम्भ ♒",  prediction: "नई मित्रता बनेगी, सामाजिक प्रतिष्ठा में वृद्धि।" },
  { name: "मीन ♓",   prediction: "आध्यात्मिकता में मन लगे, कला-संगीत में रुचि।" },
];

const SAMPLE_KUNDLIS: KundliData[] = [
  { type: "kundli", name: "अमिताभ बच्चन", birthDate: "11 अक्टूबर 1942", rashi: "तुला", nakshatra: "स्वाती", personality: "महानायक — दृढ़ इच्छाशक्ति, कला में असाधारण प्रतिभा, जन-जन के प्रिय।" },
  { type: "kundli", name: "लता मंगेशकर",   birthDate: "28 सितम्बर 1929", rashi: "वृश्चिक", nakshatra: "विशाखा", personality: "स्वर-कोकिला — संगीत की देवी, करोड़ों दिलों की धड़कन।" },
  { type: "kundli", name: "विराट कोहली",    birthDate: "5 नवम्बर 1988",   rashi: "वृश्चिक", nakshatra: "अनुराधा", personality: "क्रिकेट के किंग — जुनून, दृढ़ता और नेतृत्व क्षमता के धनी।" },
  { type: "kundli", name: "प्रियंका चोपड़ा", birthDate: "18 जुलाई 1982",  rashi: "कर्क", nakshatra: "पुष्य", personality: "वैश्विक आइकन — प्रतिभाशाली, साहसी और प्रेरणादायी व्यक्तित्व।" },
  { type: "kundli", name: "सचिन तेंदुलकर",  birthDate: "24 अप्रैल 1973",  rashi: "वृषभ", nakshatra: "रोहिणी", personality: "क्रिकेट के भगवान — समर्पण, सादगी और महानता के प्रतीक।" },
  { type: "kundli", name: "आर्यभट्ट",        birthDate: "476 ई॰ (पाटलिपुत्र)", rashi: "मेष", nakshatra: "अश्विनी", personality: "महान गणितज्ञ — शून्य के आविष्कारक, भारतीय विज्ञान के जनक।" },
  { type: "kundli", name: "महात्मा गांधी",   birthDate: "2 अक्टूबर 1869",  rashi: "तुला", nakshatra: "विशाखा", personality: "राष्ट्रपिता — सत्य, अहिंसा और त्याग के अमर प्रतीक।" },
];

const SAMPLE_PREDICTIONS: PredictionData[] = [
  { type: "prediction", year: 2026, headline: "गुरु-शनि का महासंयोग — बड़े बदलाव की घड़ी", body: "2026 में बृहस्पति और शनि का दुर्लभ संयोग होगा। यह वर्ष आर्थिक उन्नति, नए अवसरों और व्यापक परिवर्तन लेकर आएगा।" },
  { type: "prediction", year: 2026, headline: "मेष राशि वालों के लिए सुनहरा वर्ष", body: "मेष राशि के जातकों को इस वर्ष करियर, धन और स्वास्थ्य में उल्लेखनीय सफलता मिलेगी। मंगल का बल आपके पक्ष में है।" },
  { type: "prediction", year: 2026, headline: "राहु-केतु परिवर्तन — नए द्वार खुलेंगे", body: "राहु का मीन राशि में प्रवेश विदेश यात्रा, तकनीक और आध्यात्मिकता के नए द्वार खोलेगा। समझदारी से निर्णय लें।" },
  { type: "prediction", year: 2026, headline: "कर्क लग्न — पारिवारिक सुख की वापसी", body: "इस वर्ष परिवार में खुशियाँ लौटेंगी। बच्चों की उन्नति और गृह निर्माण के शुभ योग बन रहे हैं।" },
  { type: "prediction", year: 2026, headline: "शनि साढ़े साती — धैर्य ही सफलता है", body: "साढ़े साती के प्रभाव में धैर्य और परिश्रम ही सबसे बड़ा हथियार है। शनिदेव की उपासना अवश्य करें।" },
  { type: "prediction", year: 2026, headline: "वृश्चिक राशि — छुपी शक्तियाँ जागेंगी", body: "आपकी आंतरिक शक्ति इस वर्ष प्रकट होगी। गुप्त शत्रुओं पर विजय और नए व्यापारिक अवसरों का योग है।" },
  { type: "prediction", year: 2026, headline: "2026 — भारत के लिए ऐतिहासिक वर्ष", body: "ग्रहों की स्थिति के अनुसार भारत को इस वर्ष विश्व मंच पर नई पहचान मिलेगी। अर्थव्यवस्था में जबरदस्त उछाल के संकेत।" },
];

function buildFallbackRashifal(): RashifalData {
  return {
    type: "rashifal",
    rashis: ALL_12_RASHIS,
    headline: "आज का राशिफल",
  };
}

function buildFallbackKundli(): KundliData {
  // Rotate by day-of-year so a different celebrity shows each day
  const doy = Math.floor((Date.now() - Date.UTC(new Date().getFullYear(), 0, 0)) / 86400000);
  return SAMPLE_KUNDLIS[doy % SAMPLE_KUNDLIS.length]!;
}

function buildFallbackPrediction(): PredictionData {
  const doy = Math.floor((Date.now() - Date.UTC(new Date().getFullYear(), 0, 0)) / 86400000);
  return SAMPLE_PREDICTIONS[doy % SAMPLE_PREDICTIONS.length]!;
}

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
      // Try external API first; fall back to built-in data if not ready yet
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rawR = await fetchJSON<any>(slot.endpoint, contentType);
      const rasData = normaliseRashifal(rawR);
      if (rasData) return rasData;
      logger.info({ contentType }, "Using built-in fallback rashifal data");
      return buildFallbackRashifal();
    }

    case "kundli": {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rawK = await fetchJSON<any>(slot.endpoint, contentType);
      const kunData = normaliseKundli(rawK);
      if (kunData) return kunData;
      logger.info({ contentType }, "Using built-in fallback kundli data");
      return buildFallbackKundli();
    }

    case "prediction": {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rawP = await fetchJSON<any>(slot.endpoint, contentType);
      const predData = normalisePrediction(rawP);
      if (predData) return predData;
      logger.info({ contentType }, "Using built-in fallback prediction data");
      return buildFallbackPrediction();
    }
  }
}
