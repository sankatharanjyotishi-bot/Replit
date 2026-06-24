import { useLang } from "@/hooks/useLang";
import { useState } from "react";
import { useLocation } from "wouter";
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

const STEPS = [
  { step: "01", title: "संकल्प लें", desc: "स्नान करके स्वच्छ वस्त्र पहनें। पूर्व या उत्तर दिशा में बैठें। मन में गणेश जी का ध्यान करें और संकल्प लें।", icon: "🙏" },
  { step: "02", title: "आसन और स्थापना", desc: "लाल या पीले वस्त्र पर गणेश जी की मूर्ति या चित्र स्थापित करें। सामने दीपक और अगरबत्ती जलाएं।", icon: "🕯️" },
  { step: "03", title: "आवाहन", desc: "गणेश जी को आमंत्रित करें: 'ॐ गं गणपतये नमः। हे गणेश! आप पधारें और पूजा स्वीकार करें।'", icon: "📿" },
  { step: "04", title: "पंचामृत अभिषेक", desc: "दूध, दही, घी, शहद और शक्कर से अभिषेक करें। प्रत्येक के साथ 'ॐ गणेशाय नमः' बोलें।", icon: "🥛" },
  { step: "05", title: "षोडशोपचार पूजा", desc: "गंध (चंदन), पुष्प (लाल/पीले फूल), धूप, दीप, नैवेद्य (मोदक/लड्डू) अर्पित करें। प्रत्येक में मंत्र बोलें।", icon: "🌸" },
  { step: "06", title: "मंत्र जप", desc: "गणेश मंत्र का 108 बार जप करें। माला से गिनें। मन पूरी तरह एकाग्र रखें।", icon: "🔔" },
  { step: "07", title: "आरती", desc: "गणेश जी की आरती करें। परिवार सहित 'जय गणेश जय गणेश देवा' गाएं। थाली में दीपक घुमाएं।", icon: "🪔" },
  { step: "08", title: "प्रसाद वितरण", desc: "मोदक, लड्डू या नारियल का प्रसाद बांटें। पूजा की समाप्ति पर क्षमा प्रार्थना करें।", icon: "🍬" },
];

const SAMAGRI = [
  ["गणेश मूर्ति/चित्र", "लाल फूल (गेंदा, गुलाब)", "दूर्वा घास (21 या 108)"],
  ["मोदक / लड्डू", "पंचामृत (दूध, दही, घी, शहद, शक्कर)", "नारियल"],
  ["लाल/पीला वस्त्र", "चंदन", "कुमकुम"],
  ["धूप-बत्ती", "घी का दीपक", "आम के पत्ते"],
  ["जल कलश", "सुपारी + पान", "फल"],
];

const MANTRAS = [
  { name: "मूल मंत्र", text: "ॐ गं गणपतये नमः", use: "सभी पूजा में" },
  { name: "वक्रतुंड मंत्र", text: "वक्रतुंड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥", use: "कार्य सफलता के लिए" },
  { name: "गायत्री मंत्र", text: "ॐ एकदंताय विद्महे वक्रतुंडाय धीमहि तन्नो दंतिः प्रचोदयात्॥", use: "विशेष पूजा में" },
  { name: "विघ्नहर्ता मंत्र", text: "ॐ विघ्ननाशाय गणपतये नमः", use: "बाधा निवारण" },
];

const FAQS = [
  { q: "गणेश पूजा विधि में कौन सा दिन सबसे शुभ है?", a: "बुधवार गणेश जी का विशेष दिन है। इसके अलावा संकष्टी चतुर्थी और विनायक चतुर्थी (हर माह) पर गणेश पूजा विशेष फलदायी होती है।" },
  { q: "गणेश जी को कौन से फूल चढ़ाएं?", a: "गणेश जी को लाल गेंदा, लाल गुलाब और दूर्वा घास विशेष प्रिय हैं। 21 दूर्वा की पत्तियाँ चढ़ाना बहुत शुभ माना जाता है।" },
  { q: "गणेश पूजा में मोदक क्यों चढ़ाया जाता है?", a: "मोदक गणेश जी का सबसे प्रिय नैवेद्य है। यह माता पार्वती ने स्वयं बनाया था। 21 मोदक चढ़ाना विशेष शुभ होता है।" },
  { q: "गणेश जी की स्थापना किस दिशा में करें?", a: "गणेश जी की मूर्ति घर के पूर्व, उत्तर या ईशान कोण (NE) में स्थापित करें। दक्षिण दिशा में गणेश मूर्ति न रखें।" },
  { q: "गणेश पूजा कितने समय तक करनी चाहिए?", a: "नित्य पूजा 15-20 मिनट, विशेष अवसर पर 1-2 घंटे। गणेश चतुर्थी पर पूरे दिन पूजा-विधि की जा सकती है।" },
];

export default function GaneshPujaVidhi() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [openStep, setOpenStep] = useState<number | null>(0);
  const [openFaq, setOpenFaq]   = useState<number | null>(null);

  useMeta(
    "Ganesh Puja Vidhi — गणेश पूजा विधि | Nityakarm-Verified मंत्र | 100% Free",
    "Ganesh puja vidhi हिंदी में — Nityakarm-Pujapraksah verified शुद्ध मंत्र, सामग्री सूची, आरती और step-by-step विधि। 100% मुफ्त। Claude AI आचार्य की सहायता।",
    "/ganesh-puja-vidhi"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": "Ganesh Puja Vidhi — गणेश पूजा विधि",
      "description": "घर पर गणेश पूजा करने की सम्पूर्ण विधि — सामग्री, मंत्र और आरती सहित।",
      "inLanguage": "hi",
      "step": STEPS.map(s => ({ "@type": "HowToStep", "name": s.title, "text": s.desc }))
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
    <div style={{ background: "#fff8f0", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.08)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#7f1d1d", margin: 0, lineHeight: 1.2 }}>{tx("गणेश पूजा विधि", "Ganesh Puja Vidhi")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>GANESH PUJA VIDHI • STEP BY STEP</p>
          </div>
        </div>

        {/* Hero */}
        <div style={{ margin: "16px 16px 0", borderRadius: 20, overflow: "hidden",
          background: "linear-gradient(135deg,#f97316 0%,#dc2626 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🐘</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>
            GANESH CHATURTHI • DAILY PUJA
          </p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 24, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            {tx("गणेश पूजा विधि", "Ganesh Puja Vidhi")}<br />{tx("सम्पूर्ण मार्गदर्शन", "Complete Guide")}
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 16px" }}>
            विघ्नहर्ता श्री गणेश जी की पूजा करने से सभी कार्यों की बाधाएं दूर होती हैं।
            <strong> किसी भी शुभ कार्य से पहले गणेश पूजा अवश्य करें।</strong>
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["समय", "15-20 मिनट"], ["दिन", "बुधवार"], ["मंत्र", "108 जप"], ["फल", "विघ्न-नाश"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 11, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Samagri */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(249,115,22,0.2)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            🛒 {tx("पूजा सामग्री सूची", "Puja Items List")}
          </h2>
          {SAMAGRI.map((row, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
              {row.map(item => (
                <div key={item} style={{ flex: 1, background: "#fff7ed", borderRadius: 8, padding: "6px 8px",
                  border: "1px solid rgba(249,115,22,0.15)" }}>
                  <p className="hindi-body" style={{ fontSize: 11, color: "#1f2937", margin: 0, lineHeight: 1.4 }}>✓ {item}</p>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Steps */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(249,115,22,0.2)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            📋 {tx("पूजा विधि — 8 चरण", "Puja Vidhi — 8 Steps")}
          </h2>
          {STEPS.map((s, i) => (
            <div key={i} style={{ marginBottom: 6, border: "1px solid rgba(249,115,22,0.15)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenStep(openStep === i ? null : i)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                  background: openStep === i ? "#fff7ed" : "#fff", border: "none", cursor: "pointer", textAlign: "left" }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: "#f97316", display: "flex",
                  alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 16 }}>{s.icon}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 10, color: "#f97316", fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 1px" }}>{tx("चरण", "Step")} {s.step}</p>
                  <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937", margin: 0 }}>{s.title}</p>
                </div>
                {openStep === i ? <ChevronUp className="w-4 h-4" style={{ color: "#9ca3af", flexShrink: 0 }} /> : <ChevronDown className="w-4 h-4" style={{ color: "#9ca3af", flexShrink: 0 }} />}
              </button>
              {openStep === i && (
                <div style={{ padding: "0 12px 12px", background: "#fff7ed" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{s.desc}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Mantras */}
        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#fff7ed,#fef2f2)",
          borderRadius: 16, padding: "16px", border: "1px solid rgba(249,115,22,0.2)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            📿 गणेश मंत्र
          </h2>
          {MANTRAS.map(m => (
            <div key={m.name} style={{ marginBottom: 12, background: "#fff", borderRadius: 12,
              padding: "12px 14px", border: "1px solid rgba(249,115,22,0.15)" }}>
              <p className="hindi-body" style={{ fontSize: 11, color: "#f97316", fontWeight: 700, margin: "0 0 4px" }}>{m.name}</p>
              <p className="hindi-title" style={{ fontSize: 13, color: "#7f1d1d", fontWeight: 700, margin: "0 0 4px", lineHeight: 1.5 }}>{m.text}</p>
              <p style={{ fontSize: 10, color: "#9ca3af", margin: 0, fontFamily: "'Calibri','Carlito',sans-serif" }}>उपयोग: {m.use}</p>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(249,115,22,0.2)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            ❓ अक्सर पूछे जाने वाले सवाल
          </h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 8, border: "1px solid rgba(249,115,22,0.15)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  padding: "10px 12px", background: openFaq === i ? "#fff7ed" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.5 }}>{f.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} />}
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 12px 12px", background: "#fff7ed" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#f97316,#dc2626)",
          borderRadius: 16, padding: "18px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, margin: "0 0 6px" }}>
            🤖 गणेश पूजा के बारे में और जानें
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>
            AI आचार्य से गणेश पूजा के बारे में कोई भी प्रश्न पूछें — विशेष मुहूर्त, दोष निवारण, व्यक्तिगत पूजा विधि।
          </p>
          <button onClick={() => navigate("/" as never)}
            style={{ background: "#fbbf24", color: "#7f1d1d", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🤖 AI आचार्य से पूछें — Free
          </button>
        </div>

        <RelatedLinks exclude={["/ganesh-puja-vidhi"]} limit={6} />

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
