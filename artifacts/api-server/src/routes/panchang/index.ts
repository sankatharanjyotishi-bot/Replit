import { Router, type IRouter } from "express";

const router: IRouter = Router();

const PROKERALA_BASE = "https://api.prokerala.com";

// ─── Hindi name tables (1-indexed; [0] unused) ─────────────────────────────
const TITHI_HI = [
  "",
  "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी",
  "नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा",
  "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी",
  "नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या",
];

const NAKSHATRA_HI = [
  "",
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य",
  "आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति",
  "विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण",
  "धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
];

const YOGA_HI = [
  "",
  "विष्कुम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति",
  "शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात",
  "वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति",
];

// Prokerala karana IDs 1-11
const KARANA_HI_BY_ID: Record<number, string> = {
  1:  "बव",
  2:  "बालव",
  3:  "कौलव",
  4:  "तैतिल",
  5:  "गर",
  6:  "वणिज",
  7:  "विष्टि",
  8:  "शकुनि",
  9:  "चतुष्पाद",
  10: "नाग",
  11: "किंस्तुघ्न",
};

const VARA_EN = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const VARA_HI = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];

// ─── Parse ISO datetime → IST decimal hours ───────────────────────────────
// IST = UTC+5:30. Times may exceed 24.0 (next-day, consistent with frontend).
function isoToISTH(iso: string): number {
  const d = new Date(iso);
  return d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600 + 5.5;
}

// ─── OAuth2 token cache ────────────────────────────────────────────────────
let _token = "";
let _tokenExpiry = 0;

async function getToken(): Promise<string> {
  if (_token && Date.now() < _tokenExpiry - 60_000) return _token;
  const clientId = process.env.PROKERALA_CLIENT_ID;
  const clientSecret = process.env.PROKERALA_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("PROKERALA_CLIENT_ID / PROKERALA_CLIENT_SECRET not configured");
  }
  const resp = await fetch(`${PROKERALA_BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  if (!resp.ok) throw new Error(`Prokerala auth: HTTP ${resp.status}`);
  const data = await resp.json() as { access_token: string; expires_in: number };
  _token = data.access_token;
  _tokenExpiry = Date.now() + data.expires_in * 1000;
  return _token;
}

// ─── Response shape ────────────────────────────────────────────────────────
interface PanchangTimeField {
  name: string;
  endTimeIST: number | null;   // IST decimal hours; null if not available
}

export interface PanchangApiResponse {
  sunriseIST:  number;   // IST decimal hours (e.g. 5.27 = 5:16 AM)
  sunsetIST:   number;
  moonriseIST: number;
  moonsetIST:  number;
  vaara:    string;      // Hindi weekday (e.g. "गुरुवार")
  vaaraIdx: number;      // 0 = Sun … 6 = Sat
  tithi:     PanchangTimeField;
  nakshatra: PanchangTimeField;
  yoga:      PanchangTimeField;
  karana:    PanchangTimeField; // first karana at sunrise
  source: "prokerala";
}

// ─── Per-date+location cache (30 min) ─────────────────────────────────────
type CacheEntry = { data: PanchangApiResponse; at: number };
const _cache = new Map<string, CacheEntry>();
const CACHE_TTL = 30 * 60 * 1000;

// ─── Helper: safe datetime extract from Prokerala time object ─────────────
function pickISO(obj: unknown): string | null {
  if (!obj || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  if (typeof o["datetime"] === "string") return o["datetime"];
  return null;
}

// ─── Route: GET /api/panchang?date=YYYY-MM-DD&lat=X&lon=Y ─────────────────
router.get("/", async (req, res) => {
  const { date, lat, lon } = req.query as { date?: string; lat?: string; lon?: string };

  if (!date || !lat || !lon) {
    res.status(400).json({ error: "date, lat, and lon are required" });
    return;
  }
  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ error: "date must be YYYY-MM-DD" });
    return;
  }
  const latN = parseFloat(lat);
  const lonN = parseFloat(lon);
  if (isNaN(latN) || isNaN(lonN)) {
    res.status(400).json({ error: "lat and lon must be numeric" });
    return;
  }

  const cacheKey = `${date}:${latN.toFixed(4)}:${lonN.toFixed(4)}`;
  const cached = _cache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL) {
    res.json(cached.data);
    return;
  }

  try {
    const token = await getToken();

    // Use 6:00 AM IST — safely within sunrise for any Indian/nearby location
    const datetime = `${date}T06:00:00+05:30`;

    const url = new URL(`${PROKERALA_BASE}/v2/astrology/panchang`);
    url.searchParams.set("datetime", datetime);
    url.searchParams.set("coordinates[latitude]", latN.toString());
    url.searchParams.set("coordinates[longitude]", lonN.toString());
    url.searchParams.set("ayanamsa", "1"); // Lahiri / Drik Siddhanta

    const resp = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!resp.ok) {
      req.log.warn({ status: resp.status }, "Prokerala panchang API error");
      res.status(502).json({ error: `Prokerala returned HTTP ${resp.status}` });
      return;
    }

    const json = await resp.json() as { status: string; data: Record<string, unknown> };
    const d = json.data;

    // ── Sunrise / Sunset ──────────────────────────────────────────────────
    const sunriseISO  = pickISO(d["sunrise"]);
    const sunsetISO   = pickISO(d["sunset"]);
    const moonriseISO = pickISO(d["moonrise"]);
    const moonsetISO  = pickISO(d["moonset"]);
    if (!sunriseISO || !sunsetISO) {
      res.status(502).json({ error: "Prokerala response missing sunrise/sunset" });
      return;
    }
    const sunriseIST  = isoToISTH(sunriseISO);
    const sunsetIST   = isoToISTH(sunsetISO);
    const moonriseIST = moonriseISO ? isoToISTH(moonriseISO) : sunriseIST;
    const moonsetIST  = moonsetISO  ? isoToISTH(moonsetISO)  : sunsetIST;

    // ── Vaara ─────────────────────────────────────────────────────────────
    const vaaraObj  = d["vaara"] as Record<string, unknown> | undefined;
    const vaaraName = typeof vaaraObj?.["name"] === "string" ? vaaraObj["name"] : "";
    const vaaraIdx  = VARA_EN.indexOf(vaaraName);

    // ── Tithi ─────────────────────────────────────────────────────────────
    const tithiArr = Array.isArray(d["tithi"]) ? d["tithi"] as Record<string, unknown>[] : [];
    const tithiRaw = tithiArr[0] ?? {};
    const tithiId  = typeof tithiRaw["id"] === "number" ? tithiRaw["id"] : 1;
    const tithiEnd = pickISO(tithiRaw["end_time"]);

    // ── Nakshatra ─────────────────────────────────────────────────────────
    const nkArr = Array.isArray(d["nakshatra"]) ? d["nakshatra"] as Record<string, unknown>[] : [];
    const nkRaw = nkArr[0] ?? {};
    const nkId  = typeof nkRaw["id"] === "number" ? nkRaw["id"] : 1;
    const nkEnd = pickISO(nkRaw["end_time"]);

    // ── Yoga ──────────────────────────────────────────────────────────────
    const yogaArr = Array.isArray(d["yoga"]) ? d["yoga"] as Record<string, unknown>[] : [];
    const yogaRaw = yogaArr[0] ?? {};
    const yogaId  = typeof yogaRaw["id"] === "number" ? yogaRaw["id"] : 1;
    const yogaEnd = pickISO(yogaRaw["end_time"]);

    // ── Karana (first at sunrise) ─────────────────────────────────────────
    const karanaArr = Array.isArray(d["karana"]) ? d["karana"] as Record<string, unknown>[] : [];
    const karanaRaw = karanaArr[0] ?? {};
    const karanaId  = typeof karanaRaw["id"] === "number" ? karanaRaw["id"] : 1;
    const karanaEnd = pickISO(karanaRaw["end_time"]);

    const result: PanchangApiResponse = {
      sunriseIST,
      sunsetIST,
      moonriseIST,
      moonsetIST,
      vaara:    VARA_HI[vaaraIdx] ?? VARA_HI[0],
      vaaraIdx: vaaraIdx >= 0 ? vaaraIdx : 0,
      tithi:    { name: TITHI_HI[tithiId]       ?? "प्रतिपदा", endTimeIST: tithiEnd  ? isoToISTH(tithiEnd)  : null },
      nakshatra:{ name: NAKSHATRA_HI[nkId]       ?? "अश्विनी",  endTimeIST: nkEnd    ? isoToISTH(nkEnd)    : null },
      yoga:     { name: YOGA_HI[yogaId]          ?? "विष्कुम्भ", endTimeIST: yogaEnd  ? isoToISTH(yogaEnd)  : null },
      karana:   { name: KARANA_HI_BY_ID[karanaId] ?? "बव",      endTimeIST: karanaEnd ? isoToISTH(karanaEnd) : null },
      source:   "prokerala",
    };

    _cache.set(cacheKey, { data: result, at: Date.now() });
    if (_cache.size > 1000) {
      const oldest = [..._cache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      if (oldest) _cache.delete(oldest[0]);
    }

    res.json(result);
  } catch (err: unknown) {
    req.log.error({ err }, "Prokerala panchang fetch failed");
    res.status(503).json({ error: "Panchang API unavailable — using local engine" });
  }
});

export default router;
