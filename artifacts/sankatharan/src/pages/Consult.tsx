import { useLang } from "@/hooks/useLang";
import { useState } from "react";
import { useLocation } from "wouter";
import { useMeta } from "@/hooks/useMeta";
import { ArrowLeft } from "lucide-react";

const WA = "919129224225";

const CONCERNS = [
  { id: "jyotish",  emoji: "🔮", label: "ज्योतिष / ग्रह-दोष",  desc: "राशि, कुंडली, ग्रह की चाल" },
  { id: "vivah",    emoji: "💍", label: "विवाह / रिश्ते",        desc: "सगाई, कुंडली मिलान, मनमुटाव" },
  { id: "career",   emoji: "💼", label: "करियर / व्यापार",       desc: "नौकरी, तरक्की, व्यापार योग" },
  { id: "prem",     emoji: "❤️", label: "प्रेम / सम्बन्ध",       desc: "प्रेम-विवाह, सम्बन्ध सुधार" },
  { id: "health",   emoji: "🏥", label: "स्वास्थ्य / रोग",       desc: "ग्रह से रोग, उपाय, रक्षा" },
  { id: "other",    emoji: "🙏", label: "अन्य / सामान्य",        desc: "जीवन के किसी भी प्रश्न का उत्तर" },
];

const PACKAGES = [
  {
    id: "quick",
    price: "₹49",
    priceNum: 49,
    duration: "15 मिनट",
    badge: "🔥 सबसे लोकप्रिय",
    badgeBg: "#fef3c7",
    badgeColor: "#92400e",
    title: "Quick Consult",
    desc: "एक मुख्य प्रश्न का विस्तृत उत्तर",
    features: ["15 मिनट की WhatsApp बातचीत", "Verified ज्योतिषाचार्य", "एक मुख्य प्रश्न", "तुरंत उपाय"],
    highlight: true,
  },
  {
    id: "detailed",
    price: "₹99",
    priceNum: 99,
    duration: "30 मिनट",
    badge: "💎 सम्पूर्ण",
    badgeBg: "#ede9fe",
    badgeColor: "#6d28d9",
    title: "Detailed Consult",
    desc: "कुंडली + 3 प्रश्न + उपाय",
    features: ["30 मिनट की बातचीत", "कुंडली विश्लेषण", "तीन प्रश्न", "लिखित उपाय"],
    highlight: false,
  },
];

export default function Consult() {
  useMeta(
    "₹49 ज्योतिष परामर्श — Verified Astrologer | Sankatharan",
    "₹49 में 15 मिनट Verified ज्योतिषाचार्य से WhatsApp पर परामर्श — कुंडली, विवाह, करियर, स्वास्थ्य। AI पंडित जी से 3 प्रश्न मुफ्त।"
  );
  const [, navigate] = useLocation();
  const [selected, setSelected] = useState<string>("quick");
  const [concern, setConcern] = useState<string | null>(null);
  const { tx } = useLang();

  function bookWA(pkgId: string) {
    const pkg = PACKAGES.find(p => p.id === pkgId)!;
    const concernLabel = concern
      ? CONCERNS.find(c => c.id === concern)?.label ?? concern
      : "सामान्य ज्योतिष";
    const text = `नमस्ते! मैं ${pkg.price} ${pkg.title} (${pkg.duration}) बुक करना चाहता/चाहती हूँ।\n\n🔮 विषय: ${concernLabel}\n\nकृपया payment details और available time बताएं।`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, "_blank");
  }

  function handleFreeChat(id: string, label: string) {
    try { localStorage.setItem("sk_consult_concern", JSON.stringify({ id, label })); } catch { }
    navigate("/?chat=1");
  }

  return (
    <div style={{
      minHeight: "100dvh",
      background: "#fff7ed",
      maxWidth: 480,
      margin: "0 auto",
      paddingBottom: 40,
    }}>

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
        padding: "20px 20px 28px",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", right: 16, top: 12, fontSize: 60,
          opacity: .08, fontFamily: "'Noto Serif Devanagari',serif" }}>ॐ</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <button onClick={() => navigate("/")}
            style={{ background: "rgba(255,255,255,0.18)", border: "none", borderRadius: 10,
              padding: "8px 12px", cursor: "pointer", color: "#fff", fontSize: 16, flexShrink: 0 }}
            aria-label="वापस जाएं">←</button>
          <div>
            <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 10,
              fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase" }}>
              Verified Astrologers
            </div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900,
              lineHeight: 1.2, margin: 0 }}>{tx("विशेषज्ञ परामर्श", "Expert Consultation")}</h1>
          </div>
        </div>

        {/* Trust badges */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["🛡️ 100% Verified", "⚡ WhatsApp Instant", "🔒 Secure Payment"].map(t => (
            <span key={t} style={{ background: "rgba(255,255,255,0.18)", borderRadius: 99,
              padding: "4px 10px", fontSize: 10, color: "#fff", fontFamily: "'Calibri','Carlito',sans-serif",
              fontWeight: 600 }}>{t}</span>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 14px" }}>

        {/* ── Package cards ── */}
        <div style={{ marginTop: 16, marginBottom: 14 }}>
          <h2 className="hindi-title" style={{ fontSize: 14, color: "#7f1d1d", fontWeight: 800,
            marginBottom: 10 }}>💰 {tx("परामर्श पैकेज चुनें", "Choose a Consultation Package")}</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {PACKAGES.map(pkg => (
              <div key={pkg.id}
                onClick={() => setSelected(pkg.id)}
                style={{
                  background: selected === pkg.id
                    ? "linear-gradient(135deg,#fff7ed,#fffbeb)"
                    : "#fff",
                  borderRadius: 18,
                  border: selected === pkg.id
                    ? "2.5px solid #b91c1c"
                    : "1.5px solid rgba(185,28,28,0.12)",
                  padding: "14px 16px",
                  cursor: "pointer",
                  boxShadow: selected === pkg.id
                    ? "0 4px 20px rgba(185,28,28,0.15)"
                    : "0 2px 8px rgba(185,28,28,0.06)",
                  transition: "all .2s",
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start",
                }}>
                {/* Radio */}
                <div style={{ width: 20, height: 20, borderRadius: "50%", flexShrink: 0, marginTop: 2,
                  border: selected === pkg.id ? "6px solid #b91c1c" : "2px solid #d1d5db",
                  background: "#fff", transition: "all .2s" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span className="hindi-title" style={{ fontSize: 22, fontWeight: 900, color: "#7f1d1d" }}>
                      {pkg.price}
                    </span>
                    <span className="hindi-body" style={{ fontSize: 12, color: "#6b7280" }}>
                      / {pkg.duration}
                    </span>
                    <span style={{ background: pkg.badgeBg, color: pkg.badgeColor,
                      fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 99,
                      fontFamily: "'Calibri','Carlito',sans-serif" }}>{pkg.badge}</span>
                  </div>
                  <div className="hindi-title" style={{ fontSize: 14, fontWeight: 700, color: "#1c1917",
                    marginBottom: 3 }}>{pkg.title}</div>
                  <div className="hindi-body" style={{ fontSize: 12, color: "#6b7280", marginBottom: 8 }}>
                    {pkg.desc}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {pkg.features.map(f => (
                      <span key={f} style={{ background: "rgba(127,29,29,0.07)", borderRadius: 99,
                        padding: "2px 8px", fontSize: 10, color: "#7f1d1d",
                        fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600 }}>
                        ✓ {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Concern selector ── */}
        <div style={{ marginBottom: 14 }}>
          <h2 className="hindi-title" style={{ fontSize: 14, color: "#7f1d1d", fontWeight: 800,
            marginBottom: 10 }}>🔮 {tx("विषय चुनें (वैकल्पिक)", "Choose a Topic (Optional)")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {CONCERNS.map(c => (
              <button key={c.id}
                onClick={() => setConcern(prev => prev === c.id ? null : c.id)}
                style={{
                  background: concern === c.id
                    ? "linear-gradient(135deg,#7f1d1d,#b91c1c)"
                    : "#fff",
                  border: concern === c.id
                    ? "2px solid #b91c1c"
                    : "1.5px solid rgba(185,28,28,0.12)",
                  borderRadius: 14, padding: "11px 12px",
                  cursor: "pointer", textAlign: "left",
                  transition: "all .18s",
                }}>
                <div style={{ fontSize: 18, marginBottom: 4 }}>{c.emoji}</div>
                <div className="hindi-title" style={{ fontSize: 12, fontWeight: 700,
                  color: concern === c.id ? "#fff" : "#1c1917", marginBottom: 2 }}>
                  {c.label}
                </div>
                <div className="hindi-body" style={{ fontSize: 10,
                  color: concern === c.id ? "rgba(255,255,255,0.75)" : "#9ca3af" }}>
                  {c.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Book button ── */}
        <button
          onClick={() => bookWA(selected)}
          style={{
            width: "100%", padding: "15px", border: "none", borderRadius: 16,
            background: "linear-gradient(135deg,#25d366,#128c7e)",
            color: "#fff", fontWeight: 700, fontSize: 16,
            cursor: "pointer", fontFamily: "'Noto Serif Devanagari',serif",
            boxShadow: "0 4px 20px rgba(37,211,102,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            marginBottom: 10,
          }}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          {tx("WhatsApp पर बुक करें —", "Book on WhatsApp —")} {PACKAGES.find(p => p.id === selected)?.price}
        </button>

        {/* How it works */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "14px 16px",
          border: "1px solid rgba(185,28,28,0.08)", marginBottom: 14,
          boxShadow: "0 2px 10px rgba(185,28,28,0.06)" }}>
          <div className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#7f1d1d",
            marginBottom: 10 }}>📋 {tx("कैसे काम करता है?", "How does it work?")}</div>
          {[
            ["1️⃣", "WhatsApp पर बुक करें", "ऊपर button दबाएं — बुकिंग message जाएगी"],
            ["2️⃣", "Payment करें", "UPI / PhonePe / GPay से ₹49 — secure payment"],
            ["3️⃣", "Consult शुरू", "Verified पंडित जी तुरंत WhatsApp पर connect करेंगे"],
          ].map(([num, title, desc]) => (
            <div key={title} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{num}</span>
              <div>
                <div className="hindi-title" style={{ fontSize: 12, fontWeight: 700, color: "#1c1917" }}>
                  {title}
                </div>
                <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280" }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "14px 0" }}>
          <div style={{ flex: 1, height: 1, background: "rgba(185,28,28,0.12)" }} />
          <span className="hindi-body" style={{ fontSize: 11, color: "#9ca3af" }}>या</span>
          <div style={{ flex: 1, height: 1, background: "rgba(185,28,28,0.12)" }} />
        </div>

        {/* ── Free AI section ── */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
          borderRadius: 18, padding: "16px 16px 14px", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 20 }}>🤖</span>
            <div>
              <div className="hindi-title" style={{ color: "#fff", fontSize: 14, fontWeight: 800 }}>
                AI पंडित जी से मुफ्त बात करें
              </div>
              <div className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>
                3 प्रश्न बिल्कुल मुफ्त — तुरंत जवाब
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {CONCERNS.map(c => (
              <button key={c.id}
                onClick={() => handleFreeChat(c.id, c.label)}
                style={{
                  background: "rgba(255,255,255,0.12)", backdropFilter: "blur(12px)",
                  border: "1.5px solid rgba(255,255,255,0.2)", borderRadius: 12,
                  padding: "12px 10px", cursor: "pointer", textAlign: "left",
                  transition: "transform .15s, background .15s",
                }}
                onTouchStart={e => (e.currentTarget.style.transform = "scale(0.97)")}
                onTouchEnd={e => (e.currentTarget.style.transform = "scale(1)")}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{c.emoji}</div>
                <div className="hindi-title" style={{ color: "#fff", fontSize: 11,
                  fontWeight: 700, lineHeight: 1.3 }}>{c.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Footer note */}
        <p className="hindi-body" style={{ color: "#9ca3af", fontSize: 10,
          textAlign: "center", lineHeight: 1.6 }}>
          🔒 आपकी जानकारी सुरक्षित है · Verified पंडित · 100% संतुष्टि गारंटी
        </p>
      </div>
    </div>
  );
}
