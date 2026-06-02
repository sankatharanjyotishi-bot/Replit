import { useState, useEffect } from "react";
import { useLocation } from "wouter";

const KEY   = "sk_notif";
const DELAY = 10_000; // 10 s after page load

export default function NotifOptIn() {
  const [visible,  setVisible]  = useState(false);
  const [slid,     setSlid]     = useState(false);
  const [status,   setStatus]   = useState<"idle"|"granted"|"denied">("idle");
  const [location] = useLocation();

  useEffect(() => {
    if (location !== "/" && location !== "") return;
    if (localStorage.getItem(KEY)) return;
    if (localStorage.getItem("sk_wa_opted") === "dismissed") return; // don't stack with WA sheet
    if (!("Notification" in window)) return;
    if (Notification.permission !== "default") return;
    if (!localStorage.getItem("sk_visited")) return;

    const t = setTimeout(() => {
      // Only show if WA opt-in has already been answered
      if (!localStorage.getItem("sk_wa_opted")) return;
      setVisible(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setSlid(true)));
    }, DELAY);
    return () => clearTimeout(t);
  }, [location]);

  function dismiss() {
    setSlid(false);
    setTimeout(() => setVisible(false), 320);
    localStorage.setItem(KEY, "dismissed");
  }

  async function allow() {
    if (!("Notification" in window)) return;
    const result = await Notification.requestPermission();
    localStorage.setItem(KEY, result);
    if (result === "granted") {
      setStatus("granted");
      setTimeout(() => { setSlid(false); setTimeout(() => setVisible(false), 320); }, 2200);
    } else {
      setStatus("denied");
      setTimeout(dismiss, 1200);
    }
  }

  if (!visible) return null;

  return (
    <div style={{
      position: "fixed", bottom: 72, left: 0, right: 0, zIndex: 2400,
      display: "flex", justifyContent: "center", padding: "0 16px",
      transform: slid ? "translateY(0)" : "translateY(120%)",
      transition: "transform 0.32s cubic-bezier(0.34,1.56,0.64,1)",
      pointerEvents: "none",
    }}>
      <div style={{
        width: "100%", maxWidth: 440, pointerEvents: "all",
        background: "#1f2937", borderRadius: 18,
        padding: "14px 16px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.28)",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{ fontSize: 28, flexShrink: 0 }}>
          {status === "granted" ? "✅" : status === "denied" ? "❌" : "🔔"}
        </div>

        {status === "granted" ? (
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>
              Daily reminders चालू हो गए!
            </div>
            <div className="hindi-body" style={{ color: "#9ca3af", fontSize: 11 }}>
              रोज सुबह राशिफल notification आएगा।
            </div>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>
                Daily 7 AM राशिफल notification
              </div>
              <div className="hindi-body" style={{ color: "#9ca3af", fontSize: 11 }}>
                रोज पंचांग + राशिफल reminder पाएं
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <button
                onClick={allow}
                className="hindi-body"
                style={{
                  padding: "7px 14px", border: "none", borderRadius: 10,
                  background: "linear-gradient(135deg,#b91c1c,#ea580c)",
                  color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer",
                }}
              >
                Allow
              </button>
              <button
                onClick={dismiss}
                aria-label="बंद करें"
                style={{
                  padding: "7px 10px", border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 10, background: "rgba(255,255,255,0.06)",
                  color: "#9ca3af", fontSize: 13, cursor: "pointer",
                }}
              >×</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
