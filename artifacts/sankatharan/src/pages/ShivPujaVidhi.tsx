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
  { step: "01", title: "स्नान और संकल्प",   desc: "प्रातःकाल ब्रह्म मुहूर्त में स्नान करें। स्वच्छ सफेद या पीले वस्त्र पहनें। पूर्व या उत्तर दिशा की ओर बैठकर संकल्प लें।", icon: "🌊" },
  { step: "02", title: "शिवलिंग शुद्धि",    desc: "शिवलिंग को जल से धोएं। पंचामृत (दूध, दही, घी, शहद, शक्कर) से अभिषेक करें। प्रत्येक में 'ॐ नमः शिवाय' बोलें।", icon: "🕯️" },
  { step: "03", title: "जलाभिषेक",          desc: "ताम्बे के पात्र से धीरे-धीरे जल चढ़ाएं। 'ॐ नमः शिवाय' का जप करते रहें। जल की धारा अखंड रखें।", icon: "💧" },
  { step: "04", title: "बिल्वपत्र अर्पण",   desc: "3 या 5 बिल्वपत्र (जिन पर दाग न हो) चढ़ाएं। बिल्वपत्र का सीधा भाग शिवलिंग से स्पर्श हो। 'ॐ नमः शिवाय' बोलें।", icon: "🍃" },
  { step: "05", title: "षोडशोपचार पूजा",   desc: "चंदन, धतूरा, आक के फूल, भस्म, रुद्राक्ष माला, धूप-दीप और नैवेद्य (फल, मिठाई) अर्पित करें।", icon: "🌸" },
  { step: "06", title: "रुद्राभिषेक पाठ",  desc: "श्री रुद्राष्टाध्यायी या शिव पंचाक्षर स्तोत्र का पाठ करें। महामृत्युंजय मंत्र का 108 बार जप करें।", icon: "📿" },
  { step: "07", title: "आरती",              desc: "शिव आरती करें। 'ॐ जय शिव ओंकारा' गाएं। थाली में दीपक को शिवलिंग के चारों ओर घुमाएं।", icon: "🪔" },
  { step: "08", title: "प्रसाद और विसर्जन", desc: "पंचामृत और फल का प्रसाद बांटें। पूजा के अंत में क्षमा प्रार्थना करें: 'हे शंकर! जो भी त्रुटि हुई, क्षमा करें।'", icon: "🙏" },
];

const SAMAGRI = [
  ["शिवलिंग / शिव चित्र", "बिल्वपत्र (ताजे)", "धतूरा / आक के फूल"],
  ["पंचामृत सामग्री", "भस्म (विभूति)", "रुद्राक्ष माला"],
  ["सफेद फूल (चमेली)", "चंदन", "शहद"],
  ["काले तिल", "घी का दीपक", "अगरबत्ती"],
  ["जल कलश", "फल (बेर, अनार)", "मिठाई"],
];

const MANTRAS = [
  { name: "पंचाक्षर मंत्र", text: "ॐ नमः शिवाय", use: "सभी पूजा में — सर्वश्रेष्ठ शिव मंत्र" },
  { name: "महामृत्युंजय मंत्र", text: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥", use: "रोग निवारण, मृत्यु भय दूर करने के लिए" },
  { name: "रुद्र मंत्र", text: "ॐ नमो भगवते रुद्राय", use: "क्रोध शांत करने और शक्ति प्राप्ति के लिए" },
  { name: "शिव गायत्री", text: "ॐ तत्पुरुषाय विद्महे महादेवाय धीमहि तन्नो रुद्रः प्रचोदयात्॥", use: "ध्यान और एकाग्रता के लिए" },
];

const FAQS = [
  { q: "शिव पूजा विधि में कौन सा दिन सबसे शुभ है?", a: "सोमवार शिव जी का विशेष दिन है। प्रत्येक सोमवार को शिव पूजा करना अत्यंत शुभ होता है। महाशिवरात्रि पर रात भर पूजा करने का विशेष महत्व है।" },
  { q: "शिवलिंग पर क्या नहीं चढ़ाना चाहिए?", a: "शिवलिंग पर हल्दी, केवड़ा, कुमकुम, तुलसी और नारियल पानी न चढ़ाएं। धतूरा, बिल्वपत्र, आक, भांग और सफेद फूल अत्यंत प्रिय हैं।" },
  { q: "महामृत्युंजय मंत्र का जप कितनी बार करना चाहिए?", a: "सामान्य पूजा में 11 या 21 बार। रोग निवारण के लिए 108 बार। पूर्ण संकल्प के साथ 1,25,000 जप (महा-जप अनुष्ठान) करने से मृत्युभय दूर होता है।" },
  { q: "शिवलिंग पर जल कैसे चढ़ाएं?", a: "ताम्बे के लोटे से पतली धारा में जल चढ़ाएं। जल की धारा अखंड रखें — टुकड़ों में न चढ़ाएं। 'ॐ नमः शिवाय' का जप करते रहें।" },
  { q: "घर पर शिवलिंग की स्थापना किस दिशा में करें?", a: "शिवलिंग को पूर्व या उत्तर दिशा में रखें। यदि घर में पहले से शिवलिंग है, तो उसे सोमवार को ही स्थापित किया गया होना चाहिए।" },
];

export default function ShivPujaVidhi() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [openStep, setOpenStep] = useState<number | null>(0);
  const [openFaq, setOpenFaq]   = useState<number | null>(null);

  useMeta(
    "Shiv Puja Vidhi — शिव पूजा विधि | Nityakarm-Verified मंत्र | 100% Free",
    "Shiv puja vidhi हिंदी में — Nityakarm-Pujapraksah verified मंत्र, जलाभिषेक विधि, बिल्वपत्र अर्पण और आरती। 100% मुफ्त। Claude AI voice गाइड उपलब्ध।",
    "/shiv-puja-vidhi"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": "Shiv Puja Vidhi — शिव पूजा विधि",
      "description": "घर पर शिव पूजा करने की सम्पूर्ण विधि — अभिषेक, बिल्वपत्र, मंत्र और आरती सहित।",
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

  const accentColor = "#6d28d9";
  const lightBg = "#faf5ff";
  const borderColor = "rgba(109,40,217,0.2)";

  return (
    <div style={{ background: lightBg, minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(109,40,217,0.08)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: accentColor, padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: accentColor, margin: 0, lineHeight: 1.2 }}>{tx("शिव पूजा विधि", "Shiv Puja Vidhi")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>SHIV PUJA VIDHI • STEP BY STEP</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20, overflow: "hidden",
          background: "linear-gradient(135deg,#7c3aed 0%,#4c1d95 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🔱</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>MAHADEVA • SHIVLINGA PUJA</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 24, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            {tx("शिव पूजा विधि", "Shiv Puja Vidhi")}<br />{tx("सम्पूर्ण अभिषेक", "Complete Abhishek")}
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 16px" }}>
            भोलेनाथ शिव की पूजा से मनोकामनाएं पूर्ण होती हैं। <strong>सोमवार को जलाभिषेक</strong> सर्वाधिक फलदायी है।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["समय", "20-30 मिनट"], ["दिन", "सोमवार"], ["मंत्र", "ॐ नमः शिवाय"], ["फल", "मनोकामना"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 10, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px", border: `1px solid ${borderColor}` }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#4c1d95", margin: "0 0 12px" }}>🛒 {tx("पूजा सामग्री सूची", "Puja Items List")}</h2>
          {SAMAGRI.map((row, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
              {row.map(item => (
                <div key={item} style={{ flex: 1, background: "#faf5ff", borderRadius: 8, padding: "6px 8px", border: `1px solid ${borderColor}` }}>
                  <p className="hindi-body" style={{ fontSize: 11, color: "#1f2937", margin: 0, lineHeight: 1.4 }}>✓ {item}</p>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px", border: `1px solid ${borderColor}` }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#4c1d95", margin: "0 0 12px" }}>📋 {tx("पूजा विधि — 8 चरण", "Puja Vidhi — 8 Steps")}</h2>
          {STEPS.map((s, i) => (
            <div key={i} style={{ marginBottom: 6, border: `1px solid ${borderColor}`, borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenStep(openStep === i ? null : i)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                  background: openStep === i ? "#faf5ff" : "#fff", border: "none", cursor: "pointer", textAlign: "left" }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: accentColor, display: "flex",
                  alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 16 }}>{s.icon}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 10, color: accentColor, fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 1px" }}>{tx("चरण", "Step")} {s.step}</p>
                  <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937", margin: 0 }}>{s.title}</p>
                </div>
                {openStep === i ? <ChevronUp className="w-4 h-4" style={{ color: "#9ca3af", flexShrink: 0 }} /> : <ChevronDown className="w-4 h-4" style={{ color: "#9ca3af", flexShrink: 0 }} />}
              </button>
              {openStep === i && (
                <div style={{ padding: "0 12px 12px", background: "#faf5ff" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{s.desc}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#faf5ff,#f3e8ff)",
          borderRadius: 16, padding: "16px", border: `1px solid ${borderColor}` }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#4c1d95", margin: "0 0 12px" }}>📿 शिव मंत्र</h2>
          {MANTRAS.map(m => (
            <div key={m.name} style={{ marginBottom: 12, background: "#fff", borderRadius: 12, padding: "12px 14px", border: `1px solid ${borderColor}` }}>
              <p className="hindi-body" style={{ fontSize: 11, color: accentColor, fontWeight: 700, margin: "0 0 4px" }}>{m.name}</p>
              <p className="hindi-title" style={{ fontSize: 13, color: "#4c1d95", fontWeight: 700, margin: "0 0 4px", lineHeight: 1.5 }}>{m.text}</p>
              <p style={{ fontSize: 10, color: "#9ca3af", margin: 0, fontFamily: "'Calibri','Carlito',sans-serif" }}>उपयोग: {m.use}</p>
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px", border: `1px solid ${borderColor}` }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#4c1d95", margin: "0 0 12px" }}>❓ अक्सर पूछे जाने वाले सवाल</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 8, border: `1px solid ${borderColor}`, borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  padding: "10px 12px", background: openFaq === i ? "#faf5ff" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.5 }}>{f.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} />}
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 12px 12px", background: "#faf5ff" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: `linear-gradient(135deg,${accentColor},#4c1d95)`,
          borderRadius: 16, padding: "18px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, margin: "0 0 6px" }}>
            🔱 शिव पूजा का व्यक्तिगत मार्गदर्शन
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>
            AI आचार्य से अपनी कुंडली के अनुसार शिव पूजा विधि, शुभ मुहूर्त और उपाय जानें।
          </p>
          <button onClick={() => navigate("/" as never)}
            style={{ background: "#fbbf24", color: "#4c1d95", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🤖 AI आचार्य से पूछें — Free
          </button>
        </div>

        <RelatedLinks exclude={["/shiv-puja-vidhi"]} limit={6} />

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
