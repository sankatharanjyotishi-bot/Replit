import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Star } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "../hooks/useLang";

const RASHIS = [
  { hi: "मेष",     en: "Aries",       ico: "♈", color: "#dc2626", lord: "मंगल"  },
  { hi: "वृषभ",    en: "Taurus",      ico: "♉", color: "#db2777", lord: "शुक्र" },
  { hi: "मिथुन",   en: "Gemini",      ico: "♊", color: "#16a34a", lord: "बुध"   },
  { hi: "कर्क",    en: "Cancer",      ico: "♋", color: "#2563eb", lord: "चंद्र" },
  { hi: "सिंह",    en: "Leo",         ico: "♌", color: "#d97706", lord: "सूर्य" },
  { hi: "कन्या",   en: "Virgo",       ico: "♍", color: "#0891b2", lord: "बुध"   },
  { hi: "तुला",    en: "Libra",       ico: "♎", color: "#7c3aed", lord: "शुक्र" },
  { hi: "वृश्चिक", en: "Scorpio",     ico: "♏", color: "#b91c1c", lord: "मंगल"  },
  { hi: "धनु",     en: "Sagittarius", ico: "♐", color: "#ea580c", lord: "गुरु"  },
  { hi: "मकर",     en: "Capricorn",   ico: "♑", color: "#4f46e5", lord: "शनि"   },
  { hi: "कुम्भ",   en: "Aquarius",    ico: "♒", color: "#0284c7", lord: "शनि"   },
  { hi: "मीन",     en: "Pisces",      ico: "♓", color: "#7c3aed", lord: "गुरु"  },
];

type Prediction = {
  overall: number; career: number; love: number; health: number; finance: number;
  word: string;
  summary: string; career_txt: string; love_txt: string; health_txt: string; finance_txt: string;
  lucky: string; lucky_color: string; lucky_num: number;
};

const PREDS: Prediction[] = [
  { overall:4, career:4, love:4, health:3, finance:4, word:"उन्नति",
    summary: "2026 मेष राशि के लिए साढ़ेसाती का पहला चरण है — लेकिन बृहस्पति की कृपा से वर्ष की शुरुआत शुभ रहेगी। मेहनत सफल होगी।",
    career_txt: "नई नौकरी या पदोन्नति की संभावना। व्यवसाय में विस्तार के योग। अप्रैल-जून 2026 उत्तम।",
    love_txt: "प्रेम जीवन में मधुरता। विवाहित जोड़ों के लिए नया उत्साह। जून के बाद विवाह के योग।",
    health_txt: "सिरदर्द और थकान से बचें। नियमित व्यायाम और पानी। मानसिक स्वास्थ्य पर ध्यान दें।",
    finance_txt: "आय में वृद्धि। निवेश में लाभ। कर्ज़ से सावधान रहें।",
    lucky: "मंगलवार", lucky_color: "लाल", lucky_num: 9 },

  { overall:5, career:5, love:4, health:4, finance:5, word:"समृद्धि",
    summary: "2026 वृषभ राशि के लिए बेहतरीन वर्ष है। बृहस्पति का शुभ प्रभाव और शनि की अनुकूल दृष्टि मिलकर धन-यश देंगे।",
    career_txt: "करियर की नई ऊंचाइयाँ। व्यापार में रिकॉर्ड मुनाफ़ा। विदेश के अवसर।",
    love_txt: "विवाह के शुभ योग। प्रेम में गहराई। पारिवारिक सुख।",
    health_txt: "स्वास्थ्य उत्तम। गला और थायरॉयड की जाँच कराएं।",
    finance_txt: "संपत्ति खरीदने का उत्तम समय। शेयर बाजार में लाभ। बचत बढ़ाएं।",
    lucky: "शुक्रवार", lucky_color: "सफेद", lucky_num: 6 },

  { overall:4, career:4, love:3, health:4, finance:4, word:"बुद्धि",
    summary: "2026 मिथुन राशि के लिए बुद्धि और संचार का वर्ष है। राहु का प्रभाव रहेगा — सोच-समझकर निर्णय लें।",
    career_txt: "नए कौशल सीखें। IT और मीडिया क्षेत्र में उन्नति। मार्च-मई शुभ।",
    love_txt: "संचार में सुधार से रिश्ते बेहतर होंगे। नए मिलन के योग।",
    health_txt: "फेफड़े और श्वास संबंधी सावधानी। योग और प्राणायाम करें।",
    finance_txt: "आय स्थिर। जुए और सट्टे से बचें। नियमित बचत लाभदायक।",
    lucky: "बुधवार", lucky_color: "हरा", lucky_num: 5 },

  { overall:4, career:4, love:5, health:3, finance:3, word:"प्रेम",
    summary: "2026 कर्क राशि के लिए भावनात्मक समृद्धि का वर्ष। बृहस्पति जून से कर्क में आएंगे — वर्ष का उत्तरार्ध शुभ।",
    career_txt: "सेवा और स्वास्थ्य क्षेत्र में अवसर। नौकरी में बदलाव के योग।",
    love_txt: "2026 का सर्वश्रेष्ठ प्रेम योग। विवाह की संभावना। परिवार में खुशी।",
    health_txt: "पेट और पाचन पर ध्यान। भोजन में संयम। तनाव से बचें।",
    finance_txt: "खर्चे बढ़ेंगे। बजट बनाकर चलें। माता से सहायता मिलेगी।",
    lucky: "सोमवार", lucky_color: "सफेद/चांदी", lucky_num: 2 },

  { overall:3, career:3, love:3, health:3, finance:3, word:"सावधानी",
    summary: "2026 सिंह राशि के लिए अष्टम शनि का वर्ष है। सावधानी और धैर्य रखें — मेहनत का फल देरी से आएगा।",
    career_txt: "करियर में उतार-चढ़ाव। जल्दबाजी से बचें। अनुभव और कौशल पर ध्यान दें।",
    love_txt: "अहंकार छोड़ें — रिश्ते बेहतर होंगे। धैर्य रखें।",
    health_txt: "हृदय और पीठ दर्द पर ध्यान दें। नियमित चेकअप जरूरी।",
    finance_txt: "बड़े निवेश से बचें। रुपये बचाएं — अचानक खर्च हो सकता है।",
    lucky: "रविवार", lucky_color: "सोना/नारंगी", lucky_num: 1 },

  { overall:4, career:5, love:4, health:4, finance:4, word:"कौशल",
    summary: "2026 कन्या राशि के लिए करियर और कौशल का वर्ष है। शनि-बृहस्पति दोनों अनुकूल — परिश्रम सफल होगा।",
    career_txt: "विशेषज्ञता में वृद्धि। नई नौकरी या प्रमोशन। मई-जुलाई सर्वोत्तम।",
    love_txt: "व्यावहारिक दृष्टिकोण रिश्तों में सुधार लाएगा।",
    health_txt: "पाचन तंत्र मजबूत करें। हरी सब्जियाँ और व्यायाम।",
    finance_txt: "आय में स्थिर वृद्धि। योजनाबद्ध निवेश फायदेमंद।",
    lucky: "बुधवार", lucky_color: "हरा", lucky_num: 5 },

  { overall:4, career:4, love:5, health:4, finance:4, word:"संतुलन",
    summary: "2026 तुला राशि के लिए शुक्र और गुरु का दोहरा शुभ प्रभाव। विवाह, प्रेम और साझेदारी के लिए उत्तम वर्ष।",
    career_txt: "कला, फैशन, कानून और साझेदारी व्यवसाय में लाभ।",
    love_txt: "विवाह के प्रबल योग। प्रेम जीवन में मधुरता। नए रिश्ते बनेंगे।",
    health_txt: "गुर्दे और कमर का ख्याल रखें। संतुलित आहार।",
    finance_txt: "आर्थिक स्थिति बेहतर। संपत्ति लाभ के योग।",
    lucky: "शुक्रवार", lucky_color: "नीला/सफेद", lucky_num: 6 },

  { overall:4, career:4, love:4, health:3, finance:4, word:"रहस्य",
    summary: "2026 वृश्चिक राशि के लिए परिवर्तन और पुनर्जन्म का वर्ष। पुराना छोड़ें — नए अवसर आएंगे।",
    career_txt: "अनुसंधान, चिकित्सा, गुप्तचर क्षेत्र में सफलता। रहस्यमय स्वभाव लाभदायक।",
    love_txt: "गहरे प्रेम संबंध। पुरानी कड़वाहट भूलें।",
    health_txt: "प्रजनन तंत्र पर ध्यान। योग और ध्यान करें।",
    finance_txt: "विरासत या बीमा से लाभ। निवेश में धैर्य रखें।",
    lucky: "मंगलवार", lucky_color: "लाल/काला", lucky_num: 9 },

  { overall:3, career:3, love:3, health:3, finance:3, word:"धैर्य",
    summary: "2026 धनु राशि के लिए कण्टक शनि (4थे भाव में शनि) का वर्ष। धैर्य और मेहनत से कठिनाइयाँ दूर होंगी।",
    career_txt: "करियर में रुकावट आ सकती है — लेकिन टिके रहें। उत्तरार्ध बेहतर।",
    love_txt: "पारिवारिक रिश्तों में तनाव हो सकता है। संयम रखें।",
    health_txt: "कूल्हे और जाँघ पर ध्यान। व्यायाम और संतुलित आहार।",
    finance_txt: "खर्चों पर नियंत्रण रखें। बड़े निवेश टालें।",
    lucky: "गुरुवार", lucky_color: "पीला", lucky_num: 3 },

  { overall:5, career:5, love:4, health:5, finance:5, word:"राजयोग",
    summary: "2026 मकर राशि के लिए राजयोग का वर्ष है! शनि स्वगृही दृष्टि से अनुकूल — यश, धन और सफलता का वर्ष।",
    career_txt: "करियर में ऐतिहासिक सफलता। सरकारी क्षेत्र में लाभ। बड़े पद मिलेंगे।",
    love_txt: "स्थिर और मजबूत रिश्ते। विवाह के प्रबल योग।",
    health_txt: "स्वास्थ्य उत्तम। हड्डियों और घुटनों का ख्याल रखें।",
    finance_txt: "धन का अच्छा प्रवाह। संपत्ति और वाहन खरीद के योग।",
    lucky: "शनिवार", lucky_color: "नीला/काला", lucky_num: 8 },

  { overall:3, career:3, love:3, health:3, finance:3, word:"मुक्ति",
    summary: "2026 कुम्भ राशि के लिए साढ़ेसाती का अंतिम चरण — 7.5 वर्ष की परीक्षा का अंत निकट है। धैर्य रखें।",
    career_txt: "परिश्रम जारी रखें — मई 2027 के बाद शानदार बदलाव।",
    love_txt: "रिश्तों में समझदारी दिखाएं — कुछ कठिनाइयाँ हो सकती हैं।",
    health_txt: "पैर और रक्त संचार पर ध्यान दें।",
    finance_txt: "फिजूलखर्ची से बचें। बचत करें — आगे काम आएगी।",
    lucky: "शनिवार", lucky_color: "आसमानी/नीला", lucky_num: 8 },

  { overall:3, career:3, love:4, health:3, finance:3, word:"साधना",
    summary: "2026 मीन राशि के लिए साढ़ेसाती का मध्य चरण — सबसे कठिन लेकिन सबसे महत्वपूर्ण वर्ष। आध्यात्मिकता से शक्ति लें।",
    career_txt: "कड़ी मेहनत ज़रूरी। आध्यात्मिक या सेवा क्षेत्र में अवसर।",
    love_txt: "भावनात्मक रिश्तों में गहराई। आत्मिक प्रेम मिलेगा।",
    health_txt: "पैर और रोग-प्रतिरोधक क्षमता पर ध्यान। नशे से दूर रहें।",
    finance_txt: "आर्थिक सावधानी जरूरी। बड़े खर्चे टालें।",
    lucky: "गुरुवार", lucky_color: "पीला/बैंगनी", lucky_num: 3 },
];

function Stars({ count, total = 5 }: { count: number; total?: number }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {Array.from({ length: total }).map((_, i) => (
        <Star key={i} className="w-3 h-3"
          style={{ fill: i < count ? "#f59e0b" : "none", stroke: i < count ? "#f59e0b" : "#d1d5db" }} />
      ))}
    </div>
  );
}

export default function Rashifal2026() {
  useMeta(
    "राशिफल 2026 | Rashifal 2026 in Hindi — सभी 12 राशियाँ — संकटहरण",
    "राशिफल 2026 हिंदी में — मेष से मीन सभी 12 राशियों के लिए वार्षिक राशिफल। करियर, प्रेम, स्वास्थ्य और धन का सम्पूर्ण 2026 विश्लेषण।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": "https://www.sankatharan.in/rashifal-2026",
    "name": "राशिफल 2026 | Rashifal 2026 — संकटहरण",
    "description": "राशिफल 2026 हिंदी में — 12 राशियों का वार्षिक राशिफल। शनि मीन में, बृहस्पति मिथुन से कर्क में — जानें कैसा रहेगा 2026।",
    "inLanguage": "hi"
  });

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [selected, setSelected] = useState<number | null>(null);
  const pred = selected !== null ? PREDS[selected] : null;

  const NAV = [
    { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
    { id: "chat",     label: "AI",        icon: "🤖", action: () => navigate("/?chat=1") },
    { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => navigate("/horoscope") },
    { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
    { id: "upay",     label: "उपाय",     icon: "🌿", action: () => navigate("/upay") },
    { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#fff7ed", paddingBottom: 90 }}>
      <div className="w-full max-w-lg mx-auto">

        <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fff",
          borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
            <button onClick={() => navigate(-1 as never)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 0 }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("राशिफल 2026", "Horoscope 2026")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", fontWeight: 600 }}>Annual Horoscope 2026</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)", borderRadius: 20,
            padding: 20, marginBottom: 16, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 8, bottom: 8, fontSize: 72, opacity: 0.1 }}>🔯</div>
            <div className="hindi-body" style={{ color: "#fde68a", fontSize: 10, fontWeight: 700,
              textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Vedic Annual Forecast</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 800,
              lineHeight: 1.2, marginBottom: 8 }}>वार्षिक राशिफल 2026<br/>सभी 12 राशियाँ</h1>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {["शनि — मीन में","बृहस्पति — मिथुन → कर्क","राहु — मिथुन में"].map(t => (
                <span key={t} style={{ fontSize: 10, fontWeight: 600, padding: "3px 10px",
                  borderRadius: 99, background: "rgba(255,255,255,0.15)", color: "#fde68a" }}>
                  🪐 {t}
                </span>
              ))}
            </div>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 11, lineHeight: 1.6 }}>
              2026 में बृहस्पति जून तक मिथुन में, फिर कर्क में विराजेंगे। शनि पूरे वर्ष मीन में रहेंगे। अपनी राशि चुनें और जानें पूरे वर्ष का हाल।
            </p>
          </div>

          {/* Rashi grid */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 16,
            border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 2px 12px rgba(180,60,0,0.07)" }}>
            <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              अपनी राशि चुनें
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {RASHIS.map((r, i) => (
                <button key={i} onClick={() => setSelected(i)}
                  style={{
                    padding: "10px 4px", borderRadius: 12, border: "none", cursor: "pointer",
                    background: selected === i ? "linear-gradient(135deg,#7f1d1d,#b91c1c)" : "#fafafa",
                    borderWidth: 1.5, borderStyle: "solid",
                    borderColor: selected === i ? "#7f1d1d" : "rgba(185,28,28,0.1)",
                    transition: "all .2s"
                  }}>
                  <div style={{ fontSize: 20, marginBottom: 2 }}>{r.ico}</div>
                  <div className="hindi-body" style={{ fontSize: 10, fontWeight: 700,
                    color: selected === i ? "#fff" : "#1f2937" }}>{r.hi}</div>
                  <div style={{ display: "flex", justifyContent: "center", marginTop: 4 }}>
                    {[1,2,3,4,5].map(j => (
                      <div key={j} style={{ width: 4, height: 4, borderRadius: "50%", margin: "0 1px",
                        background: j <= PREDS[i].overall
                          ? (selected === i ? "#fbbf24" : r.color)
                          : (selected === i ? "rgba(255,255,255,0.3)" : "#e5e7eb") }} />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Prediction card */}
          {pred && selected !== null && (
            <>
              <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 12,
                border: `2px solid ${RASHIS[selected].color}40`,
                boxShadow: "0 2px 16px rgba(180,60,0,0.1)" }}>

                {/* Header */}
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12,
                  paddingBottom: 12, borderBottom: "1px solid rgba(185,28,28,0.08)" }}>
                  <div style={{ width: 56, height: 56, borderRadius: 16, flexShrink: 0,
                    background: `linear-gradient(135deg,${RASHIS[selected].color}20,${RASHIS[selected].color}40)`,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
                    {RASHIS[selected].ico}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                      <span className="hindi-title" style={{ color: "#1f2937", fontSize: 16, fontWeight: 800 }}>
                        {RASHIS[selected].hi}
                      </span>
                      <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 99,
                        background: `${RASHIS[selected].color}15`, color: RASHIS[selected].color }}>
                        {pred.word}
                      </span>
                    </div>
                    <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280" }}>
                      {RASHIS[selected].en} · स्वामी: {RASHIS[selected].lord}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <Stars count={pred.overall} />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <p className="hindi-body" style={{ fontSize: 12, color: "#374151", lineHeight: 1.7,
                  marginBottom: 14 }}>{pred.summary}</p>

                {/* 4-area grid */}
                {[
                  { icon: "💼", label: "करियर", txt: pred.career_txt, score: pred.career, col: "#4f46e5" },
                  { icon: "❤️", label: "प्रेम",  txt: pred.love_txt,   score: pred.love,   col: "#db2777" },
                  { icon: "🏥", label: "स्वास्थ्य", txt: pred.health_txt, score: pred.health, col: "#16a34a" },
                  { icon: "💰", label: "धन",    txt: pred.finance_txt, score: pred.finance, col: "#d97706" },
                ].map(a => (
                  <div key={a.label} style={{ marginBottom: 12, paddingBottom: 12,
                    borderBottom: "1px solid rgba(185,28,28,0.06)" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
                      marginBottom: 4 }}>
                      <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: a.col }}>
                        {a.icon} {a.label}
                      </div>
                      <Stars count={a.score} />
                    </div>
                    <p className="hindi-body" style={{ fontSize: 11, color: "#4b5563", lineHeight: 1.6 }}>
                      {a.txt}
                    </p>
                  </div>
                ))}

                {/* Lucky info */}
                <div style={{ display: "flex", gap: 8 }}>
                  {[
                    { label: "🗓 शुभ दिन", val: pred.lucky },
                    { label: "🎨 शुभ रंग", val: pred.lucky_color },
                    { label: "🔢 शुभ अंक", val: String(pred.lucky_num) },
                  ].map(l => (
                    <div key={l.label} style={{ flex: 1, background: "#fff7ed", borderRadius: 10,
                      padding: "8px 6px", textAlign: "center",
                      border: "1px solid rgba(185,28,28,0.1)" }}>
                      <div className="hindi-body" style={{ fontSize: 9, color: "#9ca3af", marginBottom: 2 }}>{l.label}</div>
                      <div className="hindi-body" style={{ fontSize: 11, fontWeight: 700, color: "#7f1d1d" }}>{l.val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={() => navigate(`/rashifal?rashi=${selected}`)}
                style={{ width: "100%", padding: "13px 0", borderRadius: 14, border: "none",
                  cursor: "pointer", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff",
                  fontSize: 13, fontWeight: 700, marginBottom: 16 }} className="hindi-title">
                📅 आज का {RASHIS[selected].hi} राशिफल देखें →
              </button>
            </>
          )}

          {/* Transit box */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 16,
            border: "1px solid rgba(185,28,28,0.08)" }}>
            <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              🪐 2026 के प्रमुख ग्रह गोचर
            </h2>
            {[
              { planet: "🪐 शनि", pos: "मीन राशि — सम्पूर्ण 2026", effect: "कुम्भ, मीन, मेष पर साढ़ेसाती। धनु, सिंह पर ढैया। मकर को लाभकारी।", col: "#4f46e5" },
              { planet: "🌟 बृहस्पति", pos: "मिथुन (जन — जून 2026) → कर्क (जून 2026+)", effect: "जून 2026 से बृहस्पति कर्क में — जो उनकी उच्च राशि है! यह दुर्लभ और शुभ योग है।", col: "#d97706" },
              { planet: "🌑 राहु-केतु", pos: "राहु मिथुन, केतु धनु में", effect: "मिथुन और धनु राशि पर राहु-केतु का प्रभाव। विदेश के अवसर बढ़ेंगे।", col: "#7c3aed" },
            ].map((t, i) => (
              <div key={i} style={{ marginBottom: i < 2 ? 12 : 0, paddingBottom: i < 2 ? 12 : 0,
                borderBottom: i < 2 ? "1px solid rgba(185,28,28,0.06)" : "none" }}>
                <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: t.col, marginBottom: 2 }}>
                  {t.planet} — {t.pos}
                </div>
                <p className="hindi-body" style={{ fontSize: 11, color: "#4b5563", lineHeight: 1.6 }}>{t.effect}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderRadius: 16, padding: 16,
            border: "1px solid rgba(185,28,28,0.12)", textAlign: "center" }}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              🔮 व्यक्तिगत 2026 वार्षिक रिपोर्ट
            </div>
            <p className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 12 }}>
              AI आचार्य से अपनी जन्म कुंडली के अनुसार विस्तृत 2026 रिपोर्ट पाएं
            </p>
            <button onClick={() => navigate("/?chat=1")}
              style={{ width: "100%", padding: "12px 0", borderRadius: 10, border: "none",
                cursor: "pointer", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff",
                fontSize: 13, fontWeight: 700 }} className="hindi-title">
              🤖 AI आचार्य से 2026 रिपोर्ट मांगें →
            </button>
          </div>
        <RelatedLinks exclude={["/rashifal-2026"]} limit={6} />
        </div>

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => (
              <button key={id} onClick={action}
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
