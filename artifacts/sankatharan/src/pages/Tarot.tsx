import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Shuffle, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useMeta } from "@/hooks/useMeta";
import { useLang } from "@/hooks/useLang";

// ─── Card Data ───────────────────────────────────────────────────────────────
// NOTE: card.name is the Hindi name; card.eng is the English name.
// card.meaning stays bilingual via the meaningEn field.
// Mantra Exception: These are spiritual arcana names — both scripts preserved.
const MAJOR_ARCANA = [
  { id: 0,  symbol: "🃏", name: "मूर्ख",         eng: "The Fool",          meaning: "नई शुरुआत, साहस, जोखिम",           meaningEn: "New beginnings, courage, risk",              upright: true  },
  { id: 1,  symbol: "🔮", name: "जादूगर",        eng: "The Magician",      meaning: "इच्छाशक्ति, कौशल, अभिव्यक्ति",     meaningEn: "Willpower, skill, self-expression",          upright: true  },
  { id: 2,  symbol: "🌙", name: "महायाजिका",     eng: "High Priestess",    meaning: "अंतर्ज्ञान, रहस्य, आंतरिक ज्ञान",  meaningEn: "Intuition, mystery, inner wisdom",           upright: true  },
  { id: 3,  symbol: "🌸", name: "महारानी",       eng: "The Empress",       meaning: "प्रचुरता, सौंदर्य, मातृत्व",        meaningEn: "Abundance, beauty, motherhood",              upright: true  },
  { id: 4,  symbol: "👑", name: "सम्राट",        eng: "The Emperor",       meaning: "अधिकार, स्थिरता, नेतृत्व",         meaningEn: "Authority, stability, leadership",           upright: true  },
  { id: 5,  symbol: "⚡", name: "धर्मगुरु",      eng: "The Hierophant",    meaning: "परंपरा, आध्यात्मिक मार्गदर्शन",    meaningEn: "Tradition, spiritual guidance",              upright: true  },
  { id: 6,  symbol: "💕", name: "प्रेमी युगल",   eng: "The Lovers",        meaning: "प्रेम, सामंजस्य, सही चुनाव",       meaningEn: "Love, harmony, the right choice",            upright: true  },
  { id: 7,  symbol: "🏆", name: "रथ",            eng: "The Chariot",       meaning: "विजय, नियंत्रण, इच्छाशक्ति",       meaningEn: "Victory, control, determination",            upright: true  },
  { id: 8,  symbol: "🦁", name: "शक्ति",         eng: "Strength",          meaning: "साहस, धैर्य, आंतरिक शक्ति",       meaningEn: "Courage, patience, inner strength",          upright: true  },
  { id: 9,  symbol: "🕯️", name: "साधु",          eng: "The Hermit",        meaning: "एकांत, आत्मचिंतन, आंतरिक खोज",    meaningEn: "Solitude, introspection, inner search",      upright: true  },
  { id: 10, symbol: "☸️", name: "भाग्य चक्र",    eng: "Wheel of Fortune",  meaning: "भाग्य, चक्र, जीवन के मोड़",        meaningEn: "Fate, cycles, turning points in life",       upright: true  },
  { id: 11, symbol: "⚖️", name: "न्याय",         eng: "Justice",           meaning: "सत्य, निष्पक्षता, कारण-फल",       meaningEn: "Truth, fairness, cause and effect",          upright: true  },
  { id: 12, symbol: "🙃", name: "उलटा मनुष्य",  eng: "The Hanged Man",    meaning: "विराम, त्याग, नया दृष्टिकोण",      meaningEn: "Pause, surrender, new perspective",          upright: false },
  { id: 13, symbol: "🌑", name: "परिवर्तन",      eng: "Death",             meaning: "बदलाव, अंत और नई शुरुआत",          meaningEn: "Change, endings and new beginnings",         upright: true  },
  { id: 14, symbol: "🌊", name: "संयम",          eng: "Temperance",        meaning: "संतुलन, धैर्य, मध्यमार्ग",         meaningEn: "Balance, patience, moderation",              upright: true  },
  { id: 15, symbol: "⛓️", name: "बंधन",          eng: "The Devil",         meaning: "बाधाएं, मोह, आत्म-परीक्षण",       meaningEn: "Obstacles, attachment, self-examination",    upright: false },
  { id: 16, symbol: "⚡", name: "टॉवर",           eng: "The Tower",         meaning: "अचानक बदलाव, जागृति, सत्य प्रकट", meaningEn: "Sudden change, awakening, revelation",       upright: false },
  { id: 17, symbol: "⭐", name: "तारा",           eng: "The Star",          meaning: "आशा, प्रेरणा, आशीर्वाद",          meaningEn: "Hope, inspiration, blessings",               upright: true  },
  { id: 18, symbol: "🌕", name: "चंद्रमा",       eng: "The Moon",          meaning: "भ्रम, अवचेतन, अनिश्चितता",        meaningEn: "Illusion, subconscious, uncertainty",        upright: false },
  { id: 19, symbol: "☀️", name: "सूर्य",         eng: "The Sun",           meaning: "सफलता, आनंद, जीवन शक्ति",         meaningEn: "Success, joy, life energy",                  upright: true  },
  { id: 20, symbol: "📯", name: "निर्णय",        eng: "Judgement",         meaning: "जागृति, आत्म-विश्लेषण, नवजन्म",   meaningEn: "Awakening, self-analysis, rebirth",          upright: true  },
  { id: 21, symbol: "🌍", name: "विश्व",         eng: "The World",         meaning: "सम्पूर्णता, उपलब्धि, एकता",        meaningEn: "Completion, achievement, wholeness",         upright: true  },
];

type Spread = "one" | "three";

interface DrawnCard { card: (typeof MAJOR_ARCANA)[0]; reversed: boolean; position?: string; }

async function getAIReading(cards: DrawnCard[], token: string): Promise<string> {
  const convRes = await fetch("/api/openai/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title: "Tarot Reading" }),
  });
  if (!convRes.ok) throw new Error("conv fail");
  const { id } = await convRes.json() as { id: number };

  const cardDesc = cards.map((c, i) => {
    const pos = c.position ? `(${c.position})` : "";
    return `${i + 1}. ${c.card.name} / ${c.card.eng} ${c.reversed ? "(उल्टा)" : "(सीधा)"} ${pos} — ${c.card.meaning}`;
  }).join("\n");

  const prompt = `तुम एक अनुभवी टैरो पाठक हो। निम्नलिखित ${cards.length === 1 ? "एक" : "तीन"} टैरो कार्ड का हिंदी में विस्तृत व्याख्या करो:\n\n${cardDesc}\n\nकृपया प्रेम जीवन, करियर और सामान्य भाग्य के बारे में बताओ। उत्तर 150-200 शब्दों में दो, सकारात्मक और प्रेरक हो।`;

  const msgRes = await fetch(`/api/openai/conversations/${id}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ content: prompt }),
  });

  let result = "";
  if (!msgRes.body) return result;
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
      try { const j = JSON.parse(line.slice(6)); if (j.content) result += j.content; if (j.done) return result; } catch { /* skip */ }
    }
  }
  return result;
}

export default function Tarot() {
  useMeta(
    "टैरो कार्ड रीडिंग फ्री ऑनलाइन — Tarot Card Reading in Hindi | Sankatharan",
    "टैरो कार्ड रीडिंग फ्री — AI Tarot Reading Online in Hindi। प्रेम, करियर, स्वास्थ्य का भविष्य जानें। 78 Major & Minor Arcana। अभी शुरू करें — बिल्कुल मुफ्त।"
  );
  const [, navigate] = useLocation();
  const { token } = useAuth();
  const { tx } = useLang();
  const [spread, setSpread] = useState<Spread | null>(null);
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [reading, setReading] = useState("");
  const [loading, setLoading] = useState(false);
  const [readingLoaded, setReadingLoaded] = useState(false);

  const drawCards = useCallback((type: Spread) => {
    const shuffled = [...MAJOR_ARCANA].sort(() => Math.random() - 0.5);
    const n = type === "one" ? 1 : 3;
    const positions = [tx("भूत", "Past"), tx("वर्तमान", "Present"), tx("भविष्य", "Future")];
    const cards: DrawnCard[] = shuffled.slice(0, n).map((card, i) => ({
      card,
      reversed: Math.random() < 0.3,
      position: type === "three" ? positions[i] : undefined,
    }));
    setSpread(type);
    setDrawn(cards);
    setRevealed(new Set());
    setReading("");
    setReadingLoaded(false);
  }, [tx]);

  const revealCard = useCallback(async (index: number) => {
    if (revealed.has(index)) return;
    const next = new Set(revealed);
    next.add(index);
    setRevealed(next);

    if (next.size === drawn.length && !readingLoaded) {
      setReadingLoaded(true);
      if (!token) {
        setReading(tx("AI व्याख्या के लिए कृपया लॉगिन करें।", "Please login for AI interpretation."));
        return;
      }
      setLoading(true);
      try {
        const r = await getAIReading(drawn, token);
        setReading(r);
      } catch {
        setReading(tx("क्षमा करें, AI व्याख्या उपलब्ध नहीं हो सकी। कृपया पुनः प्रयास करें।", "Sorry, AI reading unavailable. Please try again."));
      } finally {
        setLoading(false);
      }
    }
  }, [revealed, drawn, readingLoaded, token, tx]);

  return (
    <div className="min-h-screen w-full flex justify-center" style={{ background: "#0f0a1e" }}>
      <div className="w-full max-w-lg relative">

        {/* Header */}
        <header className="sticky top-0 z-50 px-4 py-3 flex items-center gap-3"
          style={{ background: "rgba(15,10,30,0.95)", borderBottom: "1px solid rgba(139,92,246,0.2)", backdropFilter: "blur(12px)" }}>
          <button onClick={() => navigate("/")}
            style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 10, padding: "6px 8px", cursor: "pointer" }}>
            <ArrowLeft className="w-4 h-4" style={{ color: "#a78bfa" }} />
          </button>
          <div>
            <h1 className="hindi-title font-bold text-base" style={{ color: "#e9d5ff", lineHeight: 1 }}>{tx("टैरो पठन", "Tarot Reading")}</h1>
            <p className="text-[10px]" style={{ color: "#7c3aed" }}>Tarot Card Reading</p>
          </div>
          <div className="ml-auto text-lg">🔮</div>
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#1e1040 0%,#2d1b69 50%,#1a0533 100%)", padding: "28px 20px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", fontSize: 80, opacity: 0.06, lineHeight: 1, fontFamily: "serif" }}>☽ ☆ ☾</div>
          <div style={{ fontSize: 52, marginBottom: 10 }}>🔮</div>
          <h2 className="hindi-title" style={{ color: "#e9d5ff", fontSize: 22, fontWeight: 900, marginBottom: 6 }}>{tx("टैरो कार्ड रीडिंग", "Tarot Card Reading")}</h2>
          <p className="hindi-body" style={{ color: "rgba(196,181,253,0.8)", fontSize: 13, lineHeight: 1.7 }}>
            {tx("ब्रह्मांड के संकेत — आपके कार्ड में छुपे हैं", "The universe speaks through your cards")}<br/>
            {tx("मन शांत करें और अपना प्रश्न सोचें", "Calm your mind and focus on your question")}
          </p>
        </div>

        <div style={{ padding: "20px 16px", background: "#0f0a1e" }}>

          {/* Spread Selection */}
          {!spread && (
            <div>
              <p className="hindi-body text-center" style={{ color: "#a78bfa", fontSize: 12, marginBottom: 16, letterSpacing: ".05em", textTransform: "uppercase", fontWeight: 700 }}>
                {tx("स्प्रेड चुनें", "Choose your spread")}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 28 }}>
                {[
                  { type: "one" as Spread, icon: "🃏", titleHi: "एक कार्ड", titleEn: "One Card", subHi: "आज का मार्गदर्शन", subEn: "Today's guidance", tagsHi: ["त्वरित", "सटीक"], tagsEn: ["Quick", "Precise"] },
                  { type: "three" as Spread, icon: "✨", titleHi: "तीन कार्ड", titleEn: "Three Cards", subHi: "भूत · वर्तमान · भविष्य", subEn: "Past · Present · Future", tagsHi: ["विस्तृत", "गहरा"], tagsEn: ["Detailed", "Deep"] },
                ].map(s => (
                  <button key={s.type} onClick={() => drawCards(s.type)}
                    style={{ background: "linear-gradient(135deg,rgba(109,40,217,0.25),rgba(91,33,182,0.15))", border: "1.5px solid rgba(139,92,246,0.35)", borderRadius: 18, padding: "20px 14px", cursor: "pointer", textAlign: "center", transition: "transform .15s" }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icon}</div>
                    <div className="hindi-title" style={{ color: "#e9d5ff", fontSize: 15, fontWeight: 700, marginBottom: 3 }}>{tx(s.titleHi, s.titleEn)}</div>
                    <div className="hindi-body" style={{ color: "#7c3aed", fontSize: 11, marginBottom: 8 }}>{tx(s.subHi, s.subEn)}</div>
                    <div style={{ display: "flex", gap: 4, justifyContent: "center" }}>
                      {s.tagsHi.map((t, i) => <span key={t} style={{ background: "rgba(109,40,217,0.3)", color: "#a78bfa", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 99 }}>{tx(t, s.tagsEn[i])}</span>)}
                    </div>
                  </button>
                ))}
              </div>

              {/* How it works */}
              <div style={{ background: "rgba(109,40,217,0.1)", borderRadius: 14, padding: 16, border: "1px solid rgba(139,92,246,0.2)" }}>
                <p className="hindi-title" style={{ color: "#a78bfa", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>✨ {tx("कैसे काम करता है?", "How does it work?")}</p>
                {[
                  [tx("मन में अपना प्रश्न या स्थिति सोचें", "Focus on your question or situation"),
                   tx("स्प्रेड चुनें और कार्ड ड्रॉ करें", "Choose a spread and draw cards"),
                   tx("कार्ड पर टैप करके प्रकट करें", "Tap each card to reveal it"),
                   tx("AI आचार्य की व्याख्या पढ़ें", "Read the AI Acharya's interpretation")]
                ].flat().map((s, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 6 }}>
                    <span style={{ background: "rgba(139,92,246,0.3)", color: "#a78bfa", width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
                    <span className="hindi-body" style={{ color: "rgba(196,181,253,0.85)", fontSize: 12, lineHeight: 1.6 }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cards Display */}
          {spread && drawn.length > 0 && (
            <div>
              {/* Reshuffle */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <p className="hindi-body" style={{ color: "#a78bfa", fontSize: 12, fontWeight: 700 }}>
                  {spread === "one" ? tx("एक कार्ड", "One Card") : tx("तीन कार्ड", "Three Cards")} — {revealed.size < drawn.length ? tx("कार्ड पर टैप करें", "Tap a card") : tx("कार्ड प्रकट!", "Cards revealed!")}
                </p>
                <button onClick={() => { setSpread(null); setDrawn([]); setRevealed(new Set()); setReading(""); }}
                  style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(109,40,217,0.2)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 10, padding: "5px 10px", cursor: "pointer" }}>
                  <Shuffle className="w-3 h-3" style={{ color: "#a78bfa" }} />
                  <span className="hindi-body" style={{ color: "#a78bfa", fontSize: 11, fontWeight: 700 }}>{tx("दोबारा", "Reshuffle")}</span>
                </button>
              </div>

              {/* Cards */}
              <div style={{ display: "grid", gridTemplateColumns: spread === "one" ? "1fr" : "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
                {drawn.map((dc, i) => {
                  const isRevealed = revealed.has(i);
                  return (
                    <div key={i} onClick={() => revealCard(i)} style={{ cursor: isRevealed ? "default" : "pointer" }}>
                      {dc.position && (
                        <p className="hindi-body text-center" style={{ color: "#7c3aed", fontSize: 10, fontWeight: 700, marginBottom: 6, letterSpacing: ".05em" }}>{dc.position}</p>
                      )}
                      <div style={{
                        background: isRevealed
                          ? "linear-gradient(135deg,#2d1b69,#1e1040)"
                          : "linear-gradient(135deg,#4c1d95,#5b21b6,#6d28d9)",
                        borderRadius: 16, padding: spread === "one" ? "32px 24px" : "20px 12px",
                        textAlign: "center", border: "2px solid",
                        borderColor: isRevealed ? "rgba(139,92,246,0.4)" : "rgba(167,139,250,0.5)",
                        boxShadow: isRevealed ? "0 4px 24px rgba(109,40,217,0.25)" : "0 4px 20px rgba(109,40,217,0.4)",
                        transition: "all .4s ease",
                        transform: dc.reversed && isRevealed ? "rotate(180deg)" : "none",
                      }}>
                        {isRevealed ? (
                          <>
                            <div style={{ fontSize: spread === "one" ? 52 : 32, marginBottom: 8, filter: dc.reversed ? "hue-rotate(180deg)" : "none" }}>{dc.card.symbol}</div>
                            <div className="hindi-title" style={{ color: "#e9d5ff", fontSize: spread === "one" ? 16 : 12, fontWeight: 800, marginBottom: 3 }}>{tx(dc.card.name, dc.card.eng)}</div>
                            <div style={{ color: "#a78bfa", fontSize: 9, fontWeight: 600, marginBottom: 6 }}>{dc.card.eng}</div>
                            {dc.reversed && <span style={{ background: "rgba(239,68,68,0.2)", color: "#fca5a5", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 99, display: "inline-block", marginBottom: 6 }}>{tx("उल्टा", "Reversed")}</span>}
                            <div className="hindi-body" style={{ color: "rgba(196,181,253,0.75)", fontSize: spread === "one" ? 12 : 10, lineHeight: 1.5 }}>{tx(dc.card.meaning, dc.card.meaningEn)}</div>
                          </>
                        ) : (
                          <>
                            <div style={{ fontSize: spread === "one" ? 48 : 32, marginBottom: 6, opacity: 0.6 }}>✦</div>
                            <div className="hindi-body" style={{ color: "rgba(196,181,253,0.6)", fontSize: 11 }}>{tx("टैप करें", "Tap to reveal")}</div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* AI Reading */}
              {(loading || reading) && (
                <div style={{ background: "linear-gradient(135deg,rgba(109,40,217,0.2),rgba(91,33,182,0.1))", borderRadius: 18, padding: 20, border: "1.5px solid rgba(139,92,246,0.3)", marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <Sparkles className="w-4 h-4" style={{ color: "#a78bfa" }} />
                    <span className="hindi-title" style={{ color: "#e9d5ff", fontSize: 14, fontWeight: 700 }}>{tx("AI टैरो व्याख्या", "AI Tarot Interpretation")}</span>
                  </div>
                  {loading ? (
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#7c3aed", animation: `bounce .8s ${i * .15}s ease-in-out infinite` }} />)}
                      <span className="hindi-body" style={{ color: "#7c3aed", fontSize: 12, marginLeft: 6 }}>{tx("कार्ड पढ़ रहे हैं…", "Reading your cards…")}</span>
                    </div>
                  ) : (
                    <p className="hindi-body" style={{ color: "rgba(233,213,255,0.9)", fontSize: 13, lineHeight: 1.85, whiteSpace: "pre-wrap" }}>{reading}</p>
                  )}
                </div>
              )}

              {/* Prompt to reveal */}
              {revealed.size < drawn.length && !loading && (
                <div style={{ textAlign: "center", padding: 16 }}>
                  <p className="hindi-body" style={{ color: "#7c3aed", fontSize: 12 }}>
                    {drawn.length - revealed.size} {tx("कार्ड शेष — टैप करके प्रकट करें", "card(s) remaining — tap to reveal")}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Footer CTA */}
          <div style={{ background: "rgba(109,40,217,0.15)", borderRadius: 14, padding: 16, border: "1px solid rgba(139,92,246,0.2)", marginTop: 8 }}>
            <p className="hindi-body" style={{ color: "rgba(196,181,253,0.75)", fontSize: 12, textAlign: "center", lineHeight: 1.7 }}>
              🔮 {tx("टैरो एक मार्गदर्शक उपकरण है — अंतिम निर्णय सदा आपका होता है।", "Tarot is a guidance tool — the final decision is always yours.")}<br/>
              <span style={{ color: "#a78bfa", fontWeight: 700, cursor: "pointer" }} onClick={() => navigate("/")}>{tx("AI आचार्य", "AI Acharya")}</span> {tx("से गहरा परामर्श लें।", "for a deeper consultation.")}
            </p>
          </div>
        </div>

        <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
      </div>
    </div>
  );
}
