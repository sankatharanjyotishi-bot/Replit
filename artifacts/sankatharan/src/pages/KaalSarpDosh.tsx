import { useState } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import RelatedLinks from "@/components/RelatedLinks";

const NAV = [
  { label: "होम",    icon: "🏠", href: "/" },
  { label: "AI",     icon: "🤖", href: "/ai-acharya" },
  { label: "कुंडली", icon: "♈", href: "/free-kundli" },
  { label: "पंचांग", icon: "📅", href: "/panchang" },
  { label: "उपाय",   icon: "🧿", href: "/upay" },
  { label: "प्रोफाइल",icon: "👤", href: "/profile" },
];

const TYPES = [
  { name: "अनन्त कालसर्प दोष", axis: "लग्न – सप्तम", effect: "वैवाहिक जीवन में बाधाएं, स्वास्थ्य समस्याएं।", severity: "मध्यम" },
  { name: "कुलिक कालसर्प दोष",  axis: "द्वितीय – अष्टम", effect: "आर्थिक हानि, परिवार में रोग।", severity: "गंभीर" },
  { name: "वासुकि कालसर्प दोष", axis: "तृतीय – नवम",   effect: "भाग्य में बाधाएं, यात्रा में समस्याएं।", severity: "मध्यम" },
  { name: "शंखपाल कालसर्प दोष", axis: "चतुर्थ – दशम",  effect: "करियर में बाधाएं, माता का कष्ट।", severity: "गंभीर" },
  { name: "पद्म कालसर्प दोष",   axis: "पंचम – एकादश", effect: "संतान में देरी, मित्रों से धोखा।", severity: "मध्यम" },
  { name: "महापद्म कालसर्प दोष",axis: "षष्ठ – द्वादश", effect: "शत्रु बाधा, आकस्मिक व्यय।", severity: "गंभीर" },
  { name: "तक्षक कालसर्प दोष",  axis: "सप्तम – लग्न",  effect: "वैवाहिक सुख में कमी।", severity: "गंभीर" },
  { name: "कर्कोटक कालसर्प दोष",axis: "अष्टम – द्वितीय",effect: "मृत्यु भय, रहस्यमय बीमारियाँ।", severity: "अत्यंत गंभीर" },
  { name: "शंखचूड़ कालसर्प दोष",axis: "नवम – तृतीय",  effect: "पिता का कष्ट, धर्म-भाग्य में बाधा।", severity: "मध्यम" },
  { name: "घातक कालसर्प दोष",   axis: "दशम – चतुर्थ", effect: "पद हानि, जमीन विवाद।", severity: "गंभीर" },
  { name: "विषधर कालसर्प दोष",  axis: "एकादश – पंचम", effect: "लाभ में कमी, संतान पीड़ा।", severity: "मध्यम" },
  { name: "शेषनाग कालसर्प दोष", axis: "द्वादश – षष्ठ",  effect: "विदेश में बाधाएं, व्यय अधिक।", severity: "मध्यम" },
];

const NIVARAN = [
  { icon: "🛕", title: "त्र्यंबकेश्वर अनुष्ठान", desc: "नासिक के त्र्यंबकेश्वर में विशेष कालसर्प दोष पूजा। यह सबसे प्रभावी निवारण है। पंडित जी से मुहूर्त लें।" },
  { icon: "📿", title: "महामृत्युंजय जप", desc: "महामृत्युंजय मंत्र का 1,25,000 जप (महा-जप अनुष्ठान)। घर पर या किसी तीर्थ पर करें।" },
  { icon: "🐍", title: "नाग-नागिन की पूजा", desc: "नाग पंचमी पर सोने/चांदी की नाग-नागिन जोड़ी दान करें। नाग देवता को दूध अर्पण करें।" },
  { icon: "💎", title: "गोमेद रत्न धारण", desc: "राहु के प्रभाव को कम करने के लिए गोमेद (Hessonite) धारण करें। ज्योतिषी की सलाह से।" },
  { icon: "🪔", title: "राहु-केतु का उपाय", desc: "शनिवार को राहु यंत्र की पूजा। राहु मंत्र 'ॐ रां राहवे नमः' — 108 बार। केतु मंत्र भी।" },
  { icon: "🌊", title: "सर्पराज मंत्र", desc: "नित्य प्रातः सर्पराज मंत्र — 'ॐ अनंताय नमः' — 108 बार जप करें। यह दोष के प्रभाव को कम करता है।" },
];

const FAQS = [
  { q: "कालसर्प दोष कैसे पता चलता है?", a: "जब जन्म कुंडली में सभी ग्रह राहु और केतु के बीच आ जाते हैं, तब कालसर्प दोष बनता है। आपकी जन्म कुंडली में यदि सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र और शनि सभी राहु-केतु के एक तरफ हों, तो यह दोष है। संकटहरण पर Free Kundli से जांचें।" },
  { q: "क्या कालसर्प दोष जीवन को बर्बाद कर देता है?", a: "नहीं! कालसर्प दोष से जीवन बर्बाद नहीं होता। यह एक चुनौती है, न कि अभिशाप। कई महान व्यक्तियों की कुंडली में यह दोष था — जैसे पं. जवाहरलाल नेहरू, सचिन तेंदुलकर। सही उपाय से इसके प्रभाव को नियंत्रित किया जा सकता है।" },
  { q: "कालसर्प दोष निवारण की सबसे प्रभावी विधि कौन-सी है?", a: "त्र्यंबकेश्वर (नासिक) में विशेष कालसर्प पूजा सबसे प्रभावी है। इसके अलावा महामृत्युंजय जप अनुष्ठान और नाग पंचमी पर नाग पूजा भी अत्यंत फलदायी हैं।" },
  { q: "कालसर्प दोष और पितृ दोष में क्या अंतर है?", a: "कालसर्प दोष राहु-केतु के कारण होता है और सांसारिक बाधाएं देता है। पितृ दोष पूर्वजों के ऋण से होता है और परिवार में रोग, संतान बाधा देता है। दोनों अलग-अलग उपायों से शांत होते हैं।" },
  { q: "कालसर्प दोष का विवाह पर क्या असर होता है?", a: "अनन्त और तक्षक कालसर्प दोष विवाह में बाधाएं दे सकते हैं। विवाह में देरी, रिश्ते टूटना या वैवाहिक जीवन में तनाव हो सकता है। कुंडली मिलान में इस दोष की जांच करें।" },
];

export default function KaalSarpDosh() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [openType, setOpenType] = useState<number | null>(null);
  const [openFaq, setOpenFaq]   = useState<number | null>(null);

  useMeta(
    "Kaal Sarp Dosh Nivaran — कालसर्प दोष निवारण | Sankatharan",
    "Kaal Sarp dosh nivaran — कालसर्प दोष क्या है, 12 प्रकार, लक्षण और निवारण उपाय। Free kundli से कालसर्प दोष चेक करें। उपाय, मंत्र, पूजा।",
    "/kaal-sarp-dosh"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/kaal-sarp-dosh",
      "name": "Kaal Sarp Dosh Nivaran — कालसर्प दोष निवारण | Sankatharan",
      "description": "कालसर्प दोष के 12 प्रकार, लक्षण और निवारण उपाय। Free kundli से जांचें।",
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

  const severityColor = (s: string) => s === "अत्यंत गंभीर" ? "#dc2626" : s === "गंभीर" ? "#f97316" : "#16a34a";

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
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#15803d", margin: 0, lineHeight: 1.2 }}>{tx("कालसर्प दोष", "Kaal Sarp Dosha")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>KAAL SARP DOSH NIVARAN</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20, overflow: "hidden",
          background: "linear-gradient(135deg,#166534 0%,#14532d 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🐍</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>RAHU • KETU • 12 TYPES</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 24, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            कालसर्प दोष<br />निवारण उपाय
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 16px" }}>
            जब कुंडली में सभी ग्रह <strong>राहु-केतु के बीच</strong> आ जाते हैं तब कालसर्प दोष बनता है।
            यह जीवन में बाधाएं देता है — लेकिन उपाय से नियंत्रित होता है।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["12 प्रकार", "कालसर्प"], ["राहु", "मुख्य कारण"], ["निवारण", "संभव"], ["तीर्थ", "त्र्यंबकेश्वर"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 10, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 12 Types */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(22,163,74,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#15803d", margin: "0 0 4px" }}>
            🐍 कालसर्प दोष के 12 प्रकार
          </h2>
          <p className="hindi-body" style={{ fontSize: 11, color: "#6b7280", margin: "0 0 12px" }}>
            अपनी कुंडली में राहु-केतु की स्थिति से पहचानें
          </p>
          {TYPES.map((t, i) => (
            <div key={i} style={{ marginBottom: 6, border: "1px solid rgba(22,163,74,0.12)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenType(openType === i ? null : i)}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "9px 12px", background: openType === i ? "#f0fdf4" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <p className="hindi-title" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", margin: "0 0 2px" }}>{t.name}</p>
                  <p style={{ fontSize: 10, color: "#9ca3af", margin: 0, fontFamily: "'Calibri','Carlito',sans-serif" }}>भाव: {t.axis}</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 10, background: `${severityColor(t.severity)}18`,
                    color: severityColor(t.severity), padding: "2px 6px", borderRadius: 6,
                    fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, whiteSpace: "nowrap" }}>{t.severity}</span>
                  {openType === i ? <ChevronUp className="w-4 h-4" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4" style={{ color: "#9ca3af" }} />}
                </div>
              </button>
              {openType === i && (
                <div style={{ padding: "0 12px 10px", background: "#f0fdf4" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.5 }}>{t.effect}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Nivaran */}
        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#f0fdf4,#dcfce7)",
          borderRadius: 16, padding: "16px", border: "1px solid rgba(22,163,74,0.2)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#15803d", margin: "0 0 12px" }}>
            🧿 निवारण उपाय
          </h2>
          {NIVARAN.map(n => (
            <div key={n.title} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "#fff", display: "flex",
                alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0,
                border: "1px solid rgba(22,163,74,0.2)" }}>{n.icon}</div>
              <div style={{ flex: 1 }}>
                <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#15803d", margin: "0 0 2px" }}>{n.title}</p>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.5 }}>{n.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(22,163,74,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#15803d", margin: "0 0 12px" }}>❓ अक्सर पूछे जाने वाले सवाल</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 8, border: "1px solid rgba(22,163,74,0.12)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  padding: "10px 12px", background: openFaq === i ? "#f0fdf4" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.5 }}>{f.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} />}
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 12px 12px", background: "#f0fdf4" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#166534,#14532d)",
          borderRadius: 16, padding: "18px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, margin: "0 0 6px" }}>
            🔮 अपनी कुंडली में कालसर्प दोष जांचें
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>
            मुफ्त जन्म कुंडली बनाएं और AI आचार्य से जानें — कालसर्प दोष है या नहीं, और उपाय क्या हैं।
          </p>
          <button onClick={() => navigate("/free-kundli" as never)}
            style={{ background: "#fbbf24", color: "#14532d", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🔭 Free Kundli बनाएं — अभी
          </button>
        </div>

        <RelatedLinks exclude={["/kaal-sarp-dosh"]} limit={6} />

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
