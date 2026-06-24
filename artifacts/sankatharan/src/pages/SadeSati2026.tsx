import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "../hooks/useLang";

const RASHIS = [
  "मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या",
  "तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन",
];
const RASHI_ICO = ["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];

// Saturn in Pisces (Meen = index 11) throughout 2026
// Sadesati: Kumbh(10)=Phase3, Meen(11)=Phase2, Mesh(0)=Phase1
// Kantaka (4th): Dhanu(8), Ashtama (8th): Simha(4)
type SaturnStatus = {
  type: "sadesati-1"|"sadesati-2"|"sadesati-3"|"dhaiya-4"|"dhaiya-8"|"normal";
  label: string; color: string; bg: string; intensity: number;
  heading: string; summary: string; end: string; upay: string[];
};

const STATUS: Record<number, SaturnStatus> = {
  0: {
    type: "sadesati-1", label: "साढ़ेसाती — प्रथम चरण", color: "#b45309", bg: "#fff7ed", intensity: 2,
    heading: "मेष राशि — साढ़ेसाती शुरू (2025-2027)",
    summary: "मार्च 2025 से शनि मीन राशि में आ गए हैं — यह मेष राशि से 12वाँ भाव है। यह साढ़ेसाती का पहला चरण है। इस चरण में मानसिक अशांति, खर्चे और यात्राएं बढ़ सकती हैं। मेहनत का फल थोड़ा देरी से मिलता है।",
    end: "मई 2027 तक (जब शनि मेष में आएंगे — दूसरा चरण शुरू)",
    upay: ["शनिवार को पीपल के पेड़ को जल और तिल दें","काले तिल का दान करें","हनुमान चालीसा नियमित पढ़ें","शनि मंत्र — ॐ शं शनिचराय नमः — 108 बार जपें"],
  },
  4: {
    type: "dhaiya-8", label: "अष्टम शनि (ढैया)", color: "#7c3aed", bg: "#f5f3ff", intensity: 2,
    heading: "सिंह राशि — अष्टम शनि 2025-2027",
    summary: "शनि मीन में हैं जो सिंह से 8वाँ भाव है। अष्टम शनि स्वास्थ्य, आयु और अचानक घटनाओं से संबंधित है। इस अवधि में सावधानी रखें — अनावश्यक जोखिम न उठाएं।",
    end: "मई 2027 तक",
    upay: ["शनिवार को सरसों के तेल का दान करें","महामृत्युंजय मंत्र जपें","नियमित स्वास्थ्य जाँच कराएं","शनि देव को काले तिल चढ़ाएं"],
  },
  8: {
    type: "dhaiya-4", label: "कण्टक शनि (ढैया)", color: "#0284c7", bg: "#eff6ff", intensity: 2,
    heading: "धनु राशि — कण्टक शनि 2025-2027",
    summary: "शनि मीन में हैं जो धनु से 4वाँ भाव है — इसे कण्टक शनि कहते हैं। घर, वाहन, माता और सुख-सुविधाओं पर प्रभाव। इस दौरान बड़े निर्णय सोच-समझकर लें।",
    end: "मई 2027 तक",
    upay: ["शनिवार का व्रत रखें","गरीबों को काले कंबल का दान करें","शनि चालीसा का पाठ करें","पीपल में जल और तिल अर्पित करें"],
  },
  10: {
    type: "sadesati-3", label: "साढ़ेसाती — तृतीय चरण", color: "#dc2626", bg: "#fee2e2", intensity: 3,
    heading: "कुम्भ राशि — साढ़ेसाती अंतिम चरण (2025-2027)",
    summary: "कुम्भ राशि वालों की साढ़ेसाती 2020 में शुरू हुई थी और मई 2027 तक चलेगी। अभी तृतीय (अंतिम) चरण चल रहा है। इस चरण में धीरे-धीरे स्थिरता आती है लेकिन कुछ कठिनाइयाँ अभी भी हो सकती हैं।",
    end: "मई 2027 को समाप्त होगी",
    upay: ["शनि को तिल का दीपक जलाएं","नियमित रूप से पीपल पूजा करें","शनि मंत्र — ॐ शं शनिचराय नमः","उड़द दाल का दान — शनिवार को"],
  },
  11: {
    type: "sadesati-2", label: "साढ़ेसाती — मध्य चरण", color: "#991b1b", bg: "#fee2e2", intensity: 4,
    heading: "मीन राशि — साढ़ेसाती मध्य चरण 2025-2027 (सर्वाधिक प्रभावी)",
    summary: "मीन राशि वालों के लिए यह साढ़ेसाती का सबसे तीव्र चरण है — शनि सीधे आपकी राशि में हैं। करियर, आर्थिक और पारिवारिक जीवन में उतार-चढ़ाव संभव। धैर्य और कड़ी मेहनत से स्थिति बेहतर होगी।",
    end: "मई 2027 को मध्य चरण समाप्त, तृतीय चरण शुरू",
    upay: ["शनिवार को शनि मंदिर जाएं — तेल और तिल चढ़ाएं","हनुमान बाहुक का पाठ करें","नीलम या नीली नीलम माला धारण करें (ज्योतिषी सलाह से)","काले और नीले वस्त्र शनिवार को पहनें"],
  },
};

const normalStatus = (idx: number): SaturnStatus => ({
  type: "normal", label: "शनि का अनुकूल समय", color: "#15803d", bg: "#dcfce7", intensity: 1,
  heading: `${RASHIS[idx]} राशि — 2026 में शनि का प्रभाव सामान्य`,
  summary: `${RASHIS[idx]} राशि वालों पर 2026 में शनि का सीधा दुष्प्रभाव नहीं है। आप साढ़ेसाती या ढैया से मुक्त हैं। यह समय मेहनत और लक्ष्य पर ध्यान देने के लिए उत्तम है।`,
  end: "अगली बड़ी शनि अवधि 2027+ में",
  upay: ["शनिवार को शनि देव को प्रणाम करें","काले तिल का दान कभी-कभी करें","शनि मंत्र — ॐ शं शनिचराय नमः — 11 बार जपें"],
});

export default function SadeSati2026() {
  useMeta(
    "Sade Sati 2026 — Shani & Rahu Ketu Transit 2026 | Sankatharan",
    "Sade Sati 2026 calculator — Shani transit 2026 + Rahu Ketu transit 2026। Guru transit 2026 का प्रभाव। शनि मीन राशि — मेष, मीन, कुम्भ पर असर और उपाय।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "2026 में साढ़ेसाती किस राशि में है?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में शनि मीन राशि में हैं। साढ़ेसाती: कुम्भ (तृतीय चरण), मीन (मध्य चरण), मेष (प्रथम चरण)। ढैया: धनु और सिंह।" } },
      { "@type": "Question", "name": "साढ़ेसाती कब खत्म होगी?", "acceptedAnswer": { "@type": "Answer", "text": "शनि मई 2027 में मेष में प्रवेश करेंगे। कुम्भ की साढ़ेसाती मई 2027 को समाप्त होगी। मीन की साढ़ेसाती मई 2027 तक मध्य चरण में रहेगी।" } },
      { "@type": "Question", "name": "साढ़ेसाती के उपाय क्या हैं?", "acceptedAnswer": { "@type": "Answer", "text": "शनिवार को तिल का दान, पीपल पूजा, हनुमान चालीसा, शनि मंत्र जाप और सरसों के तेल का दान प्रमुख उपाय हैं।" } }
    ]
  });

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [selected, setSelected] = useState<number | null>(null);

  const status = selected !== null
    ? (STATUS[selected] ?? normalStatus(selected))
    : null;

  const intensityLabel = ["","हल्का प्रभाव","मध्यम प्रभाव","तीव्र प्रभाव","अत्यंत तीव्र"];
  const intensityColor = ["","#15803d","#b45309","#dc2626","#991b1b"];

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
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("साढ़ेसाती 2026", "Sade Sati 2026")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", fontWeight: 600 }}>Sade Sati Calculator 2026</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Saturn position card */}
          <div style={{ background: "linear-gradient(135deg,#1e1b4b,#312e81)", borderRadius: 20,
            padding: 20, marginBottom: 16, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 10, top: 10, fontSize: 64, opacity: 0.1 }}>🪐</div>
            <div className="hindi-body" style={{ color: "#a5b4fc", fontSize: 10, fontWeight: 700,
              textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>2026 शनि स्थिति</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 800, marginBottom: 8 }}>
              शनि मीन राशि में<br/>मार्च 2025 — मई 2027
            </h1>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                { r: "कुम्भ", phase: "चरण 3", col: "#fbbf24" },
                { r: "मीन",   phase: "चरण 2", col: "#f87171" },
                { r: "मेष",   phase: "चरण 1", col: "#fb923c" },
              ].map(s => (
                <div key={s.r} style={{ background: "rgba(255,255,255,0.1)", borderRadius: 10,
                  padding: "6px 12px", border: `1px solid ${s.col}40` }}>
                  <span className="hindi-body" style={{ color: s.col, fontSize: 12, fontWeight: 700 }}>
                    {s.r} — {s.phase}
                  </span>
                </div>
              ))}
              <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "6px 12px" }}>
                <span className="hindi-body" style={{ color: "#93c5fd", fontSize: 12, fontWeight: 700 }}>
                  ढैया: धनु · सिंह
                </span>
              </div>
            </div>
          </div>

          {/* Rashi selector */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 16,
            border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 2px 12px rgba(180,60,0,0.07)" }}>
            <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              🪐 अपनी राशि चुनें
            </h2>
            <p className="hindi-body" style={{ color: "#6b7280", fontSize: 11, marginBottom: 12 }}>
              अपनी जन्म राशि (चंद्र राशि) चुनें — 2026 में आप पर शनि का क्या प्रभाव है जानें
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {RASHIS.map((r, i) => {
                const st = STATUS[i] ?? normalStatus(i);
                const isAffected = st.type !== "normal";
                return (
                  <button key={i} onClick={() => setSelected(i)}
                    style={{
                      padding: "10px 4px", borderRadius: 10, border: "none", cursor: "pointer",
                      background: selected === i ? "linear-gradient(135deg,#7f1d1d,#b91c1c)" : (isAffected ? st.bg : "#fafafa"),
                      borderWidth: 1.5, borderStyle: "solid",
                      borderColor: selected === i ? "#7f1d1d" : (isAffected ? st.color + "60" : "rgba(185,28,28,0.1)"),
                      transition: "all .2s"
                    }}>
                    <div style={{ fontSize: 18, marginBottom: 2 }}>{RASHI_ICO[i]}</div>
                    <div className="hindi-body" style={{ fontSize: 10, fontWeight: 700,
                      color: selected === i ? "#fff" : "#1f2937" }}>{r}</div>
                    {isAffected && (
                      <div style={{ width: 6, height: 6, borderRadius: "50%",
                        background: st.color, margin: "3px auto 0" }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Result */}
          {status && selected !== null && (
            <div style={{ background: status.bg, borderRadius: 20, padding: 16, marginBottom: 16,
              border: `2px solid ${status.color}40` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 9, fontWeight: 700, padding: "3px 10px", borderRadius: 99,
                  background: status.color, color: "#fff" }}>{status.label}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: intensityColor[status.intensity] }}>
                  {intensityLabel[status.intensity]}
                </span>
              </div>
              <h3 className="hindi-title" style={{ color: "#1f2937", fontSize: 14, fontWeight: 800,
                lineHeight: 1.4, marginBottom: 8 }}>{status.heading}</h3>
              <p className="hindi-body" style={{ fontSize: 12, color: "#374151", lineHeight: 1.7, marginBottom: 12 }}>
                {status.summary}
              </p>
              <div style={{ background: "rgba(0,0,0,0.04)", borderRadius: 10, padding: "8px 12px", marginBottom: 12 }}>
                <span className="hindi-body" style={{ fontSize: 11, color: "#4b5563" }}>
                  ⏳ <strong>समाप्ति:</strong> {status.end}
                </span>
              </div>
              <div className="hindi-title" style={{ fontSize: 12, fontWeight: 700, color: "#7f1d1d", marginBottom: 8 }}>
                🌿 उपाय:
              </div>
              {status.upay.map((u, i) => (
                <div key={i} className="hindi-body" style={{ fontSize: 11, color: "#374151",
                  paddingLeft: 12, lineHeight: 1.7 }}>• {u}</div>
              ))}
              <button onClick={() => navigate("/?chat=1")}
                style={{ marginTop: 12, width: "100%", padding: "10px 0", borderRadius: 10, border: "none",
                  cursor: "pointer", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff",
                  fontSize: 12, fontWeight: 700 }} className="hindi-title">
                🤖 AI आचार्य से विस्तृत उपाय पूछें →
              </button>
            </div>
          )}

          {/* All rashis status table */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 16,
            border: "1px solid rgba(185,28,28,0.08)" }}>
            <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              📋 सभी राशियों की 2026 स्थिति
            </h2>
            {RASHIS.map((r, i) => {
              const st = STATUS[i] ?? normalStatus(i);
              return (
                <div key={i} onClick={() => setSelected(i)}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "8px 0", borderBottom: i < 11 ? "1px solid rgba(185,28,28,0.06)" : "none",
                    cursor: "pointer" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 16 }}>{RASHI_ICO[i]}</span>
                    <span className="hindi-body" style={{ fontSize: 13, fontWeight: 600, color: "#1f2937" }}>{r}</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 99,
                    background: st.bg, color: st.color }}>
                    {st.type === "normal" ? "✅ सामान्य" : st.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderRadius: 16,
            padding: 16, textAlign: "center", border: "1px solid rgba(185,28,28,0.12)" }}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
              🪐 व्यक्तिगत शनि प्रभाव जानें
            </div>
            <p className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 12 }}>
              सटीक साढ़ेसाती विश्लेषण के लिए जन्म कुंडली जरूरी है
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => navigate("/free-kundli")}
                style={{ flex: 1, padding: "12px 0", borderRadius: 10, border: "none", cursor: "pointer",
                  background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff",
                  fontSize: 12, fontWeight: 700 }} className="hindi-title">🔯 कुंडली बनाएं</button>
              <button onClick={() => navigate("/experts")}
                style={{ flex: 1, padding: "12px 0", borderRadius: 10, cursor: "pointer",
                  background: "#fff", color: "#7f1d1d", fontSize: 12, fontWeight: 700,
                  border: "1.5px solid rgba(127,29,29,0.2)" }} className="hindi-title">👤 पंडित से पूछें</button>
            </div>
          </div>
        <RelatedLinks exclude={["/sade-sati-2026"]} limit={6} />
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
