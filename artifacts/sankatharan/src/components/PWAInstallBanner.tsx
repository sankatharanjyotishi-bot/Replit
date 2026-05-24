import { useState, useEffect, useRef } from "react";

export default function PWAInstallBanner() {
  const [visible, setVisible] = useState(false);
  const promptRef = useRef<Event & { prompt: () => void; userChoice: Promise<{ outcome: string }> } | null>(null);

  useEffect(() => {
    // Don't show if user already dismissed
    if (localStorage.getItem("pwa_dismissed")) return;

    function handler(e: Event) {
      e.preventDefault();
      promptRef.current = e as typeof promptRef.current;
      // Show banner after 5 s
      setTimeout(() => setVisible(true), 5000);
    }

    window.addEventListener("beforeinstallprompt", handler as EventListener);
    return () => window.removeEventListener("beforeinstallprompt", handler as EventListener);
  }, []);

  function handleInstall() {
    const p = promptRef.current;
    if (!p) return;
    p.prompt();
    p.userChoice.then(choice => {
      if (choice.outcome === "accepted") dismiss();
    });
  }

  function dismiss() {
    setVisible(false);
    localStorage.setItem("pwa_dismissed", "1");
  }

  if (!visible) return null;

  return (
    <div style={{
      position: "fixed", bottom: 80, left: 12, right: 12, zIndex: 500,
      background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
      borderRadius: 16, padding: "14px 16px",
      boxShadow: "0 8px 32px rgba(127,29,29,0.4)",
      maxWidth: "calc(500px - 24px)", margin: "0 auto",
      animation: "slideUp 0.3s ease",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: "rgba(255,255,255,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Noto Serif Devanagari',serif", fontSize: 22, color: "#fff",
          }}>ॐ</div>
          <div>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700,
              fontFamily: "'Noto Serif Devanagari',serif" }}>
              App Install करें
            </div>
            <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 11 }}>
              Home screen पर add करें — Free!
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <button onClick={handleInstall}
            style={{ background: "#fff", border: "none", borderRadius: 10,
              padding: "8px 14px", color: "#7f1d1d", fontWeight: 700, fontSize: 12,
              cursor: "pointer", fontFamily: "'Noto Serif Devanagari',serif" }}>
            Install
          </button>
          <button onClick={dismiss}
            style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 10,
              padding: 8, color: "#fff", cursor: "pointer", fontSize: 14, lineHeight: 1 }}>
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
