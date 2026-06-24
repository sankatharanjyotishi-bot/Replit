import { useLang } from "@/hooks/useLang";
import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import RelatedLinks from "@/components/RelatedLinks";

const NAV_BASE = [
  { icon: "🏠", href: "/" },
  { icon: "🤖", href: "/ai-acharya" },
  { icon: "♈", href: "/free-kundli" },
  { icon: "📅", href: "/panchang" },
  { icon: "🧿", href: "/upay" },
  { icon: "👤", href: "/profile" },
];

const GRAHAS = [
  {
    name: "सूर्य",   eng: "Sun",    symbol: "☀️", day: "रविवार",  color: "#f97316", bg: "#fff7ed",
    mantra: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः",
    beej:   "ॐ ह्रीं",
    gayatri:"ॐ भास्कराय विद्महे महातेजाय धीमहि तन्नो सूर्यः प्रचोदयात्॥",
    jap: "7,000", ratan: "माणिक्य (Ruby)", benefits: "आत्मविश्वास, पद-प्रतिष्ठा, नेतृत्व, पिता का आशीर्वाद",
    upay: "रविवार को सूर्य को जल दें। गेहूँ और गुड़ का दान करें।"
  },
  {
    name: "चंद्र",   eng: "Moon",   symbol: "🌙", day: "सोमवार",  color: "#6366f1", bg: "#eef2ff",
    mantra: "ॐ श्रां श्रीं श्रौं सः चंद्राय नमः",
    beej:   "ॐ श्रीं",
    gayatri:"ॐ क्षीरपुत्राय विद्महे अमृततत्त्वाय धीमहि तन्नो चंद्रः प्रचोदयात्॥",
    jap: "11,000", ratan: "मोती (Pearl)", benefits: "मन की शांति, माता का सुख, भावनात्मक स्थिरता, स्मरण शक्ति",
    upay: "सोमवार को शिव जी को दूध चढ़ाएं। सफेद वस्त्र पहनें।"
  },
  {
    name: "मंगल",    eng: "Mars",   symbol: "🔴", day: "मंगलवार", color: "#dc2626", bg: "#fef2f2",
    mantra: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः",
    beej:   "ॐ क्रीं",
    gayatri:"ॐ अंगारकाय विद्महे शक्तिहस्ताय धीमहि तन्नो भौमः प्रचोदयात्॥",
    jap: "10,000", ratan: "लाल मूंगा (Red Coral)", benefits: "साहस, पराक्रम, भाई का सहयोग, विवाह योग, शत्रु नाश",
    upay: "मंगलवार हनुमान जी पूजा। मसूर दाल दान। लाल वस्त्र पहनें।"
  },
  {
    name: "बुध",     eng: "Mercury",symbol: "💚", day: "बुधवार",  color: "#16a34a", bg: "#f0fdf4",
    mantra: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः",
    beej:   "ॐ ब्रीं",
    gayatri:"ॐ सौम्यरूपाय विद्महे वाणेशाय धीमहि तन्नो बुधः प्रचोदयात्॥",
    jap: "9,000", ratan: "पन्ना (Emerald)", benefits: "बुद्धि, वाकपटुता, व्यापार सफलता, शिक्षा, संचार",
    upay: "बुधवार को हरी मूंग दान। गणेश पूजा। हरे वस्त्र पहनें।"
  },
  {
    name: "गुरु",    eng: "Jupiter",symbol: "🌟", day: "गुरुवार", color: "#d97706", bg: "#fffbeb",
    mantra: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः",
    beej:   "ॐ ग्रीं",
    gayatri:"ॐ वृषभध्वजाय विद्महे क्रूनीहस्ताय धीमहि तन्नो गुरुः प्रचोदयात्॥",
    jap: "19,000", ratan: "पुखराज (Yellow Sapphire)", benefits: "ज्ञान, धन, संतान, गुरु कृपा, विवाह योग, भाग्योदय",
    upay: "गुरुवार को केला दान। पीले वस्त्र। विष्णु पूजा।"
  },
  {
    name: "शुक्र",   eng: "Venus",  symbol: "💎", day: "शुक्रवार",color: "#ec4899", bg: "#fdf2f8",
    mantra: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः",
    beej:   "ॐ द्रीं",
    gayatri:"ॐ रजदाभाय विद्महे भृगुसुताय धीमहि तन्नो शुक्रः प्रचोदयात्॥",
    jap: "16,000", ratan: "हीरा (Diamond)", benefits: "सौंदर्य, प्रेम, विवाह सुख, कला, वाहन-संपत्ति, ऐश्वर्य",
    upay: "शुक्रवार को लक्ष्मी पूजा। सफेद मिठाई दान। सफेद-गुलाबी वस्त्र।"
  },
  {
    name: "शनि",     eng: "Saturn", symbol: "🪐", day: "शनिवार",  color: "#374151", bg: "#f9fafb",
    mantra: "ॐ प्रां प्रीं प्रौं सः शनिचराय नमः",
    beej:   "ॐ प्रीं",
    gayatri:"ॐ सूर्यपुत्राय विद्महे मृत्युरूपाय धीमहि तन्नो शनिः प्रचोदयात्॥",
    jap: "23,000", ratan: "नीलम (Blue Sapphire)", benefits: "कर्मफल, न्याय, धैर्य, दीर्घायु, साढ़ेसाती निवारण",
    upay: "शनिवार को काले तिल दान। शनि मंदिर दर्शन। काले वस्त्र।"
  },
  {
    name: "राहु",    eng: "Rahu",   symbol: "🌀", day: "शनिवार",  color: "#6b21a8", bg: "#faf5ff",
    mantra: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः",
    beej:   "ॐ भ्रीं",
    gayatri:"ॐ शिरोरूपाय विद्महे अमृतेशाय धीमहि तन्नो राहुः प्रचोदयात्॥",
    jap: "18,000", ratan: "गोमेद (Hessonite)", benefits: "राहु बाधा निवारण, अचानक लाभ, विदेश यात्रा, तंत्र रक्षा",
    upay: "शनिवार राहु यंत्र पूजा। नारियल दान। गोमेद धारण।"
  },
  {
    name: "केतु",    eng: "Ketu",   symbol: "🔮", day: "मंगलवार", color: "#059669", bg: "#ecfdf5",
    mantra: "ॐ स्रां स्रीं स्रौं सः केतवे नमः",
    beej:   "ॐ स्रीं",
    gayatri:"ॐ पद्मपुत्राय विद्महे अमृतेशाय धीमहि तन्नो केतुः प्रचोदयात्॥",
    jap: "17,000", ratan: "लहसुनिया (Cat's Eye)", benefits: "आध्यात्मिक उन्नति, मोक्ष, रहस्य-ज्ञान, केतु दोष निवारण",
    upay: "मंगलवार गणेश पूजा। तिल-गुड़ दान। ध्यान और साधना।"
  },
];

const FAQS = [
  { q: "नवग्रह मंत्र का जप कितनी बार करना चाहिए?", a: "सामान्य पूजा में प्रत्येक ग्रह के मंत्र का 108 बार जप करें। अनुष्ठान के लिए प्रत्येक ग्रह के मंत्र की निर्धारित संख्या (सूर्य 7000, चंद्र 11000, आदि) जप करें।" },
  { q: "नवग्रह मंत्र जप का सबसे अच्छा समय कौन-सा है?", a: "प्रत्येक ग्रह के लिए उनका विशेष दिन और ब्रह्म मुहूर्त (सूर्योदय से पहले) सबसे शुभ समय है। स्नान के बाद पूर्व दिशा में बैठकर जप करें।" },
  { q: "किस ग्रह का मंत्र सबसे जल्दी फल देता है?", a: "गुरु (बृहस्पति) और शुक्र के मंत्र जल्दी फल देते हैं। मंगल मंत्र साहस और तुरंत ऊर्जा देता है। सभी ग्रह मंत्रों का नियमित जप श्रेयस्कर है।" },
  { q: "नवग्रह शांति पूजा कब करानी चाहिए?", a: "जब कुंडली में कोई ग्रह पीड़ित हो, महादशा-अंतर्दशा बदले, या जीवन में लगातार बाधाएं आ रही हों — तब नवग्रह शांति पूजा करानी चाहिए। AI आचार्य से परामर्श लें।" },
];

export default function NavagrahaMantra() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [selected, setSelected] = useState<number | null>(null);
  const [openFaq, setOpenFaq]   = useState<number | null>(null);

  const NAV = NAV_BASE.map((n, i) => ({
    ...n,
    label: ([ tx("होम","Home"), "AI", tx("कुंडली","Kundli"), tx("पंचांग","Panchang"), tx("उपाय","Remedy"), tx("प्रोफाइल","Profile") ])[i],
  }));

  useMeta(
    "Navagraha Mantra Hindi — नवग्रह मंत्र | Nityakarm-Verified | 100% Free",
    "Navagraha mantra Hindi — Nityakarm-Pujapraksah verified 9 ग्रहों के बीज मंत्र, गायत्री मंत्र और उपाय। 100% मुफ्त। Claude AI से ग्रह विश्लेषण।",
    "/navagraha-mantra"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/navagraha-mantra",
      "name": "Navagraha Mantra in Hindi — नवग्रह मंत्र | Sankatharan",
      "description": "9 ग्रहों के मंत्र, बीज मंत्र, गायत्री मंत्र और उपाय हिंदी में।",
      "inLanguage": "hi"
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": FAQS.map(f => ({
        "@type": "Question", "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a }
      }))
    }
  ]);

  return (
    <div style={{ background: "#faf5ff", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(109,40,217,0.1)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#6d28d9", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#6d28d9", margin: 0, lineHeight: 1.2 }}>{tx("नवग्रह मंत्र", "Navagraha Mantras")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>NAVAGRAHA MANTRA • 9 PLANETS</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20,
          background: "linear-gradient(135deg,#6d28d9 0%,#4c1d95 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🪐</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>VEDIC ASTROLOGY • BEEJ MANTRA</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 24, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            {tx("नवग्रह मंत्र", "Navagraha Mantras")}<br />{tx("सभी 9 ग्रहों के मंत्र", "Mantras for All 9 Planets")}
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 14px" }}>
            Navagraha mantra in Hindi — नौ ग्रहों को अनुकूल करने के लिए बीज मंत्र, गायत्री मंत्र और प्रभावी उपाय।
            नीचे किसी भी ग्रह पर tap करें।
          </p>
        </div>

        {/* Planet Grid */}
        <div style={{ margin: "16px 16px 0", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {GRAHAS.map((g, i) => (
            <button key={g.name} onClick={() => setSelected(selected === i ? null : i)}
              style={{ background: selected === i ? g.color : "#fff", borderRadius: 14, padding: "12px 8px",
                textAlign: "center", border: selected === i ? `2px solid ${g.color}` : "1px solid rgba(109,40,217,0.12)",
                cursor: "pointer", transition: "all 0.15s" }}>
              <div style={{ fontSize: 24, marginBottom: 4 }}>{g.symbol}</div>
              <p className="hindi-title" style={{ fontSize: 12, fontWeight: 800,
                color: selected === i ? "#fff" : "#1f2937", margin: "0 0 2px" }}>{g.name}</p>
              <p style={{ fontSize: 9, color: selected === i ? "rgba(255,255,255,0.8)" : "#9ca3af",
                fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>{g.eng}</p>
            </button>
          ))}
        </div>

        {/* Selected planet detail */}
        {selected !== null && (() => {
          const g = GRAHAS[selected];
          return (
            <div style={{ margin: "16px 16px 0", background: g.bg, borderRadius: 16, padding: "16px",
              border: `1px solid ${g.color}40` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: g.color, display: "flex",
                  alignItems: "center", justifyContent: "center", fontSize: 22 }}>{g.symbol}</div>
                <div>
                  <p className="hindi-title" style={{ fontSize: 16, fontWeight: 900, color: g.color, margin: "0 0 2px" }}>{g.name} ({g.eng})</p>
                  <p style={{ fontSize: 11, color: "#9ca3af", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>
                    {tx("शुभ दिन:", "Auspicious Day:")} {g.day} • {tx("रत्न:", "Gem:")} {g.ratan}
                  </p>
                </div>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, padding: "12px", marginBottom: 8, border: `1px solid ${g.color}30` }}>
                <p style={{ fontSize: 10, color: g.color, fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 4px" }}>{tx("मूल मंत्र", "Root Mantra")}</p>
                <p className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#1f2937", margin: "0 0 4px" }}>{g.mantra}</p>
                <p style={{ fontSize: 10, color: "#9ca3af", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>{tx("जप संख्या:", "Recitation Count:")} {g.jap}</p>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, padding: "10px 12px", marginBottom: 8, border: `1px solid ${g.color}30` }}>
                <p style={{ fontSize: 10, color: g.color, fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 3px" }}>{tx("बीज मंत्र", "Beej Mantra")}</p>
                <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937", margin: 0 }}>{g.beej}</p>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, padding: "10px 12px", marginBottom: 8, border: `1px solid ${g.color}30` }}>
                <p style={{ fontSize: 10, color: g.color, fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 3px" }}>{tx("गायत्री मंत्र", "Gayatri Mantra")}</p>
                <p className="hindi-body" style={{ fontSize: 12, color: "#374151", margin: 0, lineHeight: 1.5 }}>{g.gayatri}</p>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, padding: "10px 12px", marginBottom: 8, border: `1px solid ${g.color}30` }}>
                <p style={{ fontSize: 10, color: g.color, fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 3px" }}>{tx("लाभ", "Benefits")}</p>
                <p className="hindi-body" style={{ fontSize: 12, color: "#374151", margin: 0 }}>{g.benefits}</p>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, padding: "10px 12px", border: `1px solid ${g.color}30` }}>
                <p style={{ fontSize: 10, color: g.color, fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 3px" }}>{tx("सरल उपाय", "Simple Remedy")}</p>
                <p className="hindi-body" style={{ fontSize: 12, color: "#374151", margin: 0 }}>{g.upay}</p>
              </div>
            </div>
          );
        })()}

        {/* FAQ */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(109,40,217,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#6d28d9", margin: "0 0 12px" }}>{tx("❓ अक्सर पूछे जाने वाले सवाल", "❓ Frequently Asked Questions")}</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 8, border: "1px solid rgba(109,40,217,0.12)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  padding: "10px 12px", background: openFaq === i ? "#faf5ff" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.5 }}>{f.q}</span>
                {openFaq === i
                  ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"><path d="M18 15l-6-6-6 6"/></svg>
                  : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>}
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 12px 12px", background: "#faf5ff" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#6d28d9,#4c1d95)",
          borderRadius: 16, padding: "18px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, margin: "0 0 6px" }}>
            🔭 {tx("अपने ग्रहों का विश्लेषण करें", "Analyse Your Planets")}
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>
            {tx("Free Kundli से जानें आपकी कुंडली में कौन-से ग्रह पीड़ित हैं और किस मंत्र का जप करें।", "Use Free Kundli to discover which planets are afflicted in your chart and which mantra to recite.")}
          </p>
          <button onClick={() => navigate("/free-kundli" as never)}
            style={{ background: "#fbbf24", color: "#4c1d95", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🔭 {tx("Free Kundli बनाएं", "Create Free Kundli")}
          </button>
        </div>

        <div style={{ margin: "16px 16px 0" }}>
          <button
            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("🪐 नवग्रह मंत्र — Nityakarm-Pujapraksah verified:\nhttps://www.sankatharan.in/navagraha-mantra\n\n9 ग्रहों के शुद्ध मंत्र | 100% मुफ्त | संकटहरण")}`, "_blank")}
            style={{ width: "100%", background: "#25d366", color: "#fff", border: "none",
              borderRadius: 14, padding: "13px", cursor: "pointer", fontFamily: "inherit",
              fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center",
              justifyContent: "center", gap: 8, boxShadow: "0 2px 12px rgba(37,211,102,0.3)" }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <span className="hindi-body">{tx("WhatsApp पर शेयर करें", "Share on WhatsApp")}</span>
          </button>
        </div>

        <RelatedLinks exclude={["/navagraha-mantra"]} limit={6} />

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(109,40,217,0.1)", zIndex: 100, maxWidth: 500, margin: "0 auto",
          boxShadow: "0 -4px 20px rgba(109,40,217,0.1)" }}>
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
