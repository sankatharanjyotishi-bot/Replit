import { useState } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, Gem } from "lucide-react";

// ─── Data ─────────────────────────────────────────────────────────────────────
const RASHIS = [
  { name: "मेष",     sym: "♈", lord: "मंगल",  gem: "मूंगा",      gemEng: "Red Coral",      color: "#dc2626", sub: "गार्नेट",       day: "मंगलवार", finger: "अनामिका", metal: "सोना/तांबा", carat: "5-7 रत्ती", mantra: "ॐ अं अंगारकाय नमः",   benefit: "साहस, ऊर्जा, रक्त विकार नाश, नेतृत्व क्षमता वृद्धि।" },
  { name: "वृषभ",   sym: "♉", lord: "शुक्र",  gem: "हीरा",       gemEng: "Diamond",        color: "#ec4899", sub: "ओपल/जिरकॉन",   day: "शुक्रवार",finger: "मध्यमा",  metal: "सोना/चांदी", carat: "0.5–1 रत्ती",mantra: "ॐ शुं शुक्राय नमः",    benefit: "सौंदर्य, प्रेम, वैवाहिक सुख, कला और संगीत में वृद्धि।" },
  { name: "मिथुन",  sym: "♊", lord: "बुध",    gem: "पन्ना",      gemEng: "Emerald",        color: "#16a34a", sub: "पेरिडॉट/ओनिक्स",day: "बुधवार", finger: "कनिष्ठिका",metal: "सोना",      carat: "5-7 रत्ती", mantra: "ॐ बुं बुधाय नमः",     benefit: "बुद्धि, वाणी, व्यापार में सफलता, त्वचा रोग नाश।" },
  { name: "कर्क",   sym: "♋", lord: "चंद्र",  gem: "मोती",       gemEng: "Pearl",          color: "#64748b", sub: "मूनस्टोन",     day: "सोमवार",  finger: "कनिष्ठिका",metal: "चांदी",     carat: "5-7 रत्ती", mantra: "ॐ सों सोमाय नमः",     benefit: "मन शांत, भावनात्मक स्थिरता, माँ का आशीर्वाद।" },
  { name: "सिंह",   sym: "♌", lord: "सूर्य",  gem: "माणिक",      gemEng: "Ruby",           color: "#f97316", sub: "स्पिनेल/रोड्स", day: "रविवार", finger: "अनामिका", metal: "सोना",      carat: "3-5 रत्ती", mantra: "ॐ सुं सूर्याय नमः",   benefit: "आत्मविश्वास, नेतृत्व, सरकारी कार्य में सफलता।" },
  { name: "कन्या",  sym: "♍", lord: "बुध",    gem: "पन्ना",      gemEng: "Emerald",        color: "#16a34a", sub: "पेरिडॉट",      day: "बुधवार",  finger: "कनिष्ठिका",metal: "सोना",      carat: "5-7 रत्ती", mantra: "ॐ बुं बुधाय नमः",     benefit: "विश्लेषण शक्ति, सेहत, सेवा क्षेत्र में सफलता।" },
  { name: "तुला",   sym: "♎", lord: "शुक्र",  gem: "हीरा",       gemEng: "Diamond",        color: "#ec4899", sub: "ओपल",          day: "शुक्रवार",finger: "मध्यमा",  metal: "सोना/प्लेटिनम",carat:"0.5–1 रत्ती",mantra: "ॐ शुं शुक्राय नमः",    benefit: "सौहार्द, न्याय, वैवाहिक संबंध सुधार, कलात्मकता।" },
  { name: "वृश्चिक",sym: "♏", lord: "मंगल",  gem: "मूंगा",      gemEng: "Red Coral",      color: "#dc2626", sub: "गार्नेट/रक्तमणि",day:"मंगलवार",finger: "अनामिका", metal: "सोना/चांदी", carat: "5-7 रत्ती", mantra: "ॐ अं अंगारकाय नमः",   benefit: "संकल्प शक्ति, शत्रु नाश, गुप्त विद्या में सफलता।" },
  { name: "धनु",    sym: "♐", lord: "गुरु",   gem: "पुखराज",     gemEng: "Yellow Sapphire",color: "#d97706", sub: "सिट्रिन/टोपाज", day: "गुरुवार",finger: "तर्जनी",  metal: "सोना",      carat: "5-7 रत्ती", mantra: "ॐ बृं बृहस्पतये नमः", benefit: "ज्ञान, शिक्षा, विदेश यात्रा, धन और संतान सुख।" },
  { name: "मकर",   sym: "♑", lord: "शनि",   gem: "नीलम",       gemEng: "Blue Sapphire",  color: "#4f46e5", sub: "नीली/अमेथिस्ट", day: "शनिवार",finger: "मध्यमा",  metal: "पंचधातु",   carat: "5-7 रत्ती", mantra: "ॐ शं शनैश्चराय नमः",  benefit: "अनुशासन, करियर, न्याय, दीर्घायु।" },
  { name: "कुंभ",   sym: "♒", lord: "शनि",   gem: "नीलम",       gemEng: "Blue Sapphire",  color: "#4f46e5", sub: "अमेथिस्ट",     day: "शनिवार",  finger: "मध्यमा",  metal: "पंचधातु",   carat: "4-6 रत्ती", mantra: "ॐ शं शनैश्चराय नमः",  benefit: "मानवता, वैज्ञानिक सोच, सामाजिक प्रगति।" },
  { name: "मीन",    sym: "♓", lord: "गुरु",   gem: "पुखराज",     gemEng: "Yellow Sapphire",color: "#d97706", sub: "सिट्रिन",      day: "गुरुवार", finger: "तर्जनी",  metal: "सोना",      carat: "5-7 रत्ती", mantra: "ॐ बृं बृहस्पतये नमः", benefit: "आध्यात्मिकता, मोक्ष, करुणा और कलात्मक अभिव्यक्ति।" },
];

// Gem color mapping
const GEM_COLORS: Record<string, string> = {
  "मूंगा":   "#dc2626",
  "हीरा":    "#a5b4fc",
  "पन्ना":   "#16a34a",
  "मोती":    "#94a3b8",
  "माणिक":  "#f97316",
  "पुखराज": "#d97706",
  "नीलम":   "#4f46e5",
};

export default function GemstoneRecommender() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [selected, setSelected] = useState<number | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const rashi = selected !== null ? RASHIS[selected] : null;

  return (
    <div className="min-h-screen w-full flex justify-center" style={{ background: "#fafaf8", paddingBottom: 32 }}>
      <div className="w-full max-w-lg">

        {/* Header */}
        <header style={{ background: "rgba(255,255,255,0.96)", backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(185,28,28,0.1)", position: "sticky", top: 0, zIndex: 50,
          padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d" }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("रत्न सुझावक", "Gemstone Recommender")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", fontWeight: 500, textTransform: "uppercase" }}>Gemstone Recommender</div>
            </div>
          </div>
          <Gem className="w-5 h-5" style={{ color: "#b91c1c" }} />
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#1a0a2e,#4f46e5 45%,#7c3aed)",
          padding: "24px 20px 28px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>💎 🔮 💍</div>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 21, fontWeight: 900, marginBottom: 6 }}>
            रत्न परामर्श
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.6 }}>
            अपनी राशि के अनुसार सही रत्न पहनें — ग्रह शांत होंगे, भाग्य जागेगा
          </p>
        </div>

        {/* Rashi selector */}
        <div style={{ padding: "16px 16px 0" }}>
          <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 10 }}>
            अपनी राशि चुनें
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
            {RASHIS.map((r, i) => (
              <button key={r.name} onClick={() => { setSelected(i); setShowDetails(false); }}
                style={{ background: selected === i ? r.color : "#fff",
                  border: `1.5px solid ${selected === i ? r.color : "rgba(185,28,28,0.12)"}`,
                  borderRadius: 14, padding: "10px 4px",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  cursor: "pointer",
                  boxShadow: selected === i ? `0 4px 16px ${r.color}40` : "0 1px 4px rgba(0,0,0,0.06)",
                  transition: "all 0.2s" }}>
                <span style={{ fontSize: 18 }}>{r.sym}</span>
                <span className="hindi-body" style={{ fontSize: 11, fontWeight: 700,
                  color: selected === i ? "#fff" : "#3b1a08" }}>{r.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Result */}
        {rashi && (
          <div style={{ padding: "16px 16px 0" }}>

            {/* Main gem card */}
            <div style={{ background: `linear-gradient(135deg,${rashi.color}22,${rashi.color}11)`,
              borderRadius: 20, padding: "20px", border: `1.5px solid ${rashi.color}30`,
              marginBottom: 14, boxShadow: `0 4px 24px ${rashi.color}18` }}>

              {/* Gem + rashi header */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%",
                  background: `linear-gradient(135deg,${GEM_COLORS[rashi.gem] ?? rashi.color},${rashi.color})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: `0 4px 16px ${rashi.color}50`, flexShrink: 0 }}>
                  <Gem className="w-7 h-7" style={{ color: "#fff" }} />
                </div>
                <div>
                  <div style={{ fontSize: 10, color: rashi.color, fontWeight: 700, textTransform: "uppercase", marginBottom: 2 }}>
                    {rashi.sym} {rashi.name} राशि — {rashi.lord} ग्रह
                  </div>
                  <div className="hindi-title" style={{ color: "#1a0a0a", fontWeight: 900, fontSize: 22 }}>
                    {rashi.gem}
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>{rashi.gemEng}</div>
                </div>
              </div>

              {/* Quick info chips */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                {[
                  ["💍 धारण", rashi.finger],
                  ["⚖️ वज़न", rashi.carat],
                  ["🥇 धातु", rashi.metal],
                  ["📅 दिन", rashi.day],
                ].map(([k, v]) => (
                  <div key={k} style={{ background: "rgba(255,255,255,0.6)", backdropFilter: "blur(4px)",
                    borderRadius: 10, padding: "5px 12px" }}>
                    <span style={{ fontSize: 11, color: "#6b7280" }}>{k}: </span>
                    <span className="hindi-body" style={{ fontSize: 11, fontWeight: 700, color: "#3b1a08" }}>{v}</span>
                  </div>
                ))}
              </div>

              {/* Benefit */}
              <div style={{ background: "rgba(255,255,255,0.5)", borderRadius: 12, padding: "10px 12px" }}>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.7 }}>
                  ✨ <strong>लाभ:</strong> {rashi.benefit}
                </p>
              </div>
            </div>

            {/* Substitute gem */}
            <div style={{ background: "#fff", borderRadius: 16, padding: "14px 16px",
              border: "1px solid rgba(185,28,28,0.1)", marginBottom: 14,
              boxShadow: "0 2px 10px rgba(185,28,28,0.06)" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#9ca3af", marginBottom: 6 }}>
                💠 वैकल्पिक रत्न (उपरत्न)
              </div>
              <div className="hindi-body" style={{ fontSize: 14, fontWeight: 700, color: "#3b1a08" }}>
                {rashi.sub}
              </div>
              <p style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>
                असली रत्न महंगा हो तो उपरत्न पहन सकते हैं — लाभ थोड़ा कम होगा।
              </p>
            </div>

            {/* Mantra */}
            <div style={{ background: "linear-gradient(135deg,rgba(127,29,29,0.06),rgba(185,28,28,0.04))",
              borderRadius: 16, padding: "14px 16px", border: "1px solid rgba(185,28,28,0.1)",
              marginBottom: 14, textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>🕉️ धारण मंत्र</div>
              <div className="hindi-title" style={{ fontSize: 16, color: "#7f1d1d", fontWeight: 700,
                letterSpacing: "0.02em" }}>{rashi.mantra}</div>
              <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
                {rashi.day} को रत्न धारण करते समय 108 बार जाप करें।
              </p>
            </div>

            {/* Expand: how to wear */}
            <button onClick={() => setShowDetails(!showDetails)}
              style={{ width: "100%", padding: "11px 0", border: "1.5px solid rgba(185,28,28,0.2)",
                borderRadius: 12, background: "#fff", color: "#7f1d1d", fontSize: 13,
                fontWeight: 600, cursor: "pointer", marginBottom: showDetails ? 10 : 0 }}>
              {showDetails ? "▲ छुपाएं" : "▼ धारण विधि देखें"}
            </button>

            {showDetails && (
              <div style={{ background: "#fff", borderRadius: 16, padding: "14px 16px",
                border: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 10px rgba(185,28,28,0.06)" }}>
                <h4 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                  📋 {rashi.gem} धारण विधि
                </h4>
                <ol style={{ padding: "0 0 0 16px", margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    `{rashi.day} सुबह स्नान के बाद पूर्व दिशा में बैठें।`.replace("{rashi.day}", rashi.day),
                    `${rashi.metal} की अंगूठी में ${rashi.gem} जड़वाएं (${rashi.carat})।`,
                    `गंगाजल, दूध, शहद, घी और शक्कर से रत्न को अभिषेक करें।`,
                    `${rashi.mantra} का 108 बार जाप करें।`,
                    `${rashi.finger} उंगली में धारण करें।`,
                    `पहले किसी ज्योतिषी से जन्म कुंडली दिखाकर परामर्श लें।`,
                  ].map((step, i) => (
                    <li key={i} className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.6 }}>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* Disclaimer */}
        <div style={{ padding: "12px 16px 0" }}>
          <p style={{ fontSize: 11, color: "#9ca3af", textAlign: "center", lineHeight: 1.6 }}>
            ⚠️ रत्न धारण से पहले किसी अनुभवी ज्योतिषी से परामर्श अवश्य लें।
            जन्म कुंडली के बिना रत्न धारण उचित नहीं है।
          </p>
        </div>
      </div>
    </div>
  );
}
