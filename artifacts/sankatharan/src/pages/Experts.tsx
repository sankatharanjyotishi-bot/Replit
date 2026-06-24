import { useLang } from "@/hooks/useLang";
import { useLocation } from "wouter";
import { useMeta } from "@/hooks/useMeta";
import { ArrowLeft, Sparkles, Clock, Zap, MessageCircle, ChevronRight } from "lucide-react";

const WA = "919129224225";

const AI_SPECIALTIES = [
  {
    icon: "🔯",
    title: "कुंडली विश्लेषण",
    titleEn: "Birth Chart",
    desc: "9 ग्रह, 12 भाव, लग्न, राशि, नक्षत्र और महादशा — पूरी वैदिक कुंडली का विश्लेषण हिंदी में।",
    tags: ["जन्म कुंडली", "दशा-अंतर्दशा", "ग्रह दोष"],
    gradient: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
    accent: "#fbbf24",
    question: "मेरी कुंडली में क्या विशेष है?",
  },
  {
    icon: "💍",
    title: "विवाह मिलान",
    titleEn: "Kundli Milan",
    desc: "गुण मिलान, मांगलिक दोष, नाड़ी दोष, और विवाह मुहूर्त — रिश्ते की शुभता जानें।",
    tags: ["गुण मिलान", "मांगलिक दोष", "विवाह मुहूर्त"],
    gradient: "linear-gradient(135deg,#831843,#be185d)",
    accent: "#fce7f3",
    question: "हमारा रिश्ता कैसा रहेगा?",
  },
  {
    icon: "💼",
    title: "करियर मार्गदर्शन",
    titleEn: "Career Guidance",
    desc: "नौकरी, व्यापार, शिक्षा और विदेश योग — दशम भाव और ग्रह स्थिति से करियर का मार्ग।",
    tags: ["नौकरी", "व्यापार योग", "विदेश यात्रा"],
    gradient: "linear-gradient(135deg,#1e3a8a,#1d4ed8)",
    accent: "#bfdbfe",
    question: "मेरे करियर में तरक्की कब होगी?",
  },
  {
    icon: "🌿",
    title: "उपाय व मंत्र",
    titleEn: "Remedies & Mantras",
    desc: "शनि, राहु, केतु, मंगल दोष के सटीक उपाय — मंत्र, रत्न, दान और व्रत से जीवन सुधारें।",
    tags: ["दोष निवारण", "मंत्र जाप", "रत्न परामर्श"],
    gradient: "linear-gradient(135deg,#14532d,#15803d)",
    accent: "#bbf7d0",
    question: "मेरे दोष का क्या उपाय है?",
  },
  {
    icon: "🏠",
    title: "वास्तु शास्त्र",
    titleEn: "Vastu Advice",
    desc: "घर, दुकान, ऑफिस का वास्तु विश्लेषण — दिशा, द्वार, रसोई और सोने की सही जगह।",
    tags: ["घर का वास्तु", "दिशा दोष", "उपाय"],
    gradient: "linear-gradient(135deg,#7c3aed,#6d28d9)",
    accent: "#e9d5ff",
    question: "घर में वास्तु दोष क्यों है?",
  },
  {
    icon: "🪔",
    title: "पूजा विधि",
    titleEn: "Puja Guidance",
    desc: "गणेश, शिव, लक्ष्मी, दुर्गा पूजा की सम्पूर्ण विधि — सामग्री, मंत्र और नियम हिंदी में।",
    tags: ["पूजा विधि", "व्रत कथा", "त्योहार"],
    gradient: "linear-gradient(135deg,#92400e,#b45309)",
    accent: "#fef3c7",
    question: "आज कौन सी पूजा करनी चाहिए?",
  },
];

const HOW_IT_WORKS = [
  { step: "1", icon: "💬", title: "सवाल पूछें", desc: "हिंदी में अपनी समस्या या प्रश्न लिखें" },
  { step: "2", icon: "🤖", title: "AI विश्लेषण", desc: "AI पंडित जी वैदिक ज्ञान से उत्तर तैयार करते हैं" },
  { step: "3", icon: "✨", title: "तुरंत उत्तर", desc: "सेकंडों में सटीक मार्गदर्शन — बिल्कुल मुफ्त" },
];

export default function Experts() {
  useMeta(
    "AI पंडित जी — 24/7 ज्योतिष सलाहकार | संकटहरण",
    "AI पंडित जी से कुंडली, राशिफल, उपाय, वास्तु और पूजा — 24/7 हिंदी में, बिल्कुल मुफ्त। संकटहरण पर तुरंत परामर्श लें।"
  );
  const [, navigate] = useLocation();
  const { tx } = useLang();

  function startChat(question: string) {
    navigate(`/?chat=1&q=${encodeURIComponent(question)}`);
  }

  return (
    <div className="min-h-screen" style={{ background: "#fff7ed", paddingBottom: 32 }}>
      <div className="w-full max-w-lg mx-auto">

        {/* ── Header ── */}
        <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fff",
          borderBottom: "1px solid rgba(185,28,28,0.1)",
          boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 0 }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>
                {tx("AI पंडित जी", "AI Pandit Ji")}
              </div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em" }}>
                24/7 Vedic Astrology AI · Free
              </div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4,
              background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 99,
              padding: "4px 10px" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e",
                boxShadow: "0 0 0 2px rgba(34,197,94,0.25)" }} />
              <span style={{ fontSize: 10, color: "#15803d", fontWeight: 700 }}>{tx("अभी ऑनलाइन", "Online Now")}</span>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* ── Hero ── */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
            borderRadius: 24, padding: "22px 18px", marginBottom: 16, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: -10, top: -10, fontSize: 100, opacity: 0.08 }}>🤖</div>
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 56, height: 56, borderRadius: 18,
                  background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)",
                  border: "2px solid rgba(255,255,255,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
                  🤖
                </div>
                <div>
                  <div className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900 }}>AI पंडित जी</div>
                  <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 10, fontFamily: "'Calibri','Carlito',sans-serif" }}>
                    Vedic Astrology · Powered by AI
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80" }} />
                    <span style={{ color: "#4ade80", fontSize: 10, fontWeight: 700 }}>Live • 0 sec wait</span>
                  </div>
                </div>
              </div>
              <p className="hindi-body" style={{ color: "rgba(255,255,255,0.88)", fontSize: 12, lineHeight: 1.75, marginBottom: 14 }}>
                वैदिक ज्योतिष के हज़ारों वर्षों के ज्ञान पर आधारित — AI पंडित जी कुंडली, राशिफल, उपाय और पूजा
                हर विषय में <strong style={{ color: "#fbbf24" }}>24/7 हिंदी में</strong> मार्गदर्शन करते हैं।
                कोई इंतज़ार नहीं, कोई शुल्क नहीं।
              </p>
              <button
                onClick={() => navigate("/?chat=1")}
                style={{ width: "100%", background: "#fbbf24", color: "#78350f",
                  border: "none", borderRadius: 14, padding: "13px 20px",
                  fontSize: 14, fontWeight: 900, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                className="hindi-title">
                <MessageCircle size={16} />
                {tx("AI पंडित जी से अभी पूछें — मुफ्त", "Ask AI Pandit Ji Now — Free")}
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* ── Stats ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
            {[
              { val: "0 sec", label: "प्रतीक्षा" },
              { val: "24/7", label: "उपलब्ध" },
              { val: "Free", label: "बिल्कुल" },
              { val: "3K+", label: "परिवार" },
            ].map(s => (
              <div key={s.label} style={{ background: "#fff", borderRadius: 12, padding: "10px 6px",
                textAlign: "center", border: "1px solid rgba(185,28,28,0.08)",
                boxShadow: "0 2px 8px rgba(180,60,0,0.05)" }}>
                <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 800 }}>{s.val}</div>
                <div className="hindi-body" style={{ color: "#9ca3af", fontSize: 9, marginTop: 1 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* ── Section heading ── */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 4, height: 20, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
            <h2 className="hindi-title" style={{ color: "#1f2937", fontSize: 14, fontWeight: 800 }}>
              विशेषता चुनें — तुरंत परामर्श पाएं
            </h2>
          </div>

          {/* ── Specialty cards ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
            {AI_SPECIALTIES.map((sp) => (
              <div key={sp.title}
                style={{ background: "#fff", borderRadius: 20, overflow: "hidden",
                  border: "1px solid rgba(185,28,28,0.07)",
                  boxShadow: "0 2px 14px rgba(180,60,0,0.07)" }}>

                {/* Card header strip */}
                <div style={{ background: sp.gradient, padding: "14px 16px",
                  display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                    background: "rgba(255,255,255,0.15)", backdropFilter: "blur(4px)",
                    border: "1.5px solid rgba(255,255,255,0.25)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                    {sp.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="hindi-title" style={{ color: "#fff", fontSize: 14, fontWeight: 800 }}>{sp.title}</div>
                    <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 9, fontFamily: "'Calibri','Carlito',sans-serif", marginTop: 1 }}>{sp.titleEn}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4,
                    background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 10px" }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80" }} />
                    <span style={{ fontSize: 9, color: "#fff", fontWeight: 700 }}>Free</span>
                  </div>
                </div>

                {/* Card body */}
                <div style={{ padding: "12px 16px" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.7, marginBottom: 10 }}>
                    {sp.desc}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 12 }}>
                    {sp.tags.map(t => (
                      <span key={t} className="hindi-body"
                        style={{ fontSize: 10, padding: "3px 10px", borderRadius: 99,
                          background: "rgba(127,29,29,0.06)", color: "#7f1d1d",
                          border: "1px solid rgba(127,29,29,0.10)", fontWeight: 600 }}>
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Sample question → chat CTA */}
                  <button
                    onClick={() => startChat(sp.question)}
                    style={{ width: "100%", background: "rgba(127,29,29,0.05)",
                      border: "1.5px solid rgba(127,29,29,0.12)",
                      borderRadius: 12, padding: "10px 14px", cursor: "pointer",
                      display: "flex", alignItems: "center", gap: 8, textAlign: "left" }}>
                    <Sparkles size={13} color="#b91c1c" style={{ flexShrink: 0 }} />
                    <span className="hindi-body" style={{ fontSize: 12, color: "#7f1d1d", flex: 1, fontWeight: 600 }}>
                      "{sp.question}"
                    </span>
                    <ChevronRight size={14} color="#ea580c" style={{ flexShrink: 0 }} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* ── How it works ── */}
          <div style={{ background: "#fff", borderRadius: 20, padding: "16px",
            border: "1px solid rgba(185,28,28,0.08)",
            boxShadow: "0 2px 12px rgba(180,60,0,0.06)", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <Zap size={14} color="#ea580c" />
              <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 800 }}>
                कैसे काम करता है?
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {HOW_IT_WORKS.map((step, i) => (
                <div key={i} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ width: 44, height: 44, borderRadius: "50%", margin: "0 auto 8px",
                    background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                    {step.icon}
                  </div>
                  <div className="hindi-title" style={{ fontSize: 11, fontWeight: 700, color: "#1f2937", marginBottom: 3 }}>
                    {step.title}
                  </div>
                  <div className="hindi-body" style={{ fontSize: 10, color: "#6b7280", lineHeight: 1.5 }}>
                    {step.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Trust note ── */}
          <div style={{ background: "#fefce8", borderRadius: 14, padding: "12px 14px",
            border: "1px solid rgba(250,204,21,0.4)", marginBottom: 14 }}>
            <div className="hindi-body" style={{ fontSize: 11, color: "#713f12", lineHeight: 1.8 }}>
              <strong>⚠️ याद रखें:</strong> AI पंडित जी का मार्गदर्शन वैदिक ज्योतिष की परंपरा पर आधारित है और आध्यात्मिक/सांस्कृतिक उद्देश्यों के लिए है।
              चिकित्सा, कानूनी या वित्तीय निर्णयों के लिए योग्य पेशेवर से परामर्श लें।
            </div>
          </div>

          {/* ── WhatsApp fallback ── */}
          <button
            onClick={() => window.open(`https://wa.me/${WA}?text=${encodeURIComponent("नमस्ते! मुझे AI पंडित जी से ज्योतिष परामर्श चाहिए।")}`, "_blank")}
            style={{ width: "100%", background: "#25d366", color: "#fff",
              border: "none", borderRadius: 14, padding: "13px 20px",
              fontSize: 13, fontWeight: 700, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
            className="hindi-body">
            <MessageCircle size={16} />
            WhatsApp पर भी पूछें
          </button>

          <div style={{ textAlign: "center", marginTop: 12 }}>
            <div className="hindi-body" style={{ fontSize: 11, color: "#9ca3af" }}>
              ⏱ औसत प्रतिक्रिया समय: &lt;2 सेकंड
            </div>
            <div className="hindi-body" style={{ fontSize: 10, color: "#d1d5db", marginTop: 3 }}>
              Powered by OpenAI · Vedic Jyotish Knowledge Base
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
