import { useState, useEffect } from "react";
import { useLocation } from "wouter";

const HIDE_ON = ["/ai-acharya-voice", "/login", "/consult"];

export default function StickyCallBar() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [, navigate] = useLocation();

  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const hide = HIDE_ON.some(p => path.endsWith(p));

  useEffect(() => {
    if (hide || dismissed) return;
    const onScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [hide, dismissed]);

  if (hide || dismissed || !visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 68,
        left: 0,
        right: 0,
        maxWidth: 500,
        margin: "0 auto",
        background: "linear-gradient(90deg,#7f1d1d,#ea580c)",
        padding: "10px 16px",
        zIndex: 55,
        boxShadow: "0 -4px 20px rgba(127,29,29,0.3)",
        borderRadius: "16px 16px 0 0",
        animation: "slideUp 0.3s ease-out",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
          <span
            style={{
              width: 8, height: 8, borderRadius: "50%",
              background: "#4ade80", flexShrink: 0,
              animation: "pulse 2s ease-in-out infinite",
            }}
          />
          <span
            className="hindi-body"
            style={{ color: "#fff", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
          >
            AI आचार्य अभी उपलब्ध हैं
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <button
            onClick={() => navigate("/ai-acharya-voice")}
            className="hindi-body"
            style={{
              background: "#fbbf24",
              color: "#7f1d1d",
              border: "none",
              borderRadius: 10,
              padding: "8px 16px",
              fontWeight: 700,
              fontSize: 12,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            🎤 अभी बोलें
          </button>
          <button
            onClick={() => setDismissed(true)}
            aria-label="बंद करें"
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "none",
              borderRadius: 6,
              width: 24,
              height: 24,
              cursor: "pointer",
              color: "#fff",
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
