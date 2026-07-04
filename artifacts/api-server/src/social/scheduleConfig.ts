// ─── scheduleConfig.ts ───────────────────────────────────────────────────────
// Single source of truth for all 5 daily X posting slots.
//
// To add a new slot: copy one entry, change the time + contentType + endpoint.
// To remove a slot: delete its entry.
// To reorder: move the entries — order doesn't affect scheduling.
//
// Times are in IST (Asia/Kolkata). The scheduler reads this file at startup.

export type ContentType =
  | "panchang"        // 7 AM  — Daily calendar / almanac
  | "rashifal"        // 9 AM  — All 12 zodiac horoscopes
  | "lucky"           // 11 AM — Lucky number + color
  | "kundli"          // 1 PM  — Celebrity kundli match / birth personality
  | "prediction";     // 3 PM  — 2026 annual prediction

export interface SlotConfig {
  time: string;            // "HH:MM" in 24-hour IST
  timezone: string;        // always "Asia/Kolkata"
  contentType: ContentType;
  endpoint: string;        // URL that returns JSON for this content type
  label: string;           // Human-readable name (used in logs + summary)
}

export const SLOTS: SlotConfig[] = [
  {
    time: "07:00",
    timezone: "Asia/Kolkata",
    contentType: "panchang",
    endpoint: "https://www.sankatharan.in/api/panchang/today",   // ← replace with your URL
    label: "आज का पंचांग",
  },
  {
    time: "09:00",
    timezone: "Asia/Kolkata",
    contentType: "rashifal",
    endpoint: "https://www.sankatharan.in/api/horoscope/today",  // ← replace with your URL
    label: "दैनिक राशिफल",
  },
  {
    time: "11:00",
    timezone: "Asia/Kolkata",
    contentType: "lucky",
    endpoint: "https://www.sankatharan.in/api/lucky/today",      // ← replace with your URL
    label: "शुभ अंक व रंग",
  },
  {
    time: "13:00",
    timezone: "Asia/Kolkata",
    contentType: "kundli",
    endpoint: "https://www.sankatharan.in/api/kundli/celebrity", // ← replace with your URL
    label: "सेलेब्रिटी कुंडली",
  },
  {
    time: "15:00",
    timezone: "Asia/Kolkata",
    contentType: "prediction",
    endpoint: "https://www.sankatharan.in/api/prediction/2026",  // ← replace with your URL
    label: "2026 भविष्यवाणी",
  },
];

// Cost per successful X post (text + media). Update if X changes pricing.
export const X_COST_PER_POST_USD = 0.015;
