import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { useSchema } from "@/hooks/useSchema";
import { useLang } from "@/hooks/useLang";

// ─── 2026 Hindu Festival Data ─────────────────────────────────────────────────
const FESTIVALS_2026 = [
  { date: "2026-01-14", name: "मकर संक्रांति",      eng: "Makar Sankranti",    icon: "🪁", type: "major",  desc: "सूर्य मकर राशि में प्रवेश। पतंगबाजी, तिल-गुड़ का पर्व।",          tit: "पौष कृष्ण एकादशी" },
  { date: "2026-01-26", name: "बसंत पंचमी",          eng: "Basant Panchami",    icon: "🌼", type: "major",  desc: "माँ सरस्वती पूजन। विद्यारंभ के लिए शुभ दिन।",                   tit: "माघ शुक्ल पंचमी" },
  { date: "2026-02-11", name: "महाशिवरात्रि",         eng: "Mahashivaratri",     icon: "🕉️", type: "major",  desc: "भगवान शिव और माता पार्वती का विवाह उत्सव। व्रत, जागरण।",        tit: "फाल्गुन कृष्ण चतुर्दशी" },
  { date: "2026-03-03", name: "होलिका दहन",           eng: "Holika Dahan",       icon: "🔥", type: "major",  desc: "बुराई पर अच्छाई की जीत का प्रतीक। होलिका जलाई जाती है।",        tit: "फाल्गुन पूर्णिमा" },
  { date: "2026-03-04", name: "होली",                 eng: "Holi",               icon: "🎨", type: "major",  desc: "रंगों का त्योहार! प्रेम, मैत्री और खुशी का पर्व।",               tit: "चैत्र कृष्ण प्रतिपदा" },
  { date: "2026-03-20", name: "चैत्र नवरात्रि आरंभ",  eng: "Chaitra Navratri",   icon: "🌺", type: "major",  desc: "माँ दुर्गा के नौ रूपों की नौ दिवसीय आराधना।",                   tit: "चैत्र शुक्ल प्रतिपदा" },
  { date: "2026-03-29", name: "राम नवमी",             eng: "Ram Navami",         icon: "🏹", type: "major",  desc: "भगवान श्रीराम का जन्मोत्सव। व्रत और रामायण पाठ।",               tit: "चैत्र शुक्ल नवमी" },
  { date: "2026-04-04", name: "हनुमान जयंती",          eng: "Hanuman Jayanti",    icon: "🐒", type: "major",  desc: "संकटमोचन हनुमान जी का जन्मोत्सव। सुंदरकांड पाठ।",              tit: "चैत्र पूर्णिमा" },
  { date: "2026-04-14", name: "बैसाखी / विशु",        eng: "Baisakhi / Vishu",   icon: "🌾", type: "major",  desc: "नया कृषि वर्ष। पंजाब, केरल और दक्षिण भारत में विशेष पर्व।",     tit: "वैशाख शुक्ल प्रतिपदा" },
  { date: "2026-05-07", name: "बुद्ध पूर्णिमा",        eng: "Buddha Purnima",     icon: "☸️", type: "major",  desc: "महात्मा बुद्ध का जन्म, ज्ञान और महापरिनिर्वाण दिवस।",           tit: "वैशाख पूर्णिमा" },
  { date: "2026-06-24", name: "योगिनी एकादशी",         eng: "Yogini Ekadashi",    icon: "🙏", type: "ekadashi",desc: "इस व्रत से 88 हजार ब्राह्मणों को भोजन कराने का फल।",           tit: "आषाढ़ कृष्ण एकादशी" },
  { date: "2026-07-01", name: "आषाढ़ी एकादशी / देवशयनी",eng: "Devshayani Ekadashi",icon: "🛌", type: "ekadashi",desc: "भगवान विष्णु चार माह की योगनिद्रा में जाते हैं।",               tit: "आषाढ़ शुक्ल एकादशी" },
  { date: "2026-07-10", name: "गुरु पूर्णिमा",          eng: "Guru Purnima",       icon: "🎓", type: "major",  desc: "गुरु को समर्पित पर्व। महर्षि वेदव्यास जयंती।",                  tit: "आषाढ़ पूर्णिमा" },
  { date: "2026-08-09", name: "नाग पंचमी",             eng: "Nag Panchami",       icon: "🐍", type: "major",  desc: "नाग देवता की पूजा। सर्पदंश से रक्षा हेतु व्रत।",                tit: "श्रावण शुक्ल पंचमी" },
  { date: "2026-08-19", name: "रक्षाबंधन",             eng: "Raksha Bandhan",     icon: "🪢", type: "major",  desc: "भाई-बहन के प्रेम का पर्व। राखी बाँधने की परंपरा।",              tit: "श्रावण पूर्णिमा" },
  { date: "2026-08-26", name: "जन्माष्टमी",             eng: "Janmashtami",        icon: "🦚", type: "major",  desc: "भगवान श्रीकृष्ण का जन्मोत्सव। मटकी फोड़, भजन, जागरण।",         tit: "भाद्रपद कृष्ण अष्टमी" },
  { date: "2026-09-06", name: "गणेश चतुर्थी",           eng: "Ganesh Chaturthi",   icon: "🐘", type: "major",  desc: "दस दिवसीय गणपति उत्सव का आरंभ। मोदक प्रसाद।",                  tit: "भाद्रपद शुक्ल चतुर्थी" },
  { date: "2026-09-16", name: "गणेश विसर्जन",           eng: "Ganesh Visarjan",    icon: "🫧", type: "major",  desc: "दस दिन की उत्सव यात्रा का समापन। गणपति बाप्पा मोरया!",          tit: "भाद्रपद शुक्ल चतुर्दशी" },
  { date: "2026-09-28", name: "शारदीय नवरात्रि आरंभ",   eng: "Shardiya Navratri",  icon: "🌙", type: "major",  desc: "माँ दुर्गा की शारदीय पूजा। नौ दिन नौ रूप।",                     tit: "आश्विन शुक्ल प्रतिपदा" },
  { date: "2026-10-02", name: "दुर्गा पंचमी",            eng: "Durga Panchami",     icon: "⚔️", type: "major",  desc: "माँ स्कंदमाता और कात्यायनी पूजन।",                              tit: "आश्विन शुक्ल पंचमी" },
  { date: "2026-10-05", name: "दुर्गाष्टमी / महाष्टमी",  eng: "Durga Ashtami",      icon: "🔱", type: "major",  desc: "कन्या पूजन, चंडी पाठ, माँ महागौरी की आराधना।",                  tit: "आश्विन शुक्ल अष्टमी" },
  { date: "2026-10-06", name: "महानवमी",                 eng: "Maha Navami",        icon: "🗡️", type: "major",  desc: "माँ सिद्धिदात्री पूजन। हवन, कन्या भोज।",                        tit: "आश्विन शुक्ल नवमी" },
  { date: "2026-10-07", name: "दशहरा / विजयदशमी",        eng: "Dussehra",           icon: "🏹", type: "major",  desc: "भगवान राम की रावण पर विजय। बुराई के नाश का महोत्सव।",           tit: "आश्विन शुक्ल दशमी" },
  { date: "2026-10-20", name: "शरद पूर्णिमा",            eng: "Sharad Purnima",     icon: "🌕", type: "major",  desc: "कोजागरी पूर्णिमा। माँ लक्ष्मी रात्रि भ्रमण करती हैं।",          tit: "आश्विन पूर्णिमा" },
  { date: "2026-10-29", name: "धनतेरस",                  eng: "Dhanteras",          icon: "🪙", type: "major",  desc: "धनवंतरि जयंती। सोना, चाँदी, बर्तन खरीदना शुभ।",                tit: "कार्तिक कृष्ण त्रयोदशी" },
  { date: "2026-10-30", name: "नरक चतुर्दशी / छोटी दीपावली",eng: "Choti Diwali",  icon: "🕯️", type: "major",  desc: "14 दीपक जलाएं। भगवान कृष्ण की नरकासुर पर विजय।",               tit: "कार्तिक कृष्ण चतुर्दशी" },
  { date: "2026-10-31", name: "दीपावली",                  eng: "Diwali",             icon: "🪔", type: "major",  desc: "प्रकाश का महापर्व! माँ लक्ष्मी और श्री गणेश पूजन।",            tit: "कार्तिक अमावस्या" },
  { date: "2026-11-02", name: "भाई दूज",                  eng: "Bhai Dooj",          icon: "🤝", type: "major",  desc: "भाई-बहन का पर्व। यमद्वितीया — भाई की लंबी उम्र हेतु।",         tit: "कार्तिक शुक्ल द्वितीया" },
  { date: "2026-11-06", name: "छठ पूजा",                  eng: "Chhath Puja",        icon: "🌅", type: "major",  desc: "सूर्य देव और छठी मैया की उपासना। अर्घ्य प्रदान।",              tit: "कार्तिक शुक्ल षष्ठी" },
  { date: "2026-11-27", name: "देव उठनी एकादशी",          eng: "Dev Uthani Ekadashi",icon: "⛅", type: "ekadashi",desc: "भगवान विष्णु की योगनिद्रा समाप्त। विवाह मुहूर्त आरंभ।",        tit: "कार्तिक शुक्ल एकादशी" },
  { date: "2026-12-25", name: "क्रिसमस",                  eng: "Christmas",          icon: "🎄", type: "national",desc: "ईसा मसीह का जन्मदिन। राष्ट्रीय अवकाश।",                         tit: "पौष शुक्ल पंचमी" },
];

const MONTHS = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
const TYPE_COLORS: Record<string, string> = {
  major:    "#b91c1c",
  ekadashi: "#7c3aed",
  national: "#0891b2",
};
const TYPE_LABELS: Record<string, string> = {
  major:    "मुख्य पर्व",
  ekadashi: "एकादशी",
  national: "राष्ट्रीय",
};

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
        { "@type": "Question", "name": "2026 में होली कब है?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में होली 4 मार्च (बुधवार) को है। होलिका दहन 3 मार्च को होगा।" } },
        { "@type": "Question", "name": "2026 में दिवाली कब है?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में दिवाली 31 अक्टूबर (शनिवार) को है।" } },
        { "@type": "Question", "name": "2026 में महाशिवरात्रि कब है?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में महाशिवरात्रि 11 फरवरी (बुधवार) को है।" } }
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
