import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import RelatedLinks from "@/components/RelatedLinks";
import { useLang } from "../hooks/useLang";

const NAV = [
  { label: "होम",    icon: "🏠", href: "/" },
  { label: "AI",     icon: "🤖", href: "/ai-acharya" },
  { label: "कुंडली", icon: "♈", href: "/free-kundli" },
  { label: "पंचांग", icon: "📅", href: "/panchang" },
  { label: "उपाय",   icon: "🧿", href: "/upay" },
  { label: "प्रोफाइल",icon: "👤", href: "/profile" },
];

const EKADASHI_2026 = [
  { date: "1 जनवरी 2026",  day: "गुरुवार", name: "सफला एकादशी",         paksha: "कृष्ण", month: "पौष",     special: false },
  { date: "16 जनवरी 2026", day: "शुक्रवार", name: "पुत्रदा एकादशी",      paksha: "शुक्ल", month: "पौष",     special: true  },
  { date: "31 जनवरी 2026", day: "शनिवार",   name: "षट्तिला एकादशी",      paksha: "कृष्ण", month: "माघ",     special: false },
  { date: "14 फरवरी 2026", day: "शनिवार",   name: "जया एकादशी",          paksha: "शुक्ल", month: "माघ",     special: true  },
  { date: "1 मार्च 2026",  day: "रविवार",   name: "विजया एकादशी",        paksha: "कृष्ण", month: "फाल्गुन",  special: false },
  { date: "16 मार्च 2026", day: "सोमवार",   name: "आमलकी एकादशी",        paksha: "शुक्ल", month: "फाल्गुन",  special: true  },
  { date: "30 मार्च 2026", day: "सोमवार",   name: "पापमोचिनी एकादशी",    paksha: "कृष्ण", month: "चैत्र",    special: false },
  { date: "14 अप्रैल 2026",day: "मंगलवार",  name: "कामदा एकादशी",        paksha: "शुक्ल", month: "चैत्र",    special: true  },
  { date: "29 अप्रैल 2026",day: "बुधवार",   name: "वरूथिनी एकादशी",      paksha: "कृष्ण", month: "वैशाख",   special: false },
  { date: "14 मई 2026",    day: "गुरुवार",  name: "मोहिनी एकादशी",       paksha: "शुक्ल", month: "वैशाख",   special: true  },
  { date: "28 मई 2026",    day: "गुरुवार",  name: "अपरा एकादशी",         paksha: "कृष्ण", month: "ज्येष्ठ",  special: false },
  { date: "12 जून 2026",   day: "शुक्रवार", name: "निर्जला एकादशी",      paksha: "शुक्ल", month: "ज्येष्ठ",  special: true  },
  { date: "27 जून 2026",   day: "शनिवार",   name: "योगिनी एकादशी",       paksha: "कृष्ण", month: "आषाढ़",    special: false },
  { date: "12 जुलाई 2026", day: "रविवार",   name: "देवशयनी एकादशी",      paksha: "शुक्ल", month: "आषाढ़",    special: true  },
  { date: "26 जुलाई 2026", day: "रविवार",   name: "कामिका एकादशी",       paksha: "कृष्ण", month: "श्रावण",   special: false },
  { date: "11 अगस्त 2026", day: "मंगलवार",  name: "श्रावण पुत्रदा",      paksha: "शुक्ल", month: "श्रावण",   special: true  },
  { date: "25 अगस्त 2026", day: "मंगलवार",  name: "अजा एकादशी",          paksha: "कृष्ण", month: "भाद्रपद",  special: false },
  { date: "9 सितंबर 2026", day: "बुधवार",   name: "पार्श्व एकादशी",      paksha: "शुक्ल", month: "भाद्रपद",  special: false },
  { date: "23 सितंबर 2026",day: "बुधवार",   name: "इन्दिरा एकादशी",      paksha: "कृष्ण", month: "आश्विन",   special: false },
  { date: "8 अक्टूबर 2026",day: "गुरुवार",  name: "पापांकुशा एकादशी",    paksha: "शुक्ल", month: "आश्विन",   special: false },
  { date: "22 अक्टूबर 2026",day:"गुरुवार",  name: "रमा एकादशी",          paksha: "कृष्ण", month: "कार्तिक",  special: false },
  { date: "7 नवंबर 2026",  day: "शनिवार",   name: "देवोत्थान एकादशी",    paksha: "शुक्ल", month: "कार्तिक",  special: true  },
  { date: "22 नवंबर 2026", day: "रविवार",   name: "उत्पन्ना एकादशी",     paksha: "कृष्ण", month: "मार्गशीर्ष",special: false },
  { date: "6 दिसंबर 2026", day: "रविवार",   name: "मोक्षदा एकादशी",      paksha: "शुक्ल", month: "मार्गशीर्ष",special: true  },
  { date: "21 दिसंबर 2026",day: "सोमवार",   name: "सफला एकादशी",         paksha: "कृष्ण", month: "पौष",     special: false },
];

const VIDHI = [
  { step: "01", icon: "🌊", title: "दशमी रात को संकल्प",    desc: "एकादशी से पहले रात (दशमी) को संकल्प लें। सात्विक भोजन करें। रात को लहसुन, प्याज और मांसाहार न लें।" },
  { step: "02", icon: "🕯️", title: "एकादशी को उपवास",       desc: "एकादशी के दिन सूर्योदय से द्वादशी सूर्योदय तक निर्जल या फलाहार व्रत रखें। पूर्ण एकादशी पर जल भी नहीं पीते।" },
  { step: "03", icon: "📿", title: "भगवान विष्णु पूजा",      desc: "भगवान विष्णु या कृष्ण जी की पूजा करें। 'ॐ नमो भगवते वासुदेवाय' मंत्र का 108 बार जप करें। विष्णु सहस्रनाम पाठ करें।" },
  { step: "04", icon: "🪔", title: "रात्रि जागरण",            desc: "एकादशी की रात भजन-कीर्तन, विष्णु पाठ या कथा में जागरण करें। जागरण से एकादशी व्रत का फल दोगुना होता है।" },
  { step: "05", icon: "🍌", title: "द्वादशी को पारण",        desc: "अगले दिन (द्वादशी) सूर्योदय के बाद ब्राह्मण भोज, दान-दक्षिणा देकर पारण (व्रत खोलना) करें। तुलसी दल से पारण शुभ।" },
];

const FAQS = [
  { q: "2026 में सबसे महत्वपूर्ण एकादशी कौन-सी है?", a: "निर्जला एकादशी (12 जून 2026), देवशयनी एकादशी (12 जुलाई 2026) और देवोत्थान एकादशी (7 नवंबर 2026) 2026 की सबसे महत्वपूर्ण एकादशियाँ हैं। निर्जला एकादशी पर जल भी नहीं पिया जाता।" },
  { q: "एकादशी व्रत में क्या खा सकते हैं?", a: "एकादशी व्रत में फल, दूध, दही, साबूदाना, कुट्टू का आटा, सिंघाड़े का आटा और मेवे खा सकते हैं। चावल, दाल, अनाज, लहसुन, प्याज और नमक वर्जित हैं।" },
  { q: "एकादशी व्रत का क्या फल मिलता है?", a: "एकादशी व्रत से पापों का नाश, मोक्ष की प्राप्ति, मनोकामनाएं पूर्ण होना और भगवान विष्णु की कृपा प्राप्त होती है। यह व्रत सभी व्रतों में श्रेष्ठ माना जाता है।" },
  { q: "क्या बच्चे और वृद्ध एकादशी व्रत रख सकते हैं?", a: "बच्चे, वृद्ध, गर्भवती महिलाएं और बीमार व्यक्ति पूर्ण उपवास न रखकर फलाहार व्रत रख सकते हैं। एकादशी के दिन चावल और अनाज न खाएं — यह मूल नियम है।" },
  { q: "एकादशी पर चावल क्यों नहीं खाते?", a: "पौराणिक मान्यता के अनुसार एकादशी के दिन चावल में पाप का वास होता है। शास्त्रों में वर्णित है कि इस दिन चावल खाने से जन्म-मरण के चक्र में फँसे रहना पड़ता है।" },
];

export default function Ekadashi2026() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [openMonth, setOpenMonth] = useState<string | null>(null);
  const [openFaq, setOpenFaq]     = useState<number | null>(null);
  const months = [...new Set(EKADASHI_2026.map(e => e.month))];

  useMeta(
    "Ekadashi 2026 List — एकादशी 2026 तिथियाँ | 100% Free | Sankatharan",
    "Ekadashi 2026 list — 2026 की 25 एकादशियों की तारीखें, व्रत विधि और पारण समय। निर्जला, देवशयनी, देवोत्थान। 100% मुफ्त। WhatsApp पर शेयर करें।",
    "/ekadashi-2026"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/ekadashi-2026",
      "name": "Ekadashi 2026 List — एकादशी 2026 तिथियाँ | Sankatharan",
      "description": "2026 में सभी एकादशियों की तारीखें और व्रत विधि।",
      "inLanguage": "hi"
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": FAQS.map(f => ({
        "@type": "Question", "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a }
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": "एकादशी व्रत विधि — Ekadashi Vrat Kaise Karein",
      "description": "एकादशी व्रत की सम्पूर्ण विधि — संकल्प, उपवास, विष्णु पूजा, रात्रि जागरण और द्वादशी पारण।",
      "inLanguage": "hi",
      "step": VIDHI.map(s => ({
        "@type": "HowToStep",
        "name": s.title,
        "text": s.desc
      }))
    }
  ]);

  const grouped = months.map(m => ({ month: m, items: EKADASHI_2026.filter(e => e.month === m) }));

  return (
    <div style={{ background: "#f0f9ff", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(2,132,199,0.1)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#0369a1", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#0369a1", margin: 0, lineHeight: 1.2 }}>{tx("एकादशी 2026", "Ekadashi 2026")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>EKADASHI 2026 • COMPLETE LIST</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20,
          background: "linear-gradient(135deg,#0369a1 0%,#1e3a5f 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🙏</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>VISHNU VRAT • 2026 DATES</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 24, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            एकादशी 2026<br />सम्पूर्ण तिथि सूची
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 16px" }}>
            वर्ष 2026 में <strong>25 एकादशियाँ</strong> हैं। प्रत्येक एकादशी भगवान विष्णु को समर्पित है।
            निर्जला और देवशयनी एकादशी विशेष महत्वपूर्ण हैं।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["कुल", "25 एकादशी"], ["माह", "12 महीने"], ["देवता", "भगवान विष्णु"], ["फल", "मोक्ष"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 10, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Full list */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(2,132,199,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#0369a1", margin: "0 0 12px" }}>📅 2026 एकादशी कैलेंडर</h2>
          {grouped.map(g => (
            <div key={g.month} style={{ marginBottom: 8, border: "1px solid rgba(2,132,199,0.15)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenMonth(openMonth === g.month ? null : g.month)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "10px 12px", background: openMonth === g.month ? "#f0f9ff" : "#fff",
                  border: "none", cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#0369a1" }} />
                  <span className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937" }}>{g.month}</span>
                  <span style={{ fontSize: 11, color: "#9ca3af", fontFamily: "'Calibri','Carlito',sans-serif" }}>({g.items.length} एकादशी)</span>
                </div>
                {openMonth === g.month ? <ChevronUp className="w-4 h-4" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4" style={{ color: "#9ca3af" }} />}
              </button>
              {openMonth === g.month && (
                <div style={{ padding: "0 12px 12px", background: "#f0f9ff" }}>
                  {g.items.map(e => (
                    <div key={e.date} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginTop: 8,
                      padding: "8px 10px", background: "#fff", borderRadius: 10,
                      border: e.special ? "1px solid #0369a1" : "1px solid rgba(2,132,199,0.12)" }}>
                      <div style={{ textAlign: "center", minWidth: 52 }}>
                        <p style={{ fontSize: 11, color: "#0369a1", fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: 0 }}>
                          {e.date.split(" ")[0]} {e.date.split(" ")[1]}
                        </p>
                        <p style={{ fontSize: 10, color: "#9ca3af", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>{e.day}</p>
                      </div>
                      <div style={{ flex: 1 }}>
                        <p className="hindi-title" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", margin: "0 0 2px" }}>
                          {e.name} {e.special ? "⭐" : ""}
                        </p>
                        <p style={{ fontSize: 10, color: "#6b7280", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>
                          {e.paksha} पक्ष
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Vidhi */}
        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#f0f9ff,#e0f2fe)",
          borderRadius: 16, padding: "16px", border: "1px solid rgba(2,132,199,0.2)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#0369a1", margin: "0 0 12px" }}>📋 एकादशी व्रत विधि</h2>
          {VIDHI.map(v => (
            <div key={v.step} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: "#0369a1", display: "flex",
                alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{v.icon}</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 10, color: "#0369a1", fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 2px" }}>चरण {v.step}</p>
                <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937", margin: "0 0 2px" }}>{v.title}</p>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.5 }}>{v.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(2,132,199,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#0369a1", margin: "0 0 12px" }}>❓ अक्सर पूछे जाने वाले सवाल</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 8, border: "1px solid rgba(2,132,199,0.12)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  padding: "10px 12px", background: openFaq === i ? "#f0f9ff" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.5 }}>{f.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} />}
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 12px 12px", background: "#f0f9ff" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#0369a1,#1e3a5f)",
          borderRadius: 16, padding: "18px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, margin: "0 0 6px" }}>
            📅 आज का पंचांग देखें
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>
            आज की तिथि, नक्षत्र, एकादशी व्रत का समय और पारण मुहूर्त जानें।
          </p>
          <button onClick={() => navigate("/panchang" as never)}
            style={{ background: "#fbbf24", color: "#1e3a5f", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            📅 आज का पंचांग
          </button>
        </div>

        <div style={{ margin: "16px 16px 0" }}>
          <button
            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("🙏 एकादशी 2026 — सभी तिथियाँ और व्रत विधि:\nhttps://www.sankatharan.in/ekadashi-2026\n\n📅 100% मुफ्त | संकटहरण")}`, "_blank")}
            style={{ width: "100%", background: "#25d366", color: "#fff", border: "none",
              borderRadius: 14, padding: "13px", cursor: "pointer", fontFamily: "inherit",
              fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center",
              justifyContent: "center", gap: 8, boxShadow: "0 2px 12px rgba(37,211,102,0.3)" }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <span className="hindi-body">WhatsApp पर शेयर करें</span>
          </button>
        </div>

        <RelatedLinks exclude={["/ekadashi-2026"]} limit={6} />

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(2,132,199,0.1)", zIndex: 100, maxWidth: 500, margin: "0 auto",
          boxShadow: "0 -4px 20px rgba(2,132,199,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ label, icon, href }) => (
              <button key={href} onClick={() => navigate(href as never)}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                  padding: "6px 10px", borderRadius: 12, border: "none", cursor: "pointer", background: "transparent" }}>
                <span style={{ fontSize: 18 }}>{icon}</span>
                <span className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
