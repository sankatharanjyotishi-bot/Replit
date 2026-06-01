import { useState, useEffect } from "react";
import { WifiOff, Wifi } from "lucide-react";

export default function OfflineBanner() {
  const [offline, setOffline]   = useState(!navigator.onLine);
  const [justBack, setJustBack] = useState(false);

  useEffect(() => {
    const goOffline = () => {
      setOffline(true);
      setJustBack(false);
    };
    const goOnline = () => {
      setOffline(false);
      setJustBack(true);
      setTimeout(() => setJustBack(false), 3000);
    };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online",  goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online",  goOnline);
    };
  }, []);

  if (!offline && !justBack) return null;

  const bg = offline ? "#7f1d1d" : "#15803d";

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: bg,
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: "10px 16px",
        fontSize: 13,
        fontFamily: "'Noto Sans Devanagari', sans-serif",
        boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
        transition: "background 0.3s",
      }}
    >
      {offline
        ? <WifiOff size={15} />
        : <Wifi size={15} />}
      <span>
        {offline
          ? "इंटरनेट कनेक्शन नहीं — कुछ सेवाएं अनुपलब्ध हैं"
          : "✓ वापस ऑनलाइन!"}
      </span>
    </div>
  );
}
