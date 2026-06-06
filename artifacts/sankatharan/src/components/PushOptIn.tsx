import { useState, useEffect } from "react";

const STORAGE_KEY = "sk_push_dismissed";

export default function PushOptIn() {
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "granted" | "denied">("idle");

  useEffect(() => {
    // Show only if: browser supports push, not already granted/denied, not dismissed
    if (
      !("Notification" in window) ||
      !("serviceWorker" in navigator) ||
      Notification.permission === "granted" ||
      Notification.permission === "denied" ||
      localStorage.getItem(STORAGE_KEY)
    ) return;

    // Delay slightly so it doesn't fight the onboarding modal
    const t = setTimeout(() => setVisible(true), 5000);
    return () => clearTimeout(t);
  }, []);

  async function requestPermission() {
    setState("loading");
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        setState("granted");
        // Register for push if service worker is ready
        const reg = await navigator.serviceWorker.ready;
        // Send a local test notification to confirm
        reg.showNotification("🪔 संकटहरण", {
          body: "Daily राशिफल notification चालू हो गई! 🙏",
          icon: "/icon-192.svg",
          badge: "/icon-192.svg",
        });
        setTimeout(() => {
          localStorage.setItem(STORAGE_KEY, "granted");
          setVisible(false);
        }, 2500);
      } else {
        setState("denied");
        localStorage.setItem(STORAGE_KEY, "denied");
        setTimeout(() => setVisible(false), 2000);
      }
    } catch {
      setState("denied");
    }
  }

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, "dismissed");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Push notification opt-in"
      style={{
        position: "fixed",
        bottom: 76,          // just above bottom nav
        left: "50%",
        transform: "translateX(-50%)",
        width: "calc(100% - 32px)",
        maxWidth: 448,
        background: "linear-gradient(135deg,#1a0505,#3b0e0e,#7f1d1d)",
        borderRadius: 18,
        padding: "14px 16px",
        boxShadow: "0 8px 40px rgba(127,29,29,0.45)",
        border: "1px solid rgba(251,191,36,0.25)",
        zIndex: 200,
        animation: "slideUp .35s ease both",
      }}
    >
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(20px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      {/* Dismiss × */}
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        style={{ position: "absolute", top: 10, right: 12, background: "none", border: "none",
          color: "rgba(255,255,255,0.5)", fontSize: 18, cursor: "pointer", lineHeight: 1,
          padding: 4 }}
      >×</button>

      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        {/* Icon */}
        <div style={{ width: 44, height: 44, borderRadius: 14, flexShrink: 0,
          background: "linear-gradient(135deg,#ea580c,#fbbf24)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
          🔔
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 800,
            marginBottom: 3, paddingRight: 20 }}>
            {state === "granted" ? "✅ Notification चालू!" :
             state === "denied"  ? "❌ Permission नहीं मिली" :
             "Daily राशिफल Notification पाएं"}
          </div>
          <div className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, lineHeight: 1.5 }}>
            {state === "granted" ? "रोज़ सुबह 7 बजे राशिफल मिलेगा 🙏" :
             state === "denied"  ? "Browser settings से enable करें" :
             "रोज़ सुबह 7 बजे — आज का राशिफल + शुभ मुहूर्त"}
          </div>
        </div>

        {state === "idle" && (
          <button
            onClick={requestPermission}
            style={{ flexShrink: 0, background: "linear-gradient(135deg,#ea580c,#fbbf24)",
              border: "none", borderRadius: 12, padding: "9px 14px",
              color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer",
              fontFamily: "'Noto Sans Devanagari',sans-serif",
              boxShadow: "0 4px 12px rgba(234,88,12,0.35)",
              whiteSpace: "nowrap" }}>
            Enable करें
          </button>
        )}

        {state === "loading" && (
          <div style={{ flexShrink: 0, width: 36, height: 36,
            border: "3px solid rgba(251,191,36,0.3)",
            borderTop: "3px solid #fbbf24", borderRadius: "50%",
            animation: "spin .8s linear infinite" }}>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        )}
      </div>
    </div>
  );
}
