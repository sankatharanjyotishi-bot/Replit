import { useState, useEffect } from "react";
import { useLocation } from "wouter";

export default function WelcomeOverlay() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading]   = useState(false);
  const [, navigate]          = useLocation();

  useEffect(() => {
    if (!localStorage.getItem("sk_visited")) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    setFading(true);
    localStorage.setItem("sk_visited", "1");
    setTimeout(() => setVisible(false), 400);
  }

  function startFree() {
    // Credit ₹30 welcome bonus once
    try {
      const wallet = JSON.parse(localStorage.getItem("sk_wallet") ?? '{"balance":0}');
      if (!wallet.welcomeBonus) {
        wallet.balance = (wallet.balance ?? 0) + 30;
        wallet.welcomeBonus = true;
        wallet.transactions = [
          { type: "credit", amount: 30, bonus: 0,
            date: new Date().toLocaleDateString("hi-IN"),
            desc: "🎁 स्वागत बोनस" },
          ...(wallet.transactions ?? []),
        ];
        localStorage.setItem("sk_wallet", JSON.stringify(wallet));
      }
    } catch { /* ignore */ }
    dismiss();
    navigate("/login");
  }

  if (!visible) return null;

  const FEATURES = [
    { icon: "🤖", title: "AI आचार्य से बात करें",  sub: "24/7 हिंदी में जवाब — पहली चैट मुफ्त" },
    { icon: "🔯", title: "Free कुंडली बनाएं",       sub: "Vedic kundli + AI विश्लेषण" },
    { icon: "🧘", title: "Expert ज्योतिषाचार्य",    sub: "₹10/मिनट से — अभी उपलब्ध" },
  ];

  return (
    <div
      style={{
        position: "fixed", inset: 0,
        background: "linear-gradient(160deg,#7f1d1d 0%,#4c0519 60%,#1e0a3c 100%)",
        zIndex: 3000,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "24px 20px",
        opacity: fading ? 0 : 1,
        transition: "opacity 0.4s ease",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 360, width: "100%" }}>

        {/* Logo */}
        <img
          src="/logo.png"
          alt="संकटहरण"
          style={{
            width: 120, height: 120, objectFit: "contain",
            marginBottom: 14,
            animation: "pulse 2.5s ease-in-out infinite",
            filter: "drop-shadow(0 4px 24px rgba(251,191,36,0.4))",
          }}
        />

        <h2
          className="hindi-title"
          style={{ color: "#fff", fontSize: 22, fontWeight: 900, marginBottom: 6 }}
        >
          संकटहरण में स्वागत है
        </h2>
        <p
          className="hindi-body"
          style={{ color: "rgba(255,255,255,0.75)", fontSize: 13, marginBottom: 22, lineHeight: 1.7 }}
        >
          भारत का पहला AI ज्योतिष मंच
        </p>

        {/* Feature cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 24 }}>
          {FEATURES.map(f => (
            <div
              key={f.title}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 14, padding: "11px 14px",
              }}
            >
              <span style={{ fontSize: 22, flexShrink: 0 }}>{f.icon}</span>
              <div style={{ textAlign: "left" }}>
                <div
                  className="hindi-title"
                  style={{ color: "#fbbf24", fontSize: 13, fontWeight: 700, marginBottom: 1 }}
                >
                  {f.title}
                </div>
                <div
                  className="hindi-body"
                  style={{ color: "rgba(255,255,255,0.65)", fontSize: 11 }}
                >
                  {f.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            onClick={startFree}
            className="hindi-title"
            style={{
              width: "100%", padding: "15px 0", border: "none", borderRadius: 16,
              background: "linear-gradient(135deg,#fbbf24,#f59e0b)",
              color: "#7f1d1d", fontWeight: 900, fontSize: 15, cursor: "pointer",
              boxShadow: "0 4px 20px rgba(251,191,36,0.35)",
            }}
          >
            🚀 मुफ्त शुरू करें — ₹30 बोनस पाएं
          </button>
          <button
            onClick={dismiss}
            style={{
              background: "none", border: "none",
              color: "rgba(255,255,255,0.5)",
              fontSize: 12, cursor: "pointer", padding: 8,
              fontFamily: "'Noto Sans Devanagari', sans-serif",
            }}
          >
            अभी नहीं →
          </button>
        </div>
      </div>
    </div>
  );
}
