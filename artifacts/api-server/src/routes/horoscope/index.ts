import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

// ─── In-memory cache for weekly/monthly horoscope readings ───────────────────
// Key: `${rashi}:${period}:${periodKey}` — value: {text, cachedAt}
// Daily readings are NOT cached (they change every day).
// Weekly: cache key = ISO week (e.g. "2026-W27"). Monthly: ISO year-month.
type CacheEntry = { text: string; cachedAt: number };
const _horoscopeCache = new Map<string, CacheEntry>();
const _CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function _getPeriodKey(period: string): string {
  const now = new Date();
  if (period === "weekly") {
    const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }
  if (period === "monthly") {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }
  return ""; // daily — no cache
}

function _getCached(key: string): string | null {
  const entry = _horoscopeCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.cachedAt > _CACHE_TTL_MS) { _horoscopeCache.delete(key); return null; }
  return entry.text;
}

function _setCached(key: string, text: string) {
  _horoscopeCache.set(key, { text, cachedAt: Date.now() });
  // Evict old entries (keep max 500)
  if (_horoscopeCache.size > 500) {
    const oldest = [..._horoscopeCache.entries()].sort((a, b) => a[1].cachedAt - b[1].cachedAt)[0];
    if (oldest) _horoscopeCache.delete(oldest[0]);
  }
}

// ─── Astronomical helpers (Meeus-based, no external library) ─────────────────
function toJD(d: Date): number {
  const y = d.getUTCFullYear(), mo = d.getUTCMonth() + 1, day = d.getUTCDate();
  const h = d.getUTCHours() + d.getUTCMinutes() / 60;
  const a = Math.floor((14 - mo) / 12), Y = y + 4800 - a, M = mo + 12 * a - 3;
  return (
    day + Math.floor((153 * M + 2) / 5) + 365 * Y
    + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400)
    - 32045 + (h - 12) / 24
  );
}

const m360 = (x: number) => ((x % 360) + 360) % 360;
const R = Math.PI / 180;

const RASHIS_HI  = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
const NAKS_HI    = [
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा",
  "मघा","पूर्वाफाल्गुनी","उत्तराफाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा",
  "मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
];

function todayTransit(): { sunRashi: string; moonRashi: string; nakshatra: string } {
  const jd = toJD(new Date());
  const T  = (jd - 2451545) / 36525;
  const D  = jd - 2451545;

  // Lahiri ayanamsha (Chitrapaksha)
  const ayan = 23.85472 + T * (1.3966 - 0.000308 * T);

  // Sun — low-precision is fine here (accuracy within 0.01° of mean)
  const sunG    = m360(357.52911 + 0.98560028 * D);
  const sunTrop = m360(280.46646 + 0.98564736 * D
    + 1.9146 * Math.sin(sunG * R)
    + 0.0200 * Math.sin(2 * sunG * R));
  const sunSid  = m360(sunTrop - ayan);

  // Moon — 6-term Brown series
  const mML     = m360(218.3165 + 13.176396 * D);
  const mMA     = m360(134.9634 + 13.064993 * D);
  const mOM     = m360(125.045  -  1934.136 * T);
  const mE      = m360(mML - sunTrop);
  const mF      = m360(mML - mOM);
  const moonTrop = m360(mML
    + 6.2886 * Math.sin(mMA * R)
    + 1.2740 * Math.sin((2 * mE - mMA) * R)
    + 0.6583 * Math.sin(2 * mE * R)
    + 0.2136 * Math.sin(2 * mMA * R)
    - 0.1851 * Math.sin(sunG * R)
    - 0.1143 * Math.sin(2 * mF * R));
  const moonSid = m360(moonTrop - ayan);

  return {
    sunRashi:  RASHIS_HI[Math.floor(sunSid  / 30)],
    moonRashi: RASHIS_HI[Math.floor(moonSid / 30)],
    nakshatra: NAKS_HI  [Math.floor(moonSid / (360 / 27))],
  };
}

// ─── Route ───────────────────────────────────────────────────────────────────
router.post("/reading", async (req, res) => {
  const { rashi, rashiHindi, period, periodHindi } = req.body as {
    rashi:       string;
    rashiHindi:  string;
    period?:     string;
    periodHindi?: string;
  };

  if (!rashi || !rashiHindi) {
    res.status(400).json({ error: "rashi and rashiHindi are required" });
    return;
  }

  // ── Check cache for non-daily periods ──────────────────────────────────────
  const periodKey = _getPeriodKey(period ?? "daily");
  const cacheKey  = periodKey ? `${rashi}:${period}:${periodKey}` : "";
  if (cacheKey) {
    const cached = _getCached(cacheKey);
    if (cached) {
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders();
      // Stream cached content in one chunk so client receives it normally
      res.write(`data: ${JSON.stringify({ content: cached })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true, cached: true })}\n\n`);
      res.end();
      return;
    }
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const transit      = todayTransit();
  const periodLabel  = periodHindi ?? "आज का";
  const now          = new Date();
  const dateStr      = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;

  const periodInstruction: Record<string, string> = {
    daily:   `आज (${dateStr}) के लिए दैनिक फलादेश दें। ग्रह स्थिति के आधार पर आज विशेष क्या होगा, वह स्पष्ट करें।`,
    weekly:  `इस सप्ताह के लिए साप्ताहिक रुझान बताएं। सप्ताह के विशेष दिनों और महत्वपूर्ण समय का उल्लेख करें।`,
    monthly: `इस माह के लिए मासिक फलादेश दें। माह की महत्वपूर्ण तिथियों और ग्रह परिवर्तनों का उल्लेख करें।`,
  };
  const pInstr = periodInstruction[period ?? "daily"] ?? periodInstruction["daily"];

  const prompt = `आप एक विद्वान वैदिक ज्योतिषाचार्य हैं। नीचे दिए गए विवरण के आधार पर ${periodLabel} राशिफल दें।

राशि: ${rashiHindi} (${rashi})

आज की ग्रह स्थिति (आधुनिक खगोलीय गणना):
• सूर्य राशि: ${transit.sunRashi}
• चंद्र राशि: ${transit.moonRashi}
• चंद्र नक्षत्र: ${transit.nakshatra}

${pInstr}

कृपया निम्नलिखित प्रारूप में हिंदी में राशिफल दें:

## 🌟 सामान्य फलादेश
(आज की ग्रह स्थिति के संदर्भ में 3-4 वाक्य — ${transit.sunRashi} में सूर्य और ${transit.moonRashi} में चंद्र का प्रभाव)

## ❤️ प्रेम और संबंध
(प्रेम जीवन, विवाह, रिश्तों के बारे में 2-3 वाक्य)

## 💼 करियर और व्यापार
(नौकरी, व्यापार, सफलता के बारे में 2-3 वाक्य)

## 💰 धन और आर्थिक स्थिति
(आर्थिक स्थिति, निवेश के बारे में 2-3 वाक्य)

## 🏥 स्वास्थ्य
(स्वास्थ्य और सेहत के बारे में 2-3 वाक्य)

## 🔮 ${periodLabel} उपाय
(एक विशेष उपाय या मंत्र — ग्रह स्थिति के अनुसार)

## 🍀 शुभ संकेत
भाग्यशाली अंक: (अंक)
शुभ रंग: (रंग)
शुभ दिन: (दिन)`;

  let fullText = "";
  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 900,
      messages: [
        {
          role: "system",
          content:
            "आप एक अनुभवी वैदिक ज्योतिषाचार्य हैं। हमेशा हिंदी में उत्तर दें। उत्तर विस्तृत, व्यक्तिगत और आध्यात्मिक रूप से समृद्ध हों। किसी भी बाहरी ज्योतिष वेबसाइट या ब्रांड का उल्लेख न करें।",
        },
        { role: "user", content: prompt },
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullText += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    // Save to cache for weekly/monthly periods
    if (cacheKey && fullText.length > 100) {
      _setCached(cacheKey, fullText);
    }
  } catch {
    res.write(
      `data: ${JSON.stringify({ error: "राशिफल उत्पन्न करने में समस्या। कृपया पुनः प्रयास करें।" })}\n\n`
    );
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

export default router;
