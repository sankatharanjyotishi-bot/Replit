import { useLang } from "@/hooks/useLang";
import { useState, useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import RelatedLinks from "@/components/RelatedLinks";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ─── Astronomical transit (Meeus-based, no external library) ─────────────────
const _R = Math.PI / 180;
const _m360 = (x: number) => ((x % 360) + 360) % 360;

function toJD(d: Date): number {
  const y = d.getUTCFullYear(), mo = d.getUTCMonth() + 1, day = d.getUTCDate();
  const h = d.getUTCHours() + d.getUTCMinutes() / 60;
  const a = Math.floor((14 - mo) / 12), Y = y + 4800 - a, M = mo + 12 * a - 3;
  return day + Math.floor((153 * M + 2) / 5) + 365 * Y
    + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400)
    - 32045 + (h - 12) / 24;
}

const RASHIS_TRANSIT = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
const NAKS_TRANSIT   = [
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा",
  "मघा","पूर्वाफाल्गुनी","उत्तराफाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा",
  "मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
];

function calcTransit() {
  const jd   = toJD(new Date());
  const T    = (jd - 2451545) / 36525;
  const D    = jd - 2451545;
  const ayan = 23.85472 + T * (1.3966 - 0.000308 * T);

  const sunG    = _m360(357.52911 + 0.98560028 * D);
  const sunTrop = _m360(280.46646 + 0.98564736 * D
    + 1.9146 * Math.sin(sunG * _R) + 0.0200 * Math.sin(2 * sunG * _R));
  const sunSid  = _m360(sunTrop - ayan);

  const mML     = _m360(218.3165 + 13.176396 * D);
  const mMA     = _m360(134.9634 + 13.064993 * D);
  const mOM     = _m360(125.045  -  1934.136 * T);
  const mE      = _m360(mML - sunTrop);
  const mF      = _m360(mML - mOM);
  const moonTrop = _m360(mML
    + 6.2886 * Math.sin(mMA * _R)
    + 1.2740 * Math.sin((2 * mE - mMA) * _R)
    + 0.6583 * Math.sin(2 * mE * _R)
    + 0.2136 * Math.sin(2 * mMA * _R)
    - 0.1851 * Math.sin(sunG * _R)
    - 0.1143 * Math.sin(2 * mF * _R));
  const moonSid = _m360(moonTrop - ayan);

  return {
    sunRashi:  RASHIS_TRANSIT[Math.floor(sunSid  / 30)],
    moonRashi: RASHIS_TRANSIT[Math.floor(moonSid / 30)],
    nakshatra: NAKS_TRANSIT  [Math.floor(moonSid / (360 / 27))],
  };
}

const TRANSIT = calcTransit();

// ─── Data ────────────────────────────────────────────────────────────────────
const RASHIS = [
  { hi: "मेष",     en: "Aries",       ico: "♈", lord: "मंगल",  color: "#dc2626", num: 9, lcolor: "लाल",    day: "मंगलवार",  stone: "मूंगा"   },
  { hi: "वृषभ",    en: "Taurus",      ico: "♉", lord: "शुक्र", color: "#db2777", num: 6, lcolor: "सफेद",   day: "शुक्रवार", stone: "हीरा"    },
  { hi: "मिथुन",   en: "Gemini",      ico: "♊", lord: "बुध",   color: "#16a34a", num: 5, lcolor: "हरा",    day: "बुधवार",   stone: "पन्ना"   },
  { hi: "कर्क",    en: "Cancer",      ico: "♋", lord: "चंद्र", color: "#2563eb", num: 2, lcolor: "चांदी",  day: "सोमवार",   stone: "मोती"    },
  { hi: "सिंह",    en: "Leo",         ico: "♌", lord: "सूर्य", color: "#d97706", num: 1, lcolor: "सोना",   day: "रविवार",   stone: "माणिक"   },
  { hi: "कन्या",   en: "Virgo",       ico: "♍", lord: "बुध",   color: "#0891b2", num: 5, lcolor: "हरा",    day: "बुधवार",   stone: "पन्ना"   },
  { hi: "तुला",    en: "Libra",       ico: "♎", lord: "शुक्र", color: "#7c3aed", num: 6, lcolor: "नीला",   day: "शुक्रवार", stone: "हीरा"    },
  { hi: "वृश्चिक", en: "Scorpio",     ico: "♏", lord: "मंगल",  color: "#b91c1c", num: 9, lcolor: "लाल",    day: "मंगलवार",  stone: "मूंगा"   },
  { hi: "धनु",     en: "Sagittarius", ico: "♐", lord: "गुरु",  color: "#ea580c", num: 3, lcolor: "पीला",   day: "गुरुवार",  stone: "पुखराज"  },
  { hi: "मकर",    en: "Capricorn",   ico: "♑", lord: "शनि",   color: "#4f46e5", num: 8, lcolor: "नीला",   day: "शनिवार",   stone: "नीलम"    },
  { hi: "कुम्भ",   en: "Aquarius",    ico: "♒", lord: "शनि",   color: "#0284c7", num: 8, lcolor: "आसमानी", day: "शनिवार",   stone: "नीलम"    },
  { hi: "मीन",     en: "Pisces",      ico: "♓", lord: "गुरु",  color: "#7c3aed", num: 3, lcolor: "पीला",   day: "गुरुवार",  stone: "पुखराज"  },
];

type Period = "daily" | "weekly" | "monthly";
const PERIOD_LABELS: Record<Period, string> = { daily: "आज", weekly: "इस सप्ताह", monthly: "इस माह" };
const PERIOD_API: Record<Period, string> = { daily: "आज का", weekly: "इस सप्ताह का", monthly: "इस माह का" };

const HINDI_MONTHS = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितम्बर","अक्टूबर","नवम्बर","दिसम्बर"];
const HINDI_DAYS   = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];

// Pseudo-random star score (1-5) seeded by rashi + area + today
function starScore(rashiIdx: number, area: number) {
  const seed = rashiIdx * 17 + area * 31 + new Date().getDate() * 7;
  return ((seed * 13) % 5) + 1;
}

function todayHindi() {
  const d = new Date();
  return `${HINDI_DAYS[d.getDay()]}, ${d.getDate()} ${HINDI_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function renderReading(text: string) {
  return text.split("\n").map((line, i) => {
    if (line.startsWith("## "))
      return <h3 key={i} className="hindi-title"
        style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 14, margin: "14px 0 6px" }}>
        {line.slice(3)}</h3>;
    if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
    return <p key={i} className="hindi-body" style={{ fontSize: 13, color: "#374151", lineHeight: 1.7, marginBottom: 4 }}>{line}</p>;
  });
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Rashifal() {
  useMeta(
    "Horoscope in Hindi | आज का राशिफल 2026 — Sankatharan",
    "Horoscope in Hindi — 12 राशियों का आज का राशिफल। Aries to Pisces — love, career, health and money daily horoscope हिंदी में। Free, 24/7।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": "https://www.sankatharan.in/rashifal",
    "name": "आज का राशिफल 2026 | Aaj Ka Rashifal in Hindi — संकटहरण",
    "description": "12 राशियों का आज का राशिफल हिंदी में — मेष से मीन तक। प्रेम, करियर, स्वास्थ्य और धन का दैनिक ज्योतिष विश्लेषण।",
    "inLanguage": "hi",
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "संकटहरण", "item": "https://www.sankatharan.in/" },
        { "@type": "ListItem", "position": 2, "name": "राशिफल", "item": "https://www.sankatharan.in/rashifal" }
      ]
    }
  });
  const [, navigate] = useLocation();
  const search = useSearch();
  const { user } = useAuth();
  const { tx, isHindi } = useLang();

  // Pre-select rashi: URL param takes priority, then onboarding localStorage
  const initRashi = (() => {
    const p = new URLSearchParams(search).get("rashi");
    const n = p ? parseInt(p) : -1;
    if (n >= 0 && n < 12) return n;
    try {
      const ob = JSON.parse(localStorage.getItem("sk_onboarding") || "{}");
      if (typeof ob.rashi === "number" && ob.rashi >= 0 && ob.rashi < 12) return ob.rashi;
      if (typeof ob.rashi === "string") {
        const idx = RASHIS.findIndex(
          r => r.hi === ob.rashi || r.en.toLowerCase() === ob.rashi.toLowerCase()
        );
        if (idx >= 0) return idx;
      }
    } catch { /* ignore */ }
    return -1;
  })();

  const [period, setPeriod]           = useState<Period>("daily");
  const [selectedRashi, setSelected]  = useState(initRashi);
  const [reading, setReading]         = useState("");
  const [readingDone, setDone]        = useState(false);
  const [loadingReading, setLoadingR] = useState(false);
  const readingRef = useRef<HTMLDivElement>(null);
  const prevKeyRef = useRef("");

  const fetchReading = async (rashiIdx: number, p: Period) => {
    const key = `${rashiIdx}-${p}`;
    if (prevKeyRef.current === key) return;
    prevKeyRef.current = key;
    setReading(""); setDone(false); setLoadingR(true);
    const rashi = RASHIS[rashiIdx];
    try {
      const res = await fetch("/api/horoscope/reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rashi: rashi.en, rashiHindi: rashi.hi,
          period: p, periodHindi: PERIOD_API[p],
        }),
      });
      if (!res.body) return;
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n"); buf = lines.pop() ?? "";
        for (const ln of lines) {
          if (!ln.startsWith("data: ")) continue;
          try {
            const j = JSON.parse(ln.slice(6));
            if (j.content) setReading(prev => prev + j.content);
            if (j.done)    setDone(true);
          } catch { /* skip */ }
        }
      }
    } catch {
      setReading("क्षमा करें, AI राशिफल लोड नहीं हो सका। पुनः प्रयास करें।");
      setDone(true);
    } finally {
      setLoadingR(false);
    }
  };

  useEffect(() => {
    if (selectedRashi >= 0) fetchReading(selectedRashi, period);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRashi, period]);

  useEffect(() => {
    if (reading && readingRef.current)
      readingRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [reading]);

  const handleSelect = (idx: number) => {
    if (idx === selectedRashi) return;
    prevKeyRef.current = "";
    setSelected(idx);
  };

  const handlePeriod = (p: Period) => {
    prevKeyRef.current = "";
    setPeriod(p);
  };

  const shareWA = () => {
    if (selectedRashi < 0 || !reading) return;
    const r = RASHIS[selectedRashi];
    const preview = reading.replace(/##\s*/g, "").slice(0, 800);
    const text =
`🔯 *${PERIOD_API[period]} राशिफल — संकटहरण*
━━━━━━━━━━━━━━━━━━
${r.ico} *${r.hi} राशि* (${r.en})
📅 ${todayHindi()}

${preview}...

━━━━━━━━━━━━━━━━━━
🙏 *संकटहरण — AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7*
🔗 www.sankatharan.in
━━━━━━━━━━━━━━━━━━`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const rashi = selectedRashi >= 0 ? RASHIS[selectedRashi] : null;

  const NAV = [
    { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
    { id: "chat",     label: "AI",        icon: "🤖", action: () => navigate("/?chat=1") },
    { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => navigate("/horoscope") },
    { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
    { id: "upay",     label: "उपाय",     icon: "🌿", action: () => navigate("/upay") },
    { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
  ];

  return (
    <div className="min-h-screen w-full flex justify-center" style={{ background: "#fff7ed", paddingBottom: 90 }}>
      <div className="w-full max-w-lg">

        {/* Header */}
        <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fff",
          borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "12px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button onClick={() => navigate("/")} data-testid="button-back"
                style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 0 }}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10,
                  background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                  display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span className="hindi-title" style={{ color: "#fff", fontSize: 14 }}>ॐ</span>
                </div>
                <div>
                  <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("राशिफल", "Horoscope")}</div>
                  <div style={{ fontSize: 9, color: "#ea580c", fontWeight: 500, textTransform: "uppercase" }}>Daily Horoscope</div>
                </div>
              </div>
            </div>
            <div className="hindi-body" style={{ fontSize: 11, color: "#9ca3af" }}>{todayHindi()}</div>
          </div>
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c,#f97316)",
          padding: "20px 20px 24px", position: "relative", overflow: "hidden" }}>
          <div className="hindi-title" style={{ position: "absolute", right: 16, top: "50%",
            transform: "translateY(-50%)", fontSize: 60, opacity: 0.15, color: "#fff",
            animation: "floatY 4s ease-in-out infinite" }}>
            {rashi ? rashi.ico : "♈"}
          </div>
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900, marginBottom: 4 }}>
              {tx(`${PERIOD_API[period]} राशिफल`, `${PERIOD_API[period]} Horoscope`)}
            </h2>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>
              {todayHindi()}
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              <div style={{ background: "rgba(255,255,255,0.18)", borderRadius: 99,
                padding: "4px 12px", color: "#fff", fontSize: 11, fontWeight: 600 }}>
                🔭 आधुनिक खगोलीय गणना
              </div>
              <div style={{ background: "rgba(255,255,255,0.18)", borderRadius: 99,
                padding: "4px 12px", color: "#fff", fontSize: 11, fontWeight: 600 }}>
                ☀️ सूर्य: {TRANSIT.sunRashi}
              </div>
              <div style={{ background: "rgba(255,255,255,0.18)", borderRadius: 99,
                padding: "4px 12px", color: "#fff", fontSize: 11, fontWeight: 600 }}>
                🌙 चंद्र: {TRANSIT.moonRashi} · {TRANSIT.nakshatra}
              </div>
            </div>
          </div>
        </div>

        {/* Period tabs */}
        <div style={{ overflowX: "auto", scrollbarWidth: "none", padding: "12px 16px 4px" }}>
          <div style={{ display: "flex", gap: 8, width: "max-content" }}>
            {(["daily","weekly","monthly"] as Period[]).map(p => (
              <button key={p} onClick={() => handlePeriod(p)}
                className="hindi-body"
                style={{ padding: "8px 18px", borderRadius: 99, fontSize: 12, fontWeight: 600,
                  cursor: "pointer", whiteSpace: "nowrap",
                  border: period === p ? "none" : "1.5px solid rgba(185,28,28,0.2)",
                  color: period === p ? "#fff" : "#7f1d1d",
                  background: period === p ? "linear-gradient(135deg,#7f1d1d,#b91c1c)" : "#fff" }}>
                {p === "daily" ? "📅" : p === "weekly" ? "📆" : "🗓️"} {PERIOD_LABELS[p]}
              </button>
            ))}
          </div>
        </div>

        {/* Rashi grid */}
        <div style={{ padding: "14px 16px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 4, height: 20, background: "linear-gradient(180deg,#7f1d1d,#ea580c)", borderRadius: 2 }} />
            <p className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 14 }}>{tx("अपनी राशि चुनें", "Select Your Zodiac Sign")}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {RASHIS.map((r, i) => {
              const active = selectedRashi === i;
              return (
                <button key={r.en} onClick={() => handleSelect(i)}
                  data-testid={`rashi-${r.en}`}
                  style={{ background: active ? "#fff7ed" : "#fff", borderRadius: 18,
                    border: `${active ? "2" : "1"}px solid ${active ? r.color : "rgba(185,28,28,0.12)"}`,
                    boxShadow: active
                      ? `0 4px 16px ${r.color}33`
                      : "0 2px 10px rgba(180,60,0,0.07)",
                    padding: "12px 4px", cursor: "pointer", transition: "all .2s",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 22, color: active ? r.color : "#374151" }}>{r.ico}</span>
                  <span className="hindi-body" style={{ fontSize: 10, fontWeight: active ? 700 : 500,
                    color: active ? r.color : "#6b7280", lineHeight: 1.2 }}>{r.hi}</span>
                  <span style={{ fontSize: 8, color: "#9ca3af" }}>{r.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rashi detail */}
        {rashi && (
          <div style={{ padding: "16px 16px 0" }}>

            {/* Rashi header card */}
            <div style={{ background: `linear-gradient(135deg,#7f1d1d,${rashi.color})`,
              borderRadius: 20, padding: 18, marginBottom: 14, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)",
                fontSize: 72, opacity: 0.12, color: "#fff" }}>{rashi.ico}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
                <div style={{ width: 58, height: 58, borderRadius: "50%",
                  background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.4)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>
                  {rashi.ico}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900 }}>{rashi.hi}</div>
                  <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 12 }}>
                    {rashi.en} • {tx("स्वामी:", "Ruler:")} {rashi.lord}
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    {[
                      `🔢 अंक ${rashi.num}`,
                      `🎨 ${rashi.lcolor}`,
                      `💎 ${rashi.stone}`,
                      `📅 ${rashi.day}`,
                    ].map(t => (
                      <span key={t} style={{ background: "rgba(255,255,255,0.18)", borderRadius: 99,
                        padding: "2px 10px", fontSize: 10, color: "#fff", fontWeight: 600 }}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Life area stars */}
            <div style={{ background: "#fff", borderRadius: 18, padding: "14px 16px",
              boxShadow: "0 2px 14px rgba(180,60,0,0.09)", border: "1px solid rgba(185,28,28,0.08)",
              marginBottom: 14 }}>
              <h4 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
                ✨ {tx("जीवन के क्षेत्र", "Life Areas")}
              </h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  ["❤️",tx("प्रेम","Love")],["💼",tx("करियर","Career")],["🌿",tx("स्वास्थ्य","Health")],["💰",tx("धन","Wealth")]
                ].map(([ico, label], ai) => {
                  const score = starScore(selectedRashi, ai);
                  return (
                    <div key={label} style={{ background: "#fff7ed", borderRadius: 12, padding: "10px 12px",
                      border: "1px solid rgba(185,28,28,0.09)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                        <span style={{ fontSize: 16 }}>{ico}</span>
                        <span className="hindi-body" style={{ fontSize: 12, color: "#374151", fontWeight: 600 }}>{label}</span>
                      </div>
                      <div style={{ display: "flex", gap: 3 }}>
                        {Array.from({ length: 5 }, (_, si) => (
                          <div key={si} style={{ flex: 1, height: 5, borderRadius: 3,
                            background: si < score ? rashi.color : "rgba(185,28,28,0.12)" }} />
                        ))}
                      </div>
                      <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 4 }}>
                        {score}/5 {score >= 4 ? "उत्तम" : score >= 3 ? "मध्यम" : "सामान्य"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI Reading */}
            <div ref={readingRef} style={{ background: "#fff", borderRadius: 20, padding: 16,
              boxShadow: "0 4px 20px rgba(180,60,0,0.10)", border: "1px solid rgba(185,28,28,0.08)",
              marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14,
                paddingBottom: 14, borderBottom: "1px solid rgba(185,28,28,0.08)" }}>
                <div style={{ width: 44, height: 44, borderRadius: 14,
                  background: `linear-gradient(135deg,#fff7ed,${rashi.color}22)`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                  {rashi.ico}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 14 }}>
                    {rashi.hi} राशि — {PERIOD_API[period]} राशिफल
                  </div>
                  <div className="hindi-body" style={{ color: "#ea580c", fontSize: 11, marginTop: 2 }}>
                    🤖 AI आचार्य द्वारा
                  </div>
                </div>
                {readingDone && (
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#15803d",
                    padding: "3px 10px", borderRadius: 99,
                    background: "#f0fdf4", border: "1px solid #bbf7d0" }}>✓ पूर्ण</span>
                )}
              </div>

              {loadingReading && !reading && (
                <div style={{ display: "flex", alignItems: "center", gap: 6,
                  padding: "16px 0", justifyContent: "center" }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#b91c1c",
                      animation: `typingBounce 1.2s ease-in-out infinite ${i * 0.2}s` }} />
                  ))}
                </div>
              )}

              <div>
                {renderReading(reading)}
                {!readingDone && reading && (
                  <span style={{ display: "inline-block", width: 6, height: 16, background: "#b91c1c",
                    borderRadius: 2, animation: "pulse 1s infinite", verticalAlign: "middle", marginLeft: 2 }} />
                )}
              </div>

              {readingDone && (
                <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
                  <button onClick={() => { prevKeyRef.current = ""; fetchReading(selectedRashi, period); }}
                    style={{ flex: 1, padding: "10px 0", border: "2px solid #b91c1c", borderRadius: 12,
                      background: "none", color: "#b91c1c", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
                    className="hindi-body">
                    🔄 दोबारा
                  </button>
                  <button onClick={shareWA}
                    style={{ flex: 2, padding: "10px 0", border: "none", borderRadius: 12,
                      background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff",
                      fontWeight: 700, fontSize: 12, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    <span className="hindi-body">{tx("WhatsApp शेयर", "WhatsApp Share")}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mandatory disclosure */}
            <div style={{ background: "#fffbeb", borderRadius: 14, padding: "10px 14px",
              border: "1px solid rgba(234,88,12,0.2)", marginBottom: 14,
              display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>🙏</span>
              <p className="hindi-body" style={{ fontSize: 11, color: "#78350f", lineHeight: 1.7, margin: 0 }}>
                <strong>ध्यान दें:</strong> यह सामान्य मार्गदर्शन है — व्यक्तिगत कुंडली विश्लेषण के लिए AI आचार्य से बात करें।
              </p>
            </div>

            {/* Lucky box */}
            <div style={{ background: "#fff", borderRadius: 18, padding: 16,
              boxShadow: "0 2px 14px rgba(180,60,0,0.09)", border: "1px solid rgba(185,28,28,0.08)",
              marginBottom: 14 }}>
              <h4 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
                🍀 {tx("शुभ संकेत", "Lucky Signs")}
              </h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  ["🔢",tx("शुभ अंक","Lucky No."), String(rashi.num)],
                  ["🎨",tx("शुभ रंग","Lucky Color"), rashi.lcolor],
                  ["📅",tx("शुभ दिन","Lucky Day"), rashi.day],
                  ["💎",tx("शुभ रत्न","Gemstone"), rashi.stone],
                ].map(([ico, label, val]) => (
                  <div key={label} style={{ background: "#fff7ed", borderRadius: 12, padding: "12px 14px",
                    border: "1px solid rgba(185,28,28,0.09)", textAlign: "center" }}>
                    <div style={{ fontSize: 20, marginBottom: 4 }}>{ico}</div>
                    <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 700 }}>{val}</div>
                    <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {selectedRashi < 0 && (
          <div style={{ padding: "32px 20px", textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>♈</div>
            <p className="hindi-title" style={{ color: "#7f1d1d", fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
              राशि चुनें
            </p>
            <p className="hindi-body" style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.7 }}>
              ऊपर से अपनी राशि चुनें — AI आचार्य तुरंत आपका राशिफल तैयार करेंगे।
            </p>
          </div>
        )}

        <RelatedLinks category="rashifal" limit={10} heading="राशिफल और ज्योतिष टूल्स" />

        {/* WhatsApp FAB */}
        <a href="https://wa.me/919129224225?text=नमस्ते!%20मुझे%20राशिफल%20और%20ज्योतिष%20परामर्श%20चाहिए।"
          target="_blank" rel="noopener noreferrer"
          style={{ position: "fixed", bottom: 90, left: 16, zIndex: 999, background: "#25d366",
            width: 52, height: 52, borderRadius: "50%", display: "flex", alignItems: "center",
            justifyContent: "center", boxShadow: "0 4px 16px rgba(37,211,102,0.4)", textDecoration: "none" }}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => {
              const active = id === "rashifal";
              return (
                <button key={id} onClick={action}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                    padding: "6px 10px", borderRadius: 12, border: "none", cursor: "pointer",
                    background: active ? "rgba(185,28,28,0.07)" : "transparent" }}>
                  <span style={{ fontSize: 18 }}>{icon}</span>
                  <span className="hindi-body" style={{ fontSize: 10,
                    color: active ? "#b91c1c" : "#9ca3af",
                    fontWeight: active ? 600 : 400 }}>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
