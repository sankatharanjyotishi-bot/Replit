import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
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

const CAUSES = [
  { icon: "🪐", title: "सूर्य 9वें भाव में पीड़ित",   desc: "सूर्य पर राहु, शनि या केतु का प्रभाव हो तो पितृ दोष बनता है। पिता के साथ संबंध कठिन रहते हैं।" },
  { icon: "🌙", title: "चंद्र और राहु की युति",      desc: "चंद्र-राहु युति (ग्रहण योग) पित्र ऋण का संकेत देती है। माता-पिता के कर्मों का प्रभाव संतान पर पड़ता है।" },
  { icon: "🔵", title: "9वें भाव का स्वामी कमजोर",   desc: "नवम भाव का स्वामी नीच राशि में, अस्त या शत्रु राशि में हो तो पितृ दोष के योग बनते हैं।" },
  { icon: "🌀", title: "पूर्वजों के अपूर्ण कर्म",    desc: "पूर्वजों द्वारा किए गए अधूरे कर्म, ऋण या उनकी अतृप्त आत्माएं परिवार में पितृ दोष का कारण बनती हैं।" },
  { icon: "⚡", title: "श्राद्ध और तर्पण न करना",   desc: "पूर्वजों का श्राद्ध और पिंडदान न करने से भी पितृ दोष उत्पन्न होता है। यह परिवार में बाधाओं का कारण है।" },
];

const SYMPTOMS = [
  "विवाह में देरी या बाधाएं",
  "संतान प्राप्ति में कठिनाई",
  "व्यापार में बार-बार नुकसान",
  "परिवार में लगातार रोग",
  "घर में क्लेश और अशांति",
  "पिता और पुत्र में मतभेद",
  "आर्थिक उन्नति में रुकावटें",
  "बुरे सपने आना",
];

const UPAY = [
  { icon: "🌊", title: "पितृ तर्पण",           desc: "अमावस्या के दिन पवित्र नदी (गंगा, यमुना, गोदावरी) पर जाकर पूर्वजों को तर्पण दें। जल में काले तिल, जौ और कुश मिलाकर 'ॐ पितृभ्यः नमः' बोलते हुए अर्पित करें।", day: "अमावस्या" },
  { icon: "🍚", title: "पिंड दान",              desc: "गया (बिहार), हरिद्वार, प्रयागराज या पुष्कर में पिंड दान करें। यह पितृ दोष का सबसे प्रभावी और स्थायी निवारण है।", day: "पितृपक्ष" },
  { icon: "🕊️", title: "श्राद्ध कर्म",          desc: "पितृपक्ष (श्राद्ध पक्ष) में 16 दिनों तक पूर्वजों की मृत्यु तिथि पर श्राद्ध करें। ब्राह्मण भोज और दान करें।", day: "भाद्रपद कृष्ण पक्ष" },
  { icon: "🌿", title: "पीपल पूजा",             desc: "प्रत्येक शनिवार और अमावस्या को पीपल के वृक्ष में जल अर्पित करें। सूर्योदय से पहले 'ॐ नमः शिवाय' बोलते हुए 108 बार परिक्रमा करें।", day: "शनिवार + अमावस्या" },
  { icon: "🐦", title: "कौए को भोजन",           desc: "प्रतिदिन कौए को रोटी, चावल या बचा हुआ भोजन दें। कौआ पितरों का प्रतीक माना जाता है। इससे पितृ दोष कम होता है।", day: "प्रतिदिन" },
  { icon: "🙏", title: "पितृ मंत्र जप",         desc: "पितृ मंत्र — 'ॐ पितृभ्यो नमः' — प्रतिदिन 108 बार जप करें। विशेष रूप से अमावस्या और पितृपक्ष में जप का विशेष महत्व है।", day: "प्रतिदिन" },
  { icon: "💧", title: "गाय को चारा और जल",    desc: "प्रतिदिन गाय को हरा चारा और जल दें। गाय पूर्वजों से जुड़ी है — इनकी सेवा से पितृ ऋण कम होता है।", day: "प्रतिदिन" },
  { icon: "📿", title: "विष्णु सहस्रनाम पाठ",  desc: "प्रत्येक एकादशी को विष्णु सहस्रनाम का पाठ करें और पूर्वजों को समर्पित करें। भगवान विष्णु पितरों के रक्षक माने जाते हैं।", day: "एकादशी" },
];

const FAQS = [
  { q: "पितृ दोष कैसे पता चलता है?", a: "जन्म कुंडली में सूर्य, नवम भाव या नवमेश पर राहु, शनि, केतु का प्रभाव होने पर पितृ दोष बनता है। लक्षणों में विवाह-बाधा, संतान-बाधा और आर्थिक परेशानियाँ शामिल हैं। Free Kundli से जांचें।" },
  { q: "पितृ दोष निवारण के लिए सबसे महत्वपूर्ण तीर्थ कौन-सा है?", a: "गया (बिहार) पितृ दोष निवारण का सबसे पवित्र तीर्थ है। इसके अलावा हरिद्वार, प्रयागराज, पुष्कर और रामेश्वरम में भी पिंड दान किया जाता है।" },
  { q: "पितृ दोष उपाय में श्राद्ध क्या होता है?", a: "श्राद्ध पितरों की आत्मा की शांति के लिए किया जाने वाला कर्मकांड है। इसमें ब्राह्मण भोज, पिंड दान, तर्पण और दान-दक्षिणा शामिल होते हैं। पितृपक्ष में 16 दिन श्राद्ध का विशेष महत्व है।" },
  { q: "पितृ दोष क्या शादी को रोकता है?", a: "हाँ, पितृ दोष विवाह में देरी का एक प्रमुख कारण हो सकता है। कुंडली में पितृ दोष होने पर विवाह के योग बनते-बिगड़ते रहते हैं। नियमित उपाय और श्राद्ध से यह दोष शांत किया जा सकता है।" },
  { q: "पितृपक्ष में कितने दिन श्राद्ध करना चाहिए?", a: "पितृपक्ष भाद्रपद शुक्ल पूर्णिमा से आश्विन अमावस्या तक 16 दिन होता है। पूर्वज की मृत्यु तिथि पर श्राद्ध करना सबसे उत्तम है। यदि तिथि याद न हो तो अमावस्या (सर्वपितृ अमावस्या) पर करें।" },
];

export default function PitraDosha() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [openUpay, setOpenUpay] = useState<number | null>(0);
  const [openFaq, setOpenFaq]   = useState<number | null>(null);

  useMeta(
    "Pitra Dosha Upay — पितृ दोष उपाय | 100% Free | Fear-Free | Sankatharan",
    "Pitra Dosha upay हिंदी में — verified उपाय, श्राद्ध, तर्पण, पिंड दान। डर नहीं — शिक्षाप्रद दृष्टिकोण। 100% मुफ्त kundli check + Claude AI परामर्श।",
    "/pitra-dosha"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/pitra-dosha",
      "name": "Pitra Dosha Upay — पितृ दोष उपाय | Sankatharan",
      "description": "पितृ दोष के लक्षण, कारण और 8 प्रभावी निवारण उपाय। श्राद्ध, तर्पण, पिंड दान।",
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
    <div style={{ background: "#fefce8", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(161,98,7,0.1)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#92400e", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#92400e", margin: 0, lineHeight: 1.2 }}>{tx("पितृ दोष उपाय", "Pitra Dosha Remedies")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>PITRA DOSHA UPAY • NIVARAN</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20,
          background: "linear-gradient(135deg,#92400e 0%,#78350f 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🕊️</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>PITRU PAKSHA • SHRADDHA • TARPAN</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 24, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            पितृ दोष<br />उपाय और निवारण
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 16px" }}>
            जब पूर्वजों की आत्मा तृप्त नहीं होती या उनके ऋण अधूरे रहते हैं, तब <strong>पितृ दोष</strong> उत्पन्न होता है।
            उचित उपाय से यह दोष शांत किया जा सकता है।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["कारण", "5 प्रकार"], ["उपाय", "8 विधियाँ"], ["तीर्थ", "गया-हरिद्वार"], ["समय", "पितृपक्ष"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 10, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Causes */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(161,98,7,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#92400e", margin: "0 0 12px" }}>🪐 पितृ दोष के कारण</h2>
          {CAUSES.map(c => (
            <div key={c.title} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "#fefce8", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
                border: "1px solid rgba(161,98,7,0.2)" }}>{c.icon}</div>
              <div style={{ flex: 1 }}>
                <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937", margin: "0 0 2px" }}>{c.title}</p>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.5 }}>{c.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Symptoms */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(161,98,7,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#92400e", margin: "0 0 12px" }}>⚠️ पितृ दोष के लक्षण</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {SYMPTOMS.map(s => (
              <div key={s} style={{ background: "#fefce8", borderRadius: 10, padding: "8px 10px",
                border: "1px solid rgba(161,98,7,0.15)" }}>
                <p className="hindi-body" style={{ fontSize: 12, color: "#1f2937", margin: 0, lineHeight: 1.4 }}>• {s}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Upay */}
        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#fefce8,#fef3c7)",
          borderRadius: 16, padding: "16px", border: "1px solid rgba(161,98,7,0.2)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#92400e", margin: "0 0 12px" }}>🧿 निवारण उपाय</h2>
          {UPAY.map((u, i) => (
            <div key={i} style={{ marginBottom: 6, border: "1px solid rgba(161,98,7,0.15)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenUpay(openUpay === i ? null : i)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                  background: openUpay === i ? "#fefce8" : "#fff", border: "none", cursor: "pointer", textAlign: "left" }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: "#92400e", display: "flex",
                  alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 16 }}>{u.icon}</div>
                <div style={{ flex: 1 }}>
                  <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937", margin: "0 0 2px" }}>{u.title}</p>
                  <p style={{ fontSize: 10, color: "#d97706", fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, margin: 0 }}>{u.day}</p>
                </div>
                {openUpay === i ? <ChevronUp className="w-4 h-4" style={{ color: "#9ca3af", flexShrink: 0 }} /> : <ChevronDown className="w-4 h-4" style={{ color: "#9ca3af", flexShrink: 0 }} />}
              </button>
              {openUpay === i && (
                <div style={{ padding: "0 12px 12px", background: "#fefce8" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{u.desc}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(161,98,7,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#92400e", margin: "0 0 12px" }}>❓ अक्सर पूछे जाने वाले सवाल</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 8, border: "1px solid rgba(161,98,7,0.12)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  padding: "10px 12px", background: openFaq === i ? "#fefce8" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.5 }}>{f.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} />}
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 12px 12px", background: "#fefce8" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#92400e,#78350f)",
          borderRadius: 16, padding: "18px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, margin: "0 0 6px" }}>
            🔭 अपनी कुंडली में पितृ दोष जांचें
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>
            Free Kundli बनाएं और AI आचार्य से जानें — पितृ दोष है या नहीं, और आपके लिए सबसे उचित उपाय।
          </p>
          <button onClick={() => navigate("/free-kundli" as never)}
            style={{ background: "#fbbf24", color: "#78350f", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🔭 Free Kundli बनाएं
          </button>
        </div>

        <div style={{ margin: "16px 16px 0" }}>
          <button
            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("🕊️ पितृ दोष की पूरी जानकारी — संकटहरण पर:\nhttps://www.sankatharan.in/pitra-dosha\n\n✅ Verified उपाय | 100% मुफ्त | Claude AI परामर्श")}`, "_blank")}
            style={{ width: "100%", background: "#25d366", color: "#fff", border: "none",
              borderRadius: 14, padding: "13px", cursor: "pointer", fontFamily: "inherit",
              fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center",
              justifyContent: "center", gap: 8, boxShadow: "0 2px 12px rgba(37,211,102,0.3)" }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <span className="hindi-body">WhatsApp पर शेयर करें</span>
          </button>
        </div>

        <RelatedLinks exclude={["/pitra-dosha"]} limit={6} />

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(161,98,7,0.1)", zIndex: 100, maxWidth: 500, margin: "0 auto",
          boxShadow: "0 -4px 20px rgba(161,98,7,0.1)" }}>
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
