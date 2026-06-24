import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import RelatedLinks from "@/components/RelatedLinks";
import { useLang } from "../hooks/useLang";

const NAV = [
  { id: "home",    label: "होम",    icon: "🏠", href: "/" },
  { id: "ai",      label: "AI",     icon: "🤖", href: "/ai-acharya" },
  { id: "kundli",  label: "कुंडली", icon: "♈", href: "/free-kundli" },
  { id: "panchang",label: "पंचांग", icon: "📅", href: "/panchang" },
  { id: "upay",    label: "उपाय",   icon: "🧿", href: "/upay" },
  { id: "profile", label: "प्रोफाइल",icon: "👤", href: "/profile" },
];

const MONTHS = [
  { m: "जनवरी 2026",   career: "नई जिम्मेदारियाँ — वरिष्ठों का सहयोग मिलेगा।",    love: "रिश्तों में मिठास। पुराने प्रेम से मुलाकात संभव।",   health: "ऊर्जा अच्छी। सिरदर्द से बचें।",            money: "अप्रत्याशित व्यय — बजट में रहें।",           luck: "⭐⭐⭐",   color: "#ef4444" },
  { m: "फरवरी 2026",   career: "पदोन्नति के संकेत। नेटवर्किंग फायदेमंद।",            love: "प्रेम में प्रगति। विवाह के प्रस्ताव संभव।",          health: "नियमित व्यायाम करें।",                         money: "आय में वृद्धि के योग।",                         luck: "⭐⭐⭐⭐", color: "#f97316" },
  { m: "मार्च 2026",   career: "व्यापार में विस्तार। नई साझेदारी शुभ।",              love: "वैवाहिक जीवन में सुधार। नया रोमांस।",               health: "मंगल ऊर्जा — खेल-कूद में रुचि।",               money: "निवेश शुभ। शेयर में सावधानी।",                  luck: "⭐⭐⭐⭐⭐",color: "#22c55e" },
  { m: "अप्रैल 2026",  career: "गुरु कर्क में — व्यापार के नए द्वार खुलेंगे।",       love: "प्रेम में आनंद। परिवार का आशीर्वाद।",               health: "संतुलित आहार लें।",                            money: "विदेश से आय के योग।",                           luck: "⭐⭐⭐⭐⭐",color: "#22c55e" },
  { m: "मई 2026",      career: "प्रतिस्पर्धा बढ़ेगी। स्वयं पर विश्वास रखें।",       love: "मतभेद संभव — संवाद रखें।",                          health: "रक्तचाप पर ध्यान दें।",                        money: "ऋण से बचें। मितव्ययिता जरूरी।",                 luck: "⭐⭐⭐",   color: "#eab308" },
  { m: "जून 2026",     career: "गुरु उच्च — सर्वश्रेष्ठ करियर माह।",                love: "विवाह के शुभ योग। अविवाहितों के लिए उत्तम।",        health: "ऊर्जा चरम पर।",                                money: "धन लाभ। पुराना बकाया मिलेगा।",                  luck: "⭐⭐⭐⭐⭐",color: "#22c55e" },
  { m: "जुलाई 2026",   career: "नई परियोजनाएं। विदेश यात्रा संभव।",                  love: "रिश्तों में स्थिरता।",                               health: "अति परिश्रम से बचें।",                         money: "स्थिर आय।",                                     luck: "⭐⭐⭐⭐", color: "#f97316" },
  { m: "अगस्त 2026",   career: "बाधाएं आ सकती हैं — धैर्य रखें।",                   love: "थोड़े तनाव संभव — समझ से हल होंगे।",                health: "पेट संबंधी समस्याएं — सात्विक आहार लें।",       money: "व्यय नियंत्रित रखें।",                          luck: "⭐⭐⭐",   color: "#eab308" },
  { m: "सितंबर 2026",  career: "सफलता का दौर लौटेगा।",                               love: "प्रेम में नई ऊर्जा।",                                health: "स्वास्थ्य में सुधार।",                         money: "निवेश के अच्छे अवसर।",                          luck: "⭐⭐⭐⭐", color: "#f97316" },
  { m: "अक्टूबर 2026", career: "पदोन्नति और मान-सम्मान।",                            love: "विवाह का शुभ समय।",                                  health: "ऊर्जावान रहेंगे।",                             money: "नए अनुबंध से धन लाभ।",                          luck: "⭐⭐⭐⭐⭐",color: "#22c55e" },
  { m: "नवंबर 2026",   career: "नेतृत्व के अवसर। टीम का समर्थन।",                   love: "पारिवारिक समारोह। खुशियाँ।",                         health: "हल्के व्यायाम पर ध्यान दें।",                  money: "बोनस और अतिरिक्त आय।",                         luck: "⭐⭐⭐⭐", color: "#f97316" },
  { m: "दिसंबर 2026",  career: "वर्ष का अंत शुभ। आगामी वर्ष की तैयारी।",            love: "उत्सव और परिवार के साथ समय।",                       health: "सर्दी-जुकाम से बचाव।",                         money: "वर्ष भर की बचत का फल।",                         luck: "⭐⭐⭐⭐", color: "#f97316" },
];

const FAQS = [
  { q: "2026 में मेष राशि के लिए सबसे अच्छा महीना कौन-सा है?", a: "मार्च, जून और अक्टूबर 2026 मेष राशि के लिए सर्वश्रेष्ठ महीने हैं। गुरु का कर्क में उच्च होना (जून से) मेष राशि के लिए विशेष शुभ है।" },
  { q: "2026 में मेष राशि का विवाह कब होगा?", a: "फरवरी, जून और अक्टूबर 2026 में विवाह के शुभ योग हैं। विस्तृत मुहूर्त के लिए संकटहरण पर पंडित जी से परामर्श लें।" },
  { q: "2026 में मेष राशि की आर्थिक स्थिति कैसी रहेगी?", a: "2026 में मेष राशि की आर्थिक स्थिति मिश्रित रहेगी। अप्रैल-जून और अक्टूबर-नवंबर में धन लाभ के योग हैं। निवेश सोच-समझकर करें।" },
  { q: "2026 में मेष राशि का लकी नंबर क्या है?", a: "2026 में मेष राशि के लिए लकी नंबर 9, 1 और 3 हैं। लकी रंग लाल और सुनहरा। लकी दिन मंगलवार और रविवार।" },
  { q: "मेष राशि के जातक 2026 में क्या उपाय करें?", a: "मंगलवार को हनुमान जी की पूजा, लाल मूंगा धारण, मंगल मंत्र का जप, और प्रत्येक मंगलवार उपवास रखें। इससे मंगल और शनि दोनों का प्रभाव अनुकूल रहेगा।" },
];

export default function MeshRashi2026() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [openMonth, setOpenMonth] = useState<number | null>(0);
  const [openFaq, setOpenFaq]     = useState<number | null>(null);

  useMeta(
    "Mesh Rashi 2026 — मेष राशि 2026 भविष्यवाणी | Sankatharan",
    "Mesh Rashi 2026 — मेष राशि का पूरा वार्षिक राशिफल। करियर, प्रेम, स्वास्थ्य, आर्थिक स्थिति और मासिक भविष्यवाणी। शनि, गुरु और राहु का प्रभाव।",
    "/mesh-rashi-2026"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/mesh-rashi-2026",
      "name": "Mesh Rashi 2026 — मेष राशि 2026 वार्षिक राशिफल | Sankatharan",
      "description": "Mesh Rashi 2026 (Aries horoscope 2026) — करियर, प्रेम, स्वास्थ्य, धन और मासिक भविष्यवाणी। शनि-गुरु-राहु का सम्पूर्ण प्रभाव विश्लेषण।",
      "inLanguage": "hi"
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": FAQS.map(f => ({
        "@type": "Question",
        "name": f.q,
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
          <button onClick={() => navigate(-1 as never)} style={{ background: "none", border: "none",
            cursor: "pointer", color: "#7f1d1d", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#7f1d1d", margin: 0, lineHeight: 1.2 }}>
              {tx("मेष राशि 2026", "Aries 2026")}
            </p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              MESH RASHI 2026 • ARIES HOROSCOPE
            </p>
          </div>
        </div>

        {/* Hero */}
        <div style={{ margin: "16px 16px 0", borderRadius: 20, overflow: "hidden",
          background: "linear-gradient(135deg,#dc2626 0%,#7f1d1d 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 10, right: 16, fontSize: 64, opacity: 0.18 }}>♈</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)", fontFamily: "'Calibri','Carlito',sans-serif",
            fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>ARIES • 2026 ANNUAL HOROSCOPE</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 24, fontWeight: 900, lineHeight: 1.25, margin: "0 0 12px" }}>
            मेष राशि 2026<br />वार्षिक भविष्यवाणी
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 16px" }}>
            21 मार्च – 19 अप्रैल जन्मे जातक। स्वामी ग्रह: <strong>मंगल</strong>।<br />
            2026 में <strong>शनि मीन में</strong> (12वाँ भाव) + <strong>गुरु जून से कर्क में उच्च</strong> — मिश्रित लेकिन कुल शुभ वर्ष।
          </p>
          <div style={{ display: "flex", gap: 10 }}>
            {[["करियर", "⭐⭐⭐⭐"], ["प्रेम", "⭐⭐⭐⭐"], ["स्वास्थ्य", "⭐⭐⭐"], ["धन", "⭐⭐⭐⭐"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.15)", borderRadius: 10, padding: "6px 10px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p style={{ color: "#fff", fontSize: 10, margin: 0 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Graha Impact */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(185,28,28,0.1)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            🪐 2026 के प्रमुख ग्रह प्रभाव
          </h2>
          {[
            { planet: "शनि", pos: "मीन (12वाँ भाव)", effect: "व्यय वृद्धि, आध्यात्मिक रुचि, एकांत में लाभ। साढ़ेसाती नहीं लेकिन सावधानी जरूरी।", icon: "🪐", good: false },
            { planet: "गुरु (जनवरी-जून)", pos: "मिथुन (3रा भाव)", effect: "पराक्रम और साहस में वृद्धि। छोटी यात्राएं लाभदायक। भाई-बहन से सहयोग।", icon: "🌟", good: true },
            { planet: "गुरु (जून-दिसंबर)", pos: "कर्क उच्च (4था भाव)", effect: "घर, वाहन, माता का सुख। संपत्ति लाभ। मानसिक शांति। सर्वश्रेष्ठ समय।", icon: "✨", good: true },
            { planet: "राहु", pos: "मिथुन (3रा भाव)", effect: "विदेश यात्रा के योग। मीडिया और संचार में सफलता। साहसिक निर्णय फायदेमंद।", icon: "🌀", good: true },
            { planet: "मंगल (स्वामी)", pos: "विभिन्न राशियों में भ्रमण", effect: "अपने स्वामी ग्रह को प्रत्येक मंगलवार हनुमान जी की पूजा से बलवान करें।", icon: "🔴", good: true },
          ].map(g => (
            <div key={g.planet} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                background: g.good ? "#dcfce7" : "#fee2e2", fontSize: 18 }}>{g.icon}</div>
              <div style={{ flex: 1 }}>
                <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937", margin: "0 0 2px" }}>
                  {g.planet} — <span style={{ color: "#6b7280", fontWeight: 500 }}>{g.pos}</span>
                </p>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.5 }}>{g.effect}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Monthly Forecast */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(185,28,28,0.1)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            📅 मासिक राशिफल 2026
          </h2>
          {MONTHS.map((mo, i) => (
            <div key={mo.m} style={{ marginBottom: 6, border: "1px solid rgba(185,28,28,0.1)", borderRadius: 12, overflow: "hidden" }}>
              <button
                onClick={() => setOpenMonth(openMonth === i ? null : i)}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 12px", background: openMonth === i ? "#fef2f2" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: mo.color, flexShrink: 0 }} />
                  <span className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#1f2937" }}>{mo.m}</span>
                  <span style={{ fontSize: 11 }}>{mo.luck}</span>
                </div>
                {openMonth === i ? <ChevronUp className="w-4 h-4" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4" style={{ color: "#9ca3af" }} />}
              </button>
              {openMonth === i && (
                <div style={{ padding: "0 12px 12px", background: "#fef2f2" }}>
                  {[["💼 करियर", mo.career], ["❤️ प्रेम", mo.love], ["💚 स्वास्थ्य", mo.health], ["💰 धन", mo.money]].map(([label, val]) => (
                    <div key={label as string} style={{ marginTop: 8 }}>
                      <p className="hindi-body" style={{ fontSize: 11, fontWeight: 700, color: "#7f1d1d", margin: "0 0 2px" }}>{label as string}</p>
                      <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.5 }}>{val as string}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Remedies */}
        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#fff7ed,#fef2f2)",
          borderRadius: 16, padding: "16px", border: "1px solid rgba(251,146,60,0.3)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            🧿 मेष राशि 2026 — विशेष उपाय
          </h2>
          {[
            { icon: "🙏", text: "प्रत्येक मंगलवार हनुमान चालीसा + बजरंग बाण पाठ", when: "मंगलवार" },
            { icon: "📿", text: "मंगल मंत्र: ॐ क्रां क्रीं क्रौं सः भौमाय नमः — 108 बार जप", when: "प्रतिदिन" },
            { icon: "💎", text: "लाल मूंगा (Red Coral) धारण करें — सोने में, अनामिका उंगली", when: "मंगलवार" },
            { icon: "🌿", text: "मसूर की दाल का दान — मंगलवार को गरीबों को", when: "मंगलवार" },
            { icon: "🕯️", text: "शनिवार को सरसों के तेल का दीपक — शनि प्रभाव कम होगा", when: "शनिवार" },
            { icon: "🍌", text: "गुरुवार को केले का प्रसाद — गुरु बल से करियर उन्नति", when: "गुरुवार" },
          ].map(u => (
            <div key={u.text} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "#fff", display: "flex",
                alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0,
                border: "1px solid rgba(185,28,28,0.15)" }}>{u.icon}</div>
              <div style={{ flex: 1 }}>
                <p className="hindi-body" style={{ fontSize: 12, color: "#1f2937", margin: "0 0 2px", lineHeight: 1.5 }}>{u.text}</p>
                <p style={{ fontSize: 10, color: "#f97316", fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, margin: 0 }}>{u.when}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Lucky details */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(185,28,28,0.1)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            🍀 मेष राशि 2026 — शुभ जानकारी
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              ["शुभ रंग", "लाल, सुनहरा, केसरिया"],
              ["शुभ अंक", "9, 1, 3"],
              ["शुभ दिन", "मंगलवार, रविवार"],
              ["शुभ रत्न", "लाल मूंगा (Red Coral)"],
              ["शुभ देवता", "हनुमान जी, मंगल देव"],
              ["शुभ मंत्र", "ॐ अं अंगारकाय नमः"],
              ["शुभ माह", "मार्च, जून, अक्टूबर"],
              ["लकी दिशा", "दक्षिण और पूर्व"],
            ].map(([k, v]) => (
              <div key={k} style={{ background: "#fef2f2", borderRadius: 10, padding: "8px 10px" }}>
                <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: "0 0 2px", fontWeight: 600 }}>{k}</p>
                <p className="hindi-title" style={{ fontSize: 12, color: "#7f1d1d", margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(185,28,28,0.1)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", margin: "0 0 12px" }}>
            ❓ अक्सर पूछे जाने वाले सवाल
          </h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 8, border: "1px solid rgba(185,28,28,0.1)", borderRadius: 12, overflow: "hidden" }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  padding: "10px 12px", background: openFaq === i ? "#fef2f2" : "#fff",
                  border: "none", cursor: "pointer", textAlign: "left", gap: 8 }}>
                <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", lineHeight: 1.5 }}>{f.q}</span>
                {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} /> : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "#9ca3af" }} />}
              </button>
              {openFaq === i && (
                <div style={{ padding: "0 12px 12px", background: "#fef2f2" }}>
                  <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#7f1d1d,#991b1b)",
          borderRadius: 16, padding: "18px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, margin: "0 0 6px" }}>
            🔮 व्यक्तिगत मेष राशि भविष्यवाणी चाहिए?
          </p>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>
            AI आचार्य से अपनी जन्म कुंडली के आधार पर विस्तृत 2026 राशिफल जानें — बिल्कुल मुफ्त।
          </p>
          <button onClick={() => navigate("/" as never)}
            style={{ background: "#fbbf24", color: "#7f1d1d", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            🤖 AI आचार्य से पूछें — Free
          </button>
        </div>

        <RelatedLinks exclude={["/mesh-rashi-2026"]} limit={6} />

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, href }) => (
              <button key={id} onClick={() => navigate(href as never)}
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
