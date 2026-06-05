import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";

const KEY = "sk_notif";
const DELAY = 10_000;

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function registerPushSubscription(): Promise<boolean> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return false;

  try {
    // Register SW
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;

    // Get VAPID public key
    const res = await fetch("/api/notifications/vapid-public-key");
    const { publicKey } = await res.json() as { publicKey: string };
    if (!publicKey) return false;

    // Subscribe
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });

    const json = sub.toJSON();
    const keys = json.keys as { p256dh: string; auth: string } | undefined;
    if (!json.endpoint || !keys?.p256dh || !keys?.auth) return false;

    // Send to backend
    const token = localStorage.getItem("sk_token");
    await fetch("/api/notifications/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ endpoint: json.endpoint, keys }),
    });

    return true;
  } catch (err) {
    console.warn("Push subscription failed:", err);
    return false;
  }
}

export default function NotifOptIn() {
  const [visible, setVisible] = useState(false);
  const [slid, setSlid] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "granted" | "denied">("idle");
  const [location] = useLocation();

  useEffect(() => {
    if (location !== "/" && location !== "") return;
    if (localStorage.getItem(KEY)) return;
    if (localStorage.getItem("sk_wa_opted") === "dismissed") return;
    if (!("Notification" in window)) return;
    if (Notification.permission !== "default") return;
    if (!localStorage.getItem("sk_visited")) return;

    const t = setTimeout(() => {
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

  const allow = useCallback(async () => {
    if (!("Notification" in window)) return;
    setStatus("loading");
    const result = await Notification.requestPermission();
    localStorage.setItem(KEY, result);

    if (result === "granted") {
      // Register Web Push subscription in background
      registerPushSubscription().catch(() => { /* silent fail */ });
      setStatus("granted");
      setTimeout(() => { setSlid(false); setTimeout(() => setVisible(false), 320); }, 2200);
    } else {
      setStatus("denied");
      setTimeout(dismiss, 1200);
    }
  }, []);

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
          {status === "granted" ? "✅" : status === "denied" ? "❌" : status === "loading" ? "⏳" : "🔔"}
        </div>

        {status === "granted" ? (
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>
              Daily reminders चालू हो गए! 🙏
            </div>
            <div className="hindi-body" style={{ color: "#9ca3af", fontSize: 11 }}>
              रोज सुबह राशिफल, राहुकाल, और पूजा reminders आएंगे।
            </div>
          </div>
        ) : status === "loading" ? (
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>
              Subscribe हो रहे हैं…
            </div>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>
                Daily Notifications — मुफ्त
              </div>
              <div className="hindi-body" style={{ color: "#9ca3af", fontSize: 11 }}>
                🌅 6:30 AM राशिफल · ⚠️ राहुकाल · 🪔 संध्या पूजा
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
