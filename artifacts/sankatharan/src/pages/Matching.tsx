import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useLang } from "@/hooks/useLang";

const RASHIS = [
  { name: "मेष",    sym: "♈", lord: "मंगल",    elem: "अग्नि", nat: "चर" },
  { name: "वृषभ",   sym: "♉", lord: "शुक्र",   elem: "पृथ्वी",nat: "स्थिर" },
  { name: "मिथुन",  sym: "♊", lord: "बुध",     elem: "वायु",  nat: "द्विस्वभाव" },
  { name: "कर्क",   sym: "♋", lord: "चंद्र",   elem: "जल",   nat: "चर" },
  { name: "सिंह",   sym: "♌", lord: "सूर्य",   elem: "अग्नि", nat: "स्थिर" },
  { name: "कन्या",  sym: "♍", lord: "बुध",     elem: "पृथ्वी",nat: "द्विस्वभाव" },
  { name: "तुला",   sym: "♎", lord: "शुक्र",   elem: "वायु",  nat: "चर" },
  { name: "वृश्चिक", sym: "♏", lord: "मंगल",   elem: "जल",   nat: "स्थिर" },
  { name: "धनु",    sym: "♐", lord: "गुरु",    elem: "अग्नि", nat: "द्विस्वभाव" },
  { name: "मकर",    sym: "♑", lord: "शनि",    elem: "पृथ्वी",nat: "चर" },
  { name: "कुंभ",   sym: "♒", lord: "शनि",    elem: "वायु",  nat: "स्थिर" },
  { name: "मीन",    sym: "♓", lord: "गुरु",    elem: "जल",   nat: "द्विस्वभाव" },
];

// Guna Milan compatibility matrix (0-3 per pair, rows = boy rashi, cols = girl rashi)
// Simplified Ashta-Koota score as percentage
const COMPAT: number[][] = [
  [72,61,83,56,89,50,78,61,83,56,78,67],
  [61,72,56,89,67,83,50,78,67,83,61,72],
  [83,56,72,67,78,61,89,50,83,72,78,61],
  [56,89,67,72,61,83,50,78,61,72,83,56],
  [89,67,78,61,72,56,83,50,89,61,67,78],
  [50,83,61,83,56,72,67,89,78,61,56,89],
  [78,50,89,50,83,67,72,61,56,89,61,83],
  [61,78,50,78,50,89,61,72,50,83,89,56],
  [83,67,83,61,89,78,56,50,72,61,78,67],
  [56,83,72,72,61,61,89,83,61,72,50,78],
  [78,61,78,83,67,56,61,89,78,50,72,61],
  [67,72,61,56,78,89,83,56,67,78,61,72],
];

function getCompatDetails(boyIdx: number, girlIdx: number) {
  const score = COMPAT[boyIdx][girlIdx];
  const boyR = RASHIS[boyIdx];
  const girlR = RASHIS[girlIdx];

  const elemCompat =
    boyR.elem === girlR.elem ? "उत्तम — एक तत्व" :
    (boyR.elem === "अग्नि" && girlR.elem === "वायु") || (boyR.elem === "वायु" && girlR.elem === "अग्नि") ? "अच्छा — वायु अग्नि को प्रज्वलित करती है" :
    (boyR.elem === "पृथ्वी" && girlR.elem === "जल") || (boyR.elem === "जल" && girlR.elem === "पृथ्वी") ? "अच्छा — जल पृथ्वी को पोषित करता है" :
    (boyR.elem === "अग्नि" && girlR.elem === "पृथ्वी") || (boyR.elem === "पृथ्वी" && girlR.elem === "अग्नि") ? "सामान्य — कुछ संघर्ष संभव" :
    "सामान्य — अनुकूलन आवश्यक";

  const grade =
    score >= 80 ? { label: "उत्तम मेल 💯", color: "#15803d", bg: "#f0fdf4" } :
    score >= 65 ? { label: "अच्छा मेल ✨", color: "#0891b2", bg: "#ecfeff" } :
    score >= 50 ? { label: "सामान्य मेल 🤝", color: "#92400e", bg: "#fefce8" } :
    { label: "कठिन मेल ⚠️", color: "#dc2626", bg: "#fef2f2" };

  const gunaMilan = Math.round((score / 100) * 36);

  const highlights: string[] = [];
  if (score >= 75) highlights.push("💕 वैवाहिक जीवन सुखमय रहेगा");
  if (boyR.lord === girlR.lord) highlights.push("🌟 एक स्वामी — विशेष बंधन");
  if (boyR.nat === girlR.nat) highlights.push("⚡ एक स्वभाव — स्वाभाविक समझ");
  if (score >= 80) highlights.push("🍀 संतान सुख उत्तम");
  if (score < 55) highlights.push("🔔 मांगलिक दोष जांचें");
  highlights.push(`📿 ${elemCompat}`);

  const upay = score < 65
    ? `विवाह से पहले ${boyR.lord} और ${girlR.lord} की पूजा करें। प्रतिदिन ${score < 55 ? "महामृत्युंजय मंत्र" : "गणेश पूजा"} करें।`
    : `श्री सूक्त का पाठ करें और दोनों मिलकर शिव-पार्वती की पूजा करें।`;

  return { score, gunaMilan, grade, highlights, upay, boyR, girlR };
}

export default function Matching() {
  useMeta(
    "Kundli Matching Free — Marriage Compatibility Vedic | Sankatharan",
    "Free Kundli Matching — Vedic marriage compatibility calculator। अष्टकूट 36 गुण मिलान, मंगल दोष, नाड़ी दोष। Vedic compatibility for marriage — free।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": "https://www.sankatharan.in/matching",
    "name": "कुंडली मिलान | Kundli Milan — अष्टकूट गुण मिलान",
    "description": "Vedic अष्टकूट पद्धति से कुंडली मिलान — गुण अंक, मंगल दोष, नाड़ी दोष और विवाह अनुकूलता का सम्पूर्ण विश्लेषण।",
    "inLanguage": "hi",
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "संकटहरण", "item": "https://www.sankatharan.in/" },
        { "@type": "ListItem", "position": 2, "name": "कुंडली मिलान", "item": "https://www.sankatharan.in/matching" }
      ]
    }
  });
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { tx } = useLang();
  const [boyRashi, setBoyRashi] = useState("");
  const [girlRashi, setGirlRashi] = useState("");
  const [result, setResult] = useState<ReturnType<typeof getCompatDetails> | null>(null);

  const calculate = () => {
    const bi = RASHIS.findIndex(r => r.name === boyRashi);
    const gi = RASHIS.findIndex(r => r.name === girlRashi);
    if (bi === -1 || gi === -1) return;
    setResult(getCompatDetails(bi, gi));
  };

  const sel: React.CSSProperties = {
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1.5px solid rgba(185,28,28,0.2)", fontSize: 13,
    background: "#fff", color: "#1f2937", outline: "none",
    fontFamily: "'Noto Sans Devanagari', sans-serif",
  };
  const card: React.CSSProperties = {
    background: "#fff", borderRadius: 20, padding: 18,
    border: "1px solid rgba(185,28,28,0.08)",
    boxShadow: "0 2px 16px rgba(180,60,0,0.08)", marginBottom: 14,
  };

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 40 }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4 }}>
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("राशि मिलान", "Rashi Matching")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Kundli Matching · Guna Milan</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#be185d)", borderRadius: 24, padding: "22px 20px", marginBottom: 16, textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 16, top: 12, fontSize: 52, opacity: 0.1 }}>💑</div>
            <div style={{ fontSize: 44, marginBottom: 10 }}>💑</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900, marginBottom: 6 }}>{tx("राशि मिलान", "Rashi Matching")}</h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.7 }}>
              {tx("अष्ट-कूट गुण मिलान से जानें", "Check Vedic Ashta-Koota compatibility")}<br />{tx("दो राशियों की वैवाहिक अनुकूलता", "marriage harmony between two rashis")}
            </p>
            <div style={{ marginTop: 12, display: "flex", gap: 8, justifyContent: "center" }}>
              <span className="hindi-body" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 12px", color: "#fbbf24", fontSize: 10, fontWeight: 600, border: "1px solid rgba(255,255,255,0.2)" }}>
                🔢 {tx("36 गुण मिलान", "36 Guna Milan")}
              </span>
              <span className="hindi-body" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 12px", color: "#fff", fontSize: 10, fontWeight: 600, border: "1px solid rgba(255,255,255,0.2)" }}>
                ✅ {tx("निःशुल्क", "Free")}
              </span>
            </div>
          </div>

          {/* Form */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ width: 3, height: 18, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>{tx("राशि चुनें", "Select Rashis")}</h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 6 }}>
                  <span style={{ background: "#e0f2fe", borderRadius: 99, padding: "2px 8px", color: "#0369a1", fontWeight: 700 }}>♂ {tx("वर की राशि", "Groom's Rashi")}</span>
                </label>
                <select value={boyRashi} onChange={e => { setBoyRashi(e.target.value); setResult(null); }} style={sel}>
                  <option value="">{tx("चुनें", "Select")}</option>
                  {RASHIS.map(r => <option key={r.name} value={r.name}>{r.sym} {r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 6 }}>
                  <span style={{ background: "#fce7f3", borderRadius: 99, padding: "2px 8px", color: "#be185d", fontWeight: 700 }}>♀ {tx("वधू की राशि", "Bride's Rashi")}</span>
                </label>
                <select value={girlRashi} onChange={e => { setGirlRashi(e.target.value); setResult(null); }} style={sel}>
                  <option value="">{tx("चुनें", "Select")}</option>
                  {RASHIS.map(r => <option key={r.name} value={r.name}>{r.sym} {r.name}</option>)}
                </select>
              </div>
            </div>

            <button onClick={calculate} disabled={!boyRashi || !girlRashi}
              className="hindi-title"
              style={{ width: "100%", marginTop: 16, padding: 14, border: "none", borderRadius: 14, background: (!boyRashi || !girlRashi) ? "#d1d5db" : "linear-gradient(135deg,#7f1d1d,#be185d)", color: "#fff", fontSize: 15, fontWeight: 900, cursor: (!boyRashi || !girlRashi) ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: (!boyRashi || !girlRashi) ? "none" : "0 4px 20px rgba(127,29,29,0.35)" }}>
              <Heart size={16} />
              {tx("गुण मिलान करें", "Check Compatibility")}
            </button>
          </div>

          {/* Result */}
          {result && (
            <>
              {/* Score card */}
              <div style={{ ...card, background: result.grade.bg, border: `1.5px solid ${result.grade.color}33`, textAlign: "center" }}>
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginBottom: 14 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 24 }}>{result.boyR.sym}</div>
                    <div className="hindi-body" style={{ fontSize: 12, color: "#0369a1", fontWeight: 700 }}>{result.boyR.name}</div>
                    <div style={{ fontSize: 10, color: "#6b7280" }}>{tx("वर", "Groom")}</div>
                  </div>
                  <div style={{ fontSize: 28 }}>💑</div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 24 }}>{result.girlR.sym}</div>
                    <div className="hindi-body" style={{ fontSize: 12, color: "#be185d", fontWeight: 700 }}>{result.girlR.name}</div>
                    <div style={{ fontSize: 10, color: "#6b7280" }}>{tx("वधू", "Bride")}</div>
                  </div>
                </div>

                {/* Score ring */}
                <div style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                  <svg width="110" height="110" viewBox="0 0 110 110">
                    <circle cx="55" cy="55" r="48" fill="none" stroke="#e5e7eb" strokeWidth="10" />
                    <circle cx="55" cy="55" r="48" fill="none" stroke={result.grade.color} strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 48}`}
                      strokeDashoffset={`${2 * Math.PI * 48 * (1 - result.score / 100)}`}
                      strokeLinecap="round"
                      transform="rotate(-90 55 55)" />
                  </svg>
                  <div style={{ position: "absolute", textAlign: "center" }}>
                    <div style={{ fontSize: 26, fontWeight: 900, color: result.grade.color }}>{result.score}%</div>
                    <div style={{ fontSize: 10, color: "#6b7280" }}>{tx("अनुकूलता", "Compatibility")}</div>
                  </div>
                </div>

                <div className="hindi-title" style={{ fontSize: 16, fontWeight: 700, color: result.grade.color, marginBottom: 4 }}>
                  {result.grade.label}
                </div>
                <div className="hindi-body" style={{ fontSize: 13, color: "#6b7280" }}>
                  {tx("गुण मिलान:", "Guna Milan:")} <strong style={{ color: result.grade.color }}>{result.gunaMilan}/36</strong>
                </div>
              </div>

              {/* Highlights */}
              <div style={card}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <Sparkles size={16} style={{ color: "#ea580c" }} />
                  <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700 }}>{tx("विश्लेषण", "Analysis")}</h3>
                </div>
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {result.highlights.map((h, i) => (
                    <li key={i} className="hindi-body" style={{ fontSize: 13, color: "#374151", lineHeight: 1.8, borderBottom: i < result.highlights.length - 1 ? "1px solid #f3f4f6" : "none", paddingBottom: i < result.highlights.length - 1 ? 8 : 0, marginBottom: i < result.highlights.length - 1 ? 8 : 0 }}>
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Upay */}
              <div style={{ ...card, background: "#fffbf0", border: "1px solid #fde68a" }}>
                <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>🌿 {tx("विशेष उपाय", "Special Remedy")}</div>
                <div className="hindi-body" style={{ fontSize: 13, color: "#374151", lineHeight: 1.8 }}>{result.upay}</div>
              </div>

              {/* CTA */}
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => navigate("/personalized")}
                  style={{ flex: 1, padding: 13, border: "none", borderRadius: 14, background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                  className="hindi-body">
                  🔯 {tx("विस्तृत कुंडली", "Detailed Kundli")}
                </button>
                <button onClick={() => {
                  const txt = `💑 *${tx("राशि मिलान — संकटहरण", "Rashi Matching — Sankatharan")}*\n\n${tx("वर", "Groom")}: ${result!.boyR.sym} ${result!.boyR.name}\n${tx("वधू", "Bride")}: ${result!.girlR.sym} ${result!.girlR.name}\n\n✨ ${tx("अनुकूलता", "Compatibility")}: ${result!.score}%\n${tx("गुण मिलान", "Guna Milan")}: ${result!.gunaMilan}/36\n${result!.grade.label}\n\n🔗 www.sankatharan.in`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
                }}
                  style={{ flex: 1, padding: 13, border: "none", borderRadius: 14, background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                  className="hindi-body">
                  📤 {tx("WhatsApp करें", "Share on WhatsApp")}
                </button>
              </div>
            </>
          )}

          {/* Info box */}
          {!result && (
            <div style={{ ...card, background: "#f8fafc", textAlign: "center" }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>📖</div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{tx("अष्ट-कूट मिलान क्या है?", "What is Ashta-Koota Milan?")}</div>
              <div className="hindi-body" style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.8 }}>
                {tx(
                  "वैदिक ज्योतिष में विवाह से पहले 8 कूटों — वर्ण, वश्य, तारा, योनि, ग्रह-मैत्री, गण, भकूट, नाड़ी — का मिलान किया जाता है। कुल 36 में से अधिक अंक शुभ माने जाते हैं।",
                  "In Vedic astrology, marriage compatibility is checked across 8 Kootas — Varna, Vashya, Tara, Yoni, Graha-Maitri, Gana, Bhakoot, Nadi. Higher scores out of 36 are more auspicious."
                )}
              </div>
              <div style={{ marginTop: 12, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                {[[tx("18+ उत्तम","18+ Good"),"#15803d"],[tx("25+ श्रेष्ठ","25+ Excellent"),"#0891b2"],[tx("36 सर्वोत्तम","36 Perfect"),"#7f1d1d"]].map(([l,c]) => (
                  <span key={l} style={{ background: "#fff", borderRadius: 99, padding: "4px 12px", fontSize: 11, fontWeight: 600, color: c, border: `1px solid ${c}33` }}>{l}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
