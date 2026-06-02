import { useLocation } from "wouter";
import { useMeta } from "@/hooks/useMeta";
import { ArrowLeft, Star, MessageCircle, Phone } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const WA = "919129224225";

const EXPERTS = [
  {
    emoji: "🧙",
    name: "आचार्य राजेश शर्मा",
    city: "वाराणसी",
    exp: "22 वर्ष",
    rating: 4.9,
    reviews: 3840,
    consultations: "12,400+",
    specialties: ["कुंडली विश्लेषण", "विवाह मिलान", "व्यापार ज्योतिष"],
    languages: "हिंदी, संस्कृत",
    badge: "⭐ टॉप रेटेड",
    badgeBg: "#fbbf24",
    badgeColor: "#78350f",
    bio: "काशी हिंदू विश्वविद्यालय से ज्योतिष में आचार्य। 22 वर्षों में 12,000 से अधिक कुंडली विश्लेषण। विवाह मिलान और करियर मार्गदर्शन के विशेषज्ञ।",
    fee: "₹15/मिनट",
    online: true,
  },
  {
    emoji: "🌺",
    name: "पंडित सुरेश मिश्र",
    city: "प्रयागराज",
    exp: "18 वर्ष",
    rating: 4.8,
    reviews: 2610,
    consultations: "9,200+",
    specialties: ["नवग्रह पूजा", "वास्तु", "शनि दोष"],
    languages: "हिंदी, भोजपुरी",
    badge: "🔥 सर्वाधिक माँगे",
    badgeBg: "#fee2e2",
    badgeColor: "#b91c1c",
    bio: "प्रयागराज के वैदिक पंडित। नवग्रह शांति, वास्तु दोष निवारण और पितृ दोष उपाय के विशेषज्ञ। ऑनलाइन पूजा में 18 वर्षों का अनुभव।",
    fee: "₹12/मिनट",
    online: true,
  },
  {
    emoji: "🔮",
    name: "डॉ. प्रिया वर्मा",
    city: "दिल्ली",
    exp: "14 वर्ष",
    rating: 4.9,
    reviews: 1980,
    consultations: "7,600+",
    specialties: ["प्रेम विवाह", "करियर", "अंकशास्त्र"],
    languages: "हिंदी, English",
    badge: "💎 प्रीमियम",
    badgeBg: "#ede9fe",
    badgeColor: "#6d28d9",
    bio: "दिल्ली विश्वविद्यालय से ज्योतिष में PhD। प्रेम विवाह, करियर परामर्श और अंकशास्त्र (Numerology) की विशेषज्ञ। महिलाओं के लिए विशेष परामर्श।",
    fee: "₹18/मिनट",
    online: false,
  },
  {
    emoji: "🌙",
    name: "आचार्य विनोद तिवारी",
    city: "उज्जैन",
    exp: "27 वर्ष",
    rating: 4.8,
    reviews: 5120,
    consultations: "18,000+",
    specialties: ["कुंडली", "मांगलिक दोष", "काल सर्प दोष"],
    languages: "हिंदी, मराठी",
    badge: "👑 वरिष्ठ",
    badgeBg: "#fff7ed",
    badgeColor: "#ea580c",
    bio: "उज्जैन महाकाल मंदिर से जुड़े वरिष्ठ ज्योतिषाचार्य। 27 वर्षों में 18,000 से अधिक परामर्श। मांगलिक दोष और काल सर्प दोष निवारण में महारत।",
    fee: "₹20/मिनट",
    online: true,
  },
  {
    emoji: "🪷",
    name: "पंडित रामकृष्ण दास",
    city: "मथुरा",
    exp: "16 वर्ष",
    rating: 4.7,
    reviews: 2240,
    consultations: "8,100+",
    specialties: ["भक्ति ज्योतिष", "पूजा विधि", "संतान सुख"],
    languages: "हिंदी, ब्रज भाषा",
    badge: "🙏 भक्ति विशेषज्ञ",
    badgeBg: "#f0fdf4",
    badgeColor: "#15803d",
    bio: "मथुरा-वृंदावन के वैष्णव पंडित। भक्ति ज्योतिष, संतान सुख, और धार्मिक अनुष्ठानों के विशेषज्ञ। सरल और सस्ते उपायों के लिए प्रसिद्ध।",
    fee: "₹10/मिनट",
    online: true,
  },
  {
    emoji: "⚡",
    name: "आचार्य अजय कुमार",
    city: "जयपुर",
    exp: "12 वर्ष",
    rating: 4.6,
    reviews: 1450,
    consultations: "5,300+",
    specialties: ["लाल किताब", "हस्तरेखा", "टैरो"],
    languages: "हिंदी, Rajasthani",
    badge: "🌟 नए विशेषज्ञ",
    badgeBg: "#eff6ff",
    badgeColor: "#1e40af",
    bio: "लाल किताब और हस्तरेखा विज्ञान के विशेषज्ञ। टैरो रीडिंग में 12 वर्षों का अनुभव। सटीक और व्यावहारिक उपायों के लिए जाने जाते हैं।",
    fee: "₹8/मिनट",
    online: true,
  },
];

function StarRow({ rating }: { rating: number }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1,2,3,4,5].map(i => (
        <Star key={i} className="w-3 h-3"
          style={{ fill: i <= Math.round(rating) ? "#f59e0b" : "none",
            stroke: i <= Math.round(rating) ? "#f59e0b" : "#d1d5db" }} />
      ))}
    </div>
  );
}

export default function Experts() {
  useMeta(
    "ज्योतिष विशेषज्ञ | Expert Astrologers — संकटहरण",
    "भारत के अनुभवी ज्योतिषाचार्यों से परामर्श — कुंडली, विवाह, करियर, वास्तु, उपाय — संकटहरण पर सभी प्रमाणित पंडित।"
  );
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const NAV = [
    { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
    { id: "chat",     label: "AI",        icon: "🤖", action: () => navigate("/?chat=1") },
    { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => navigate("/horoscope") },
    { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
    { id: "upay",     label: "उपाय",     icon: "🌿", action: () => navigate("/upay") },
    { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
  ];

  function consultWA(name: string) {
    const text = `नमस्ते! मैं ${name} जी से ज्योतिष परामर्श लेना चाहता/चाहती हूँ। क्या आप उपलब्ध हैं?`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, "_blank");
  }

  return (
    <div className="min-h-screen" style={{ background: "#fff7ed", paddingBottom: 90 }}>
      <div className="w-full max-w-lg mx-auto">

        {/* Header */}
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
                हमारे विशेषज्ञ
              </div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", fontWeight: 600 }}>
                Verified Astrologers
              </div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Trust strip */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
            borderRadius: 16, padding: "12px 16px", marginBottom: 16,
            display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 32 }}>🛡️</div>
            <div>
              <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
                100% सत्यापित पंडित एवं ज्योतिषाचार्य
              </div>
              <div className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 11 }}>
                सभी विशेषज्ञ 5+ वर्षों के अनुभव के साथ हमारे द्वारा जाँचे-परखे हैं
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {[
              { num: "50+", label: "विशेषज्ञ" },
              { num: "4.8★", label: "औसत रेटिंग" },
              { num: "1L+", label: "परामर्श" },
            ].map(s => (
              <div key={s.label} style={{ flex: 1, background: "#fff", borderRadius: 12, padding: "10px 8px",
                textAlign: "center", border: "1px solid rgba(185,28,28,0.1)",
                boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
                <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 16, fontWeight: 700 }}>{s.num}</div>
                <div className="hindi-body" style={{ color: "#6b7280", fontSize: 10 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Expert cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {EXPERTS.map((e, i) => (
              <div key={i} style={{ background: "#fff", borderRadius: 20,
                border: "1px solid rgba(185,28,28,0.08)",
                boxShadow: "0 2px 16px rgba(180,60,0,0.08)", overflow: "hidden" }}>

                {/* Card top */}
                <div style={{ padding: "14px 14px 0" }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>

                    {/* Avatar */}
                    <div style={{ width: 64, height: 64, borderRadius: 16, flexShrink: 0,
                      background: "linear-gradient(135deg,#fff7ed,#fde68a)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 30, border: "2px solid rgba(185,28,28,0.12)", position: "relative" }}>
                      {e.emoji}
                      {e.online && (
                        <div style={{ position: "absolute", bottom: 2, right: 2,
                          width: 10, height: 10, borderRadius: "50%",
                          background: "#22c55e", border: "2px solid #fff" }} />
                      )}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                        <span className="hindi-title" style={{ color: "#1f2937", fontSize: 14, fontWeight: 700 }}>
                          {e.name}
                        </span>
                        <span style={{ background: e.badgeBg, color: e.badgeColor,
                          fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 99 }}>
                          {e.badge}
                        </span>
                      </div>
                      <div className="hindi-body" style={{ color: "#6b7280", fontSize: 11, marginBottom: 4 }}>
                        📍 {e.city} · {e.exp} अनुभव · {e.consultations} परामर्श
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <StarRow rating={e.rating} />
                        <span className="hindi-body" style={{ fontSize: 11, color: "#f59e0b", fontWeight: 700 }}>{e.rating}</span>
                        <span className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>({e.reviews.toLocaleString()} समीक्षाएं)</span>
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="hindi-body" style={{ fontSize: 11, color: "#4b5563", lineHeight: 1.6,
                    margin: "10px 0 10px", padding: "10px 0",
                    borderTop: "1px solid rgba(185,28,28,0.06)" }}>
                    {e.bio}
                  </p>

                  {/* Specialties */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                    {e.specialties.map(s => (
                      <span key={s} className="hindi-body" style={{ fontSize: 10, fontWeight: 600,
                        padding: "4px 10px", borderRadius: 99,
                        background: "rgba(127,29,29,0.07)", color: "#7f1d1d" }}>
                        {s}
                      </span>
                    ))}
                  </div>

                  {/* Languages */}
                  <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 12 }}>
                    🗣️ भाषाएँ: {e.languages}
                  </div>
                </div>

                {/* Card footer */}
                <div style={{ background: "rgba(127,29,29,0.03)",
                  borderTop: "1px solid rgba(185,28,28,0.08)",
                  padding: "10px 14px",
                  display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>शुल्क</div>
                    <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 700 }}>{e.fee}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => consultWA(e.name)}
                      style={{ display: "flex", alignItems: "center", gap: 5,
                        padding: "8px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                        background: "#25d366", color: "#fff", fontSize: 12, fontWeight: 700 }}
                      className="hindi-body">
                      <MessageCircle className="w-4 h-4" /> चैट
                    </button>
                    <button onClick={() => consultWA(e.name)}
                      style={{ display: "flex", alignItems: "center", gap: 5,
                        padding: "8px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                        background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff",
                        fontSize: 12, fontWeight: 700 }}
                      className="hindi-body">
                      <Phone className="w-4 h-4" /> कॉल
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div style={{ marginTop: 16, background: "linear-gradient(135deg,#fff7ed,#fef3c7)",
            borderRadius: 16, padding: 16, border: "1px solid rgba(185,28,28,0.12)",
            textAlign: "center" }}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              🤖 या AI आचार्य से तुरंत बात करें — मुफ्त!
            </div>
            <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 12 }}>
              24/7 उपलब्ध · हिंदी में · बिल्कुल मुफ्त
            </div>
            <button onClick={() => navigate("/?chat=1")}
              style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff",
                border: "none", cursor: "pointer", borderRadius: 10,
                padding: "12px 24px", fontSize: 13, fontWeight: 700, width: "100%" }}
              className="hindi-title">
              🤖 AI आचार्य से अभी पूछें →
            </button>
          </div>
        </div>

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => (
              <button key={id} onClick={action}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                  padding: "6px 10px", borderRadius: 12, border: "none", cursor: "pointer",
                  background: "transparent" }}>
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
