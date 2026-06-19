import { useState } from "react";
import { WA_CHANNEL, waChatUrl, WA_MESSAGES } from "@/lib/whatsapp";

// ── WhatsApp Channel join card — embedded in Home scroll ─────────────────────
export default function WhatsAppChannelCard() {
  const [joined, setJoined] = useState(
    () => localStorage.getItem("sk_wa_channel") === "1"
  );

  function markJoined() {
    localStorage.setItem("sk_wa_channel", "1");
    setJoined(true);
  }

  return (
    <div
      style={{
        margin: "0 16px 16px",
        background: "linear-gradient(135deg,#064e3b,#065f46)",
        borderRadius: 18,
        padding: "18px 18px 16px",
        border: "1px solid rgba(37,211,102,0.25)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative WA logo watermark */}
      <div style={{
        position: "absolute", right: -12, top: -12, fontSize: 90,
        opacity: 0.06, lineHeight: 1, userSelect: "none", pointerEvents: "none",
      }}>💬</div>

      {/* Header row */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
        <div style={{
          width: 46, height: 46, borderRadius: 14, flexShrink: 0,
          background: "linear-gradient(135deg,#25d366,#128c7e)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
          boxShadow: "0 4px 12px rgba(37,211,102,0.3)",
        }}>💬</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
            <h3 className="hindi-title" style={{ color: "#fff", fontSize: 14, fontWeight: 800, margin: 0 }}>
              संकटहरण — WhatsApp Channel
            </h3>
            <span style={{
              background: "rgba(37,211,102,0.2)", border: "1px solid rgba(37,211,102,0.4)",
              color: "#4ade80", fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 99,
            }}>FREE</span>
          </div>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, margin: 0 }}>
            Daily पंचांग + 12 राशि भविष्यफल — सुबह 7 बजे
          </p>
        </div>
      </div>

      {/* Features list */}
      <div style={{ marginBottom: 14, display: "flex", flexDirection: "column", gap: 5 }}>
        {[
          "📅 रोज: आज का पंचांग + शुभ मुहूर्त",
          "♈ 12 राशियों का भविष्यफल",
          "🔔 Notifications — बिल्कुल मुफ्त",
        ].map(line => (
          <div key={line} className="hindi-body"
            style={{ color: "rgba(255,255,255,0.82)", fontSize: 12,
              display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ flexShrink: 0 }}>{line.slice(0, 2)}</span>
            <span>{line.slice(3)}</span>
          </div>
        ))}
      </div>

      {/* CTAs */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {/* Use <a> not window.open — browsers block popups on mobile */}
        <a
          href={WA_CHANNEL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={markJoined}
          className="hindi-title"
          style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "12px 8px", borderRadius: 12, cursor: "pointer",
            textDecoration: "none",
            background: joined
              ? "rgba(37,211,102,0.15)"
              : "linear-gradient(135deg,#25d366,#128c7e)",
            color: joined ? "#4ade80" : "#fff",
            fontWeight: 800, fontSize: 13,
            border: joined ? "1px solid rgba(37,211,102,0.35)" : "none",
          }}
        >
          {joined ? "✓ Joined" : "Channel Join करें"}
        </a>
        <a
          href={waChatUrl(WA_MESSAGES.default)}
          target="_blank"
          rel="noopener noreferrer"
          className="hindi-body"
          style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "12px 8px", border: "1px solid rgba(255,255,255,0.22)",
            borderRadius: 12, cursor: "pointer", textDecoration: "none",
            background: "rgba(255,255,255,0.08)", color: "#fff",
            fontWeight: 600, fontSize: 12,
          }}
        >
          💬 सीधे पूछें →
        </a>
      </div>

      {/* Subscriber count */}
      <p className="hindi-body" style={{
        textAlign: "center", fontSize: 10,
        color: "rgba(255,255,255,0.35)", marginTop: 10, marginBottom: 0,
      }}>
        🎯 Target: 50,000 subscribers · sankatharan.in
      </p>
    </div>
  );
}
