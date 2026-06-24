import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Clock } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useLang } from "@/hooks/useLang";

// ─── Muhurat categories ───────────────────────────────────────────────────────
const MUHURAT_TYPES = [
  { id: "vivah",       label: "विवाह",           icon: "💍", eng: "Marriage",         color: "#b91c1c" },
  { id: "griha",       label: "गृह प्रवेश",      icon: "🏠", eng: "Home Entry",       color: "#ea580c" },
  { id: "vyapar",      label: "व्यापार आरंभ",    icon: "💼", eng: "Business Start",   color: "#7c3aed" },
  { id: "vaahan",      label: "वाहन खरीद",       icon: "🚗", eng: "Vehicle Purchase", color: "#0891b2" },
  { id: "naamkaran",   label: "नामकरण",          icon: "👶", eng: "Naming Ceremony",  color: "#059669" },
  { id: "yatra",       label: "यात्रा",           icon: "✈️", eng: "Travel",           color: "#f59e0b" },
  { id: "bhoomi",      label: "भूमि पूजन",       icon: "⛏️", eng: "Ground Breaking",  color: "#dc2626" },
  { id: "vidyarambh",  label: "विद्यारंभ",       icon: "📚", eng: "Education Start",  color: "#4f46e5" },
];

// ─── 2026 Muhurat data (shubh days per type) ─────────────────────────────────
const MUHURATS: Record<string, Array<{
  date: string; time: string; tithi: string; nakshatra: string; yoga: string; quality: "उत्तम"|"शुभ"|"सामान्य";
}>> = {
  vivah: [
    { date: "2026-01-17", time: "10:30–13:45", tithi: "माघ शुक्ल एकम्",   nakshatra: "रोहिणी",    yoga: "सौभाग्य", quality: "उत्तम" },
    { date: "2026-01-24", time: "09:00–12:00", tithi: "माघ शुक्ल अष्टमी", nakshatra: "मृगशिरा",  yoga: "शिव",     quality: "उत्तम" },
    { date: "2026-02-07", time: "11:15–14:30", tithi: "माघ शुक्ल पूर्णिमा",nakshatra: "फाल्गुनी", yoga: "ब्रह्म",  quality: "शुभ"   },
    { date: "2026-04-19", time: "08:00–11:45", tithi: "वैशाख शुक्ल त्रिती",nakshatra: "रोहिणी",   yoga: "शुभ",     quality: "उत्तम" },
    { date: "2026-05-17", time: "10:00–12:30", tithi: "ज्येष्ठ शुक्ल एकम्",nakshatra: "अनुराधा",  yoga: "आयुष्मान",quality: "शुभ"   },
    { date: "2026-11-28", time: "08:30–12:00", tithi: "कार्तिक शुक्ल द्वादशी",nakshatra:"उत्तरा",  yoga: "सिद्धि",  quality: "उत्तम" },
    { date: "2026-12-06", time: "09:45–13:00", tithi: "मार्गशीर्ष शुक्ल एकादशी",nakshatra:"रोहिणी",yoga:"सर्वार्थ", quality: "उत्तम" },
  ],
  griha: [
    { date: "2026-01-08", time: "09:00–11:30", tithi: "पौष शुक्ल दशमी",   nakshatra: "मृगशिरा",  yoga: "शुभ",     quality: "उत्तम" },
    { date: "2026-02-22", time: "10:15–12:45", tithi: "फाल्गुन शुक्ल पंचमी",nakshatra:"पुष्य",   yoga: "सिद्धि",  quality: "उत्तम" },
    { date: "2026-03-15", time: "08:30–10:30", tithi: "फाल्गुन पूर्णिमा", nakshatra: "उत्तरा",   yoga: "आयुष्मान",quality: "शुभ"   },
    { date: "2026-04-26", time: "07:45–10:00", tithi: "वैशाख शुक्ल दशमी", nakshatra: "रोहिणी",   yoga: "ब्रह्म",  quality: "उत्तम" },
    { date: "2026-10-18", time: "08:00–11:00", tithi: "आश्विन शुक्ल अष्टमी",nakshatra:"हस्त",    yoga: "सर्वार्थ",quality: "उत्तम" },
    { date: "2026-12-13", time: "09:00–11:30", tithi: "मार्गशीर्ष पूर्णिमा",nakshatra:"मृगशिरा", yoga: "सिद्धि",  quality: "शुभ"   },
  ],
  vyapar: [
    { date: "2026-01-05", time: "10:00–12:00", tithi: "पौष शुक्ल सप्तमी", nakshatra: "पुष्य",    yoga: "सर्वार्थ",quality: "उत्तम" },
    { date: "2026-03-25", time: "08:30–11:00", tithi: "चैत्र शुक्ल षष्ठी",nakshatra: "हस्त",     yoga: "अमृत",    quality: "उत्तम" },
    { date: "2026-04-14", time: "07:30–09:30", tithi: "वैशाख शुक्ल प्रतिपदा",nakshatra:"अश्विनी", yoga:"सुकर्मा",  quality: "उत्तम" },
    { date: "2026-11-10", time: "10:00–12:30", tithi: "कार्तिक शुक्ल एकादशी",nakshatra:"उत्तरा", yoga: "ब्रह्म",  quality: "शुभ"   },
  ],
  vaahan: [
    { date: "2026-01-12", time: "11:00–13:00", tithi: "पौष शुक्ल त्रयोदशी",nakshatra:"रोहिणी",  yoga: "शिव",     quality: "उत्तम" },
    { date: "2026-02-16", time: "09:30–11:30", tithi: "माघ शुक्ल द्वितीया",nakshatra:"पुष्य",   yoga: "सर्वार्थ",quality: "उत्तम" },
    { date: "2026-04-03", time: "08:00–10:00", tithi: "चैत्र शुक्ल पंचमी", nakshatra: "मृगशिरा",yoga: "अमृत",    quality: "शुभ"   },
    { date: "2026-10-29", time: "11:30–13:30", tithi: "कार्तिक कृष्ण त्रयोदशी",nakshatra:"रोहिणी",yoga:"धनिष्ठा",quality: "उत्तम" },
  ],
  naamkaran: [
    { date: "2026-01-03", time: "10:30–12:30", tithi: "पौष शुक्ल पंचमी",   nakshatra: "हस्त",    yoga: "शुभ",     quality: "उत्तम" },
    { date: "2026-02-14", time: "09:00–11:00", tithi: "माघ पूर्णिमा",       nakshatra: "मघा",     yoga: "सिद्धि",  quality: "शुभ"   },
    { date: "2026-05-10", time: "10:00–12:00", tithi: "वैशाख शुक्ल चतुर्थी",nakshatra:"पुष्य",   yoga: "सर्वार्थ",quality: "उत्तम" },
  ],
  yatra: [
    { date: "2026-01-10", time: "06:00–08:00", tithi: "पौष शुक्ल एकादशी",  nakshatra: "मृगशिरा", yoga: "अमृत",    quality: "उत्तम" },
    { date: "2026-03-12", time: "07:30–09:30", tithi: "फाल्गुन कृष्ण अष्टमी",nakshatra:"अश्विनी", yoga:"सर्वार्थ", quality: "शुभ"   },
    { date: "2026-05-03", time: "06:30–08:30", tithi: "वैशाख कृष्ण एकम्",  nakshatra: "पुनर्वसु",yoga: "शिव",     quality: "शुभ"   },
  ],
  bhoomi: [
    { date: "2026-02-08", time: "09:30–11:30", tithi: "माघ शुक्ल एकादशी",  nakshatra: "रोहिणी",  yoga: "सर्वार्थ",quality: "उत्तम" },
    { date: "2026-04-11", time: "08:00–10:00", tithi: "चैत्र शुक्ल त्रयोदशी",nakshatra:"उत्तरा", yoga: "सिद्धि",  quality: "उत्तम" },
    { date: "2026-11-14", time: "09:00–11:00", tithi: "कार्तिक शुक्ल पंचदशी",nakshatra:"कृत्तिका",yoga:"ब्रह्म",   quality: "शुभ"   },
  ],
  vidyarambh: [
    { date: "2026-01-26", time: "10:00–12:00", tithi: "माघ शुक्ल पंचमी",   nakshatra: "मघा",     yoga: "सर्वार्थ",quality: "उत्तम" },
    { date: "2026-04-02", time: "09:30–11:30", tithi: "चैत्र शुक्ल चतुर्थी",nakshatra:"पुष्य",   yoga: "शुभ",     quality: "उत्तम" },
    { date: "2026-07-10", time: "08:30–10:30", tithi: "आषाढ़ पूर्णिमा",     nakshatra: "उत्तराषाढ़",yoga:"ब्रह्म",  quality: "उत्तम" },
  ],
};

const QUALITY_COLOR = { उत्तम: "#16a34a", शुभ: "#ea580c", सामान्य: "#6366f1" };

export default function MuhuratFinder() {
  useMeta(
    "शुभ मुहूर्त 2026 | Shubh Muhurat — विवाह, गृह प्रवेश, व्यापार — संकटहरण",
    "2026 का शुभ मुहूर्त — विवाह, गृह प्रवेश, व्यापार आरंभ, वाहन खरीद, नामकरण के लिए शुभ तिथि, नक्षत्र और योग।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": "https://www.sankatharan.in/muhurat",
    "name": "शुभ मुहूर्त 2026 | Shubh Muhurat Finder — विवाह, गृह प्रवेश, व्यापार",
    "description": "2026 का शुभ मुहूर्त — विवाह, गृह प्रवेश, व्यापार आरंभ, वाहन खरीद, नामकरण के लिए शुभ तिथि और नक्षत्र।",
    "inLanguage": "hi",
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "संकटहरण", "item": "https://www.sankatharan.in/" },
        { "@type": "ListItem", "position": 2, "name": "शुभ मुहूर्त", "item": "https://www.sankatharan.in/muhurat" }
      ]
    }
  });
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [selected, setSelected] = useState<string | null>(null);
  const [filterDate, setFilterDate] = useState("");

  const today = new Date();
  const selectedType = MUHURAT_TYPES.find(t => t.id === selected);
  const muhurats = selected ? (MUHURATS[selected] ?? []) : [];

  const filtered = muhurats.filter(m => {
    const past = new Date(m.date) < today;
    if (filterDate) return m.date >= filterDate;
    return !past;
  });

  function daysUntil(dateStr: string) {
    const diff = Math.ceil((new Date(dateStr).getTime() - today.getTime()) / 86400000);
    if (diff === 0) return "आज!";
    if (diff < 0) return `${-diff} दिन पहले`;
    if (diff === 1) return "कल";
    return `${diff} दिन`;
  }

  return (
    <div className="min-h-screen w-full flex justify-center" style={{ background: "#fffbf0", paddingBottom: 32 }}>
      <div className="w-full max-w-lg">

        {/* Header */}
        <header style={{ background: "rgba(255,255,255,0.96)", backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(185,28,28,0.1)", position: "sticky", top: 0, zIndex: 50,
          padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d" }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("मुहूर्त खोजें", "Find Muhurat")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", fontWeight: 500, textTransform: "uppercase" }}>Shubh Muhurat Finder 2026</div>
            </div>
          </div>
          <Clock className="w-5 h-5" style={{ color: "#b91c1c" }} />
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c 45%,#ea580c)",
          padding: "24px 20px 28px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>🕉️ ⏰ 🌟</div>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 21, fontWeight: 900, marginBottom: 6 }}>
            {tx("शुभ मुहूर्त 2026", "Shubh Muhurat 2026")}
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.6 }}>
            {tx("हर शुभ कार्य के लिए सही समय चुनें — तिथि, नक्षत्र, योग सहित", "Find the right time for every auspicious occasion — with Tithi, Nakshatra & Yoga")}
          </p>
        </div>

        {/* Type grid */}
        <div style={{ padding: "16px 16px 0" }}>
          <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 10 }}>
            {tx("कार्य चुनें", "Select Occasion")}
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {MUHURAT_TYPES.map(t => (
              <button key={t.id} onClick={() => setSelected(t.id === selected ? null : t.id)}
                style={{ background: selected === t.id ? t.color : "#fff",
                  border: `1.5px solid ${selected === t.id ? t.color : "rgba(185,28,28,0.12)"}`,
                  borderRadius: 16, padding: "14px 12px",
                  display: "flex", alignItems: "center", gap: 10,
                  cursor: "pointer",
                  boxShadow: selected === t.id ? `0 4px 18px ${t.color}40` : "0 1px 6px rgba(185,28,28,0.06)",
                  transition: "all 0.2s" }}>
                <span style={{ fontSize: 22 }}>{t.icon}</span>
                <div style={{ textAlign: "left" }}>
                  <div className="hindi-body" style={{ fontSize: 13, fontWeight: 700,
                    color: selected === t.id ? "#fff" : "#1a0a0a" }}>{tx(t.label, t.eng)}</div>
                  <div style={{ fontSize: 9, color: selected === t.id ? "rgba(255,255,255,0.75)" : "#9ca3af" }}>{t.eng}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {selected && selectedType && (
          <div style={{ padding: "16px 16px 0" }}>
            {/* Filter */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>
                {selectedType.icon} {tx(selectedType.label, selectedType.eng)} {tx("मुहूर्त", "Muhurat")} ({filtered.length})
              </h3>
              <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)}
                style={{ fontSize: 11, border: "1px solid rgba(185,28,28,0.2)", borderRadius: 8,
                  padding: "5px 10px", color: "#7f1d1d", outline: "none", background: "#fff7ed" }} />
            </div>

            {filtered.length === 0 ? (
              <div style={{ background: "#fff", borderRadius: 16, padding: 20, textAlign: "center" }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>🔍</div>
                <p className="hindi-body" style={{ color: "#9ca3af", fontSize: 13 }}>
                  {tx("चुनी तारीख के बाद कोई मुहूर्त नहीं मिला।", "No muhurat found after the selected date.")}
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {filtered.map(m => (
                  <div key={m.date} style={{ background: "#fff", borderRadius: 16, padding: "14px 16px",
                    boxShadow: "0 2px 12px rgba(185,28,28,0.08)",
                    border: `1px solid ${QUALITY_COLOR[m.quality]}30` }}>
                    {/* Date + quality badge */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: "#1a0a0a" }}>
                          {new Date(m.date).toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" })}
                        </div>
                        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
                          {new Date(m.date).toLocaleDateString("en-IN", { weekday: "long" })} — {daysUntil(m.date)}
                        </div>
                      </div>
                      <span style={{ background: `${QUALITY_COLOR[m.quality]}15`,
                        color: QUALITY_COLOR[m.quality], fontSize: 11, fontWeight: 700,
                        padding: "3px 10px", borderRadius: 99, flexShrink: 0 }}>
                        {m.quality}
                      </span>
                    </div>
                    {/* Details grid */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      {[
                        [tx("⏰ समय", "⏰ Time"), m.time],
                        [tx("📅 तिथि", "📅 Tithi"), m.tithi],
                        [tx("⭐ नक्षत्र", "⭐ Nakshatra"), m.nakshatra],
                        [tx("🌀 योग", "🌀 Yoga"), m.yoga],
                      ].map(([k, v]) => (
                        <div key={k} style={{ background: "rgba(185,28,28,0.04)", borderRadius: 8, padding: "6px 10px" }}>
                          <div style={{ fontSize: 10, color: "#9ca3af" }}>{k}</div>
                          <div className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#3b1a08" }}>{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Info */}
        {!selected && (
          <div style={{ padding: "20px 16px 0" }}>
            <div style={{ background: "#fff", borderRadius: 16, padding: "14px 16px",
              boxShadow: "0 2px 12px rgba(185,28,28,0.06)" }}>
              <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                🌟 {tx("मुहूर्त क्यों जरूरी है?", "Why is Muhurat important?")}
              </h3>
              <p className="hindi-body" style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>
                {tx(
                  "वैदिक ज्योतिष में हर शुभ कार्य के लिए सही तिथि, नक्षत्र और योग देखा जाता है। सही मुहूर्त में किया गया कार्य ग्रहों के अनुकूल होता है और सफलता मिलती है। ऊपर से अपना कार्य चुनकर 2026 के शुभ मुहूर्त देखें।",
                  "In Vedic astrology, every auspicious task is timed by Tithi, Nakshatra and Yoga. Work done in the right Muhurat aligns with planetary energies and leads to success. Choose your occasion above to see 2026 Muhurats."
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
