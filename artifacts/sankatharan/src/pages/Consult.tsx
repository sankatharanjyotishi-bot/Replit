import { useLocation } from "wouter";
import { useMeta } from "@/hooks/useMeta";

const CONCERNS = [
  { id: "jyotish",  emoji: "🔮", label: "ज्योतिष / ग्रह-दोष",  desc: "राशि, कुंडली, ग्रह की चाल" },
  { id: "vivah",    emoji: "💍", label: "विवाह / रिश्ते",        desc: "सगाई, कुंडली मिलान, मनमुटाव" },
  { id: "career",   emoji: "💼", label: "करियर / व्यापार",       desc: "नौकरी, तरक्की, व्यापार योग" },
  { id: "prem",     emoji: "❤️", label: "प्रेम / सम्बन्ध",       desc: "प्रेम-विवाह, सम्बन्ध सुधार" },
  { id: "health",   emoji: "🏥", label: "स्वास्थ्य / रोग",       desc: "ग्रह से रोग, उपाय, रक्षा" },
  { id: "other",    emoji: "🙏", label: "अन्य / सामान्य",        desc: "जीवन के किसी भी प्रश्न का उत्तर" },
];

export default function Consult() {
  useMeta(
    "Free Astrology Consultation — मुफ्त ज्योतिष परामर्श | Sankatharan",
    "Free astrology consultation — AI आचार्य से ज्योतिष, कुंडली, विवाह, करियर और स्वास्थ्य पर मुफ्त परामर्श। 24/7 हिंदी में।"
  );
  const [, navigate] = useLocation();

  const handleSelect = (id: string, label: string) => {
    try {
      localStorage.setItem("sk_consult_concern", JSON.stringify({ id, label }));
    } catch { /* ignore */ }
    navigate("/?chat=1");
  };

  return (
    <div style={{
      minHeight: "100dvh",
      background: "linear-gradient(160deg,#7f1d1d 0%,#b91c1c 35%,#ea580c 75%,#fbbf24 100%)",
      display: "flex",
      flexDirection: "column",
      maxWidth: 480,
      margin: "0 auto",
    }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "20px 20px 0" }}>
        <button
          onClick={() => navigate("/")}
          style={{ background: "rgba(255,255,255,0.18)", border: "none", borderRadius: 10,
            padding: "8px 12px", cursor: "pointer", color: "#fff", fontSize: 16, flexShrink: 0 }}
          aria-label="वापस जाएं"
        >
          ←
        </button>
        <div>
          <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 11,
            fontFamily: "'Poppins',sans-serif", margin: 0 }}>AI आचार्य</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900,
            lineHeight: 1.2, margin: 0 }}>अपनी समस्या बताएं</h1>
        </div>
      </div>

      {/* Subtext */}
      <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 13,
        padding: "12px 20px 4px", lineHeight: 1.7, margin: 0 }}>
        AI आचार्य आपकी समस्या के अनुसार व्यक्तिगत मार्गदर्शन देंगे —{" "}
        <span style={{ fontWeight: 700, color: "#fbbf24" }}>3 प्रश्न मुफ्त</span>
      </p>

      {/* Concern grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 12,
        padding: "16px 16px 0",
        flex: 1,
      }}>
        {CONCERNS.map(c => (
          <button
            key={c.id}
            onClick={() => handleSelect(c.id, c.label)}
            style={{
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              border: "1.5px solid rgba(255,255,255,0.22)",
              borderRadius: 18,
              padding: "18px 14px",
              cursor: "pointer",
              textAlign: "left",
              display: "flex",
              flexDirection: "column",
              gap: 7,
              transition: "transform 0.15s, background 0.15s",
            }}
            onMouseDown={e => (e.currentTarget.style.transform = "scale(0.97)")}
            onMouseUp={e => (e.currentTarget.style.transform = "scale(1)")}
            onTouchStart={e => (e.currentTarget.style.transform = "scale(0.97)")}
            onTouchEnd={e => (e.currentTarget.style.transform = "scale(1)")}
          >
            <span style={{ fontSize: 26, lineHeight: 1 }}>{c.emoji}</span>
            <span className="hindi-title" style={{ color: "#fff", fontSize: 13,
              fontWeight: 700, lineHeight: 1.3 }}>{c.label}</span>
            <span className="hindi-body" style={{ color: "rgba(255,255,255,0.68)",
              fontSize: 11, lineHeight: 1.5 }}>{c.desc}</span>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: "16px 20px 36px", textAlign: "center" }}>
        <p className="hindi-body" style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, margin: 0 }}>
          🔒 आपकी जानकारी सुरक्षित है · 24/7 उपलब्ध
        </p>
      </div>
    </div>
  );
}
