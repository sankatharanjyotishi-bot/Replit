import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { LangProvider } from "./lib/LangContext";

createRoot(document.getElementById("root")!).render(
  <LangProvider>
    <App />
  </LangProvider>
);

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
