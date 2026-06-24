import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronRight, Sparkles, RotateCcw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "@/hooks/useLang";

// ─── Questions ────────────────────────────────────────────────────────────────
const QUESTIONS = [
  {
    id: "hand_shape",
    titleHi: "हाथ का आकार",           titleEn: "Hand Shape",
    subtitleHi: "आपके हाथ की हथेली और उंगलियाँ कैसी हैं?", subtitleEn: "What is the shape of your palm and fingers?",
    icon: "✋",
    options: [
      { value: "earth", labelHi: "चौकोर हथेली, छोटी उंगलियाँ", labelEn: "Square palm, short fingers", subHi: "पृथ्वी हाथ — व्यावहारिक, परिश्रमी", subEn: "Earth hand — practical, hardworking" },
      { value: "air",   labelHi: "चौकोर हथेली, लंबी उंगलियाँ", labelEn: "Square palm, long fingers",  subHi: "वायु हाथ — बुद्धिमान, जिज्ञासु",  subEn: "Air hand — intelligent, curious"  },
      { value: "water", labelHi: "आयताकार हथेली, लंबी उंगलियाँ",labelEn: "Rectangular palm, long fingers",subHi:"जल हाथ — भावनाप्रधान, कलात्मक",  subEn: "Water hand — emotional, artistic"  },
      { value: "fire",  labelHi: "आयताकार हथेली, छोटी उंगलियाँ",labelEn: "Rectangular palm, short fingers",subHi:"अग्नि हाथ — ऊर्जावान, साहसी",     subEn: "Fire hand — energetic, courageous" },
    ],
  },
  {
    id: "life_line",
    titleHi: "जीवन रेखा",            titleEn: "Life Line",
    subtitleHi: "अंगूठे और तर्जनी के बीच से निकलकर कलाई तक जाने वाली रेखा", subtitleEn: "The line running from between the thumb and index finger down to the wrist",
    icon: "💚",
    options: [
      { value: "long_deep",  labelHi: "लंबी और गहरी",       labelEn: "Long and deep",        subHi: "दीर्घायु, अच्छी ऊर्जा और स्वास्थ्य", subEn: "Longevity, good energy and health" },
      { value: "long_faint", labelHi: "लंबी पर हल्की",      labelEn: "Long but faint",       subHi: "ऊर्जा में उतार-चढ़ाव",                subEn: "Fluctuating energy levels"          },
      { value: "short_deep", labelHi: "छोटी पर गहरी",      labelEn: "Short but deep",       subHi: "जीवन शक्ति प्रबल, आत्मनिर्भर",       subEn: "Strong vitality, self-reliant"     },
      { value: "broken",     labelHi: "टूटी हुई या दोहरी",  labelEn: "Broken or forked",     subHi: "जीवन में बड़ा बदलाव",                 subEn: "Major life change ahead"            },
    ],
  },
  {
    id: "heart_line",
    titleHi: "हृदय रेखा",            titleEn: "Heart Line",
    subtitleHi: "छोटी उंगली के नीचे से तर्जनी की ओर जाने वाली ऊपरी रेखा", subtitleEn: "The upper line running from below the little finger toward the index finger",
    icon: "❤️",
    options: [
      { value: "long_curved",    labelHi: "लंबी और घुमावदार",     labelEn: "Long and curved",    subHi: "रोमांटिक, भावनाओं से भरपूर",      subEn: "Romantic, full of emotions"        },
      { value: "straight",       labelHi: "सीधी",                  labelEn: "Straight",           subHi: "व्यावहारिक प्रेम, नियंत्रित भावनाएं",subEn: "Practical love, controlled emotions"},
      { value: "short",          labelHi: "छोटी",                  labelEn: "Short",              subHi: "स्वतंत्र, प्रेम में चयनात्मक",       subEn: "Independent, selective in love"    },
      { value: "broken_chained", labelHi: "टूटी/जंजीर जैसी",      labelEn: "Broken/chained",     subHi: "भावनात्मक उतार-चढ़ाव",               subEn: "Emotional ups and downs"           },
    ],
  },
  {
    id: "head_line",
    titleHi: "मस्तिष्क रेखा",        titleEn: "Head Line",
    subtitleHi: "जीवन रेखा के पास से शुरू होकर हाथ के मध्य में जाने वाली रेखा", subtitleEn: "The line starting near the life line and crossing the middle of the palm",
    icon: "🧠",
    options: [
      { value: "straight_long", labelHi: "सीधी और लंबी",           labelEn: "Straight and long",    subHi: "तार्किक, व्यवस्थित सोच",               subEn: "Logical, organized thinking"       },
      { value: "curved_down",   labelHi: "नीचे की ओर झुकी",        labelEn: "Curves downward",      subHi: "रचनात्मक, कल्पनाशील",                   subEn: "Creative, imaginative"             },
      { value: "short",         labelHi: "छोटी",                    labelEn: "Short",                subHi: "सहज बुद्धि, त्वरित निर्णय",              subEn: "Intuitive, quick decisions"        },
      { value: "forked",        labelHi: "दो शाखाओं में विभाजित",  labelEn: "Forked/branched",      subHi: "बहुमुखी प्रतिभा, लेखन/कला में रुचि",   subEn: "Versatile, interest in writing/art"},
    ],
  },
  {
    id: "fate_line",
    titleHi: "भाग्य रेखा",           titleEn: "Fate Line",
    subtitleHi: "कलाई से मध्यमा उंगली की ओर जाने वाली ऊर्ध्व रेखा", subtitleEn: "The vertical line running from the wrist toward the middle finger",
    icon: "⭐",
    options: [
      { value: "strong_clear", labelHi: "स्पष्ट और गहरी",        labelEn: "Clear and deep",       subHi: "मजबूत भाग्य, लक्ष्य स्पष्ट",     subEn: "Strong destiny, clear goals"  },
      { value: "faint",        labelHi: "हल्की या अस्पष्ट",      labelEn: "Faint or unclear",     subHi: "भाग्य खुद बनाएंगे",              subEn: "You'll create your own fate"  },
      { value: "absent",       labelHi: "नहीं दिखती",            labelEn: "Absent",               subHi: "स्वनिर्मित भाग्य के स्वामी",     subEn: "Master of self-made destiny"  },
      { value: "broken",       labelHi: "टूटी या मुड़ी हुई",     labelEn: "Broken or bent",       subHi: "करियर में बड़ा बदलाव",            subEn: "Major career change ahead"    },
    ],
  },
];

// Palm line labels in both scripts
const PALM_LABELS = [
  { labelHi: "जीवन",     labelEn: "Life",   color: "#4ade80",  top: "55%", left: "15%" },
  { labelHi: "हृदय",     labelEn: "Heart",  color: "#f87171",  top: "15%", left: "30%" },
  { labelHi: "मस्तिष्क", labelEn: "Head",   color: "#60a5fa",  top: "40%", left: "28%" },
  { labelHi: "भाग्य",    labelEn: "Fate",   color: "#fbbf24",  top: "65%", left: "45%" },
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
    return `${qMap[k]}: ${opt?.labelHi} (${opt?.subHi})`;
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
  const { tx } = useLang();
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
      setDone(true);
      if (!token) { setReading(tx("AI फलादेश के लिए कृपया लॉगिन करें।", "Please login for AI reading.")); return; }
      setLoading(true);
      try {
        let result = "";
        await getAIReading(next, token, chunk => { result += chunk; setReading(result); });
      } catch {
        setReading(tx("क्षमा करें, AI फलादेश उपलब्ध नहीं हो सकी। कृपया पुनः प्रयास करें।", "Sorry, AI reading is unavailable. Please try again."));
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
            <h1 className="hindi-title font-bold text-base" style={{ color: "#fde68a", lineHeight: 1 }}>{tx("हस्तरेखा विज्ञान", "Palmistry")}</h1>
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
              {PALM_LABELS.map(l => (
                <span key={l.labelHi} style={{ position: "absolute", top: l.top, left: l.left, fontSize: 8, fontWeight: 800, color: l.color, background: "rgba(0,0,0,0.5)", padding: "1px 4px", borderRadius: 4, fontFamily: "Noto Sans Devanagari, sans-serif", whiteSpace: "nowrap" }}>
                  {tx(l.labelHi, l.labelEn)}
                </span>
              ))}
            </div>
          </div>
          <h2 className="hindi-title text-center" style={{ color: "#fde68a", fontSize: 18, fontWeight: 900, marginBottom: 4 }}>{tx("हस्तरेखा फलादेश", "Palmistry Reading")}</h2>
          <p className="hindi-body text-center" style={{ color: "rgba(253,230,138,0.8)", fontSize: 12 }}>{tx("5 सरल प्रश्नों का उत्तर दें — AI आचार्य आपका हस्त-भाग्य बताएगा", "Answer 5 simple questions — AI Acharya will read your palm destiny")}</p>
        </div>

        <div style={{ padding: "20px 16px", background: "#1a0f00" }}>

          {!done ? (
            <>
              {/* Progress */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span className="hindi-body" style={{ color: "#d97706", fontSize: 11, fontWeight: 700 }}>{tx("प्रश्न", "Question")} {step + 1} / {totalSteps}</span>
                  <span className="hindi-body" style={{ color: "#92400e", fontSize: 11 }}>{Math.round(progress)}% {tx("पूर्ण", "complete")}</span>
                </div>
                <div style={{ height: 4, background: "rgba(217,119,6,0.2)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg,#d97706,#fbbf24)", borderRadius: 99, transition: "width .4s" }} />
                </div>
              </div>

              {/* Question */}
              <div style={{ background: "rgba(120,53,15,0.3)", borderRadius: 18, padding: "20px 18px", marginBottom: 18, border: "1px solid rgba(217,119,6,0.2)" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{currentQ.icon}</div>
                <h3 className="hindi-title" style={{ color: "#fde68a", fontSize: 18, fontWeight: 800, marginBottom: 4 }}>{tx(currentQ.titleHi, currentQ.titleEn)}</h3>
                <p className="hindi-body" style={{ color: "rgba(253,230,138,0.75)", fontSize: 12, lineHeight: 1.6 }}>{tx(currentQ.subtitleHi, currentQ.subtitleEn)}</p>
              </div>

              {/* Options */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {currentQ.options.map(opt => (
                  <button key={opt.value} onClick={() => handleAnswer(opt.value)}
                    style={{ background: "rgba(120,53,15,0.2)", border: "1.5px solid rgba(217,119,6,0.25)", borderRadius: 14, padding: "14px 16px", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all .15s" }}>
                    <div>
                      <div className="hindi-title" style={{ color: "#fde68a", fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{tx(opt.labelHi, opt.labelEn)}</div>
                      <div className="hindi-body" style={{ color: "rgba(253,230,138,0.65)", fontSize: 11 }}>{tx(opt.subHi, opt.subEn)}</div>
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
                <p className="hindi-title" style={{ color: "#fbbf24", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>✋ {tx("आपके हाथ की विशेषताएं", "Your palm characteristics")}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {Object.entries(answers).map(([k, v]) => {
                    const q = QUESTIONS.find(q => q.id === k);
                    const opt = q?.options.find(o => o.value === v);
                    return (
                      <span key={k} className="hindi-body" style={{ background: "rgba(217,119,6,0.2)", color: "#fde68a", fontSize: 10, fontWeight: 600, padding: "3px 10px", borderRadius: 99, border: "1px solid rgba(217,119,6,0.2)" }}>
                        {q?.icon} {opt ? tx(opt.labelHi, opt.labelEn) : ""}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* AI Reading */}
              <div style={{ background: "linear-gradient(135deg,rgba(120,53,15,0.3),rgba(92,51,23,0.2))", borderRadius: 18, padding: 20, border: "1.5px solid rgba(217,119,6,0.3)", marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <Sparkles className="w-4 h-4" style={{ color: "#fbbf24" }} />
                  <span className="hindi-title" style={{ color: "#fde68a", fontSize: 14, fontWeight: 700 }}>{tx("AI हस्तरेखा फलादेश", "AI Palmistry Reading")}</span>
                </div>
                {loading && !reading ? (
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#d97706", animation: `bounce .8s ${i * .15}s ease-in-out infinite` }} />)}
                    <span className="hindi-body" style={{ color: "#d97706", fontSize: 12, marginLeft: 6 }}>{tx("हस्त-रेखाएं पढ़ रहे हैं…", "Reading your palm lines…")}</span>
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
                <span className="hindi-title" style={{ color: "#fbbf24", fontSize: 13, fontWeight: 700 }}>{tx("दोबारा करें", "Try again")}</span>
              </button>
            </div>
          )}

          {/* CTA */}
          <div style={{ background: "rgba(120,53,15,0.15)", borderRadius: 14, padding: 14, border: "1px solid rgba(217,119,6,0.15)", marginTop: 16 }}>
            <p className="hindi-body text-center" style={{ color: "rgba(253,230,138,0.7)", fontSize: 12, lineHeight: 1.7 }}>
              🙏 {tx("हस्तरेखा एक मार्गदर्शक है।", "Palmistry is a guide.")} {" "}
              <span style={{ color: "#fbbf24", fontWeight: 700, cursor: "pointer" }} onClick={() => navigate("/")}>{tx("AI आचार्य", "AI Acharya")}</span>{" "}
              {tx("से व्यक्तिगत परामर्श लें।", "for a personal consultation.")}
            </p>
          </div>
        </div>
        <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
      </div>
    </div>
  );
}
