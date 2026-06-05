import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";

const HIDE_ON = ["/ai-acharya-voice", "/login", "/consult", "/lucky-number", "/celebrity-kundli", "/birth-personality", "/prediction-2026", "/challenge"];

const CTAS = [
  {
    emoji: "🎤",
    text: "AI पंडित जी अभी Free में मिलें",
    sub: "24/7 हिंदी में • पहली बात बिल्कुल मुफ्त",
    path: "/ai-acharya-voice",
    bg: "linear-gradient(90deg,#7f1d1d,#ea580c)",
    btn: "अभी बोलें",
    btnBg: "#fbbf24",
    btnColor: "#7f1d1d",
  },
  {
    emoji: "🔢",
    text: "आज का भाग्यांक देखें",
    sub: "WhatsApp Status पर Share करें — 10M+ daily!",
    path: "/lucky-number",
    bg: "linear-gradient(90deg,#1c1917,#78350f)",
    btn: "देखें →",
    btnBg: "#fbbf24",
    btnColor: "#1c1917",
  },
  {
    emoji: "🌟",
    text: "Celebrity Kundli Match करें",
    sub: "Virat Kohli जैसी राशि है आपकी?",
    path: "/celebrity-kundli",
    bg: "linear-gradient(90deg,#2e1065,#7c3aed)",
    btn: "Match करें",
    btnBg: "#c4b5fd",
    btnColor: "#2e1065",
  },
  {
    emoji: "🔮",
    text: "2026 Prediction Poster बनाएं",
    sub: "Instagram Story • Sankatharan watermark",
    path: "/prediction-2026",
    bg: "linear-gradient(90deg,#78350f,#b45309)",
    btn: "Poster →",
    btnBg: "#fbbf24",
    btnColor: "#78350f",
  },
  {
    emoji: "🔥",
    text: "#SankaTaranChallenge Join करें",
    sub: "Tag 3 दोस्तों को → viral chain शुरू करें!",
    path: "/challenge",
    bg: "linear-gradient(90deg,#450a0a,#7f1d1d)",
    btn: "Join करें",
    btnBg: "#fbbf24",
    btnColor: "#450a0a",
  },
] as const;

const DISMISS_KEY = "stky_dismissed_until";
const DISMISS_MS = 30 * 60 * 1000; // 30 minutes

function isDismissed() {
  try {
    const until = sessionStorage.getItem(DISMISS_KEY);
    return until ? Date.now() < Number(until) : false;
  } catch { return false; }
}

function writeDismiss() {
  try { sessionStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_MS)); } catch {}
}

export default function StickyCallBar() {
  const [visible, setVisible] = useState(false);
  const [ctaIdx, setCtaIdx] = useState(0);
  const [fading, setFading] = useState(false);
  const [, navigate] = useLocation();
  const rotateRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const hide = HIDE_ON.some(p => path.endsWith(p));

  // Show after 2.5 s on load OR 300 px scroll — whichever first
  useEffect(() => {
    if (hide || isDismissed()) return;
    let shown = false;
    const show = () => { if (!shown) { shown = true; setVisible(true); } };

    const timer = setTimeout(show, 2500);
    const onScroll = () => { if (window.scrollY > 300) show(); };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => { clearTimeout(timer); window.removeEventListener("scroll", onScroll); };
  }, [hide]);

  // Rotate CTAs every 10 s with cross-fade
  useEffect(() => {
    if (!visible) return;
    rotateRef.current = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCtaIdx(i => (i + 1) % CTAS.length);
        setFading(false);
      }, 280);
    }, 10000);
    return () => { if (rotateRef.current) clearInterval(rotateRef.current); };
  }, [visible]);

  if (hide || !visible) return null;

  const cta = CTAS[ctaIdx];

  return (
    <div
      style={{
        position: "fixed",
        bottom: 68,
        left: 0,
        right: 0,
        maxWidth: 500,
        margin: "0 auto",
        background: cta.bg,
        padding: "10px 12px 8px",
        zIndex: 55,
        boxShadow: "0 -4px 24px rgba(127,29,29,0.38)",
        borderRadius: "16px 16px 0 0",
        opacity: fading ? 0 : 1,
        transform: `translateY(${fading ? 4 : 0}px)`,
        transition: "opacity 0.28s ease, transform 0.28s ease, background 0.4s ease",
      }}
    >
      {/* Main row */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80", flexShrink: 0, animation: "pulse 2s ease-in-out infinite" }} />

        <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={() => navigate(cta.path)}>
          <div className="hindi-body" style={{ color: "#fff", fontSize: 13, fontWeight: 700, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {cta.emoji} {cta.text}
          </div>
          <div className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 10, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 1 }}>
            {cta.sub}
          </div>
        </div>

        <button
          onClick={() => navigate(cta.path)}
          className="hindi-body"
          style={{ background: cta.btnBg, color: cta.btnColor, border: "none", borderRadius: 10, padding: "7px 12px", fontWeight: 800, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}
        >
          {cta.btn}
        </button>

        <button
          onClick={() => { writeDismiss(); setVisible(false); }}
          aria-label="बंद करें"
          style={{ background: "rgba(255,255,255,0.18)", border: "none", borderRadius: 6, width: 22, height: 22, cursor: "pointer", color: "#fff", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1, flexShrink: 0 }}
        >
          ×
        </button>
      </div>

      {/* Progress dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: 4, marginTop: 7 }}>
        {CTAS.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              if (rotateRef.current) { clearInterval(rotateRef.current); rotateRef.current = null; }
              setFading(true);
              setTimeout(() => { setCtaIdx(i); setFading(false); }, 280);
            }}
            style={{ width: i === ctaIdx ? 16 : 5, height: 5, borderRadius: 3, background: i === ctaIdx ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.3)", border: "none", cursor: "pointer", padding: 0, transition: "width 0.3s ease, background 0.3s ease" }}
          />
        ))}
      </div>
    </div>
  );
}
