import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronRight, Sparkles, RotateCcw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ─── Questions ────────────────────────────────────────────────────────────────
const QUESTIONS = [
  {
    id: "hand_shape",
    title: "हाथ का आकार",
    subtitle: "आपके हाथ की हथेली और उंगलियाँ कैसी हैं?",
    icon: "✋",
    options: [
      { value: "earth", label: "चौकोर हथेली, छोटी उंगलियाँ", sub: "पृथ्वी हाथ — व्यावहारिक, परिश्रमी" },
      { value: "air",   label: "चौकोर हथेली, लंबी उंगलियाँ", sub: "वायु हाथ — बुद्धिमान, जिज्ञासु" },
      { value: "water", label: "आयताकार हथेली, लंबी उंगलियाँ", sub: "जल हाथ — भावनाप्रधान, कलात्मक" },
      { value: "fire",  label: "आयताकार हथेली, छोटी उंगलियाँ", sub: "अग्नि हाथ — ऊर्जावान, साहसी" },
    ],
  },
  {
    id: "life_line",
    title: "जीवन रेखा",
    subtitle: "अंगूठे और तर्जनी के बीच से निकलकर कलाई तक जाने वाली रेखा",
    icon: "💚",
    options: [
      { value: "long_deep",    label: "लंबी और गहरी", sub: "दीर्घायु, अच्छी ऊर्जा और स्वास्थ्य" },
      { value: "long_faint",   label: "लंबी पर हल्की", sub: "ऊर्जा में उतार-चढ़ाव" },
      { value: "short_deep",   label: "छोटी पर गहरी", sub: "जीवन शक्ति प्रबल, आत्मनिर्भर" },
      { value: "broken",       label: "टूटी हुई या दोहरी", sub: "जीवन में बड़ा बदलाव" },
    ],
  },
  {
    id: "heart_line",
    title: "हृदय रेखा",
    subtitle: "छोटी उंगली के नीचे से तर्जनी की ओर जाने वाली ऊपरी रेखा",
    icon: "❤️",
    options: [
      { value: "long_curved",  label: "लंबी और घुमावदार", sub: "रोमांटिक, भावनाओं से भरपूर" },
      { value: "straight",     label: "सीधी", sub: "व्यावहारिक प्रेम, नियंत्रित भावनाएं" },
      { value: "short",        label: "छोटी", sub: "स्वतंत्र, प्रेम में चयनात्मक" },
      { value: "broken_chained", label: "टूटी/जंजीर जैसी", sub: "भावनात्मक उतार-चढ़ाव" },
    ],
  },
  {
    id: "head_line",
    title: "मस्तिष्क रेखा",
    subtitle: "जीवन रेखा के पास से शुरू होकर हाथ के मध्य में जाने वाली रेखा",
    icon: "🧠",
    options: [
      { value: "straight_long", label: "सीधी और लंबी", sub: "तार्किक, व्यवस्थित सोच" },
      { value: "curved_down",  label: "नीचे की ओर झुकी", sub: "रचनात्मक, कल्पनाशील" },
      { value: "short",        label: "छोटी", sub: "सहज बुद्धि, त्वरित निर्णय" },
      { value: "forked",       label: "दो शाखाओं में विभाजित", sub: "बहुमुखी प्रतिभा, लेखन/कला में रुचि" },
    ],
  },
  {
    id: "fate_line",
    title: "भाग्य रेखा",
    subtitle: "कलाई से मध्यमा उंगली की ओर जाने वाली ऊर्ध्व रेखा",
    icon: "⭐",
    options: [
      { value: "strong_clear", label: "स्पष्ट और गहरी", sub: "मजबूत भाग्य, लक्ष्य स्पष्ट" },
      { value: "faint",        label: "हल्की या अस्पष्ट", sub: "भाग्य खुद बनाएंगे" },
      { value: "absent",       label: "नहीं दिखती", sub: "स्वनिर्मित भाग्य के स्वामी" },
      { value: "broken",       label: "टूटी या मुड़ी हुई", sub: "करियर में बड़ा बदलाव" },
    ],
  },
];

async function getAIReading(answers: Record<string, string>, token: string, onChunk: (c: string) => void): Promise<void> {
  const convRes = await fetch("/api/openai/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title: "Palmistry Reading" }),
  });
  if (!convRes.ok) throw new Error("conv fail");
  const { id } = await convRes.json() as { id: number };

  const qMap: Record<string, string> = { hand_shape: "हाथ का प्रकार", life_line: "जीवन रेखा", heart_line: "हृदय रेखा", head_line: "मस्तिष्क रेखा", fate_line: "भाग्य रेखा" };
  const desc = Object.entries(answers).map(([k, v]) => {
    const q = QUESTIONS.find(q => q.id === k);
    const opt = q?.options.find(o => o.value === v);
    return `${qMap[k]}: ${opt?.label} (${opt?.sub})`;
  }).join("\n");

  const prompt = `तुम एक अनुभवी हस्तरेखा विशेषज्ञ हो। निम्नलिखित हाथ की विशेषताओं के आधार पर हिंदी में विस्तृत हस्तरेखा फलादेश दो:\n\n${desc}\n\nकृपया निम्न विषयों पर बताओ: व्यक्तित्व, प्रेम जीवन, करियर और भाग्य। उत्तर 180-220 शब्दों में दो, सकारात्मक और प्रेरक हो।`;

  const msgRes = await fetch(`/api/openai/conversations/${id}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ content: prompt }),
  });
  if (!msgRes.body) throw new Error("no body");

  const reader = msgRes.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try { const j = JSON.parse(line.slice(6)); if (j.content) onChunk(j.content); if (j.done) return; } catch { /* skip */ }
    }
  }
}

export default function Palmistry() {
  const [, navigate] = useLocation();
  const { token } = useAuth();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reading, setReading] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const totalSteps = QUESTIONS.length;
  const currentQ = QUESTIONS[step];
  const progress = (step / totalSteps) * 100;

  const handleAnswer = async (value: string) => {
    const next = { ...answers, [currentQ.id]: value };
    setAnswers(next);

    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      // All answered — get AI reading
      setDone(true);
      if (!token) { setReading("AI फलादेश के लिए कृपया लॉगिन करें।"); return; }
      setLoading(true);
      try {
        let result = "";
        await getAIReading(next, token, chunk => { result += chunk; setReading(result); });
      } catch {
        setReading("क्षमा करें, AI फलादेश उपलब्ध नहीं हो सकी। कृपया पुनः प्रयास करें।");
      } finally {
        setLoading(false);
      }
    }
  };

  const reset = () => { setStep(0); setAnswers({}); setReading(""); setDone(false); setLoading(false); };

  return (
    <div className="min-h-screen w-full flex justify-center" style={{ background: "#1a0f00" }}>
      <div className="w-full max-w-lg">

        {/* Header */}
        <header className="sticky top-0 z-50 px-4 py-3 flex items-center gap-3"
          style={{ background: "rgba(26,15,0,0.95)", borderBottom: "1px solid rgba(217,119,6,0.2)", backdropFilter: "blur(12px)" }}>
          <button onClick={() => navigate("/")}
            style={{ background: "rgba(217,119,6,0.15)", border: "1px solid rgba(217,119,6,0.3)", borderRadius: 10, padding: "6px 8px", cursor: "pointer" }}>
            <ArrowLeft className="w-4 h-4" style={{ color: "#fbbf24" }} />
          </button>
          <div>
            <h1 className="hindi-title font-bold text-base" style={{ color: "#fde68a", lineHeight: 1 }}>हस्तरेखा विज्ञान</h1>
            <p className="text-[10px]" style={{ color: "#d97706" }}>Palmistry Reading</p>
          </div>
          <div className="ml-auto text-xl">✋</div>
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#451a03 0%,#78350f 50%,#92400e 100%)", padding: "24px 20px 20px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: 16, top: 8, fontSize: 70, opacity: 0.1 }}>✋</div>

          {/* Palm diagram */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
            <div style={{ background: "rgba(254,243,199,0.1)", borderRadius: 18, padding: "14px 20px", border: "1px solid rgba(251,191,36,0.2)", position: "relative" }}>
              <div style={{ fontSize: 56, lineHeight: 1 }}>✋</div>
              {[
                { label: "जीवन", color: "#4ade80",  top: "55%", left: "15%" },
                { label: "हृदय", color: "#f87171",  top: "15%", left: "30%" },
                { label: "मस्तिष्क", color: "#60a5fa", top: "40%", left: "28%" },
                { label: "भाग्य", color: "#fbbf24",  top: "65%", left: "45%" },
              ].map(l => (
                <span key={l.label} style={{ position: "absolute", top: l.top, left: l.left, fontSize: 8, fontWeight: 800, color: l.color, background: "rgba(0,0,0,0.5)", padding: "1px 4px", borderRadius: 4, fontFamily: "Noto Sans Devanagari, sans-serif", whiteSpace: "nowrap" }}>
                  {l.label}
                </span>
              ))}
            </div>
          </div>
          <h2 className="hindi-title text-center" style={{ color: "#fde68a", fontSize: 18, fontWeight: 900, marginBottom: 4 }}>हस्तरेखा फलादेश</h2>
          <p className="hindi-body text-center" style={{ color: "rgba(253,230,138,0.8)", fontSize: 12 }}>5 सरल प्रश्नों का उत्तर दें — AI आचार्य आपका हस्त-भाग्य बताएगा</p>
        </div>

        <div style={{ padding: "20px 16px", background: "#1a0f00" }}>

          {!done ? (
            <>
              {/* Progress */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span className="hindi-body" style={{ color: "#d97706", fontSize: 11, fontWeight: 700 }}>प्रश्न {step + 1} / {totalSteps}</span>
                  <span className="hindi-body" style={{ color: "#92400e", fontSize: 11 }}>{Math.round(progress)}% पूर्ण</span>
                </div>
                <div style={{ height: 4, background: "rgba(217,119,6,0.2)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg,#d97706,#fbbf24)", borderRadius: 99, transition: "width .4s" }} />
                </div>
              </div>

              {/* Question */}
              <div style={{ background: "rgba(120,53,15,0.3)", borderRadius: 18, padding: "20px 18px", marginBottom: 18, border: "1px solid rgba(217,119,6,0.2)" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{currentQ.icon}</div>
                <h3 className="hindi-title" style={{ color: "#fde68a", fontSize: 18, fontWeight: 800, marginBottom: 4 }}>{currentQ.title}</h3>
                <p className="hindi-body" style={{ color: "rgba(253,230,138,0.75)", fontSize: 12, lineHeight: 1.6 }}>{currentQ.subtitle}</p>
              </div>

              {/* Options */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {currentQ.options.map(opt => (
                  <button key={opt.value} onClick={() => handleAnswer(opt.value)}
                    style={{ background: "rgba(120,53,15,0.2)", border: "1.5px solid rgba(217,119,6,0.25)", borderRadius: 14, padding: "14px 16px", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all .15s" }}>
                    <div>
                      <div className="hindi-title" style={{ color: "#fde68a", fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{opt.label}</div>
                      <div className="hindi-body" style={{ color: "rgba(253,230,138,0.65)", fontSize: 11 }}>{opt.sub}</div>
                    </div>
                    <ChevronRight className="w-4 h-4" style={{ color: "#d97706", flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div>
              {/* Summary of answers */}
              <div style={{ background: "rgba(120,53,15,0.2)", borderRadius: 14, padding: 14, marginBottom: 18, border: "1px solid rgba(217,119,6,0.2)" }}>
                <p className="hindi-title" style={{ color: "#fbbf24", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>✋ आपके हाथ की विशेषताएं</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {Object.entries(answers).map(([k, v]) => {
                    const q = QUESTIONS.find(q => q.id === k);
                    const opt = q?.options.find(o => o.value === v);
                    return (
                      <span key={k} className="hindi-body" style={{ background: "rgba(217,119,6,0.2)", color: "#fde68a", fontSize: 10, fontWeight: 600, padding: "3px 10px", borderRadius: 99, border: "1px solid rgba(217,119,6,0.2)" }}>
                        {q?.icon} {opt?.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* AI Reading */}
              <div style={{ background: "linear-gradient(135deg,rgba(120,53,15,0.3),rgba(92,51,23,0.2))", borderRadius: 18, padding: 20, border: "1.5px solid rgba(217,119,6,0.3)", marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <Sparkles className="w-4 h-4" style={{ color: "#fbbf24" }} />
                  <span className="hindi-title" style={{ color: "#fde68a", fontSize: 14, fontWeight: 700 }}>AI हस्तरेखा फलादेश</span>
                </div>
                {loading && !reading ? (
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#d97706", animation: `bounce .8s ${i * .15}s ease-in-out infinite` }} />)}
                    <span className="hindi-body" style={{ color: "#d97706", fontSize: 12, marginLeft: 6 }}>हस्त-रेखाएं पढ़ रहे हैं…</span>
                  </div>
                ) : (
                  <p className="hindi-body" style={{ color: "rgba(253,230,138,0.9)", fontSize: 13, lineHeight: 1.85, whiteSpace: "pre-wrap" }}>
                    {reading}
                    {loading && <span style={{ opacity: 0.6 }}>▌</span>}
                  </p>
                )}
              </div>

              {/* Reset */}
              <button onClick={reset}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "rgba(120,53,15,0.3)", border: "1.5px solid rgba(217,119,6,0.3)", borderRadius: 14, padding: "12px 0", cursor: "pointer" }}>
                <RotateCcw className="w-4 h-4" style={{ color: "#fbbf24" }} />
                <span className="hindi-title" style={{ color: "#fbbf24", fontSize: 13, fontWeight: 700 }}>दोबारा करें</span>
              </button>
            </div>
          )}

          {/* CTA */}
          <div style={{ background: "rgba(120,53,15,0.15)", borderRadius: 14, padding: 14, border: "1px solid rgba(217,119,6,0.15)", marginTop: 16 }}>
            <p className="hindi-body text-center" style={{ color: "rgba(253,230,138,0.7)", fontSize: 12, lineHeight: 1.7 }}>
              🙏 हस्तरेखा एक मार्गदर्शक है।{" "}
              <span style={{ color: "#fbbf24", fontWeight: 700, cursor: "pointer" }} onClick={() => navigate("/")}>AI आचार्य</span>{" "}
              से व्यक्तिगत परामर्श लें।
            </p>
          </div>
        </div>
        <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
      </div>
    </div>
  );
}
