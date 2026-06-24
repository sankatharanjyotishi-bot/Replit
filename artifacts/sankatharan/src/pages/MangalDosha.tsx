import { useState } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useAuth } from "@/context/AuthContext";

const BHAVAS = [
  { num: 1,  name: "प्रथम भाव",    area: "लग्न — व्यक्तित्व",      manglik: true  },
  { num: 2,  name: "द्वितीय भाव",  area: "धन — परिवार",            manglik: true  },
  { num: 3,  name: "तृतीय भाव",   area: "भाई-बहन — पराक्रम",      manglik: false },
  { num: 4,  name: "चतुर्थ भाव",   area: "घर — माता — सुख",        manglik: true  },
  { num: 5,  name: "पंचम भाव",    area: "संतान — विद्या — प्रेम",  manglik: false },
  { num: 6,  name: "षष्ठ भाव",    area: "शत्रु — रोग — ऋण",        manglik: false },
  { num: 7,  name: "सप्तम भाव",   area: "विवाह — साझेदारी",         manglik: true  },
  { num: 8,  name: "अष्टम भाव",   area: "आयु — रहस्य — मृत्यु",   manglik: true  },
  { num: 9,  name: "नवम भाव",     area: "धर्म — भाग्य — पिता",    manglik: false },
  { num: 10, name: "दशम भाव",     area: "करियर — यश — कर्म",      manglik: false },
  { num: 11, name: "एकादश भाव",   area: "लाभ — मित्र — आय",       manglik: false },
  { num: 12, name: "द्वादश भाव",  area: "व्यय — विदेश — मोक्ष",   manglik: true  },
];

const REMEDIES = [
  { emoji: "🙏", title: "हनुमान चालीसा पाठ",    desc: "प्रत्येक मंगलवार को 3 बार हनुमान चालीसा पढ़ें।",           day: "मंगलवार" },
  { emoji: "🔴", title: "मंगल मंत्र जाप",        desc: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः — 108 बार जपें।",        day: "मंगलवार" },
  { emoji: "💍", title: "मूंगा धारण करें",       desc: "ज्योतिषी की सलाह से लाल मूंगा (Red Coral) पहनें।",        day: "मंगलवार" },
  { emoji: "🍯", title: "मंगल यंत्र स्थापना",    desc: "घर में ताम्र मंगल यंत्र स्थापित करें — नियमित पूजा करें।", day: "मंगलवार" },
  { emoji: "🫘", title: "मसूर दाल दान",          desc: "मंगलवार को लाल मसूर दाल और गुड़ का दान करें।",             day: "मंगलवार" },
  { emoji: "🌿", title: "भूमि पर सोना",          desc: "विवाह से पहले 1 वर्ष भूमि पर सोएं — एक पारंपरिक उपाय।",  day: "नित्य"   },
  { emoji: "🤝", title: "मांगलिक से विवाह",       desc: "मांगलिक लड़की का विवाह मांगलिक लड़के से करने से दोष नष्ट।", day: "—"     },
  { emoji: "🛕", title: "विष्णु पूजा",           desc: "विवाह से पहले कुम्भ विवाह (पीपल या विष्णु से) करें।",       day: "गुरुवार" },
];

export default function MangalDosha() {
  useMeta(
    "Mangal Dosha Check — मंगल दोष उपाय | Kundali Dosha | Sankatharan",
    "Mangal Dosha check करें — मंगल दोष है या नहीं जानें Free। Mangal dosha upay, मंत्र, रत्न, पूजा विधि। Kundali dosha checker — 100% free।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "मंगल दोष क्या होता है?", "acceptedAnswer": { "@type": "Answer", "text": "मंगल दोष (कुज दोष) तब बनता है जब जन्म कुंडली में मंगल ग्रह 1, 2, 4, 7, 8 या 12वें भाव में हो।" } },
      { "@type": "Question", "name": "मंगल दोष के उपाय क्या हैं?", "acceptedAnswer": { "@type": "Answer", "text": "मंगलवार को हनुमान चालीसा, मूंगा धारण, मसूर दाल दान और मांगलिक से विवाह मंगल दोष के मुख्य उपाय हैं।" } },
      { "@type": "Question", "name": "मंगल दोष कितना खतरनाक है?", "acceptedAnswer": { "@type": "Answer", "text": "आधुनिक ज्योतिषी मंगल दोष को उतना खतरनाक नहीं मानते जितना पुराने समय में माना जाता था। सही उपाय से इसका प्रभाव कम होता है।" } },
      { "@type": "Question", "name": "क्या मंगल दोष से विवाह टूट सकता है?", "acceptedAnswer": { "@type": "Answer", "text": "मंगल दोष अकेले विवाह तोड़ने में सक्षम नहीं — यह सम्पूर्ण कुंडली के विश्लेषण पर निर्भर है।" } }
    ]
  });

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [selectedBhava, setSelectedBhava] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  const isManglik = selectedBhava !== null && BHAVAS[selectedBhava - 1].manglik;

  const NAV = [
    { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
    { id: "chat",     label: "AI",        icon: "🤖", action: () => navigate("/?chat=1") },
    { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => navigate("/horoscope") },
    { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
    { id: "upay",     label: "उपाय",     icon: "🌿", action: () => navigate("/upay") },
    { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#fff7ed", paddingBottom: 90 }}>
      <div className="w-full max-w-lg mx-auto">

        {/* Header */}
        <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fff",
          borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
            <button onClick={() => navigate(-1 as never)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 0 }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("मंगल दोष उपाय", "Mangal Dosha Remedies")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", fontWeight: 600 }}>Mangal Dosha Check & Remedies</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#dc2626)", borderRadius: 20,
            padding: 20, marginBottom: 16, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 12, bottom: 8, fontSize: 64, opacity: 0.12 }}>♂️</div>
            <div className="hindi-body" style={{ color: "#fca5a5", fontSize: 10, fontWeight: 700,
              textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Vedic Astrology</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 800,
              lineHeight: 1.3, marginBottom: 8 }}>मंगल दोष (कुज दोष)<br/>क्या आप मांगलिक हैं?</h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, lineHeight: 1.6, marginBottom: 14 }}>
              मंगल दोष तब बनता है जब जन्म कुंडली में मंगल ग्रह <strong style={{ color: "#fde68a" }}>1, 2, 4, 7, 8 या 12वें भाव</strong> में हो।
              भारत में लगभग <strong style={{ color: "#fde68a" }}>40% लोग</strong> मांगलिक होते हैं।
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => navigate("/free-kundli")}
                style={{ background: "#fff", color: "#7f1d1d", border: "none", cursor: "pointer",
                  borderRadius: 10, padding: "10px 16px", fontSize: 12, fontWeight: 700 }}
                className="hindi-title">🔯 मुफ्त कुंडली बनाएं</button>
              <button onClick={() => navigate("/?chat=1")}
                style={{ background: "rgba(255,255,255,0.15)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)",
                  cursor: "pointer", borderRadius: 10, padding: "10px 16px", fontSize: 12, fontWeight: 700 }}
                className="hindi-title">🤖 AI से पूछें</button>
            </div>
          </div>

          {/* Quick Checker */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 16,
            border: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 12px rgba(180,60,0,0.07)" }}>
            <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              🔴 त्वरित मंगल दोष चेकर
            </h2>
            <p className="hindi-body" style={{ color: "#6b7280", fontSize: 11, marginBottom: 12 }}>
              आपकी कुंडली में मंगल ग्रह किस भाव में है? अपने पंडित जी से पूछें या कुंडली देखें।
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
              {BHAVAS.map(b => (
                <button key={b.num} onClick={() => { setSelectedBhava(b.num); setShowResult(true); }}
                  style={{
                    padding: "10px 8px", borderRadius: 10, border: "none", cursor: "pointer", textAlign: "left",
                    background: selectedBhava === b.num
                      ? (b.manglik ? "linear-gradient(135deg,#fee2e2,#fca5a5)" : "linear-gradient(135deg,#dcfce7,#86efac)")
                      : "#fafafa",
                    borderWidth: 1.5, borderStyle: "solid",
                    borderColor: selectedBhava === b.num
                      ? (b.manglik ? "#dc2626" : "#16a34a")
                      : "rgba(185,28,28,0.1)",
                    transition: "all .2s"
                  }}>
                  <div className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937" }}>
                    {b.num}. {b.name}
                  </div>
                  <div className="hindi-body" style={{ fontSize: 10, color: "#6b7280" }}>{b.area}</div>
                  {b.manglik && <div style={{ fontSize: 9, color: "#dc2626", fontWeight: 700, marginTop: 2 }}>⚠️ दोष कारक</div>}
                </button>
              ))}
            </div>

            {/* Result */}
            {showResult && selectedBhava !== null && (
              <div style={{
                borderRadius: 14, padding: 14,
                background: isManglik ? "linear-gradient(135deg,#fee2e2,#fff7ed)" : "linear-gradient(135deg,#dcfce7,#f0fdf4)",
                border: `1.5px solid ${isManglik ? "#fca5a5" : "#86efac"}`
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  {isManglik
                    ? <XCircle className="w-5 h-5" style={{ color: "#dc2626" }} />
                    : <CheckCircle className="w-5 h-5" style={{ color: "#16a34a" }} />}
                  <div className="hindi-title" style={{
                    fontSize: 14, fontWeight: 700,
                    color: isManglik ? "#7f1d1d" : "#15803d"
                  }}>
                    {isManglik ? "संभावित मंगल दोष" : "मंगल दोष नहीं"}
                  </div>
                </div>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.6, marginBottom: 10 }}>
                  {isManglik
                    ? `${BHAVAS[selectedBhava-1].name} में मंगल होने से मंगल दोष बनता है। यह दोष विवाह और जीवनसाथी को प्रभावित कर सकता है। घबराएं नहीं — सही उपाय से इसका प्रभाव कम किया जा सकता है।`
                    : `${BHAVAS[selectedBhava-1].name} में मंगल होने से सामान्यतः मंगल दोष नहीं बनता। लेकिन सम्पूर्ण कुंडली का विश्लेषण ज़रूरी है।`}
                </p>
                <button onClick={() => navigate("/free-kundli")}
                  style={{ width: "100%", padding: "10px 0", borderRadius: 10, border: "none",
                    cursor: "pointer", background: isManglik ? "linear-gradient(135deg,#7f1d1d,#dc2626)" : "linear-gradient(135deg,#15803d,#16a34a)",
                    color: "#fff", fontSize: 12, fontWeight: 700 }}
                  className="hindi-title">
                  🔯 विस्तृत कुंडली विश्लेषण करें →
                </button>
              </div>
            )}
          </div>

          {/* What is Mangal Dosha */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 16,
            border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 2px 12px rgba(180,60,0,0.07)" }}>
            <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              📖 मंगल दोष क्या है?
            </h2>
            {[
              { title: "परिभाषा", text: "मंगल दोष — जिसे कुज दोष, भोम दोष या मांगलिक दोष भी कहते हैं — वैदिक ज्योतिष का एक महत्वपूर्ण योग है। यह तब बनता है जब जन्म कुंडली में मंगल ग्रह 1, 2, 4, 7, 8 या 12वें भाव में हो।" },
              { title: "प्रभाव", text: "मंगल दोष मुख्यतः वैवाहिक जीवन को प्रभावित करता है। माना जाता है कि मांगलिक व्यक्ति का विवाह किसी अमांगलिक से होने पर रिश्ते में तनाव आ सकता है। हालांकि, यह अकेला कारक नहीं है।" },
              { title: "वास्तविकता", text: "आधुनिक ज्योतिषियों का मानना है कि मंगल दोष को अत्यधिक भयावह बनाकर प्रस्तुत किया जाता है। लग्न, राशि और अन्य ग्रहों की स्थिति के आधार पर इसका प्रभाव बदलता है। कई मामलों में दोष स्वतः रद्द (निरस्त) हो जाता है।" },
            ].map((item, i) => (
              <div key={i} style={{ marginBottom: i < 2 ? 12 : 0,
                paddingBottom: i < 2 ? 12 : 0,
                borderBottom: i < 2 ? "1px solid rgba(185,28,28,0.06)" : "none" }}>
                <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{item.title}</div>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.7 }}>{item.text}</p>
              </div>
            ))}
          </div>

          {/* Alert: Dosha Cancellation */}
          <div style={{ background: "#fffbeb", borderRadius: 16, padding: 14, marginBottom: 16,
            border: "1.5px solid #fbbf24" }}>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <AlertCircle className="w-5 h-5 flex-shrink-0" style={{ color: "#d97706" }} />
              <div>
                <div className="hindi-title" style={{ color: "#92400e", fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                  दोष निरसन — कब होता है?
                </div>
                <div className="hindi-body" style={{ fontSize: 11, color: "#78350f", lineHeight: 1.7 }}>
                  <strong>मंगल दोष रद्द होता है जब:</strong> मंगल अपनी ही राशि (मेष/वृश्चिक) या उच्च राशि (मकर) में हो · शनि या गुरु की दृष्टि हो · लग्न कर्क हो · दूसरे पक्ष का भी मंगल दोष हो
                </div>
              </div>
            </div>
          </div>

          {/* Remedies */}
          <div style={{ marginBottom: 16 }}>
            <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              🌿 मंगल दोष के उपाय
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {REMEDIES.map((r, i) => (
                <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "12px 14px",
                  border: "1px solid rgba(185,28,28,0.08)", display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                    background: "linear-gradient(135deg,#fff7ed,#fde68a)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                    {r.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div className="hindi-title" style={{ color: "#1f2937", fontSize: 13, fontWeight: 700 }}>{r.title}</div>
                      <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 99,
                        background: "#fff7ed", color: "#ea580c" }}>{r.day}</span>
                    </div>
                    <p className="hindi-body" style={{ fontSize: 11, color: "#4b5563", lineHeight: 1.6, marginTop: 2 }}>{r.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderRadius: 16,
            padding: 16, border: "1px solid rgba(185,28,28,0.12)", textAlign: "center" }}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              🔮 अपनी कुंडली से सटीक जानें
            </div>
            <p className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 12 }}>
              मंगल दोष की सही स्थिति जानने के लिए सम्पूर्ण कुंडली विश्लेषण आवश्यक है
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => navigate("/free-kundli")}
                style={{ flex: 1, padding: "12px 0", borderRadius: 10, border: "none", cursor: "pointer",
                  background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff",
                  fontSize: 12, fontWeight: 700 }} className="hindi-title">
                🔯 मुफ्त कुंडली →
              </button>
              <button onClick={() => navigate("/experts")}
                style={{ flex: 1, padding: "12px 0", borderRadius: 10, cursor: "pointer",
                  background: "#fff", color: "#7f1d1d", fontSize: 12, fontWeight: 700,
                  border: "1.5px solid rgba(127,29,29,0.2)" }} className="hindi-title">
                👤 विशेषज्ञ से पूछें
              </button>
            </div>
          </div>
        <RelatedLinks exclude={["/mangal-dosha"]} limit={6} />
        </div>

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => (
              <button key={id} onClick={action}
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
