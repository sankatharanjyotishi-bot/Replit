import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";

const STEPS = [
  {
    emoji: "🙏",
    title: "संकटहरण में स्वागत है",
    sub: "भारत का पहला AI ज्योतिष मंच",
    body: "ज्योतिष, कुंडली, पूजा — सब हिंदी में।\nAI आचार्य आपकी हर समस्या का समाधान देंगे।",
    cta: "आगे →",
  },
  {
    emoji: "✨",
    title: "क्या मिलेगा आपको?",
    sub: "तीन बड़ी सुविधाएँ",
    features: [
      { icon: "🤖", title: "AI आचार्य चैट",    sub: "24/7 हिंदी में जवाब — पहली चैट मुफ्त" },
      { icon: "🔯", title: "Free जन्म कुंडली",  sub: "Vedic chart + AI विश्लेषण तुरंत" },
      { icon: "🧘", title: "Expert ज्योतिषाचार्य", sub: "₹10/मिनट से — अभी उपलब्ध" },
    ],
    cta: "शुरू करें →",
  },
  {
    emoji: "🎁",
    title: "₹30 स्वागत बोनस",
    sub: "आज साइन अप करें, तुरंत पाएं",
    offer: "पहली AI चैट बिल्कुल मुफ्त\nसाइन अप पर ₹30 Wallet में",
    cta: "🚀 मुफ्त शुरू करें",
  },
];

export default function WelcomeOverlay() {
  const [visible, setVisible]   = useState(false);
  const [fading, setFading]     = useState(false);
  const [step, setStep]         = useState(0);
  const [location, navigate]    = useLocation();
  const touchX                  = useRef(0);

  useEffect(() => {
    // Only show on the home route
    if (location !== "/" && location !== "") return;
    if (!localStorage.getItem("sk_visited")) setVisible(true);
  }, []);

  function dismiss() {
    setFading(true);
    localStorage.setItem("sk_visited", "1");
    setTimeout(() => setVisible(false), 380);
  }

  function startFree() {
    try {
      const wallet = JSON.parse(localStorage.getItem("sk_wallet") ?? '{"balance":0}');
      if (!wallet.welcomeBonus) {
        wallet.balance = (wallet.balance ?? 0) + 30;
        wallet.welcomeBonus = true;
        wallet.transactions = [
          { type: "credit", amount: 30, bonus: 0,
            date: new Date().toLocaleDateString("hi-IN"), desc: "🎁 स्वागत बोनस" },
          ...(wallet.transactions ?? []),
        ];
        localStorage.setItem("sk_wallet", JSON.stringify(wallet));
      }
    } catch { /* ignore */ }
    dismiss();
    navigate("/login");
  }

  function next() {
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else startFree();
  }

  function prev() { setStep(s => Math.max(0, s - 1)); }

  // Swipe detection
  function onTouchStart(e: React.TouchEvent) { touchX.current = e.touches[0].clientX; }
  function onTouchEnd(e: React.TouchEvent) {
    const dx = touchX.current - e.changedTouches[0].clientX;
    if (dx > 50) next();
    if (dx < -50) prev();
  }

  if (!visible) return null;

  const s = STEPS[step];

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{
        position: "fixed", inset: 0, zIndex: 3000,
        background: "linear-gradient(160deg,#7f1d1d 0%,#4c0519 55%,#1e0a3c 100%)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "32px 24px 40px",
        opacity: fading ? 0 : 1,
        transition: "opacity 0.38s ease",
      }}
    >
      {/* Skip */}
      <button
        onClick={dismiss}
        style={{
          position: "absolute", top: 20, right: 20,
          background: "rgba(255,255,255,0.1)", border: "none",
          color: "rgba(255,255,255,0.5)", fontSize: 12,
          padding: "5px 12px", borderRadius: 99, cursor: "pointer",
          fontFamily: "'Noto Sans Devanagari', sans-serif",
        }}
      >
        छोड़ें ✕
      </button>

      <div style={{ maxWidth: 360, width: "100%", textAlign: "center" }}>

        {/* Animated emoji / logo */}
        {step === 0 && (
          <img src="/logo.png" alt="संकटहरण"
            style={{ width: 110, height: 110, objectFit: "contain", marginBottom: 18,
              animation: "pulse 2.5s ease-in-out infinite",
              filter: "drop-shadow(0 4px 24px rgba(251,191,36,0.4))" }} />
        )}
        {step > 0 && (
          <div style={{ fontSize: 64, marginBottom: 10,
            animation: "floatY 3s ease-in-out infinite" }}>{s.emoji}</div>
        )}

        <h2 className="hindi-title"
          style={{ color: "#fff", fontSize: 22, fontWeight: 900, marginBottom: 6, lineHeight: 1.3 }}>
          {s.title}
        </h2>
        <p className="hindi-body"
          style={{ color: "rgba(255,255,255,0.65)", fontSize: 13, marginBottom: 24 }}>
          {s.sub}
        </p>

        {/* Step-specific content */}
        {step === 0 && "body" in s && (
          <div style={{
            background: "rgba(255,255,255,0.08)", borderRadius: 16,
            padding: "16px 20px", marginBottom: 28,
            border: "1px solid rgba(255,255,255,0.1)",
          }}>
            <p className="hindi-body"
              style={{ color: "rgba(255,255,255,0.85)", fontSize: 14, lineHeight: 1.85, whiteSpace: "pre-line" }}>
              {s.body}
            </p>
          </div>
        )}

        {step === 1 && "features" in s && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            {s.features!.map(f => (
              <div key={f.title} style={{
                display: "flex", alignItems: "center", gap: 13,
                background: "rgba(255,255,255,0.09)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 14, padding: "13px 16px",
              }}>
                <span style={{ fontSize: 24, flexShrink: 0 }}>{f.icon}</span>
                <div style={{ textAlign: "left" }}>
                  <div className="hindi-title"
                    style={{ color: "#fbbf24", fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
                    {f.title}
                  </div>
                  <div className="hindi-body"
                    style={{ color: "rgba(255,255,255,0.6)", fontSize: 11 }}>
                    {f.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 2 && "offer" in s && (
          <div style={{
            background: "linear-gradient(135deg,rgba(251,191,36,0.15),rgba(234,88,12,0.12))",
            border: "1px solid rgba(251,191,36,0.3)",
            borderRadius: 18, padding: "20px 24px", marginBottom: 28,
          }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🎁</div>
            <p className="hindi-body"
              style={{ color: "rgba(255,255,255,0.9)", fontSize: 14, lineHeight: 1.9, whiteSpace: "pre-line" }}>
              {s.offer}
            </p>
          </div>
        )}

        {/* Progress dots */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 24 }}>
          {STEPS.map((_, i) => (
            <button key={i} onClick={() => setStep(i)}
              style={{
                width: i === step ? 24 : 8, height: 8,
                borderRadius: 4, border: "none", cursor: "pointer",
                background: i === step ? "#fbbf24" : "rgba(255,255,255,0.25)",
                transition: "width 0.3s ease, background 0.3s ease",
                padding: 0,
              }} />
          ))}
        </div>

        {/* Primary CTA */}
        <button
          onClick={next}
          className="hindi-title"
          style={{
            width: "100%", padding: "15px 0", border: "none", borderRadius: 16,
            background: step === STEPS.length - 1
              ? "linear-gradient(135deg,#fbbf24,#f59e0b)"
              : "linear-gradient(135deg,#b91c1c,#ea580c)",
            color: step === STEPS.length - 1 ? "#7f1d1d" : "#fff",
            fontWeight: 900, fontSize: 15, cursor: "pointer",
            boxShadow: "0 4px 20px rgba(251,191,36,0.3)",
            marginBottom: 12,
          }}
        >
          {s.cta}
        </button>

        {/* Skip / back row */}
        <div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
          {step > 0 && (
            <button onClick={prev}
              style={{
                background: "none", border: "none",
                color: "rgba(255,255,255,0.45)", fontSize: 12, cursor: "pointer", padding: 6,
                fontFamily: "'Noto Sans Devanagari', sans-serif",
              }}>
              ← वापस
            </button>
          )}
          {step < STEPS.length - 1 && (
            <button onClick={dismiss}
              style={{
                background: "none", border: "none",
                color: "rgba(255,255,255,0.4)", fontSize: 12, cursor: "pointer", padding: 6,
                fontFamily: "'Noto Sans Devanagari', sans-serif",
              }}>
              अभी नहीं
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
