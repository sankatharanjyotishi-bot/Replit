import { useState } from "react";
import { WA_CHANNEL, waChatUrl, WA_MESSAGES } from "@/lib/whatsapp";

const WA_SVG = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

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
        borderRadius: 16,
        padding: "11px 14px",
        border: "1px solid rgba(37,211,102,0.25)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 11, flexShrink: 0,
          background: "linear-gradient(135deg,#25d366,#128c7e)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 3px 10px rgba(37,211,102,0.3)",
        }}>
          {WA_SVG}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 2 }}>
            <h3 className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 800, margin: 0 }}>
              संकटहरण Channel
            </h3>
            <span style={{
              background: "rgba(37,211,102,0.2)", border: "1px solid rgba(37,211,102,0.4)",
              color: "#4ade80", fontSize: 8, fontWeight: 700, padding: "1px 6px", borderRadius: 99,
            }}>FREE</span>
          </div>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, margin: 0 }}>
            Daily पंचांग + राशिफल — सुबह 7 बजे
          </p>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <a
            href={WA_CHANNEL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={markJoined}
            className="hindi-title"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: "7px 12px", borderRadius: 9, cursor: "pointer",
              textDecoration: "none",
              background: joined
                ? "rgba(37,211,102,0.15)"
                : "linear-gradient(135deg,#25d366,#128c7e)",
              color: joined ? "#4ade80" : "#fff",
              fontWeight: 800, fontSize: 12,
              border: joined ? "1px solid rgba(37,211,102,0.35)" : "none",
              whiteSpace: "nowrap",
            }}
          >
            {joined ? "✓ Joined" : "Join करें"}
          </a>
          <a
            href={waChatUrl(WA_MESSAGES.default)}
            target="_blank"
            rel="noopener noreferrer"
            className="hindi-body"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: "7px 10px", border: "1px solid rgba(255,255,255,0.22)",
              borderRadius: 9, cursor: "pointer", textDecoration: "none",
              background: "rgba(255,255,255,0.08)", color: "#fff",
              fontWeight: 600, fontSize: 11,
              whiteSpace: "nowrap",
            }}
          >
            पूछें →
          </a>
        </div>
      </div>
    </div>
  );
}
