import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Sparkles, RotateCcw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useMeta } from "@/hooks/useMeta";
import { useLang } from "@/hooks/useLang";

// ─── Vastu Data (Hindi — spiritual direction/deity names stay in Sanskrit) ────
const DIRECTIONS = [
  { dir: "ईशान (NE)", god: "ईश्वर",   element: "जल+वायु", elementEn: "Water+Air", color: "#60a5fa", bg: "rgba(59,130,246,0.15)",  idealHi: "पूजा घर, मेडिटेशन", idealEn: "Prayer room, meditation", avoidHi: "शौचालय, कूड़ादान",          avoidEn: "Toilet, dustbin" },
  { dir: "पूर्व (E)",  god: "इन्द्र",  element: "सूर्य",   elementEn: "Sun/Light", color: "#fbbf24", bg: "rgba(251,191,36,0.15)",  idealHi: "मुख्य द्वार, बैठक", idealEn: "Main entrance, living room", avoidHi: "अंधकार, बंद खिड़कियाँ",  avoidEn: "Darkness, closed windows" },
  { dir: "आग्नेय (SE)",god: "अग्नि",   element: "अग्नि",   elementEn: "Fire",      color: "#f97316", bg: "rgba(249,115,22,0.15)",  idealHi: "रसोई, जनरेटर",      idealEn: "Kitchen, generator",        avoidHi: "पानी की टंकी, शयनकक्ष",  avoidEn: "Water tank, bedroom" },
  { dir: "दक्षिण (S)", god: "यम",      element: "पृथ्वी",  elementEn: "Earth",     color: "#ef4444", bg: "rgba(239,68,68,0.15)",   idealHi: "भारी सामान, स्टोर",  idealEn: "Heavy items, storage",      avoidHi: "मुख्य द्वार, रसोई",       avoidEn: "Main door, kitchen" },
  { dir: "नैऋत्य (SW)",god: "निऋृति", element: "पृथ्वी",  elementEn: "Earth",     color: "#8b5cf6", bg: "rgba(139,92,246,0.15)",  idealHi: "मास्टर बेडरूम",      idealEn: "Master bedroom",            avoidHi: "प्रवेश द्वार, पूजा",      avoidEn: "Entrance, prayer room" },
  { dir: "पश्चिम (W)", god: "वरुण",   element: "जल",      elementEn: "Water",     color: "#3b82f6", bg: "rgba(59,130,246,0.15)",  idealHi: "बच्चों का कमरा, भोजन", idealEn: "Children's room, dining", avoidHi: "पूजा घर, रसोई",           avoidEn: "Prayer room, kitchen" },
  { dir: "वायव्य (NW)",god: "वायु",   element: "वायु",    elementEn: "Air",       color: "#22c55e", bg: "rgba(34,197,94,0.15)",   idealHi: "अतिथि कक्ष, गैरेज",  idealEn: "Guest room, garage",        avoidHi: "पूजा घर, मास्टर बेड",     avoidEn: "Prayer room, master bed" },
  { dir: "उत्तर (N)",  god: "कुबेर",  element: "जल",      elementEn: "Water",     color: "#10b981", bg: "rgba(16,185,129,0.15)",  idealHi: "अध्ययन, तिजोरी",     idealEn: "Study room, safe/vault",    avoidHi: "शौचालय, जूतों का रैक",   avoidEn: "Toilet, shoe rack" },
  { dir: "केंद्र",    god: "ब्रह्मा", element: "आकाश",    elementEn: "Space/Ether", color: "#f59e0b", bg: "rgba(245,158,11,0.15)", idealHi: "खुला स्थान, आंगन",  idealEn: "Open space, courtyard",     avoidHi: "भारी निर्माण, शौचालय",   avoidEn: "Heavy construction, toilet" },
];

const ROOM_ISSUES = [
  { id: "no_peace",   labelHi: "घर में अशांति",      labelEn: "Disharmony at home",   icon: "😤" },
  { id: "money_loss", labelHi: "धन की हानि",          labelEn: "Financial loss",        icon: "💸" },
  { id: "health",     labelHi: "स्वास्थ्य समस्याएं",  labelEn: "Health problems",       icon: "🏥" },
  { id: "career",     labelHi: "करियर में बाधा",      labelEn: "Career obstacles",      icon: "📉" },
  { id: "marriage",   labelHi: "विवाह में देरी",      labelEn: "Delayed marriage",      icon: "💒" },
  { id: "children",   labelHi: "संतान समस्या",        labelEn: "Children issues",       icon: "👶" },
  { id: "sleep",      labelHi: "नींद की समस्या",      labelEn: "Sleep problems",        icon: "😴" },
  { id: "disputes",   labelHi: "पारिवारिक विवाद",     labelEn: "Family disputes",       icon: "⚡" },
];

const QUICK_TIPS = [
  { icon: "🪴", tipHi: "घर के मुख्य द्वार पर तुलसी का पौधा रखें — नकारात्मकता दूर होती है।", tipEn: "Place a Tulsi plant at the main entrance — it removes negativity." },
  { icon: "🪞", tipHi: "उत्तर या पूर्व दिशा में दर्पण लगाएं — दक्षिण या पश्चिम में नहीं।", tipEn: "Place mirrors on the North or East wall — never South or West." },
  { icon: "💡", tipHi: "घर के दक्षिण-पश्चिम कोने को हमेशा साफ और भारी रखें।", tipEn: "Keep the South-West corner clean and weighted at all times." },
  { icon: "🌊", tipHi: "उत्तर-पूर्व में पानी का फव्वारा या मछलीघर शुभ है।", tipEn: "A water fountain or aquarium in the North-East is auspicious." },
  { icon: "🛏️", tipHi: "सोते समय सिर दक्षिण या पूर्व दिशा में रखें — उत्तर में नहीं।", tipEn: "Sleep with your head facing South or East — never North." },
  { icon: "🔴", tipHi: "मुख्य द्वार पर लाल या नारंगी रंग शुभ माना जाता है।", tipEn: "Red or orange colors at the main entrance are considered auspicious." },
];

async function getAIVastuAdvice(issue: string, token: string, onChunk: (c: string) => void): Promise<void> {
  const convRes = await fetch("/api/openai/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title: "Vastu Advice" }),
  });
  if (!convRes.ok) throw new Error("conv fail");
  const { id } = await convRes.json() as { id: number };

  const issueLabel = ROOM_ISSUES.find(r => r.id === issue)?.labelHi ?? issue;
  const prompt = `तुम एक अनुभवी वास्तु शास्त्र विशेषज्ञ हो। किसी व्यक्ति के घर में "${issueLabel}" की समस्या है। हिंदी में व्यावहारिक वास्तु सुझाव दो। 5-6 सरल उपाय बताओ जो घर पर आसानी से किए जा सकें। 150-180 शब्दों में उत्तर दो।`;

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

export default function Vastu() {
  useMeta(
    "Vastu Tips in Hindi — वास्तु टिप्स | घर की दिशाएं | Sankatharan",
    "Vastu tips in Hindi — घर के कमरों की सही दिशा, वास्तु दोष निवारण और 8 दिशाओं का पूर्ण गाइड। Kitchen, bedroom, puja room vastu tips। Free।"
  );
  const [, navigate] = useLocation();
  const { token } = useAuth();
  const { tx } = useLang();
  const [tab, setTab] = useState<"compass" | "tips" | "ai">("compass");
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [advice, setAdvice] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeDir, setActiveDir] = useState<number | null>(null);

  const handleGetAdvice = async (issueId: string) => {
    setSelectedIssue(issueId);
    setAdvice("");
    setTab("ai");
    if (!token) { setAdvice(tx("AI सुझाव के लिए कृपया लॉगिन करें।", "Please login for AI advice.")); return; }
    setLoading(true);
    try {
      let result = "";
      await getAIVastuAdvice(issueId, token, chunk => { result += chunk; setAdvice(result); });
    } catch {
      setAdvice(tx("क्षमा करें, AI सुझाव उपलब्ध नहीं हो सके। कृपया पुनः प्रयास करें।", "Sorry, AI advice is unavailable. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex justify-center" style={{ background: "#0a1a0a" }}>
      <div className="w-full max-w-lg">

        {/* Header */}
        <header className="sticky top-0 z-50 px-4 py-3 flex items-center gap-3"
          style={{ background: "rgba(10,26,10,0.95)", borderBottom: "1px solid rgba(34,197,94,0.2)", backdropFilter: "blur(12px)" }}>
          <button onClick={() => navigate("/")}
            style={{ background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 10, padding: "6px 8px", cursor: "pointer" }}>
            <ArrowLeft className="w-4 h-4" style={{ color: "#4ade80" }} />
          </button>
          <div>
            <h1 className="hindi-title font-bold text-base" style={{ color: "#bbf7d0", lineHeight: 1 }}>{tx("वास्तु शास्त्र", "Vastu Shastra")}</h1>
            <p className="text-[10px]" style={{ color: "#16a34a" }}>Vastu Shastra — Vedic Architecture</p>
          </div>
          <div className="ml-auto text-xl">🏠</div>
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#052e16 0%,#14532d 50%,#166534 100%)", padding: "22px 20px 18px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: 12, top: 8, fontSize: 70, opacity: 0.08 }}>🏠</div>
          <h2 className="hindi-title" style={{ color: "#bbf7d0", fontSize: 20, fontWeight: 900, marginBottom: 4 }}>{tx("वास्तु शास्त्र मार्गदर्शन", "Vastu Shastra Guide")}</h2>
          <p className="hindi-body" style={{ color: "rgba(187,247,208,0.8)", fontSize: 12, lineHeight: 1.6 }}>
            {tx("घर की दिशाएं · नवग्रह · पंच-तत्व — संतुलन से आती है समृद्धि", "Directions · Navagraha · Five Elements — prosperity comes from balance")}
          </p>

          {/* Tab bar */}
          <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
            {[
              { id: "compass", labelHi: "दिशा कम्पास",  labelEn: "Directions" },
              { id: "tips",    labelHi: "त्वरित उपाय",  labelEn: "Quick Tips" },
              { id: "ai",      labelHi: "AI सुझाव",     labelEn: "AI Advice" },
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id as typeof tab)}
                className="hindi-body"
                style={{ flex: 1, padding: "7px 0", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700, background: tab === t.id ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.05)", color: tab === t.id ? "#4ade80" : "rgba(187,247,208,0.5)", transition: "all .2s" }}>
                {tx(t.labelHi, t.labelEn)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ padding: "18px 16px", background: "#0a1a0a", paddingBottom: 32 }}>

          {/* ── Tab: Compass ─────────────────────────────── */}
          {tab === "compass" && (
            <div>
              <p className="hindi-body" style={{ color: "#4ade80", fontSize: 11, fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: ".06em" }}>
                {tx("दिशा का चयन करें", "Select a direction")}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 18 }}>
                {DIRECTIONS.map((d, i) => (
                  <button key={i} onClick={() => setActiveDir(activeDir === i ? null : i)}
                    style={{ background: activeDir === i ? d.bg : "rgba(255,255,255,0.04)", border: `1.5px solid ${activeDir === i ? d.color : "rgba(34,197,94,0.12)"}`, borderRadius: 12, padding: "10px 6px", cursor: "pointer", textAlign: "center", transition: "all .2s" }}>
                    <div style={{ fontSize: 11, color: d.color, fontWeight: 800, fontFamily: "Noto Serif Devanagari, serif", marginBottom: 2 }}>{d.dir}</div>
                    <div style={{ fontSize: 9, color: "rgba(187,247,208,0.5)", fontFamily: "Noto Sans Devanagari, sans-serif" }}>{d.god}</div>
                  </button>
                ))}
              </div>

              {/* Direction detail */}
              {activeDir !== null && (
                <div style={{ background: `${DIRECTIONS[activeDir].bg}`, borderRadius: 16, padding: 16, border: `1.5px solid ${DIRECTIONS[activeDir].color}40`, marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <div style={{ background: DIRECTIONS[activeDir].bg, borderRadius: 10, padding: 8, border: `1px solid ${DIRECTIONS[activeDir].color}40` }}>
                      <span style={{ fontSize: 18, lineHeight: 1 }}>🧭</span>
                    </div>
                    <div>
                      <div className="hindi-title" style={{ color: DIRECTIONS[activeDir].color, fontSize: 15, fontWeight: 800 }}>{DIRECTIONS[activeDir].dir}</div>
                      <div className="hindi-body" style={{ color: "rgba(187,247,208,0.65)", fontSize: 11 }}>
                        {tx("देवता:", "Deity:")} {DIRECTIONS[activeDir].god} · {tx("तत्व:", "Element:")} {tx(DIRECTIONS[activeDir].element, DIRECTIONS[activeDir].elementEn)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div style={{ background: "rgba(34,197,94,0.1)", borderRadius: 10, padding: 10 }}>
                      <div className="hindi-body" style={{ color: "#4ade80", fontSize: 10, fontWeight: 700, marginBottom: 4 }}>{tx("✅ यहाँ रखें", "✅ Place here")}</div>
                      <div className="hindi-body" style={{ color: "rgba(187,247,208,0.8)", fontSize: 12, lineHeight: 1.5 }}>{tx(DIRECTIONS[activeDir].idealHi, DIRECTIONS[activeDir].idealEn)}</div>
                    </div>
                    <div style={{ background: "rgba(239,68,68,0.1)", borderRadius: 10, padding: 10 }}>
                      <div className="hindi-body" style={{ color: "#f87171", fontSize: 10, fontWeight: 700, marginBottom: 4 }}>{tx("❌ यहाँ न रखें", "❌ Avoid here")}</div>
                      <div className="hindi-body" style={{ color: "rgba(187,247,208,0.8)", fontSize: 12, lineHeight: 1.5 }}>{tx(DIRECTIONS[activeDir].avoidHi, DIRECTIONS[activeDir].avoidEn)}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Tab: Quick Tips ───────────────────────────── */}
          {tab === "tips" && (
            <div>
              <p className="hindi-body" style={{ color: "#4ade80", fontSize: 11, fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: ".06em" }}>
                {tx("तत्काल वास्तु उपाय", "Instant Vastu Tips")}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
                {QUICK_TIPS.map((tip, i) => (
                  <div key={i} style={{ background: "rgba(34,197,94,0.07)", borderRadius: 14, padding: "13px 14px", border: "1px solid rgba(34,197,94,0.15)", display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 22, flexShrink: 0 }}>{tip.icon}</span>
                    <p className="hindi-body" style={{ color: "rgba(187,247,208,0.85)", fontSize: 13, lineHeight: 1.7 }}>{tx(tip.tipHi, tip.tipEn)}</p>
                  </div>
                ))}
              </div>

              <div style={{ background: "rgba(34,197,94,0.1)", borderRadius: 14, padding: 14, border: "1px solid rgba(34,197,94,0.2)" }}>
                <p className="hindi-title" style={{ color: "#4ade80", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>🌿 {tx("सामान्य वास्तु नियम", "General Vastu Principle")}</p>
                <p className="hindi-body" style={{ color: "rgba(187,247,208,0.75)", fontSize: 12, lineHeight: 1.7 }}>
                  {tx(
                    "घर में स्वच्छता सबसे बड़ा वास्तु है। टूटी हुई वस्तुएं, बंद घड़ियाँ और कूड़ा ऊर्जा प्रवाह को रोकते हैं। प्रतिदिन नमक के पानी से पोंछा लगाएं।",
                    "Cleanliness is the greatest Vastu remedy. Broken items, stopped clocks, and clutter block energy flow. Mop daily with salt water."
                  )}
                </p>
              </div>
            </div>
          )}

          {/* ── Tab: AI Advice ────────────────────────────── */}
          {tab === "ai" && (
            <div>
              {!selectedIssue || (!advice && !loading) ? (
                <>
                  <p className="hindi-body" style={{ color: "#4ade80", fontSize: 11, fontWeight: 700, marginBottom: 12, textTransform: "uppercase", letterSpacing: ".06em" }}>
                    {tx("समस्या चुनें — AI उपाय पाएं", "Choose a problem — get AI remedies")}
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {ROOM_ISSUES.map(issue => (
                      <button key={issue.id} onClick={() => handleGetAdvice(issue.id)}
                        style={{ background: "rgba(34,197,94,0.07)", border: "1.5px solid rgba(34,197,94,0.18)", borderRadius: 14, padding: "14px 10px", cursor: "pointer", textAlign: "center", transition: "all .15s" }}>
                        <div style={{ fontSize: 26, marginBottom: 6 }}>{issue.icon}</div>
                        <div className="hindi-title" style={{ color: "#bbf7d0", fontSize: 12, fontWeight: 700 }}>{tx(issue.labelHi, issue.labelEn)}</div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 22 }}>{ROOM_ISSUES.find(r => r.id === selectedIssue)?.icon}</span>
                      <span className="hindi-title" style={{ color: "#4ade80", fontSize: 14, fontWeight: 700 }}>{tx(ROOM_ISSUES.find(r => r.id === selectedIssue)?.labelHi ?? "", ROOM_ISSUES.find(r => r.id === selectedIssue)?.labelEn ?? "")}</span>
                    </div>
                    <button onClick={() => { setSelectedIssue(null); setAdvice(""); }}
                      style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 10, padding: "5px 10px", cursor: "pointer" }}>
                      <RotateCcw className="w-3 h-3" style={{ color: "#4ade80" }} />
                      <span className="hindi-body" style={{ color: "#4ade80", fontSize: 11 }}>{tx("बदलें", "Change")}</span>
                    </button>
                  </div>

                  <div style={{ background: "linear-gradient(135deg,rgba(34,197,94,0.12),rgba(16,185,129,0.08))", borderRadius: 18, padding: 20, border: "1.5px solid rgba(34,197,94,0.25)", marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                      <Sparkles className="w-4 h-4" style={{ color: "#4ade80" }} />
                      <span className="hindi-title" style={{ color: "#bbf7d0", fontSize: 14, fontWeight: 700 }}>{tx("AI वास्तु उपाय", "AI Vastu Remedy")}</span>
                    </div>
                    {loading && !advice ? (
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a", animation: `bounce .8s ${i * .15}s ease-in-out infinite` }} />)}
                        <span className="hindi-body" style={{ color: "#16a34a", fontSize: 12, marginLeft: 6 }}>{tx("वास्तु विश्लेषण हो रहा है…", "Analyzing your Vastu…")}</span>
                      </div>
                    ) : (
                      <p className="hindi-body" style={{ color: "rgba(187,247,208,0.9)", fontSize: 13, lineHeight: 1.85, whiteSpace: "pre-wrap" }}>
                        {advice}
                        {loading && <span style={{ opacity: 0.6 }}>▌</span>}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div style={{ background: "rgba(34,197,94,0.07)", borderRadius: 14, padding: 14, border: "1px solid rgba(34,197,94,0.12)", marginTop: 16 }}>
            <p className="hindi-body text-center" style={{ color: "rgba(187,247,208,0.65)", fontSize: 12, lineHeight: 1.7 }}>
              🏠 {tx("वास्तु शास्त्र पर गहरे प्रश्नों के लिए", "For deeper Vastu questions, chat with")}{" "}
              <span style={{ color: "#4ade80", fontWeight: 700, cursor: "pointer" }} onClick={() => navigate("/")}>{tx("AI आचार्य", "AI Acharya")}</span>{" "}
              {tx("से चैट करें।", ".")}
            </p>
          </div>
        </div>
        <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
      </div>
    </div>
  );
}
