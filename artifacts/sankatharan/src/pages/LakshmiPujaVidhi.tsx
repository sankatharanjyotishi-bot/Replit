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
  { step: "01", title: "स्नान और वस्त्र",   desc: "शुक्रवार को सूर्योदय के बाद स्नान करें। लाल, पीले या गुलाबी वस्त्र पहनें। सफाई रखें — मां लक्ष्मी स्वच्छता में वास करती हैं।", icon: "✨" },
  { step: "02", title: "पूजा स्थल तैयारी", desc: "लाल वस्त्र पर लक्ष्मी माता की मूर्ति/चित्र रखें। सामने एक कलश स्थापित करें। गणेश जी की मूर्ति भी रखें — पहले गणेश पूजा करें।", icon: "🏺" },
  { step: "03", title: "गणेश पूजा",         desc: "किसी भी पूजा से पहले गणेश जी की पूजा आवश्यक है। 'ॐ गं गणपतये नमः' बोलते हुए गणेश जी को फूल और मोदक अर्पित करें।", icon: "🐘" },
  { step: "04", title: "लक्ष्मी का आवाहन",  desc: "माता लक्ष्मी को आमंत्रित करें: 'ॐ श्रीं महालक्ष्म्यै नमः। हे मां! पधारें और घर में स्थायी वास करें।' कमल पुष्प अर्पित करें।", icon: "🪷" },
  { step: "05", title: "षोडशोपचार पूजा",   desc: "चंदन, हल्दी, कुमकुम, कमल के फूल, धूप, दीप, नैवेद्य (खीर, मिठाई) अर्पित करें। प्रत्येक में 'ॐ श्रीं लक्ष्म्यै नमः' बोलें।", icon: "🌸" },
  { step: "06", title: "श्री सूक्त पाठ",    desc: "श्री सूक्त (ऋग्वेद) का पाठ करें या लक्ष्मी स्तोत्र पढ़ें। मंत्र जप — 'ॐ श्रीं महालक्ष्म्यै नमः' — 108 बार करें।", icon: "📿" },
  { step: "07", title: "आरती",              desc: "लक्ष्मी माता की आरती करें। 'ॐ जय लक्ष्मी माता' गाएं। घी का दीपक जलाकर पूरे घर में घुमाएं — समृद्धि बढ़ती है।", icon: "🪔" },
  { step: "08", title: "प्रसाद और प्रार्थना", desc: "खीर और मिठाई का प्रसाद बांटें। माता से धन, सुख और समृद्धि की प्रार्थना करें। पूजा के बाद घर में दीपक जलाए रखें।", icon: "🙏" },
];

const SAMAGRI = [
  ["लक्ष्मी माता की मूर्ति/चित्र", "कमल के फूल (ताजे/कृत्रिम)", "लाल वस्त्र"],
  ["हल्दी और कुमकुम", "कौड़ियाँ (7 या 11)", "श्री यंत्र (वैकल्पिक)"],
  ["खीर और मिठाई", "घी का दीपक", "अगरबत्ती (खुशबूदार)"],
  ["कमलगट्टा माला", "चांदी/तांबे का सिक्का", "नारियल"],
  ["पीले-गुलाबी फूल", "चंदन", "केसर"],
];

const MANTRAS = [
  { name: "मूल मंत्र", text: "ॐ श्रीं महालक्ष्म्यै नमः", use: "सभी पूजा में — धन लाभ के लिए" },
  { name: "श्री मंत्र", text: "ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॐ श्रीं ह्रीं श्रीं महालक्ष्म्यै नमः", use: "विशेष अनुष्ठान और समृद्धि के लिए" },
  { name: "कनकधारा मंत्र", text: "अङ्गं हरेः पुलकभूषणमाश्रयन्ती भृङ्गाङ्गनेव मुकुलाभरणं तमालम्। अङ्गीकृताखिलविभूतिरपाङ्गलीला माङ्गल्यदास्तु मम मङ्गलदेवतायाः॥", use: "धन की वर्षा के लिए — विशेष शुक्रवार को" },
  { name: "लक्ष्मी गायत्री", text: "ॐ महालक्ष्म्यै विद्महे विष्णुप्रियायै धीमहि तन्नो लक्ष्मीः प्रचोदयात्॥", use: "ध्यान और एकाग्रता के लिए" },
];

const FAQS = [
  { q: "लक्ष्मी पूजा विधि के लिए सबसे शुभ दिन कौन-सा है?", a: "शुक्रवार लक्ष्मी माता का विशेष दिन है। दीपावली पर लक्ष्मी पूजा सर्वाधिक महत्वपूर्ण है। प्रत्येक अमावस्या और कोजागरी पूर्णिमा पर भी विशेष पूजा होती है।" },
  { q: "लक्ष्मी माता को कौन सा प्रसाद पसंद है?", a: "खीर, मिश्री, मखाने की खीर, बर्फी और केसर से बनी मिठाइयाँ लक्ष्मी माता को प्रिय हैं। कमल का फूल अर्पण विशेष शुभ होता है।" },
  { q: "घर में लक्ष्मी माता कब नहीं आतीं?", a: "जहाँ घर गंदा हो, कलह हो, दरिद्रता का रोना हो, या रात में झाड़ू लगाई जाती हो — वहाँ लक्ष्मी निवास नहीं करतीं। साफ-सुथरा घर और सकारात्मक वातावरण जरूरी है।" },
  { q: "श्री यंत्र की स्थापना कैसे करें?", a: "श्री यंत्र को पूर्व दिशा में, लाल वस्त्र पर, गुलाब जल से शुद्ध करके स्थापित करें। प्रतिदिन 'ॐ श्रीं महालक्ष्म्यै नमः' का जप करें।" },
  { q: "दीपावली की लक्ष्मी पूजा कब करें?", a: "दीपावली के दिन प्रदोष काल (सूर्यास्त के बाद) में पूजा करें। स्थिर लग्न में पूजा करना सबसे शुभ माना जाता है। पंचांग से शुभ मुहूर्त देखें।" },
];

export default function LakshmiPujaVidhi() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [openStep, setOpenStep] = useState<number | null>(0);
  const [openFaq, setOpenFaq]   = useState<number | null>(null);

  useMeta(
    "Lakshmi Puja Vidhi — लक्ष्मी पूजा विधि | Nityakarm-Verified | 100% Free",
    "Lakshmi puja vidhi हिंदी में — Nityakarm-Pujapraksah verified श्री सूक्त, मंत्र, आरती और दीपावली पूजा विधि। 100% मुफ्त। Claude AI voice आचार्य।",
    "/lakshmi-puja-vidhi"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": "Lakshmi Puja Vidhi — लक्ष्मी पूजा विधि",
      "description": "घर पर लक्ष्मी पूजा करने की सम्पूर्ण विधि — श्री सूक्त, मंत्र, आरती और सामग्री सहित।",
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

  const accent = "#d97706";
  const light  = "#fffbeb";
  const border = "rgba(217,119,6,0.2)";

  return (
    <div style={{ background: light, minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: `1px solid ${border}`, position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: accent, padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: accent, margin: 0, lineHeight: 1.2 }}>{tx("लक्ष्मी पूजा विधि", "Lakshmi Puja Vidhi")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>LAKSHMI PUJA VIDHI • STEP BY STEP</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20, overflow: "hidden",
          background: "linear-gradient(135deg,#d97706 0%,#b45309 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🪷</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>DHAN LAKSHMI • DHANLABH PUJA</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 24, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            {tx("लक्ष्मी पूजा विधि", "Lakshmi Puja Vidhi")}<br />{tx("धन, सुख, समृद्धि", "Wealth, Joy, Prosperity")}
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 16px" }}>
            माँ लक्ष्मी की विधिवत पूजा से घर में <strong>धन, सुख और समृद्धि</strong> आती है।
            शुक्रवार और दीपावली पर विशेष महत्व।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["समय", "20-30 मिनट"], ["दिन", "शुक्रवार"], ["मंत्र", "ॐ श्रीं"], ["फल", "धन-लाभ"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 10, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px", border }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#92400e", margin: "0 0 12px" }}>🛒 {tx("पूजा सामग्री", "Puja Items")}</h2>
          {SAMAGRI.map((row, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
              {row.map(item => (
                <div key={item} style={{ flex: 1, background: light, borderRadius: 8, padding: "6px 8px", border }}>
                  <p className="hindi-body" style={{ fontSize: 11, color: "#1f2937", margin: 0, lineHeight: 1.4 }}>✓ {item}</p>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px", border }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#92400e", margin: "0 0 12px" }}>📋 {tx("पूजा विधि — 8 चरण", "Puja Vidhi — 8 Steps")}</h2>
          {STEPS.map((s, i) => (
            <div key={i} style={{ marginBottom: 6, border, borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenStep(openStep === i ? null : i)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                  background: openStep === i ? light : "#fff", border: "none", cursor: "pointer", textAlign: "left" }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: accent, display: "flex",
                  alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 16 }}>{s.icon}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 10, color: accent, fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 700, margin: "0 0 1px" }}>{tx("चरण", "Step")} {s.step}</p>
                  <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937", margin: 0 }}>{s.title}</p>
                </div>
                {openStep === i ? <ChevronUp className="w-4 h-4" style={{ color: "#9ca3af", flexShrink: 0 }} /> : <ChevronDown className="w-4 h-4" style={{ color: "#9ca3af", flexShrink: 0 }} />}
              </button>
              {openStep === i && (
                <div style={{ padding: "0 12px 12px", background: light }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{s.desc}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: `linear-gradient(135deg,${light},#fef3c7)`, borderRadius: 16, padding: "16px", border }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#92400e", margin: "0 0 12px" }}>📿 लक्ष्मी मंत्र</h2>
          {MANTRAS.map(m => (
            <div key={m.name} style={{ marginBottom: 12, background: "#fff", borderRadius: 12, padding: "12px 14px", border }}>
              <p className="hindi-body" style={{ fontSize: 11, color: accent, fontWeight: 700, margin: "0 0 4px" }}>{m.name}</p>
              <p className="hindi-title" style={{ fontSize: 13, color: "#92400e", fontWeight: 700, margin: "0 0 4px", lineHeight: 1.5 }}>{m.text}</p>
              <p style={{ fontSize: 10, color: "#9ca3af", margin: 0, fontFamily: "'Calibri','Carlito',sans-serif" }}>उपयोग: {m.use}</p>
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px", border }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#92400e", margin: "0 0 12px" }}>❓ अक्सर पूछे जाने वाले सवाल</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 8, border, borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  padding: "10px 12px", background: openFaq === i ? light : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.5 }}>{f.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} />}
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 12px 12px", background: light }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: `linear-gradient(135deg,${accent},#b45309)`, borderRadius: 16, padding: "18px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, margin: "0 0 6px" }}>🪷 व्यक्तिगत धन-लाभ उपाय जानें</p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>
            AI आचार्य से अपनी कुंडली के आधार पर धन-लक्ष्मी के विशेष उपाय और पूजा मुहूर्त जानें।
          </p>
          <button onClick={() => navigate("/" as never)}
            style={{ background: "#fbbf24", color: "#92400e", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🤖 AI आचार्य से पूछें — Free
          </button>
        </div>

        <RelatedLinks exclude={["/lakshmi-puja-vidhi"]} limit={6} />

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: border, zIndex: 100, maxWidth: 500, margin: "0 auto", boxShadow: "0 -4px 20px rgba(217,119,6,0.1)" }}>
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
