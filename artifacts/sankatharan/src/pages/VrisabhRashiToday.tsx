import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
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

const SECTIONS = [
  { icon: "💼", label: "करियर",   text: "आज व्यापार और नौकरी में स्थिरता है। पुराने प्रोजेक्ट में प्रगति संभव। नए काम की शुरुआत के लिए अच्छा दिन। किसी महत्वपूर्ण बैठक में अपनी बात सोच-समझकर रखें।", color: "#3b82f6" },
  { icon: "❤️", label: "प्रेम",    text: "वृषभ राशि के जातकों के लिए आज प्रेम संबंधों में मधुरता है। साथी के साथ कोई विशेष योजना बनाएं। विवाह के इच्छुक जातकों के लिए परिवार से सकारात्मक संकेत।",      color: "#ec4899" },
  { icon: "💰", label: "धन",       text: "शुक्र स्वामी होने से वृषभ राशि में आज धन आगमन के योग हैं। निवेश के लिए सोच-समझकर निर्णय लें। किसी से लेन-देन में सतर्क रहें। बचत पर ध्यान दें।",         color: "#22c55e" },
  { icon: "💚", label: "स्वास्थ्य", text: "गला और कंधों पर विशेष ध्यान दें — ये वृषभ राशि के संवेदनशील अंग हैं। आज ठंडी चीजें कम लें। योग और प्राणायाम से ऊर्जा बढ़ेगी।",                             color: "#10b981" },
  { icon: "🎓", label: "शिक्षा",   text: "छात्रों के लिए आज पढ़ाई में एकाग्रता अच्छी रहेगी। कला, संगीत और रचनात्मक विषयों में विशेष सफलता। गुरु से मार्गदर्शन लेने का अच्छा समय।",               color: "#8b5cf6" },
  { icon: "🌐", label: "यात्रा",   text: "आज की यात्रा सफल रहेगी। व्यापारिक यात्रा में लाभ के योग। उत्तर दिशा की यात्रा विशेष शुभ। घर से निकलने से पहले देवी लक्ष्मी का स्मरण करें।",               color: "#f59e0b" },
];

export default function VrisabhRashiToday() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const today = new Date();
  const dateStr = today.toLocaleDateString("hi-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  useMeta(
    "Vrishabh Rashi Today — आज का वृषभ राशिफल | Sankatharan",
    "Vrishabh Rashi today का राशिफल — आज वृषभ राशि (Taurus) के लिए करियर, प्रेम, स्वास्थ्य और धन का पूर्ण विश्लेषण। Daily horoscope in Hindi।",
    "/vrishabh-rashi-today"
  );

  useSchema({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": "https://www.sankatharan.in/vrishabh-rashi-today",
    "name": "Vrishabh Rashi Today — आज का वृषभ राशिफल",
    "description": "Vrishabh Rashi (Taurus) today's horoscope in Hindi — career, love, health, money।",
    "inLanguage": "hi"
  });

  return (
    <div style={{ background: "#f0fdf4", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(22,163,74,0.1)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#15803d", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#15803d", margin: 0, lineHeight: 1.2 }}>{tx("आज का वृषभ राशिफल", "Taurus Today")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>VRISHABH RASHI TODAY • TAURUS</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20, overflow: "hidden",
          background: "linear-gradient(135deg,#15803d 0%,#14532d 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>♉</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 6px" }}>TAURUS • TODAY'S HOROSCOPE</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900, lineHeight: 1.25, margin: "0 0 6px" }}>
            Vrishabh Rashi Today<br />आज का वृषभ राशिफल
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, margin: "0 0 12px" }}>{dateStr}</p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.9)", fontSize: 13, lineHeight: 1.6, margin: "0 0 14px" }}>
            वृषभ राशि (20 अप्रैल – 20 मई) — स्वामी ग्रह: शुक्र।
            आज का दिन <strong>स्थिरता और धन-लाभ</strong> के लिए उत्तम है।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["राशि", "वृषभ ♉"], ["स्वामी", "शुक्र 💎"], ["भाग्यांक", "6"], ["शुभ रंग", "हरा, सफेद"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 10, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(22,163,74,0.12)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#15803d", margin: "0 0 10px" }}>🌟 आज का सारांश</h2>
          <p className="hindi-body" style={{ fontSize: 13, color: "#374151", lineHeight: 1.7, margin: "0 0 12px" }}>
            शुक्र और चंद्र की अनुकूल स्थिति आज वृषभ राशि के जातकों के लिए शुभ संकेत देती है।
            कला, संगीत, व्यापार और प्रेम — सभी क्षेत्रों में प्रगति के संकेत हैं।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["करियर", "⭐⭐⭐⭐"], ["प्रेम", "⭐⭐⭐⭐⭐"], ["धन", "⭐⭐⭐⭐"], ["स्वास्थ्य", "⭐⭐⭐"]].map(([k, v]) => (
              <div key={k} style={{ flex: 1, background: "#f0fdf4", borderRadius: 10, padding: "8px", textAlign: "center",
                border: "1px solid rgba(22,163,74,0.12)" }}>
                <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: "0 0 3px" }}>{k}</p>
                <p style={{ fontSize: 11, margin: 0 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ margin: "12px 16px 0", display: "flex", flexDirection: "column", gap: 10 }}>
          {SECTIONS.map(s => (
            <div key={s.label} style={{ background: "#fff", borderRadius: 14, padding: "14px",
              border: "1px solid rgba(22,163,74,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: `${s.color}18`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{s.icon}</div>
                <p className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#1f2937", margin: 0 }}>{s.label}</p>
              </div>
              <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.65 }}>{s.text}</p>
            </div>
          ))}
        </div>

        <div style={{ margin: "12px 16px 0", background: "#fff", borderRadius: 16, padding: "14px",
          border: "1px solid rgba(22,163,74,0.12)" }}>
          <h2 className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#15803d", margin: "0 0 10px" }}>🍀 आज के शुभ संकेत</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[["शुभ अंक", "6, 2"], ["शुभ रंग", "हरा, सफेद"], ["शुभ दिशा", "उत्तर"], ["शुभ समय", "सुबह 7-9 बजे"],
              ["शुभ मंत्र", "ॐ श्रीं महालक्ष्म्यै नमः"], ["उपाय", "शुक्रवार देवी पूजा"]].map(([k, v]) => (
              <div key={k} style={{ background: "#f0fdf4", borderRadius: 10, padding: "8px 10px" }}>
                <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: "0 0 2px", fontWeight: 600 }}>{k}</p>
                <p className="hindi-title" style={{ fontSize: 12, color: "#15803d", margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ margin: "12px 16px 0", background: "linear-gradient(135deg,#15803d,#14532d)",
          borderRadius: 16, padding: "16px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 15, fontWeight: 900, margin: "0 0 6px" }}>
            🤖 व्यक्तिगत वृषभ राशिफल चाहिए?
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, margin: "0 0 12px" }}>
            AI आचार्य से अपनी जन्म कुंडली के आधार पर आज का विस्तृत राशिफल जानें।
          </p>
          <button onClick={() => navigate("/" as never)}
            style={{ background: "#fbbf24", color: "#14532d", border: "none", borderRadius: 20,
              padding: "10px 22px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🤖 AI आचार्य से पूछें — Free
          </button>
        </div>

        <RelatedLinks exclude={["/vrishabh-rashi-today"]} limit={6} />

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(22,163,74,0.1)", zIndex: 100, maxWidth: 500, margin: "0 auto",
          boxShadow: "0 -4px 20px rgba(22,163,74,0.1)" }}>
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
