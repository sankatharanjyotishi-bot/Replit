import { useState } from "react";
import { waChatUrl, WA_MESSAGES } from "@/lib/whatsapp";

// ── Floating WhatsApp button — left side, above the bottom-nav bar ────────────
export default function WhatsAppFAB() {
  const [showTip, setShowTip] = useState(false);

  function open() {
    window.open(waChatUrl(WA_MESSAGES.default), "_blank", "noopener,noreferrer");
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: 80,
        left: 16,
        zIndex: 1800,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 6,
      }}
    >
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
          flexShrink: 0,
        }}
      >
        {/* Official WhatsApp logo SVG */}
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M16 3C9.373 3 4 8.373 4 15c0 2.385.668 4.61 1.832 6.502L4 29l7.697-1.798A11.94 11.94 0 0016 28c6.627 0 12-5.373 12-12S22.627 3 16 3z"
            fill="#fff"
          />
          <path
            d="M16 5.5c-5.238 0-9.5 4.262-9.5 9.5 0 2.1.683 4.04 1.836 5.614l-1.2 4.418 4.54-1.16A9.459 9.459 0 0016 25.5c5.238 0 9.5-4.262 9.5-9.5S21.238 5.5 16 5.5z"
            fill="#25d366"
          />
          <path
            d="M12.5 10.5c-.3-.667-.617-.68-.9-.693-.234-.01-.501-.01-.768-.01-.267 0-.7.1-1.067.5-.367.4-1.4 1.367-1.4 3.333s1.434 3.867 1.634 4.133c.2.267 2.767 4.434 6.833 6.034 3.384 1.333 4.067.933 4.8.867.733-.067 2.367-1 2.7-1.967.333-.967.333-1.8.233-1.967-.1-.167-.367-.267-.767-.467-.4-.2-2.367-1.167-2.733-1.3-.367-.133-.634-.2-.9.2-.267.4-1.033 1.3-1.267 1.567-.233.267-.467.3-.867.1-.4-.2-1.69-.623-3.22-1.987-1.19-1.063-1.993-2.376-2.227-2.776-.233-.4-.025-.616.175-.816.18-.18.4-.467.6-.7.2-.233.267-.4.4-.667.133-.267.067-.5-.033-.7-.1-.2-.877-2.16-1.226-2.94z"
            fill="#fff"
          />
        </svg>
      </button>

      {/* Tooltip bubble — appears to the right of the left-anchored FAB */}
      {showTip && (
        <div
          className="hindi-body"
          style={{
            position: "absolute",
            left: 60,
            bottom: 10,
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
    </div>
  );
}
