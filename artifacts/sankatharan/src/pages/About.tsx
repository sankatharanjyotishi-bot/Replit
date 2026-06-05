import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

// ─── Team data ─────────────────────────────────────────────────────────────
const TEAM = [
  {
    emoji: "🧙‍♂️",
    bg: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
    name: "पं. राजेश शर्मा",
    title: "Head Astrologer",
    exp: "18 वर्ष",
    location: "वाराणसी, UP",
    credential: "काशी हिंदू विश्वविद्यालय — ज्योतिषाचार्य",
    consultations: "2,300+",
    rating: 4.9,
    specialties: ["वैदिक कुंडली", "विवाह मुहूर्त", "करियर"],
    quote: "ज्योतिष भय के लिए नहीं, मार्गदर्शन के लिए है।",
  },
  {
    emoji: "🧘‍♀️",
    bg: "linear-gradient(135deg,#831843,#be185d)",
    name: "आचार्या मीरा जोशी",
    title: "Numerology & Vastu Expert",
    exp: "12 वर्ष",
    location: "पुणे, Maharashtra",
    credential: "जयपुर ज्योतिष संस्थान — अंकशास्त्री",
    consultations: "1,800+",
    rating: 4.8,
    specialties: ["अंक ज्योतिष", "वास्तु", "रत्न शास्त्र"],
    quote: "हर अंक में एक कहानी छुपी है, हम उसे पढ़ते हैं।",
  },
  {
    emoji: "👳‍♂️",
    bg: "linear-gradient(135deg,#14532d,#15803d)",
    name: "पं. विनोद त्रिपाठी",
    title: "Tantric & Puja Specialist",
    exp: "25 वर्ष",
    location: "प्रयागराज, UP",
    credential: "इलाहाबाद विश्वविद्यालय — संस्कृत & तंत्र",
    consultations: "3,100+",
    rating: 4.7,
    specialties: ["उपाय-मंत्र", "गृह पूजा", "दोष निवारण"],
    quote: "सही मंत्र से कोई भी कठिनाई पार होती है।",
  },
];

const MILESTONES = [
  { year: "2026", icon: "🚀", label: "संकटहरण की शुरुआत",   desc: "IIT BHU Varanasi के छात्र विनायक त्रिपाठी ने AI + Jyotish को जोड़कर शुरुआत की" },
  { year: "2026", icon: "👥", label: "1,000 उपयोगकर्ता",    desc: "पहले ही महीनों में 1 हज़ार भरोसेमंद उपयोगकर्ता जुड़े" },
  { year: "2026", icon: "🤖", label: "AI पंडित जी Launch",     desc: "हिंदी में पहला conversational Vedic Jyotish AI — 24/7 निःशुल्क" },
  { year: "2026", icon: "⭐", label: "10,000+ परिवार",       desc: "भारत के 10 हज़ार से अधिक परिवारों का विश्वास अर्जित किया" },
  { year: "2026", icon: "🏆", label: "Premium Subscription", desc: "Human astrologer calls + monthly reports + Kundli PDF" },
];

// ─── Component ─────────────────────────────────────────────────────────────
export default function About() {
  const [, navigate] = useLocation();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const PROMISE = [
    "❌ कभी डर नहीं दिखाएंगे",
    "❌ कोई झूठी भविष्यवाणी नहीं",
    "✅ पारदर्शी और शिक्षाप्रद",
    "✅ AI + विशेषज्ञ का संतुलन",
    "✅ 100% Data गोपनीय",
    "✅ 3-दिन Refund Guarantee",
  ];

  return (
    <div style={{ background: "#fff8f0", minHeight: "100vh", paddingBottom: 60 }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        {/* ── Sticky header ──────────────────────────────────────────────── */}
        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 12px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")}  
              style={{ background: "#fff7ed", border: "1px solid rgba(185,28,28,0.15)", cursor: "pointer",
                color: "#7f1d1d", borderRadius: 10, lineHeight: 1, padding: "6px 8px" }}>
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 800, fontSize: 15 }}>हमारे बारे में</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "Poppins,sans-serif" }}>Our Story</div>
            </div>
          </div>
        </header>

        <div style={{ padding: "0 16px 24px" }}>

          {/* ── Hero ─────────────────────────────────────────────────────── */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d 0%,#b91c1c 40%,#ea580c 80%,#f97316 100%)",
            borderRadius: "0 0 28px 28px", padding: "32px 24px 28px", marginBottom: 20,
            textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: -10, top: -10, fontSize: 100,
              opacity: 0.07, fontFamily: "'Noto Serif Devanagari',serif", lineHeight: 1 }}>ॐ</div>
            <div style={{ position: "absolute", left: -10, bottom: -10, fontSize: 80,
              opacity: 0.06, fontFamily: "'Noto Serif Devanagari',serif", lineHeight: 1 }}>🔯</div>
            <div style={{ width: 72, height: 72, borderRadius: "50%",
              background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)",
              border: "3px solid rgba(251,191,36,0.6)", display: "flex",
              alignItems: "center", justifyContent: "center", fontSize: 36,
              margin: "0 auto 14px", boxShadow: "0 0 0 6px rgba(251,191,36,0.15)" }}>
              🙏
            </div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900, marginBottom: 6 }}>
              संकटहरण
            </h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12,
              lineHeight: 1.7, marginBottom: 16 }}>
              जहाँ प्राचीन वैदिक ज्ञान और<br />आधुनिक AI का संगम होता है
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              {[["📅","2026 में स्थापित"],["🎓","IIT BHU Varanasi"],["🇮🇳","Made in India"]].map(([i,l]) => (
                <span key={l} className="hindi-body"
                  style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(6px)",
                    borderRadius: 99, padding: "5px 14px", color: "#fff", fontSize: 10, fontWeight: 600,
                    border: "1px solid rgba(255,255,255,0.2)" }}>
                  {i} {l}
                </span>
              ))}
            </div>
          </div>

          {/* ── Stats row ────────────────────────────────────────────────── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 20 }}>
            {[
              { val: "10K+",  lbl: "परिवार",        emoji: "👥" },
              { val: "1K+",   lbl: "AI चैट",        emoji: "🤖" },
              { val: "4.9★",  lbl: "रेटिंग",         emoji: "⭐" },
              { val: "3+",    lbl: "विशेषज्ञ",       emoji: "🧙" },
            ].map(({ val, lbl, emoji }) => (
              <div key={lbl} style={{ background: "#fff", borderRadius: 16, padding: "12px 8px",
                textAlign: "center", border: "1px solid rgba(185,28,28,0.08)",
                boxShadow: "0 2px 10px rgba(127,29,29,0.07)" }}>
                <div style={{ fontSize: 16, marginBottom: 4 }}>{emoji}</div>
                <div className="hindi-title" style={{ fontSize: 14, fontWeight: 900, color: "#7f1d1d" }}>{val}</div>
                <div className="hindi-body" style={{ fontSize: 9, color: "#9ca3af", marginTop: 1 }}>{lbl}</div>
              </div>
            ))}
          </div>

          {/* ── Founder's Message ────────────────────────────────────────── */}
          <div style={{ borderRadius: 24, overflow: "hidden", marginBottom: 16,
            background: "linear-gradient(160deg,#1a0505 0%,#3b0e0e 40%,#7f1d1d 75%,#b91c1c 100%)",
            boxShadow: "0 8px 40px rgba(127,29,29,0.35), 0 2px 8px rgba(0,0,0,0.3)",
            position: "relative" }}>

            {/* Decorative OM watermark */}
            <div style={{ position: "absolute", right: -8, bottom: -12, fontSize: 130,
              fontFamily: "'Noto Serif Devanagari',serif", color: "rgba(251,191,36,0.06)",
              lineHeight: 1, pointerEvents: "none", userSelect: "none" }}>ॐ</div>

            {/* Title bar */}
            <div style={{ padding: "18px 20px 0", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 3, height: 20, background: "#fbbf24", borderRadius: 2, flexShrink: 0 }} />
              <span style={{ fontFamily: "'Noto Serif Devanagari',serif", fontWeight: 900,
                fontSize: 13, color: "#fbbf24", letterSpacing: ".02em" }}>
                Founder's Message
              </span>
            </div>

            {/* Photo + quote */}
            <div style={{ padding: "18px 20px 22px" }}>
              {/* Founder photo — prominent, portrait style */}
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 18 }}>
                <img
                  src="/founder.jpg"
                  alt="Vinayak Tripathi — Founder, Sankatharan"
                  style={{ width: 90, height: 110, borderRadius: 18, objectFit: "cover",
                    objectPosition: "center top", flexShrink: 0,
                    border: "2.5px solid rgba(251,191,36,0.7)",
                    boxShadow: "0 6px 24px rgba(0,0,0,0.45)" }}
                />
                <div style={{ flex: 1 }}>
                  <div className="hindi-title" style={{ fontSize: 16, fontWeight: 900, color: "#fff", lineHeight: 1.3 }}>
                    विनायक त्रिपाठी
                  </div>
                  <div style={{ fontFamily: "Poppins,sans-serif", fontSize: 10, color: "rgba(251,191,36,0.9)",
                    marginTop: 4, fontWeight: 600 }}>
                    Founder, Sankatharan
                  </div>
                  <div style={{ fontFamily: "Poppins,sans-serif", fontSize: 9.5,
                    color: "rgba(255,255,255,0.65)", marginTop: 3, lineHeight: 1.4 }}>
                    Pursuing B.Tech, IIT (BHU), Varanasi
                  </div>
                  <div style={{ marginTop: 10, width: "100%", height: 1.5,
                    background: "linear-gradient(90deg,rgba(251,191,36,0.4),transparent)" }} />
                </div>
              </div>

              {/* Opening quote mark */}
              <div style={{ fontSize: 48, lineHeight: 0.6, color: "rgba(251,191,36,0.35)",
                fontFamily: "Georgia,serif", marginBottom: 10, marginLeft: -4 }}>"</div>

              {/* Full message */}
              <p className="hindi-body" style={{ fontSize: 13.5, color: "rgba(255,255,255,0.88)",
                lineHeight: 1.9, marginBottom: 14, fontStyle: "italic" }}>
                Sankatharan की स्थापना एक सरल उद्देश्य के साथ की गई है — भारत की प्राचीन वैदिक ज्योतिष विद्या को समाज के हर वर्ग तक पहुँचाना। आज का जीवन चुनौतियों, तनाव और अनिश्चितताओं से भरा है। हमारा प्रयास है कि तकनीक और सनातन ज्ञान के संगम से लोगों को सही मार्गदर्शन, सकारात्मकता और समाधान प्राप्त हो। Sankatharan केवल एक प्लेटफ़ॉर्म नहीं, बल्कि जीवन की कठिनाइयों को समझने और उनसे उबरने की दिशा में एक छोटा सा कदम है।
              </p>

              {/* Attribution */}
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ flex: 1, height: 1, background: "rgba(251,191,36,0.25)" }} />
                <div style={{ textAlign: "right" }}>
                  <div className="hindi-title" style={{ fontSize: 12, fontWeight: 900, color: "#fbbf24" }}>
                    — विनायक त्रिपाठी
                  </div>
                  <div style={{ fontFamily: "Poppins,sans-serif", fontSize: 9,
                    color: "rgba(255,255,255,0.55)", marginTop: 2 }}>
                    Founder, Sankatharan
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom strip */}
            <div style={{ borderTop: "1px solid rgba(251,191,36,0.15)", padding: "12px 20px",
              display: "flex", alignItems: "center", gap: 8,
              background: "rgba(0,0,0,0.2)" }}>
              <span style={{ fontSize: 14 }}>🎯</span>
              <span className="hindi-body" style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", lineHeight: 1.5 }}>
                तकनीक और सनातन ज्ञान के संगम से — सही मार्गदर्शन, सकारात्मकता और समाधान।
              </span>
            </div>
          </div>

          {/* ── Founder card (white) ───────────────────────────────────────── */}
          <div style={{ background: "#fff", borderRadius: 24, padding: "20px 18px",
            marginBottom: 16, border: "1.5px solid rgba(185,28,28,0.08)",
            boxShadow: "0 4px 24px rgba(127,29,29,0.09)" }}>

            {/* Founder card */}
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 16,
              padding: "14px", background: "linear-gradient(135deg,#fff7ed,#fffbeb)",
              borderRadius: 18, border: "1px solid rgba(251,191,36,0.25)" }}>
              <img
                src="/founder.jpg"
                alt="Vinayak Tripathi — Founder, Sankatharan"
                style={{ width: 68, height: 82, borderRadius: 14, objectFit: "cover",
                  objectPosition: "center top", flexShrink: 0,
                  border: "2.5px solid #fbbf24",
                  boxShadow: "0 4px 16px rgba(127,29,29,0.25)" }}
              />
              <div>
                <div className="hindi-title" style={{ fontSize: 16, fontWeight: 900, color: "#7f1d1d" }}>
                  विनायक त्रिपाठी
                </div>
                <div style={{ fontSize: 11, color: "#374151", marginTop: 3, fontFamily: "Poppins,sans-serif", fontWeight: 600 }}>
                  Founder, Sankatharan
                </div>
                <div style={{ fontSize: 10, color: "#6b7280", marginTop: 2, fontFamily: "Poppins,sans-serif" }}>
                  Pursuing B.Tech, IIT (BHU), Varanasi
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                  {["IIT (BHU)", "Vedic Jyotish", "AI & Tech"].map(t => (
                    <span key={t} style={{ background: "rgba(127,29,29,0.08)", borderRadius: 99,
                      padding: "2px 8px", fontSize: 9, color: "#7f1d1d", fontFamily: "Poppins,sans-serif",
                      fontWeight: 600 }}>{t}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Message */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 3, borderRadius: 3, background: "linear-gradient(#7f1d1d,#ea580c)",
                flexShrink: 0, alignSelf: "stretch", minHeight: 40 }} />
              <p className="hindi-body" style={{ fontSize: 13, color: "#3b1a08", lineHeight: 1.85, fontStyle: "italic" }}>
                "Sankatharan की स्थापना एक सरल उद्देश्य के साथ की गई है — भारत की प्राचीन वैदिक ज्योतिष विद्या को समाज के हर वर्ग तक पहुँचाना। हमारा प्रयास है कि तकनीक और सनातन ज्ञान के संगम से लोगों को सही मार्गदर्शन, सकारात्मकता और समाधान प्राप्त हो।"
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 3, borderRadius: 3, background: "linear-gradient(#ea580c,#fbbf24)",
                flexShrink: 0, alignSelf: "stretch", minHeight: 40 }} />
              <p className="hindi-body" style={{ fontSize: 13, color: "#3b1a08", lineHeight: 1.85, fontStyle: "italic" }}>
                "Sankatharan केवल एक प्लेटफ़ॉर्म नहीं, बल्कि जीवन की कठिनाइयों को समझने और उनसे उबरने की दिशा में एक छोटा सा कदम है।"
              </p>
            </div>
            <div style={{ background: "#fff7ed", borderRadius: 14, padding: "12px 14px",
              border: "1px solid rgba(251,191,36,0.3)" }}>
              <div className="hindi-title" style={{ fontSize: 12, fontWeight: 800, color: "#7f1d1d", marginBottom: 8 }}>
                🎯 हमारी प्रतिज्ञा
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
                {PROMISE.map((p, i) => (
                  <div key={i} className="hindi-body" style={{ fontSize: 11, color: "#374151", lineHeight: 1.5 }}>{p}</div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Expert Team ───────────────────────────────────────────────── */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 4, height: 22, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 16, fontWeight: 800 }}>
                हमारे विशेषज्ञ ज्योतिषाचार्य
              </h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {TEAM.map((expert) => (
                <div key={expert.name} style={{ background: "#fff", borderRadius: 22, overflow: "hidden",
                  border: "1px solid rgba(185,28,28,0.08)",
                  boxShadow: "0 4px 20px rgba(127,29,29,0.09)" }}>
                  {/* Card header */}
                  <div style={{ background: expert.bg, padding: "16px 18px",
                    display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <div style={{ width: 60, height: 60, borderRadius: "50%",
                        background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)",
                        border: "2.5px solid rgba(255,255,255,0.5)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 28 }}>
                        {expert.emoji}
                      </div>
                      <div style={{ position: "absolute", bottom: -2, right: -2,
                        width: 20, height: 20, borderRadius: "50%", background: "#15803d",
                        border: "2px solid #fff", display: "flex", alignItems: "center",
                        justifyContent: "center", fontSize: 9, color: "#fff", fontWeight: 900 }}>✓</div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="hindi-title" style={{ color: "#fff", fontSize: 14, fontWeight: 900 }}>
                        {expert.name}
                      </div>
                      <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 10,
                        fontFamily: "Poppins,sans-serif", marginTop: 2 }}>
                        {expert.title}
                      </div>
                      <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                        <span style={{ background: "rgba(255,255,255,0.2)", borderRadius: 99,
                          padding: "2px 8px", fontSize: 9, color: "#fff", fontFamily: "Poppins,sans-serif" }}>
                          {expert.exp} अनुभव
                        </span>
                        <span style={{ background: "rgba(251,191,36,0.3)", borderRadius: 99,
                          padding: "2px 8px", fontSize: 9, color: "#fbbf24", fontFamily: "Poppins,sans-serif", fontWeight: 700 }}>
                          ★ {expert.rating}
                        </span>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="hindi-body" style={{ fontSize: 9, color: "rgba(255,255,255,0.6)", marginBottom: 2 }}>
                        संवाद
                      </div>
                      <div style={{ fontFamily: "Poppins,sans-serif", fontSize: 14, fontWeight: 900, color: "#fbbf24" }}>
                        {expert.consultations}
                      </div>
                    </div>
                  </div>
                  {/* Card body */}
                  <div style={{ padding: "14px 18px" }}>
                    <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280",
                      marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 14 }}>🎓</span> {expert.credential}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                      {expert.specialties.map((s) => (
                        <span key={s} className="hindi-body"
                          style={{ background: "#fff7ed", borderRadius: 99, padding: "3px 10px",
                            fontSize: 10, color: "#7f1d1d", border: "1px solid rgba(185,28,28,0.12)" }}>
                          {s}
                        </span>
                      ))}
                    </div>
                    <div style={{ background: "#fffbeb", borderRadius: 12, padding: "10px 12px",
                      border: "1px solid #fde68a", display: "flex", gap: 8 }}>
                      <span style={{ fontSize: 16, flexShrink: 0 }}>💬</span>
                      <p className="hindi-body" style={{ fontSize: 11, color: "#4b5563",
                        fontStyle: "italic", lineHeight: 1.6, margin: 0 }}>
                        "{expert.quote}"
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 10 }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%",
                        background: "#4ade80", boxShadow: "0 0 0 3px rgba(74,222,128,0.2)",
                        display: "inline-block" }} />
                      <span className="hindi-body" style={{ fontSize: 10, color: "#374151" }}>
                        {expert.location} • अभी उपलब्ध
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Company Timeline ──────────────────────────────────────────── */}
          <div style={{ background: "#fff", borderRadius: 24, padding: "18px",
            marginBottom: 16, border: "1px solid rgba(185,28,28,0.08)",
            boxShadow: "0 4px 20px rgba(127,29,29,0.07)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ width: 4, height: 22, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 800 }}>
                हमारी यात्रा
              </h2>
            </div>
            {MILESTONES.map((m, i) => (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start",
                paddingBottom: i < MILESTONES.length - 1 ? 16 : 0,
                borderBottom: i < MILESTONES.length - 1 ? "1px solid #f9fafb" : "none" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0, flexShrink: 0 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%",
                    background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16 }}>
                    {m.icon}
                  </div>
                  {i < MILESTONES.length - 1 && (
                    <div style={{ width: 2, height: 16, background: "linear-gradient(#ea580c,transparent)",
                      borderRadius: 1, marginTop: 4 }} />
                  )}
                </div>
                <div style={{ flex: 1, paddingTop: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                    <div className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#111" }}>{m.label}</div>
                    <span style={{ fontFamily: "Poppins,sans-serif", fontSize: 10, color: "#ea580c",
                      fontWeight: 700, background: "#fff7ed", borderRadius: 99, padding: "1px 8px" }}>
                      {m.year}
                    </span>
                  </div>
                  <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.5 }}>{m.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Methodology ───────────────────────────────────────────────── */}
          <div style={{ background: "#fff", borderRadius: 24, padding: "18px",
            marginBottom: 16, border: "1px solid rgba(185,28,28,0.08)",
            boxShadow: "0 4px 20px rgba(127,29,29,0.07)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 4, height: 22, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 800 }}>हमारी पद्धति</h2>
            </div>
            {[
              { n: "01", title: "वैदिक ज्योतिष", desc: "लाहिरी अयनांश, परशर होरा शास्त्र और नित्यकर्म-पूजाप्रकाश ग्रंथ पर आधारित", emoji: "📜" },
              { n: "02", title: "ग्रह गणना", desc: "ग्रहों की सटीक स्थिति — ताकि आपकी कुंडली बिल्कुल सही बने 🙏", emoji: "🌏" },
              { n: "03", title: "AI पंडित जी", desc: "हिंदी में सोचते हैं, हिंदी में समझाते हैं — करुणा और प्रेम के साथ 🙏", emoji: "🤖" },
              { n: "04", title: "विशेषज्ञ जाँच", desc: "हर उत्तर हमारे पंडित जी देखते हैं — ताकि कुछ गलत न जाए ✅", emoji: "✅" },
            ].map(({ n, title, desc, emoji }, i) => (
              <div key={n} style={{ display: "flex", gap: 14, alignItems: "flex-start",
                padding: "12px 0", borderBottom: i < 3 ? "1px solid #f9fafb" : "none" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12,
                  background: "linear-gradient(135deg,#fff7ed,#fef3c7)",
                  border: "1.5px solid rgba(185,28,28,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, flexShrink: 0 }}>
                  {emoji}
                </div>
                <div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontFamily: "Poppins,sans-serif", fontSize: 10, fontWeight: 800,
                      color: "#ea580c" }}>{n}</span>
                    <div className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#111" }}>{title}</div>
                  </div>
                  <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.6 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Why Different ─────────────────────────────────────────────── */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 4, height: 22, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 800 }}>हम क्यों अलग हैं?</h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { icon: "🤖", title: "AI पंडित जी — पहले हम", desc: "Hindi conversational AI + Jyotish", bg: "#f0fdf4", border: "#86efac", color: "#15803d" },
                { icon: "📚", title: "शास्त्रीय आधार", desc: "परशर होरा शास्त्र पर आधारित", bg: "#fff7ed", border: "rgba(185,28,28,0.12)", color: "#7f1d1d" },
                { icon: "🆓", title: "निःशुल्क पहले", desc: "पहली chat, कुंडली, राशिफल — Free", bg: "#eff6ff", border: "#93c5fd", color: "#1e40af" },
                { icon: "🛡️", title: "भय-मुक्त", desc: "डर नहीं — सकारात्मक मार्गदर्शन", bg: "#fdf4ff", border: "#d8b4fe", color: "#7e22ce" },
                { icon: "✅", title: "Fact-Checked", desc: "AI + Expert oversight हर जवाब में", bg: "#f0fdf4", border: "#86efac", color: "#15803d" },
                { icon: "🔒", title: "100% गोपनीय", desc: "आपका डेटा सुरक्षित, हमेशा", bg: "#fff7ed", border: "rgba(185,28,28,0.12)", color: "#7f1d1d" },
              ].map(({ icon, title, desc, bg, border, color }) => (
                <div key={title} style={{ background: bg, borderRadius: 16, padding: "14px 12px",
                  border: `1.5px solid ${border}`, display: "flex", flexDirection: "column", gap: 6 }}>
                  <span style={{ fontSize: 22 }}>{icon}</span>
                  <div className="hindi-title" style={{ fontSize: 12, fontWeight: 800, color, lineHeight: 1.3 }}>{title}</div>
                  <div className="hindi-body" style={{ fontSize: 10.5, color: "#6b7280", lineHeight: 1.5 }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── User testimonials ─────────────────────────────────────────── */}
          <div style={{ background: "#fff", borderRadius: 24, padding: "18px",
            marginBottom: 16, border: "1px solid rgba(185,28,28,0.08)",
            boxShadow: "0 4px 20px rgba(127,29,29,0.07)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 4, height: 22, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 800 }}>असली अनुभव</h2>
              <span style={{ marginLeft: "auto", background: "#f0fdf4", border: "1px solid #86efac",
                borderRadius: 99, padding: "3px 10px", fontSize: 10, color: "#15803d", fontWeight: 700 }}>
                4.9 ★ • 50K+ reviews
              </span>
            </div>
            {[
              { emoji: "👩", name: "प्रिया वर्मा", city: "लखनऊ", bg: "linear-gradient(135deg,#fce7f3,#fbcfe8)",
                text: "\"AI पंडित जी ने मेरी पूरी कुंडली समझाई। शनि दोष का उपाय बताया जो बिल्कुल सटीक निकला। अब जीवन में शांति है।\"" },
              { emoji: "👨", name: "अमित सिंह", city: "वाराणसी", bg: "linear-gradient(135deg,#dcfce7,#bbf7d0)",
                text: "\"नौकरी में बाधा आ रही थी। मंगल दोष उपाय बताया। 15 दिन में प्रमोशन मिल गया! सच में चमत्कार।\"" },
              { emoji: "👩‍🦱", name: "सुनीता देवी", city: "पटना", bg: "linear-gradient(135deg,#fef3c7,#fde68a)",
                text: "\"रोज़ सुबह राशिफल पढ़ती हूँ। बिल्कुल सच होता है। बेटे की शादी के मुहूर्त के लिए भी यहीं से सलाह ली।\"" },
            ].map(({ emoji, name, city, bg, text }) => (
              <div key={name} style={{ background: "#fafafa", borderRadius: 16, padding: "12px 14px",
                border: "1px solid rgba(185,28,28,0.06)", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: bg,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 20, border: "2px solid rgba(255,255,255,0.8)" }}>
                    {emoji}
                  </div>
                  <div>
                    <div className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#3b1a08" }}>{name}</div>
                    <div style={{ fontSize: 10, color: "#9ca3af" }}>{city} • ★★★★★</div>
                  </div>
                </div>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.7, margin: 0 }}>{text}</p>
              </div>
            ))}
          </div>

          {/* ── FAQ ───────────────────────────────────────────────────────── */}
          <div style={{ background: "#fff", borderRadius: 24, padding: "18px",
            marginBottom: 16, border: "1px solid rgba(185,28,28,0.08)",
            boxShadow: "0 4px 20px rgba(127,29,29,0.07)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 4, height: 22, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 800 }}>अक्सर पूछे जाने वाले सवाल</h2>
            </div>
            {[
              { q: "AI पंडित जी कितना सटीक बताते हैं?", a: "10,000+ परिवारों ने 4.9/5 रेटिंग दी है। वैदिक ज्योतिष के प्राचीन ज्ञान पर आधारित — हमारे पंडित जी हर उत्तर जाँचते हैं। मार्गदर्शन के लिए उत्तम, अंतिम निर्णय सदा आपका। 🙏" },
              { q: "क्या मेरा डेटा सुरक्षित है?", a: "हाँ! आपकी जन्म जानकारी और चैट AES-256 एन्क्रिप्शन से सुरक्षित है। हम कभी भी आपका डेटा किसी तीसरे पक्ष को नहीं देते।" },
              { q: "Refund Policy क्या है?", a: "अगर सेवा से संतुष्ट नहीं हैं तो 3 दिन के अंदर WhatsApp करें — 100% refund, कोई सवाल नहीं।" },
            ].map((faq, i) => (
              <div key={i} style={{ borderBottom: i < 2 ? "1px solid #f9fafb" : "none", paddingBottom: 12, marginBottom: 12 }}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                    background: "none", border: "none", cursor: "pointer", padding: 0, textAlign: "left" }}>
                  <span className="hindi-body" style={{ fontSize: 13, fontWeight: 700, color: "#3b1a08", flex: 1, paddingRight: 12 }}>{faq.q}</span>
                  <span style={{ color: "#b91c1c", fontSize: 20, flexShrink: 0,
                    transform: openFaq === i ? "rotate(45deg)" : "none", transition: "transform 0.2s" }}>+</span>
                </button>
                {openFaq === i && (
                  <p className="hindi-body" style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7, margin: "10px 0 0" }}>{faq.a}</p>
                )}
              </div>
            ))}
          </div>

          {/* ── Contact ───────────────────────────────────────────────────── */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c)", borderRadius: 24,
            padding: "20px", marginBottom: 16, textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>📞</div>
            <h3 className="hindi-title" style={{ color: "#fff", fontSize: 15, fontWeight: 800, marginBottom: 6 }}>संपर्क करें</h3>
            <p className="hindi-body" style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", marginBottom: 16 }}>
              सोमवार–रविवार, सुबह 6 बजे से रात 11 बजे
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <a href="https://wa.me/919129224225"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  background: "#25d366", borderRadius: 14, padding: 13,
                  color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 14 }}
                className="hindi-body">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="white">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp पर बात करें
              </a>
              <a href="mailto:help@sankatharan.in"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  background: "rgba(255,255,255,0.12)", backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255,255,255,0.25)", borderRadius: 14, padding: 13,
                  color: "#fff", textDecoration: "none", fontWeight: 600, fontSize: 13 }}>
                ✉️ help@sankatharan.in
              </a>
            </div>
          </div>

          {/* Legal */}
          <div style={{ display: "flex", gap: 16, justifyContent: "center", padding: "4px 0", flexWrap: "wrap" }}>
            {[["Privacy Policy","/privacy"],["Terms of Use","/terms"]].map(([l,p]) => (
              <button key={l} onClick={() => navigate(p)}
                style={{ background: "none", border: "none", cursor: "pointer",
                  fontSize: 11, color: "#9ca3af" }}>{l}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
