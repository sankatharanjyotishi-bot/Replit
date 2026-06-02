import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";

// ── Data ───────────────────────────────────────────────────────────────────────
const RASHIS = [
  { name: "मेष",     emoji: "♈" },
  { name: "वृषभ",    emoji: "♉" },
  { name: "मिथुन",   emoji: "♊" },
  { name: "कर्क",    emoji: "♋" },
  { name: "सिंह",    emoji: "♌" },
  { name: "कन्या",   emoji: "♍" },
  { name: "तुला",    emoji: "♎" },
  { name: "वृश्चिक", emoji: "♏" },
  { name: "धनु",     emoji: "♐" },
  { name: "मकर",     emoji: "♑" },
  { name: "कुंभ",    emoji: "♒" },
  { name: "मीन",     emoji: "♓" },
];

const CONCERNS = [
  { id: "marriage", emoji: "💍", label: "विवाह / प्रेम" },
  { id: "career",   emoji: "💼", label: "करियर / नौकरी" },
  { id: "money",    emoji: "💰", label: "धन / व्यापार" },
  { id: "health",   emoji: "🏥", label: "स्वास्थ्य" },
  { id: "puja",     emoji: "🪔", label: "पूजा / उपाय" },
  { id: "other",    emoji: "✨", label: "अन्य समस्या" },
];

// ── Exported types & helpers ───────────────────────────────────────────────────
export interface OnboardingData {
  rashi:   string;
  concern: string;
  name:    string;
  done:    boolean;
}

const SK_KEY  = "sk_onboarding";
const VISITED = "sk_visited";

export function getOnboardingData(): OnboardingData | null {
  try {
    const raw = localStorage.getItem(SK_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as OnboardingData;
    return d.done ? d : null;
  } catch { return null; }
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function WelcomeOverlay() {
  const [visible,  setVisible]  = useState(false);
  const [fading,   setFading]   = useState(false);
  const [step,     setStep]     = useState(0);          // 0 | 1 | 2
  const [sliding,  setSliding]  = useState(false);
  const [rashi,    setRashi]    = useState("");
  const [concern,  setConcern]  = useState("");
  const [name,     setName]     = useState("");
  const [location] = useLocation();
  const inputRef   = useRef<HTMLInputElement>(null);

  // Show only on home, only if never seen
  useEffect(() => {
    if (location !== "/" && location !== "") return;
    if (!localStorage.getItem(VISITED)) setVisible(true);
  }, []);

  // Auto-focus name field when step 2 appears
  useEffect(() => {
    if (step === 2) setTimeout(() => inputRef.current?.focus(), 220);
  }, [step]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  function advance() {
    setSliding(true);
    setTimeout(() => { setStep(s => s + 1); setSliding(false); }, 180);
  }

  function persist(extra: Partial<OnboardingData> = {}) {
    const data: OnboardingData = { rashi, concern, name, done: true, ...extra };
    localStorage.setItem(SK_KEY, JSON.stringify(data));
    localStorage.setItem(VISITED, "1");
  }

  function dismiss(extra: Partial<OnboardingData> = {}) {
    persist(extra);
    setFading(true);
    setTimeout(() => setVisible(false), 370);
  }

  function skipAll() {
    localStorage.setItem(VISITED, "1");   // mark seen, no data saved
    setFading(true);
    setTimeout(() => setVisible(false), 370);
  }

  function pickRashi(r: string) {
    setRashi(r);
    advance();                            // auto-advance on tap
  }

  function pickConcern(c: string) {
    setConcern(c);
    advance();                            // auto-advance on tap
  }

  function finish() {
    dismiss({ rashi, concern, name });
  }

  if (!visible) return null;

  // ── Shared styles ──────────────────────────────────────────────────────────
  const CARD: React.CSSProperties = {
    background:   "rgba(255,255,255,0.07)",
    border:       "1.5px solid rgba(255,255,255,0.1)",
    borderRadius: 16,
    cursor:       "pointer",
    display:      "flex",
    flexDirection:"column",
    alignItems:   "center",
    transition:   "all 0.14s ease",
  };
  const SELECTED: React.CSSProperties = {
    background: "rgba(251,191,36,0.22)",
    border:     "1.5px solid #fbbf24",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ऑनबोर्डिंग"
      style={{
        position:  "fixed", inset: 0, zIndex: 3000,
        background:"linear-gradient(160deg,#7f1d1d 0%,#4c0519 52%,#1e0a3c 100%)",
        display:   "flex", flexDirection: "column",
        opacity:    fading ? 0 : 1,
        transition:"opacity 0.37s ease",
      }}
    >
      {/* ── Progress bar ── */}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:"rgba(255,255,255,0.1)", zIndex:1 }}>
        <div style={{
          height:"100%",
          background:"linear-gradient(90deg,#fbbf24,#ea580c)",
          width:`${((step + 1) / 3) * 100}%`,
          transition:"width 0.35s cubic-bezier(0.4,0,0.2,1)",
        }} />
      </div>

      {/* ── Step counter (top-left) ── */}
      <div style={{ position:"absolute", top:18, left:18, color:"rgba(255,255,255,0.35)", fontSize:11, fontFamily:"Poppins,sans-serif", zIndex:1 }}>
        {step + 1} / 3
      </div>

      {/* ── Skip (top-right) ── */}
      <button
        onClick={skipAll}
        aria-label="ऑनबोर्डिंग छोड़ें"
        style={{
          position:"absolute", top:12, right:14, zIndex:1,
          background:"rgba(255,255,255,0.1)", border:"none",
          color:"rgba(255,255,255,0.45)", fontSize:12,
          padding:"5px 13px", borderRadius:99, cursor:"pointer",
          fontFamily:"'Noto Sans Devanagari',sans-serif",
        }}
      >
        छोड़ें ✕
      </button>

      {/* ── Slide area ── */}
      <div style={{
        flex:1, overflowY:"auto", padding:"56px 20px 32px",
        display:"flex", flexDirection:"column",
        opacity:   sliding ? 0 : 1,
        transform: sliding ? "translateX(18px)" : "translateX(0)",
        transition:"opacity 0.18s ease, transform 0.18s ease",
      }}>

        {/* ════ Step 0: Rashi ════════════════════════════════════════════════ */}
        {step === 0 && (
          <>
            <div style={{ textAlign:"center", marginBottom:22 }}>
              <div style={{ fontSize:42, marginBottom:10, animation:"pulse 2.5s ease-in-out infinite" }}>🙏</div>
              <h2 className="hindi-title" style={{ color:"#fbbf24", fontSize:23, fontWeight:900, margin:"0 0 6px" }}>
                नमस्ते!
              </h2>
              <p className="hindi-body" style={{ color:"rgba(255,255,255,0.62)", fontSize:14, margin:0 }}>
                आपकी राशि कौन सी है?
              </p>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
              {RASHIS.map(r => (
                <button
                  key={r.name}
                  onClick={() => pickRashi(r.name)}
                  aria-pressed={rashi === r.name}
                  style={{
                    ...CARD,
                    ...(rashi === r.name ? SELECTED : {}),
                    padding:"14px 6px 12px",
                    gap:6,
                  }}
                >
                  <span style={{ fontSize:22 }}>{r.emoji}</span>
                  <span className="hindi-body" style={{ color:"#fff", fontSize:12, fontWeight:700, lineHeight:1 }}>
                    {r.name}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* ════ Step 1: Concern ══════════════════════════════════════════════ */}
        {step === 1 && (
          <>
            <div style={{ textAlign:"center", marginBottom:22 }}>
              <div style={{ fontSize:38, marginBottom:10 }}>🔯</div>
              <h2 className="hindi-title" style={{ color:"#fbbf24", fontSize:22, fontWeight:900, margin:"0 0 6px" }}>
                मुख्य समस्या?
              </h2>
              <p className="hindi-body" style={{ color:"rgba(255,255,255,0.62)", fontSize:13, margin:0 }}>
                जिसका समाधान चाहते हैं
              </p>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:12, maxWidth:360, margin:"0 auto", width:"100%" }}>
              {CONCERNS.map(c => (
                <button
                  key={c.id}
                  onClick={() => pickConcern(c.id)}
                  aria-pressed={concern === c.id}
                  style={{
                    ...CARD,
                    ...(concern === c.id ? SELECTED : {}),
                    padding:"22px 12px 18px",
                    gap:10,
                  }}
                >
                  <span style={{ fontSize:30 }}>{c.emoji}</span>
                  <span className="hindi-title" style={{ color:"#fff", fontSize:13, fontWeight:700, textAlign:"center", lineHeight:1.3 }}>
                    {c.label}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* ════ Step 2: Name ═════════════════════════════════════════════════ */}
        {step === 2 && (
          <>
            <div style={{ textAlign:"center", marginBottom:28 }}>
              <div style={{ fontSize:42, marginBottom:10, animation:"floatY 3s ease-in-out infinite" }}>✨</div>
              <h2 className="hindi-title" style={{ color:"#fbbf24", fontSize:22, fontWeight:900, margin:"0 0 6px" }}>
                नाम बताएं?
              </h2>
              <p className="hindi-body" style={{ color:"rgba(255,255,255,0.6)", fontSize:13, margin:0 }}>
                व्यक्तिगत मार्गदर्शन के लिए
              </p>
            </div>

            <div style={{ maxWidth:340, margin:"0 auto", width:"100%" }}>
              <label htmlFor="ob-name" className="sr-only">आपका नाम</label>
              <input
                id="ob-name"
                ref={inputRef}
                type="text"
                placeholder="जैसे: राहुल, प्रिया, अर्जुन…"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && finish()}
                maxLength={40}
                style={{
                  width:"100%", padding:"15px 18px",
                  background:"rgba(255,255,255,0.1)",
                  border:"1.5px solid rgba(255,255,255,0.22)",
                  borderRadius:16, color:"#fff",
                  fontSize:16, fontFamily:"'Noto Sans Devanagari',sans-serif",
                  outline:"none", boxSizing:"border-box",
                  marginBottom:16,
                }}
              />

              {/* Primary CTA */}
              <button
                onClick={finish}
                className="hindi-title"
                style={{
                  width:"100%", padding:"15px 0", border:"none", borderRadius:16,
                  background:"linear-gradient(135deg,#fbbf24,#f59e0b)",
                  color:"#7f1d1d", fontWeight:900, fontSize:16, cursor:"pointer",
                  boxShadow:"0 6px 24px rgba(251,191,36,0.4)", marginBottom:14,
                }}
              >
                {name.trim()
                  ? `🚀 शुरू करें, ${name.trim().split(" ")[0]} जी!`
                  : "🚀 शुरू करें →"}
              </button>

              {/* Skip name */}
              <button
                onClick={finish}
                className="hindi-body"
                style={{
                  width:"100%", background:"none", border:"none",
                  color:"rgba(255,255,255,0.38)", fontSize:13, cursor:"pointer", padding:8,
                }}
              >
                अभी नहीं, नाम छोड़ें
              </button>
            </div>

            {/* Selection summary */}
            {(rashi || concern) && (
              <div style={{
                marginTop:24, background:"rgba(255,255,255,0.06)",
                border:"1px solid rgba(255,255,255,0.1)",
                borderRadius:14, padding:"11px 16px",
                maxWidth:340, margin:"24px auto 0", width:"100%",
                display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap",
              }}>
                {rashi && (
                  <span className="hindi-body" style={{ color:"rgba(255,255,255,0.55)", fontSize:12 }}>
                    {RASHIS.find(r => r.name === rashi)?.emoji} {rashi} राशि
                  </span>
                )}
                {concern && (
                  <span className="hindi-body" style={{ color:"rgba(255,255,255,0.55)", fontSize:12 }}>
                    · {CONCERNS.find(c => c.id === concern)?.emoji} {CONCERNS.find(c => c.id === concern)?.label}
                  </span>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
