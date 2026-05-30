import { useState, useEffect } from "react";

export default function WelcomeOverlay() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading]   = useState(false);
  const [phone,  setPhone]    = useState("");
  const [err,    setErr]      = useState("");

  useEffect(() => {
    if (!localStorage.getItem("sk_visited")) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    setFading(true);
    localStorage.setItem("sk_visited", "1");
    setTimeout(() => setVisible(false), 500);
  }

  function startJourney() {
    if (phone && phone.length !== 10) {
      setErr("कृपया 10 अंकों का नंबर दर्ज करें");
      return;
    }
    if (phone.length === 10) {
      // Save phone to profile
      try {
        const profile = JSON.parse(localStorage.getItem("sk_profile") ?? "{}");
        profile.phone = phone;
        localStorage.setItem("sk_profile", JSON.stringify(profile));
      } catch { /* ignore */ }
      // ₹30 welcome bonus — only once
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
    }
    dismiss();
  }

  if (!visible) return null;

  const FEATURES = [
    { icon: "🤖", title: "AI आचार्य से बात करें",  sub: "24/7 हिंदी में जवाब" },
    { icon: "🔯", title: "Free कुंडली बनाएं",       sub: "Vedic kundli + AI विवरण" },
    { icon: "🧘", title: "Expert ज्योतिषाचार्य",    sub: "₹10/मिनट से शुरू" },
  ];

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#7f1d1d", zIndex: 3000,
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", padding: 24,
      opacity: fading ? 0 : 1,
      transition: "opacity 0.5s ease",
    }}>
      <div style={{ textAlign: "center", maxWidth: 360, width: "100%" }}>

        {/* Logo */}
        <img
          src="/logo.png"
          alt="संकटहरण"
          style={{ width: 140, height: 140, objectFit: "contain", marginBottom: 12, animation: "pulse 2s ease-in-out infinite", filter: "drop-shadow(0 4px 24px rgba(251,191,36,0.35))" }}
        />

        <h2 className="hindi-title" style={{ color: "#fff", fontSize: 24,
          fontWeight: 900, marginBottom: 8 }}>
          संकटहरण में स्वागत है
        </h2>
        <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 14,
          marginBottom: 24, lineHeight: 1.7 }}>
          भारत का पहला AI ज्योतिष मंच<br />
          पहली चैट बिल्कुल मुफ़्त!
        </p>

        {/* Feature cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
          {FEATURES.map(f => (
            <div key={f.title} style={{ display: "flex", alignItems: "center", gap: 10,
              background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: 12 }}>
              <span style={{ fontSize: 24 }}>{f.icon}</span>
              <div style={{ textAlign: "left" }}>
                <div className="hindi-title" style={{ color: "#fbbf24", fontSize: 13, fontWeight: 700 }}>
                  {f.title}
                </div>
                <div className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>
                  {f.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input
            type="tel" inputMode="numeric" maxLength={10}
            placeholder="📱 अपना मोबाइल नंबर दर्ज करें"
            value={phone}
            onChange={e => { setPhone(e.target.value.replace(/\D/g, "")); setErr(""); }}
            style={{ width: "100%", padding: "13px 16px", border: "none", borderRadius: 14,
              fontSize: 14, outline: "none", textAlign: "center",
              fontFamily: "'Poppins', sans-serif", boxSizing: "border-box" }}
          />
          {err && (
            <div className="hindi-body" style={{ color: "#fbbf24", fontSize: 12 }}>{err}</div>
          )}
          <button onClick={startJourney}
            className="hindi-title"
            style={{ width: "100%", padding: 14, border: "none", borderRadius: 14,
              background: "linear-gradient(135deg,#fbbf24,#f59e0b)",
              color: "#7f1d1d", fontWeight: 900, fontSize: 15, cursor: "pointer" }}>
            🚀 मुफ्त शुरू करें
          </button>
          <button onClick={dismiss}
            style={{ background: "none", border: "none", color: "rgba(255,255,255,0.6)",
              fontSize: 12, cursor: "pointer", padding: 8 }}>
            बाद में करूंगा/करूंगी →
          </button>
        </div>
      </div>
    </div>
  );
}
