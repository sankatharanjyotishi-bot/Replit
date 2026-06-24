import { useState } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, Heart, Share2 } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";

// ─── Vedic numerology: letter → number ──────────────────────────────────────
const CHALDEAN: Record<string, number> = {
  a:1,b:2,c:3,d:4,e:5,f:8,g:3,h:5,i:1,j:1,k:2,l:3,m:4,n:5,o:7,p:8,q:1,r:2,s:3,
  t:4,u:6,v:6,w:6,x:5,y:1,z:7,
};

function nameToNum(name: string): number {
  const letters = name.toLowerCase().replace(/[^a-z]/g, "").split("");
  const sum = letters.reduce((acc, ch) => acc + (CHALDEAN[ch] ?? 0), 0);
  let n = sum;
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = String(n).split("").reduce((a, d) => a + Number(d), 0);
  }
  return n || 1;
}

const NUM_TRAITS: Record<number, { trait: string; color: string }> = {
  1:  { trait: "नेतृत्व, स्वतंत्रता",   color: "#f97316" },
  2:  { trait: "सहयोग, भावनाएं",        color: "#ec4899" },
  3:  { trait: "रचनात्मकता, आनंद",       color: "#a855f7" },
  4:  { trait: "स्थिरता, परिश्रम",       color: "#3b82f6" },
  5:  { trait: "स्वतंत्रता, साहस",       color: "#10b981" },
  6:  { trait: "देखभाल, जिम्मेदारी",    color: "#f59e0b" },
  7:  { trait: "आध्यात्मिकता, ज्ञान",    color: "#6366f1" },
  8:  { trait: "महत्वाकांक्षा, शक्ति",   color: "#dc2626" },
  9:  { trait: "करुणा, पूर्णता",         color: "#7c3aed" },
  11: { trait: "अंतर्ज्ञान, प्रेरणा",    color: "#06b6d4" },
  22: { trait: "मास्टर बिल्डर",          color: "#b91c1c" },
  33: { trait: "मास्टर शिक्षक",           color: "#7f1d1d" },
};

// 5-category score based on number pair
function calcScores(n1: number, n2: number) {
  const base = ((n1 * 7 + n2 * 11) % 41) + 54; // 54–94
  const love     = Math.min(99, Math.round(base + ((n1 + n2) % 11)));
  const trust    = Math.min(99, Math.round(base - 3 + ((n1 * n2) % 13)));
  const comm     = Math.min(99, Math.round(base + 4 - ((n1 - n2 + 9) % 9)));
  const physical = Math.min(99, Math.round(base - 6 + ((n1 + n2 * 2) % 17)));
  const spirit   = Math.min(99, Math.round(base + 2 - ((n2 * 3) % 11)));
  const overall  = Math.round((love + trust + comm + physical + spirit) / 5);
  return { love, trust, comm, physical, spirit, overall };
}

function getVerdict(score: number) {
  if (score >= 85) return { label: "आत्मा का साथी", sub: "यह जोड़ी आकाश में बनी है! 💕", color: "#b91c1c" };
  if (score >= 70) return { label: "उत्तम मेल",    sub: "बहुत अच्छी अनुकूलता है।",      color: "#ea580c" };
  if (score >= 55) return { label: "सामान्य मेल",  sub: "प्रयास से यह रिश्ता फलेगा।",   color: "#f59e0b" };
  return            { label: "चुनौतीपूर्ण",       sub: "धैर्य और समझ से संभव है।",      color: "#6366f1" };
}

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span className="hindi-body" style={{ fontSize: 12, color: "#6b7280" }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{value}%</span>
      </div>
      <div style={{ height: 7, background: "rgba(185,28,28,0.1)", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${value}%`, background: `linear-gradient(90deg,${color}99,${color})`,
          borderRadius: 4, transition: "width 0.8s ease" }} />
      </div>
    </div>
  );
}

export default function LoveCalculator() {
  useMeta(
    "Love Calculator — नाम से Love % जानें Free | Sankatharan",
    "Love Calculator — दोनों के नाम से love percentage जानें। Vedic अंकज्योतिष + राशि से प्रेम अनुकूलता। क्या आपका जोड़ बनता है? 100% free।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "url": "https://www.sankatharan.in/love-calculator",
    "name": "Love Calculator | प्रेम अनुकूलता — नाम से प्यार नापें",
    "description": "Vedic अंकज्योतिष से प्रेम अनुकूलता जांचें — नाम से love percentage और चल्डियन अंक मिलान।",
    "inLanguage": "hi",
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "संकटहरण", "item": "https://www.sankatharan.in/" },
        { "@type": "ListItem", "position": 2, "name": "Love Calculator", "item": "https://www.sankatharan.in/love-calculator" }
      ]
    }
  });
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");
  const [result, setResult] = useState<null | ReturnType<typeof calcScores> & {
    n1: number; n2: number; verdict: ReturnType<typeof getVerdict>;
  }>(null);
  const [hearts, setHearts] = useState(false);

  function calculate() {
    if (!name1.trim() || !name2.trim()) return;
    const n1 = nameToNum(name1);
    const n2 = nameToNum(name2);
    const scores = calcScores(n1, n2);
    const verdict = getVerdict(scores.overall);
    setResult({ ...scores, n1, n2, verdict });
    setHearts(true);
    setTimeout(() => setHearts(false), 2000);
  }

  function shareWA() {
    if (!result) return;
    const text = `💕 प्रेम परीक्षण — ${name1} ❤️ ${name2}\n\nअनुकूलता: ${result.overall}% — ${result.verdict.label}\n\nजाँचें: https://www.sankatharan.in/love-calculator`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  return (
    <div className="min-h-screen w-full flex justify-center" style={{ background: "linear-gradient(160deg,#fff7f7,#fff0ed)", paddingBottom: 32 }}>
      <div className="w-full max-w-lg">

        {/* Header */}
        <header style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(185,28,28,0.1)", position: "sticky", top: 0, zIndex: 50,
          padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d" }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("प्रेम कैलकुलेटर", "Love Calculator")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", fontWeight: 500, textTransform: "uppercase" }}>Love Compatibility</div>
            </div>
          </div>
          <Heart className="w-5 h-5" style={{ color: "#b91c1c" }} fill="#b91c1c" />
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ec4899)",
          padding: "28px 20px 32px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ fontSize: 56, marginBottom: 8, animation: hearts ? "omPulse 0.4s ease-in-out 4" : "none" }}>💕</div>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900, marginBottom: 6 }}>
            प्रेम परीक्षण
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>
            वैदिक अंकशास्त्र से जानें — आपकी जोड़ी कितनी अनुकूल है?
          </p>
          {/* Floating hearts */}
          {hearts && [..."❤️💕💖💗💓"].map((h, i) => (
            <span key={i} style={{
              position: "absolute", fontSize: 18,
              left: `${15 + i * 18}%`, bottom: 8,
              animation: "floatY 1.8s ease-out forwards",
              opacity: 0.9,
            }}>{h}</span>
          ))}
        </div>

        {/* Calculator */}
        <div style={{ padding: "20px 16px 0" }}>
          <div style={{ background: "#fff", borderRadius: 20, boxShadow: "0 4px 24px rgba(185,28,28,0.12)",
            border: "1px solid rgba(185,28,28,0.08)", padding: 20 }}>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Name 1 */}
              <div>
                <label className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#7f1d1d",
                  marginBottom: 6, display: "block" }}>💙 पहला नाम</label>
                <input type="text" placeholder="जैसे: राहुल कुमार"
                  value={name1} onChange={e => setName1(e.target.value)}
                  data-testid="input-name1"
                  style={{ width: "100%", border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 12,
                    padding: "12px 16px", fontSize: 14, outline: "none", color: "#1a0a0a",
                    background: "#fff7ed", boxSizing: "border-box" }} />
              </div>

              {/* Heart divider */}
              <div style={{ textAlign: "center", color: "#b91c1c", fontSize: 20, margin: "-4px 0" }}>❤️</div>

              {/* Name 2 */}
              <div>
                <label className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#b91c1c",
                  marginBottom: 6, display: "block" }}>💗 दूसरा नाम</label>
                <input type="text" placeholder="जैसे: प्रिया शर्मा"
                  value={name2} onChange={e => setName2(e.target.value)}
                  data-testid="input-name2"
                  style={{ width: "100%", border: "1.5px solid rgba(236,72,153,0.3)", borderRadius: 12,
                    padding: "12px 16px", fontSize: 14, outline: "none", color: "#1a0a0a",
                    background: "#fff0f7", boxSizing: "border-box" }} />
              </div>

              <button onClick={calculate} disabled={!name1.trim() || !name2.trim()}
                data-testid="button-calculate"
                style={{ width: "100%", padding: 14, border: "none", borderRadius: 14,
                  background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ec4899)",
                  color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer",
                  fontFamily: "'Noto Serif Devanagari', serif",
                  boxShadow: "0 4px 20px rgba(185,28,28,0.35)",
                  opacity: !name1.trim() || !name2.trim() ? 0.5 : 1 }}>
                💕 प्रेम परीक्षण करें
              </button>
            </div>
          </div>
        </div>

        {/* Result */}
        {result && (
          <div style={{ padding: "16px 16px 0" }}>

            {/* Overall score card */}
            <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ec4899)",
              borderRadius: 20, padding: "24px 20px", textAlign: "center", marginBottom: 16,
              position: "relative", overflow: "hidden" }}>
              {/* Big score */}
              <div style={{ fontSize: 72, fontWeight: 900, color: "#fff", lineHeight: 1,
                textShadow: "0 2px 20px rgba(0,0,0,0.3)" }}>
                {result.overall}%
              </div>
              <div className="hindi-title" style={{ color: "#fde8d0", fontSize: 18, fontWeight: 700, margin: "8px 0 4px" }}>
                {result.verdict.label}
              </div>
              <div className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>
                {result.verdict.sub}
              </div>

              {/* Names row */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center",
                gap: 10, marginTop: 14 }}>
                <span className="hindi-body" style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{name1}</span>
                <Heart className="w-4 h-4" style={{ color: "#fbbf24" }} fill="#fbbf24" />
                <span className="hindi-body" style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{name2}</span>
              </div>

              {/* Numerology numbers */}
              <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 12 }}>
                {[{ n: result.n1, name: name1 }, { n: result.n2, name: name2 }].map(({ n, name }) => (
                  <div key={name} style={{ background: "rgba(255,255,255,0.15)", borderRadius: 10,
                    padding: "6px 14px", backdropFilter: "blur(4px)" }}>
                    <div style={{ color: "#fbbf24", fontWeight: 900, fontSize: 18 }}>{n}</div>
                    <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 10 }}>
                      {NUM_TRAITS[n]?.trait ?? ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 5 category bars */}
            <div style={{ background: "#fff", borderRadius: 20, padding: "18px 20px",
              boxShadow: "0 2px 16px rgba(185,28,28,0.08)", border: "1px solid rgba(185,28,28,0.07)",
              marginBottom: 16, display: "flex", flexDirection: "column", gap: 12 }}>
              <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 2 }}>
                श्रेणीवार विश्लेषण
              </h3>
              <ScoreBar label="💕 प्रेम"        value={result.love}     color="#b91c1c" />
              <ScoreBar label="🤝 विश्वास"      value={result.trust}    color="#ea580c" />
              <ScoreBar label="💬 संवाद"        value={result.comm}     color="#7c3aed" />
              <ScoreBar label="✨ आकर्षण"       value={result.physical} color="#ec4899" />
              <ScoreBar label="🙏 आध्यात्मिक"   value={result.spirit}   color="#0891b2" />
            </div>

            {/* Tip card */}
            <div style={{ background: "linear-gradient(135deg,rgba(185,28,28,0.05),rgba(236,72,153,0.06))",
              borderRadius: 16, padding: "14px 16px", border: "1px solid rgba(185,28,28,0.1)",
              marginBottom: 16 }}>
              <p className="hindi-body" style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>
                🌟 <strong>वैदिक सुझाव:</strong> अंक {result.n1} और {result.n2} की जोड़ी के लिए —
                शुक्रवार को साथ पूजा करें, गुलाबी या लाल रंग शुभ है।
                {result.overall >= 70
                  ? " आपका मेल बहुत अनुकूल है, इसे सँजो कर रखें।"
                  : " छोटे-छोटे प्रयासों से यह रिश्ता और मजबूत होगा।"}
              </p>
            </div>

            {/* Share */}
            <button onClick={shareWA} style={{ width: "100%", padding: "12px 0", border: "none",
              borderRadius: 14, background: "#25d366", color: "#fff", fontWeight: 700, fontSize: 14,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Share2 className="w-4 h-4" />
              WhatsApp पर शेयर करें
            </button>
          </div>
        )}

        {/* Try more */}
        {result && (
          <div style={{ padding: "12px 16px 0" }}>
            <button onClick={() => { setName1(""); setName2(""); setResult(null); }}
              style={{ width: "100%", padding: "11px 0", border: "1.5px solid rgba(185,28,28,0.2)",
                borderRadius: 12, background: "#fff", color: "#7f1d1d", fontSize: 13,
                fontWeight: 600, cursor: "pointer" }}>
              🔄 फिर से जाँचें
            </button>
          </div>
        )}

        {/* Info */}
        <div style={{ padding: "20px 16px 0" }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: "14px 16px",
            boxShadow: "0 2px 12px rgba(185,28,28,0.06)" }}>
            <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
              🔢 चल्डियन अंकशास्त्र क्या है?
            </h3>
            <p className="hindi-body" style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>
              चल्डियन पद्धति प्राचीन बेबीलोन से आई है और वैदिक ज्योतिष में मान्य है।
              इसमें हर अक्षर का एक विशेष अंक होता है जो उसकी ऊर्जा बताता है।
              दो नामों के अंकों की तुलना से उनकी अनुकूलता जानी जाती है।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
