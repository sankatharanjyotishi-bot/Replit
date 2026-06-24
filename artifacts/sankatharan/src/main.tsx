import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import i18n from "./i18n";

// ── LangRoot ──────────────────────────────────────────────────────────────────
// Bumps `key` on every language change → forces a complete React tree remount
// so every component — even those that don't call useTranslation — re-renders
// with the new language. The Mantra Exception is handled inside each page by
// keeping mantra/shloka data outside the translation system.
function LangRoot() {
  const [langKey, setLangKey] = useState(0);

  useEffect(() => {
    const bump = () => setLangKey(k => k + 1);
    i18n.on("languageChanged", bump);
    return () => { i18n.off("languageChanged", bump); };
  }, []);

  return <App key={langKey} />;
}

createRoot(document.getElementById("root")!).render(<LangRoot />);

// Register service worker + request push notification permission
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then(() => {
        // Ask for notification permission after 10 s (non-intrusive)
        if ("Notification" in window && Notification.permission === "default") {
          setTimeout(() => {
            Notification.requestPermission().then(perm => {
              if (perm === "granted") {
                // Welcome local notification as demo
                new Notification("🪔 संकटहरण", {
                  body: "आज का राशिफल और पंचांग देखें!",
                  icon: "/icon-192.svg",
                });
              }
            });
          }, 10_000);
        }
      })
      .catch(() => { /* SW unavailable in dev proxy — silent */ });
  });
}
