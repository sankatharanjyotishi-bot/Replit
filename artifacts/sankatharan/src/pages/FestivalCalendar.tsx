import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { useSchema } from "@/hooks/useSchema";
import { useLang } from "@/hooks/useLang";
import { FESTIVALS, MONTHS_HI, FEST_TYPE_COLOR, FEST_TYPE_LABEL } from "@/lib/festivals";

// 2026 only — filter from the shared source of truth
const FESTIVALS_2026 = FESTIVALS.filter(f => f.date.startsWith("2026"));

const MONTHS = MONTHS_HI;
const TYPE_COLORS = FEST_TYPE_COLOR;
const TYPE_LABELS = FEST_TYPE_LABEL;

export default function FestivalCalendar() {
  const [, navigate] = useLocation();
  const { tx, isHindi } = useLang();
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/festival-calendar",
      "name": "हिंदू त्योहार कैलेंडर 2026 | Hindu Festival Calendar 2026 — संकटहरण",
      "description": "2026 के सभी हिंदू त्योहार और व्रत — मकर संक्रांति, महाशिवरात्रि, होली, राम नवमी, दिवाली, छठ पूजा और अधिक। तिथि, नक्षत्र और महत्व सहित।",
      "inLanguage": "hi"
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        { "@type": "Question", "name": "2026 में होली कब है?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में होलिका दहन 3 मार्च (मंगलवार) को और होली 4 मार्च (बुधवार) को है।" } },
        { "@type": "Question", "name": "2026 में दिवाली कब है?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में दिवाली 9 नवंबर (सोमवार) को है। धनतेरस 7 नवंबर और नरक चतुर्दशी 8 नवंबर को है।" } },
        { "@type": "Question", "name": "2026 में महाशिवरात्रि कब है?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में महाशिवरात्रि 17 फरवरी (मंगलवार) को है। फाल्गुन कृष्ण चतुर्दशी।" } }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Hindu Festival Calendar 2026 — प्रमुख हिंदू त्योहार",
      "description": "2026 के प्रमुख हिंदू त्योहारों की सूची — तिथि और महत्व सहित",
      "itemListElement": FESTIVALS_2026
        .filter(f => f.type === "major")
        .map((f, i) => ({
          "@type": "ListItem",
          "position": i + 1,
          "item": {
            "@type": "Event",
            "name": f.name,
            "alternateName": f.eng,
            "startDate": f.date,
            "description": f.desc,
            "eventStatus": "https://schema.org/EventScheduled",
            "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
            "location": { "@type": "Country", "name": "India" },
            "organizer": {
              "@type": "Organization",
              "name": "Sankatharan",
              "url": "https://www.sankatharan.in"
            }
          }
        }))
    }
  ]);

  useEffect(() => {
    const title = "हिंदू त्योहार कैलेंडर 2026 | Hindu Festival Calendar 2026 — संकटहरण";
    const desc  = "2026 के सभी हिंदू त्योहार, व्रत और पर्व — होली, दिवाली, नवरात्रि, महाशिवरात्रि, जन्माष्टमी और 50+ पर्वों की पूरी सूची। तिथि और महत्व सहित।";
    document.title = title;
    const setMeta = (sel: string, val: string) => {
      const el = document.querySelector<HTMLMetaElement>(sel);
      if (el) el.setAttribute("content", val);
    };
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', desc);
    const existing = document.querySelector('link[rel="canonical"]');
    if (existing) existing.setAttribute("href", "https://www.sankatharan.in/festival-calendar");
    else {
      const c = document.createElement("link");
      c.rel = "canonical"; c.href = "https://www.sankatharan.in/festival-calendar";
      document.head.appendChild(c);
    }
  }, []);

  const today = new Date();

  const filtered = selectedMonth !== null
    ? FESTIVALS_2026.filter(f => new Date(f.date).getMonth() === selectedMonth)
    : FESTIVALS_2026;

  function daysUntil(dateStr: string) {
    const d = new Date(dateStr);
    const diff = Math.ceil((d.getTime() - today.getTime()) / 86400000);
    if (diff === 0) return "आज!";
    if (diff < 0) return `${-diff} दिन पहले`;
    if (diff === 1) return "कल";
    return `${diff} दिन बाद`;
  }

  function isPast(dateStr: string) {
    return new Date(dateStr) < today;
  }

  const upcoming = FESTIVALS_2026.filter(f => !isPast(f.date)).slice(0, 3);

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
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("त्योहार कैलेंडर 2026", "Festival Calendar 2026")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", fontWeight: 500, textTransform: "uppercase" }}>Hindu Festival Calendar</div>
            </div>
          </div>
          <CalendarDays className="w-5 h-5" style={{ color: "#b91c1c" }} />
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c 50%,#ea580c)",
          padding: "24px 20px 28px", position: "relative", overflow: "hidden" }}>
          <div style={{ fontSize: 40, textAlign: "center", marginBottom: 10 }}>
            🪔 🌺 🎨 ⭐ 🌙
          </div>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900,
            textAlign: "center", marginBottom: 6 }}>
            {tx("2026 के सभी हिंदू त्योहार", "All Hindu Festivals 2026")}
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12,
            textAlign: "center", lineHeight: 1.6 }}>
            {FESTIVALS_2026.length} {tx("त्योहार • तिथि • विवरण • उल्टी गिनती", "festivals • dates • details • countdown")}
          </p>
        </div>

        {/* Upcoming — next 3 */}
        {selectedMonth === null && upcoming.length > 0 && (
          <div style={{ padding: "16px 16px 0" }}>
            <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 10 }}>
              ⏳ {tx("आने वाले त्योहार", "Upcoming Festivals")}
            </h3>
            <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
              {upcoming.map(f => (
                <div key={f.date} style={{ flexShrink: 0, width: 140, background: "#fff",
                  borderRadius: 16, padding: "12px 12px", boxShadow: "0 2px 12px rgba(185,28,28,0.1)",
                  border: "1px solid rgba(185,28,28,0.1)", textAlign: "center" }}>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>{f.icon}</div>
                  <div className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#3b1a08", lineHeight: 1.3 }}>
                    {isHindi ? f.name : f.eng}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 10, fontWeight: 700, color: TYPE_COLORS[f.type] }}>
                    {daysUntil(f.date)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Month filter */}
        <div style={{ padding: "16px 16px 0" }}>
          <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
            <button onClick={() => setSelectedMonth(null)}
              style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 99, border: "none",
                background: selectedMonth === null ? "#b91c1c" : "rgba(185,28,28,0.08)",
                color: selectedMonth === null ? "#fff" : "#7f1d1d",
                fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              {tx("सभी", "All")}
            </button>
            {MONTHS.map((m, i) => {
              const hasEvents = FESTIVALS_2026.some(f => new Date(f.date).getMonth() === i);
              if (!hasEvents) return null;
              return (
                <button key={i} onClick={() => setSelectedMonth(i)}
                  style={{ flexShrink: 0, padding: "6px 14px", borderRadius: 99, border: "none",
                    background: selectedMonth === i ? "#b91c1c" : "rgba(185,28,28,0.08)",
                    color: selectedMonth === i ? "#fff" : "#7f1d1d",
                    fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        {/* Festival list */}
        <div style={{ padding: "12px 16px 0" }}>
          {filtered.map(f => {
            const past = isPast(f.date);
            const isOpen = expanded === f.date;
            const d = new Date(f.date);
            return (
              <div key={f.date}
                onClick={() => setExpanded(isOpen ? null : f.date)}
                style={{ background: past ? "#f9f9f9" : "#fff",
                  borderRadius: 16, marginBottom: 10,
                  boxShadow: isOpen ? "0 4px 20px rgba(185,28,28,0.12)" : "0 1px 8px rgba(185,28,28,0.07)",
                  border: `1px solid ${isOpen ? "rgba(185,28,28,0.2)" : "rgba(185,28,28,0.08)"}`,
                  cursor: "pointer", overflow: "hidden",
                  opacity: past ? 0.65 : 1,
                  transition: "box-shadow 0.2s, border-color 0.2s" }}>
                <div style={{ padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                  {/* Icon */}
                  <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: `${TYPE_COLORS[f.type]}15`,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                    {f.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="hindi-body" style={{ fontWeight: 700, fontSize: 14, color: "#1a0a0a", marginBottom: 2 }}>
                      {isHindi ? f.name : f.eng}
                    </div>
                    <div style={{ fontSize: 11, color: "#9ca3af" }}>
                      {d.toLocaleDateString("hi-IN", { weekday: "long", day: "numeric", month: "long" })}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: TYPE_COLORS[f.type],
                      background: `${TYPE_COLORS[f.type]}15`, padding: "2px 8px", borderRadius: 99 }}>
                      {TYPE_LABELS[f.type]}
                    </div>
                    <div style={{ fontSize: 10, color: past ? "#9ca3af" : "#b91c1c", marginTop: 4, fontWeight: 600 }}>
                      {daysUntil(f.date)}
                    </div>
                  </div>
                </div>
                {isOpen && (
                  <div style={{ padding: "0 14px 14px", borderTop: "1px solid rgba(185,28,28,0.06)" }}>
                    <p className="hindi-body" style={{ fontSize: 13, color: "#4b5563", lineHeight: 1.7, margin: "10px 0 8px" }}>
                      {f.desc}
                    </p>
                    <div style={{ display: "flex", gap: 10 }}>
                      <div style={{ background: "rgba(185,28,28,0.06)", borderRadius: 8, padding: "5px 10px" }}>
                        <span style={{ fontSize: 10, color: "#9ca3af" }}>तिथि: </span>
                        <span className="hindi-body" style={{ fontSize: 11, color: "#7f1d1d", fontWeight: 600 }}>{f.tit}</span>
                      </div>
                      <div style={{ background: "rgba(185,28,28,0.06)", borderRadius: 8, padding: "5px 10px" }}>
                        <span style={{ fontSize: 10, color: "#9ca3af" }}>English: </span>
                        <span style={{ fontSize: 11, color: "#7f1d1d", fontWeight: 600 }}>{f.eng}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
