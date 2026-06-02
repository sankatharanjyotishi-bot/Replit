import { useState } from "react";
import { waChatUrl, WA_MESSAGES } from "@/lib/whatsapp";

// ── Floating WhatsApp button — appears on every page ─────────────────────────
export default function WhatsAppFAB() {
  const [showTip, setShowTip] = useState(false);

  function open() {
    window.open(waChatUrl(WA_MESSAGES.default), "_blank", "noopener,noreferrer");
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: 80,          // sits above the bottom-nav bar
        right: 16,
        zIndex: 1800,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 6,
      }}
    >
      {/* Tooltip bubble */}
      {showTip && (
        <div
          className="hindi-body"
          style={{
            background: "#1f2937",
            color: "#fff",
            fontSize: 12,
            fontWeight: 600,
            padding: "6px 12px",
            borderRadius: 10,
            whiteSpace: "nowrap",
            boxShadow: "0 4px 16px rgba(0,0,0,0.22)",
            pointerEvents: "none",
          }}
        >
          सीधे WhatsApp पर पूछें →
        </div>
      )}

      {/* FAB button */}
      <button
        onClick={open}
        onMouseEnter={() => setShowTip(true)}
        onMouseLeave={() => setShowTip(false)}
        aria-label="WhatsApp पर पूछें"
        style={{
          width: 52,
          height: 52,
          borderRadius: "50%",
          background: "linear-gradient(135deg,#25d366,#128c7e)",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 20px rgba(37,211,102,0.45)",
          animation: "pulse 3s ease-in-out infinite",
          fontSize: 24,
          flexShrink: 0,
        }}
      >
        💬
      </button>
    </div>
  );
}
