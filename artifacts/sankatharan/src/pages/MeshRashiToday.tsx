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
  { icon: "💼", label: "करियर",   text: "कार्यस्थल पर आज आपकी मेहनत को सराहा जाएगा। नई जिम्मेदारी मिल सकती है। किसी वरिष्ठ से सकारात्मक बातचीत संभव। अपनी बात स्पष्टता से रखें।",          color: "#3b82f6" },
  { icon: "❤️", label: "प्रेम",    text: "प्रेम संबंधों में आज मधुरता रहेगी। साथी के साथ कुछ विशेष समय बिताएं। विवाहितों के लिए गृहस्थ जीवन सुखद। अविवाहितों को नई मुलाकात के योग।", color: "#ec4899" },
  { icon: "💰", label: "धन",       text: "आर्थिक स्थिति सामान्य से बेहतर। आज की खरीदारी में सोच-समझकर व्यय करें। किसी पुराने लेन-देन का निपटान हो सकता है। शाम को लाभ के संकेत हैं।",     color: "#22c55e" },
  { icon: "💚", label: "स्वास्थ्य", text: "ऊर्जा स्तर अच्छा है। आज व्यायाम करें। अधिक परिश्रम से थकान हो सकती है — विश्राम लें। पेट की समस्या से बचाव के लिए सात्विक भोजन करें।",        color: "#10b981" },
  { icon: "🎓", label: "शिक्षा",   text: "छात्रों के लिए आज एकाग्रता अच्छी रहेगी। किसी कठिन विषय को आज समझने का प्रयास करें। प्रतियोगी परीक्षा की तैयारी करने वालों के लिए शुभ दिन।",    color: "#8b5cf6" },
  { icon: "🌐", label: "यात्रा",   text: "आज की यात्रा शुभ रहेगी। दक्षिण दिशा की यात्रा से बचें। व्यापार यात्रा में सफलता मिलेगी। दोपहर बाद यात्रा करना विशेष शुभ है।",                  color: "#f59e0b" },
];

export default function MeshRashiToday() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const today = new Date();
  const dateStr = today.toLocaleDateString("hi-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  useMeta(
    "Mesh Rashi Today — आज का मेष राशिफल | Sankatharan",
    "Mesh Rashi today का राशिफल — आज मेष राशि (Aries) के लिए करियर, प्रेम, स्वास्थ्य और धन का पूर्ण विश्लेषण। Daily horoscope in Hindi।",
    "/mesh-rashi-today"
  );

  useSchema({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": "https://www.sankatharan.in/mesh-rashi-today",
    "name": "Mesh Rashi Today — आज का मेष राशिफल",
    "description": "Mesh Rashi (Aries) today's horoscope in Hindi — career, love, health, money।",
    "inLanguage": "hi"
  });

  return (
    <div style={{ background: "#fff8f0", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.08)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#7f1d1d", margin: 0, lineHeight: 1.2 }}>{tx("आज का मेष राशिफल", "Aries Today")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>MESH RASHI TODAY • ARIES</p>
          </div>
        </div>

        {/* Hero */}
        <div style={{ margin: "16px 16px 0", borderRadius: 20, overflow: "hidden",
          background: "linear-gradient(135deg,#dc2626 0%,#7f1d1d 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>♈</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 6px" }}>ARIES • TODAY'S HOROSCOPE</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900, lineHeight: 1.25, margin: "0 0 6px" }}>
            Mesh Rashi Today<br />आज का मेष राशिफल
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, margin: "0 0 12px" }}>{dateStr}</p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.9)", fontSize: 13, lineHeight: 1.6, margin: "0 0 14px" }}>
            मेष राशि (21 मार्च – 19 अप्रैल) — स्वामी ग्रह: मंगल।
            आज का दिन <strong>उत्साह और नई शुरुआत</strong> के लिए उपयुक्त है।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["राशि", "मेष ♈"], ["स्वामी", "मंगल 🔴"], ["भाग्यांक", "9"], ["शुभ रंग", "लाल"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 10, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Today's overview */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(185,28,28,0.1)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 10px" }}>
            🌟 आज का सारांश
          </h2>
          <p className="hindi-body" style={{ fontSize: 13, color: "#374151", lineHeight: 1.7, margin: "0 0 12px" }}>
            आज मंगल की स्थिति अनुकूल है। कार्यस्थल पर सफलता और प्रेम जीवन में मधुरता के योग हैं।
            धन के मामले में सावधानी से निर्णय लें। शाम का समय विशेष शुभ है।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["करियर", "⭐⭐⭐⭐"], ["प्रेम", "⭐⭐⭐⭐"], ["धन", "⭐⭐⭐"], ["स्वास्थ्य", "⭐⭐⭐⭐"]].map(([k, v]) => (
              <div key={k} style={{ flex: 1, background: "#fef2f2", borderRadius: 10, padding: "8px", textAlign: "center",
                border: "1px solid rgba(185,28,28,0.1)" }}>
                <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: "0 0 3px" }}>{k}</p>
                <p style={{ fontSize: 11, margin: 0 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section cards */}
        <div style={{ margin: "12px 16px 0", display: "flex", flexDirection: "column", gap: 10 }}>
          {SECTIONS.map(s => (
            <div key={s.label} style={{ background: "#fff", borderRadius: 14, padding: "14px",
              border: "1px solid rgba(185,28,28,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: `${s.color}18`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{s.icon}</div>
                <p className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#1f2937", margin: 0 }}>{s.label}</p>
              </div>
              <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.65 }}>{s.text}</p>
            </div>
          ))}
        </div>

        {/* Lucky today */}
        <div style={{ margin: "12px 16px 0", background: "#fff", borderRadius: 16, padding: "14px",
          border: "1px solid rgba(185,28,28,0.1)" }}>
          <h2 className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#7f1d1d", margin: "0 0 10px" }}>🍀 आज के शुभ संकेत</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[["शुभ अंक", "9, 1"], ["शुभ रंग", "लाल, सुनहरा"], ["शुभ दिशा", "पूर्व"], ["शुभ समय", "शाम 5-7 बजे"],
              ["शुभ मंत्र", "ॐ नमः शिवाय"], ["उपाय", "मंगलवार हनुमान पूजा"]].map(([k, v]) => (
              <div key={k} style={{ background: "#fef2f2", borderRadius: 10, padding: "8px 10px" }}>
                <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: "0 0 2px", fontWeight: 600 }}>{k}</p>
                <p className="hindi-title" style={{ fontSize: 12, color: "#7f1d1d", margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Links */}
        <div style={{ margin: "12px 16px 0", background: "#fff", borderRadius: 14, padding: "12px 14px",
          border: "1px solid rgba(185,28,28,0.08)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#7f1d1d", margin: "0 0 2px" }}>मेष राशि 2026 — वार्षिक भविष्यवाणी</p>
            <p className="hindi-body" style={{ fontSize: 11, color: "#9ca3af", margin: 0 }}>पूरे साल का विस्तृत विश्लेषण →</p>
          </div>
          <button onClick={() => navigate("/mesh-rashi-2026" as never)}
            style={{ background: "#dc2626", color: "#fff", border: "none", borderRadius: 10,
              padding: "8px 14px", fontFamily: "inherit", fontWeight: 700, fontSize: 11, cursor: "pointer" }}>
            देखें →
          </button>
        </div>

        <div style={{ margin: "12px 16px 0", background: "linear-gradient(135deg,#7f1d1d,#991b1b)",
          borderRadius: 16, padding: "16px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 15, fontWeight: 900, margin: "0 0 6px" }}>
            🤖 व्यक्तिगत मेष राशिफल चाहिए?
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, margin: "0 0 12px" }}>
            AI आचार्य से अपनी जन्म कुंडली के आधार पर आज का विस्तृत राशिफल जानें।
          </p>
          <button onClick={() => navigate("/" as never)}
            style={{ background: "#fbbf24", color: "#7f1d1d", border: "none", borderRadius: 20,
              padding: "10px 22px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🤖 AI आचार्य से पूछें — Free
          </button>
        </div>

        <RelatedLinks exclude={["/mesh-rashi-today"]} limit={6} />

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100, maxWidth: 500, margin: "0 auto",
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)" }}>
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
